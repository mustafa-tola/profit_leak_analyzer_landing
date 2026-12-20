import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { startStaticServer } from '../../scripts/lib/vercel-static-server.mjs';
const root = process.argv[2].startsWith('base') ? join(tmpdir(),'marginovia-visual-check-e8bb5ca','dist') : resolve('dist');
const {server,base:origin} = await startStaticServer({root,config:JSON.parse(await readFile('vercel.json','utf8'))});
if (!origin.startsWith('http://127.0.0.1:')) throw Error('Loopback only');
const route = '/';
const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const chrome = chromeCandidates.find((candidate) => existsSync(candidate));
if (!chrome) throw new Error('No Chrome/Edge binary found. Set CHROME_PATH to run the performance check.');

const profile = await mkdtemp(join(tmpdir(), 'marginovia-performance-'));
const child = spawn(
  chrome,
  [
    '--headless=new',
    '--disable-background-networking',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--mute-audio',
    '--remote-debugging-port=0',
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: ['ignore', 'pipe', 'pipe'] },
);

let socketUrl = '';
let chromeStderr = '';
child.stderr.on('data', (chunk) => {
  const text = chunk.toString();
  chromeStderr += text;
  const match = text.match(/DevTools listening on (ws:\/\/\S+)/);
  if (match) socketUrl = match[1];
});
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

async function waitForSocket() {
  const deadline = Date.now() + 25000;
  while (!socketUrl && Date.now() < deadline) {
    if (child.exitCode !== null) break;
    await sleep(100);
  }
  if (!socketUrl) throw new Error(`Chrome did not expose a DevTools socket.\n${chromeStderr.slice(-2000)}`);
}

class Cdp {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 0;
    this.pending = new Map();
    this.listeners = new Map();
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(JSON.stringify(message.error)));
        else pending.resolve(message.result);
        return;
      }
      for (const listener of this.listeners.get(message.method) ?? []) listener(message.params, message.sessionId);
    };
  }

  send(method, params = {}, sessionId) {
    return new Promise((resolvePromise, reject) => {
      const id = ++this.nextId;
      this.pending.set(id, { resolve: resolvePromise, reject });
      this.socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    });
  }

  on(method, listener) {
    this.listeners.set(method, [...(this.listeners.get(method) ?? []), listener]);
  }
}

async function main() {
  await waitForSocket();
  const socket = new WebSocket(socketUrl);
  await new Promise((done, fail) => {
    socket.onopen = done;
    socket.onerror = () => fail(new Error('Could not open the DevTools socket.'));
  });
  const cdp = new Cdp(socket);
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params) => cdp.send(method, params, sessionId);

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Emulation.setCPUThrottlingRate', {rate:4});
  await send('Emulation.setTouchEmulationEnabled',{enabled:true});
  await send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular4g'});
  await send('Network.setBlockedURLs',{urls:['https://*']});
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      window.__cls = 0;
      new PerformanceObserver(list => {
        for (const e of list.getEntries()) window.__lcp = e.startTime;
      }).observe({type:'largest-contentful-paint',buffered:true});
      window.__longTasks = [];
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value;
        }).observe({ type: 'layout-shift', buffered: true });
      } catch {}
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) window.__longTasks.push(entry.duration);
        }).observe({ type: 'longtask', buffered: true });
      } catch {}
    `,
  });

  const loadWaiters = [];
  cdp.on('Page.loadEventFired', (_params, eventSession) => {
    if (eventSession !== sessionId) return;
    for (const done of loadWaiters.splice(0)) done();
  });
  const loaded = new Promise((done) => loadWaiters.push(done));
  await send('Page.navigate', { url: `${origin}${route}` });
  await loaded;
  await sleep(3000);

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };

  const metrics = await evaluate(`(() => {
    const resources = performance.getEntriesByType('resource');
    const scripts = resources.filter((entry) => /\\.js($|\\?)/.test(entry.name));
    const nav = performance.getEntriesByType('navigation')[0];
    return {
      browser: navigator.userAgent, width:innerWidth, height:innerHeight, dpr: devicePixelRatio,
      fcpMs: Math.round(performance.getEntriesByName('first-contentful-paint')[0].startTime),
      lcpMs: Math.round(window.__lcp), docBytes:nav.transferSize,
      fontStatus:document.fonts.status,
      assets:resources.map(r=>[r.name, r.transferSize,Math.round(r.responseEnd-r.responseStart)]),
      disabled:document.querySelector('#demo-email')?.disabled && document.querySelector('#request-demo button[type=submit]')?.disabled,
      cls: Number(window.__cls.toFixed(4)),
      longTaskCount: window.__longTasks.length,
      longestTaskMs: Math.round(Math.max(0, ...window.__longTasks)),
      scriptRequests: scripts.length,
      scriptBytes: scripts.reduce((sum, entry) => sum + (entry.transferSize || entry.encodedBodySize || 0), 0),
      totalRequests: resources.length,
      totalBytes: resources.reduce((sum, entry) => sum + (entry.transferSize || entry.encodedBodySize || 0), 0),
      domNodes: document.querySelectorAll('*').length,
      domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd),
      loadMs: Math.round(nav.loadEventEnd),
      horizontalOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    };
  })()`);

  await import('node:fs/promises').then(fs=>fs.writeFile('artifacts/r2-images/run-'+process.argv[2]+'.json', JSON.stringify({route,...metrics},null,2)));
  const failures = [];
  if (!metrics.disabled || !metrics.lcpMs || metrics.width !== 390) failures.push('invalid mobile state');
  if (metrics.cls >= 0.1) failures.push(`CLS ${metrics.cls} >= 0.1`);
  if (metrics.horizontalOverflow > 1) failures.push(`horizontal overflow ${metrics.horizontalOverflow}px`);
  if (metrics.domNodes > 4000) failures.push(`DOM nodes ${metrics.domNodes} > 4000`);
  if (metrics.totalBytes > 2_000_000) failures.push(`transferred bytes ${metrics.totalBytes} > 2MB`);
  if (failures.length) {
    console.error(`FAIL: ${failures.join('; ')}`);
    process.exitCode = 1;
  } else {
    console.log('PASS: performance thresholds met.');
  }
}

const timer = setTimeout(()=>child.kill(),45000);
try {
  await main();
} finally {
  server.close();
  clearTimeout(timer);
  const stopped = new Promise(done=>child.once('exit', done));
  if(child.kill()) await stopped;
  await rm(profile, { recursive: true, force: true }).catch(() => undefined);
}


