/**
 * Automated accessibility smoke checks for public routes.
 *
 * Uses Chrome DevTools accessibility snapshots plus DOM invariants. This is a
 * regression guard, not a substitute for a manual WCAG 2.2 AA audit.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { MIME_TYPES, resolveRequest } from './lib/vercel-static-server.mjs';

const websiteRoot = process.cwd();
const distRoot = resolve(websiteRoot, 'dist');
const origin = 'http://localhost:5173';
const routes = process.argv.slice(2).length > 0 ? process.argv.slice(2) : ['/', '/demo'];
const viewports = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 900 },
];
const vercelConfig = JSON.parse(await readFile(join(websiteRoot, 'vercel.json'), 'utf8'));

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const chrome = chromeCandidates.find((candidate) => existsSync(candidate));
if (!chrome) throw new Error('No Chrome/Edge binary found. Set CHROME_PATH to run the accessibility check.');

const profile = await mkdtemp(join(tmpdir(), 'marginovia-a11y-'));
const child = spawn(
  chrome,
  [
    '--headless=new',
    '--no-sandbox',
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

const DOM_CHECKS = `(() => {
  const problems = [];
  const visible = el => {
    const box = el.getBoundingClientRect();
    return box.width > 0 && box.left >= 0 && box.right <= document.documentElement.clientWidth + 1;
  };
  const amounts = [...document.querySelectorAll('#demo tbody td, [aria-labelledby="demo-trace-heading"] tbody td')];
  if ((location.pathname === '/' && amounts.length !== 4) ||
      amounts.some(el => !visible(el) || el.scrollWidth > el.clientWidth + 1)) {
    problems.push('Finding amounts unavailable or clipped');
  }
  if (location.pathname === '/') {
    const primary = document.querySelector(innerWidth < 768 ? '#top a[href="/demo"]' : 'header a[href="/demo"]');
    if (!primary || !visible(primary) || primary.textContent.trim() !== 'View sample report') problems.push('Missing visible sample CTA');
    const quote = [...document.querySelectorAll('#ask-for-quote a[href="/#request-demo"]')];
    const menu = document.querySelector('header [data-locale-ui="menu-toggle"]');
    if (innerWidth >= 768 && primary && visible(menu) && primary.getBoundingClientRect().right > menu.getBoundingClientRect().left) problems.push('Menu overlaps CTA');
    if (quote.length !== 1 || !visible(quote[0]) || quote[0].textContent.trim() !== 'Ask for a Quote' || quote[0].getBoundingClientRect().height < 44) problems.push('Quote CTA missing');
    if (!document.querySelector('#request-demo button[type=submit]:disabled') ||
        document.querySelector('#request-demo :is(input,select):enabled') ||
        document.querySelector('#demo-plan')) problems.push('Booking enabled');
    const quoteText = document.querySelector('#ask-for-quote')?.textContent ?? '';
    if (!quoteText.includes('New accounts are by invitation.') || !quoteText.includes('We confirm volume and access before setting up your account.') ||
        !quoteText.includes('Online requests are not open yet.') || !quoteText.includes('You can view the sample report now.')) problems.push('Quote disclosure missing');
    if (['PKR 3,500', 'PKR 7,500', 'PKR 0', 'Simple plans'].some(text => quoteText.includes(text))) problems.push('Pricing content still visible');
  }
  // Test visible HTML text on solid backgrounds, compositing alpha in sRGB.
  const rgb = value => value.match(/[0-9.]+/g).map(Number);
  const blend = ([r,g,b,a = 1], bg) => [r,g,b].map((v,i) => v*a + bg[i]*(1-a));
  const luminance = color => color.reduce((sum,v,i) => {
    const c = v / 255;
    return sum + [0.2126,0.7152,0.0722][i] * (c <= 0.04045 ? c/12.92 : ((c+0.055)/1.055)**2.4);
  }, 0);
  for (const el of document.querySelectorAll('body *')) {
    if (!(el instanceof HTMLElement) || !el.offsetWidth || !el.offsetHeight ||
        el.closest(':disabled,.sr-only') || ![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
    const style = getComputedStyle(el);
    if (style.visibility !== 'visible') continue;
    let bg = [255,255,255];
    const layers = [];
    for (let n = el; n; n = n.parentElement) layers.push(rgb(getComputedStyle(n).backgroundColor));
    for (const layer of layers.reverse()) bg = blend(layer,bg);
    const a = luminance(bg), b = luminance(blend(rgb(style.color),bg));
    const ratio = (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
    const large = parseFloat(style.fontSize) >= (Number(style.fontWeight) >= 700 ? 18.67 : 24);
    if (ratio < (large ? 3 : 4.5)) problems.push('contrast ' + ratio.toFixed(2) + ' ' + el.innerText.slice(0,45));
  }
  for (const img of document.querySelectorAll('img')) {
    if (img.loading !== 'lazy' && !img.naturalWidth) problems.push('Image unavailable ' + img.src);
  }
  const h1 = document.querySelectorAll('h1');
  if (h1.length !== 1) problems.push('h1 count is ' + h1.length);
  const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((node) => Number(node.tagName.slice(1)));
  let previous = 0;
  for (const level of headings) {
    if (previous && level > previous + 1) { problems.push('heading level jumps from ' + previous + ' to ' + level); break; }
    previous = level;
  }
  for (const image of document.querySelectorAll('img')) {
    if (!image.hasAttribute('alt')) problems.push('img without alt: ' + image.getAttribute('src'));
  }
  const labelled = (node) => {
    if (node.id && document.querySelector('label[for="' + CSS.escape(node.id) + '"]')) return true;
    if (node.hasAttribute('aria-label') || node.hasAttribute('aria-labelledby')) return true;
    return node.closest('label') !== null;
  };
  for (const control of document.querySelectorAll('input:not([type=hidden]), select, textarea')) {
    if (!labelled(control)) problems.push('unlabelled form control: ' + (control.id || control.name || control.type));
  }
  for (const control of document.querySelectorAll('a, button')) {
    const text = (control.textContent || '').replace(/\\s+/g, ' ').trim();
    if (!text && !control.getAttribute('aria-label') && !control.getAttribute('title')) {
      problems.push('unnamed interactive element: ' + control.tagName.toLowerCase());
    }
  }
  const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (overflow > 1) problems.push('horizontal overflow ' + overflow + 'px');
  return problems;
})()`;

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

  cdp.on('Fetch.requestPaused', async (params, eventSession) => {
    if (eventSession !== sessionId) return;
    const url = new URL(params.request.url);
    if (url.origin !== origin) {
      await send('Fetch.failRequest', { requestId: params.requestId, errorReason: 'Aborted' }).catch(() => undefined);
      return;
    }
    const resolved = await resolveRequest(vercelConfig, distRoot, decodeURIComponent(url.pathname));
    const file = resolved.type === 'file' ? resolved.file : join(distRoot, '404.html');
    const body = await readFile(file);
    await send('Fetch.fulfillRequest', {
      requestId: params.requestId,
      responseCode: resolved.type === 'file' ? 200 : 404,
      responseHeaders: [
        { name: 'Content-Type', value: MIME_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream' },
        { name: 'Cache-Control', value: 'no-store' },
      ],
      body: body.toString('base64'),
    }).catch(() => undefined);
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Accessibility.enable');
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });

  const loadWaiters = [];
  cdp.on('Page.loadEventFired', (_params, eventSession) => {
    if (eventSession !== sessionId) return;
    for (const done of loadWaiters.splice(0)) done();
  });

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  };

  const failures = [];
  for (const route of routes) {
    for (const viewport of viewports) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: viewport.width,
        height: viewport.height,
        deviceScaleFactor: 1,
        mobile: viewport.width < 768,
      });
      const loaded = new Promise((done) => loadWaiters.push(done));
      await send('Page.navigate', { url: `${origin}${route}` });
      await loaded;
      await sleep(350);

      if (route === '/' && viewport.width < 1024) {
        await evaluate(`document.querySelector('[data-locale-ui="menu-toggle"]').click()`);
        await sleep(100);
        const links = await evaluate(`Array.from(document.querySelectorAll('#mobile-primary-navigation a'))
          .filter(a => a.getBoundingClientRect().width > 0).map(a => a.pathname + a.hash)`);
        for (const href of ['/#capabilities', '/#industries', '/#ask-for-quote', '/app', ...(viewport.width < 768 ? ['/demo'] : [])]) {
          if (!links.includes(href)) failures.push('Mobile menu missing ' + href);
        }
        await send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' });
        await sleep(100);
        if (!await evaluate(`document.activeElement.matches('[data-locale-ui="menu-toggle"]')`)) {
          failures.push('Escape did not return focus to the mobile menu button');
        }
      }
      for (const theme of ['light', 'dark']) {
        if (await evaluate("document.documentElement.classList.contains('dark')") !== (theme === 'dark')) {
          await evaluate(`document.querySelector('header [data-locale-ui="theme-toggle"]').click()`);
          // Sample the settled palette after the dashboard's 150ms color transitions.
          await sleep(400);
        }
        if ((await evaluate("document.documentElement.classList.contains('dark')")) !== (theme === 'dark')) {
          failures.push('Unexpected theme ' + theme);
        }
        const domProblems = await evaluate(DOM_CHECKS);
        for (const problem of domProblems) failures.push(`${route} ${theme} @${viewport.width}: ${problem}`);

        const { nodes } = await send('Accessibility.getFullAXTree');
        const unnamedRoles = new Set(['link', 'button', 'image', 'textbox', 'combobox', 'radio']);
        for (const node of nodes) {
          if (node.ignored || !unnamedRoles.has(node.role?.value)) continue;
          const name = (node.name?.value ?? '').trim();
          if (!name) failures.push(`${route} ${theme} @${viewport.width}: AX ${node.role.value} without accessible name`);
        }
        console.log(`Checked ${route} ${theme} @${viewport.width}px`);
      }
    }
  }

  if (failures.length) {
    console.error('\nFAIL:\n- ' + failures.join('\n- '));
    process.exitCode = 1;
  } else {
    console.log('\nPASS: automated accessibility checks found no violations.');
  }
}

try {
  await main();
} finally {
  child.kill();
  await rm(profile, { recursive: true, force: true }).catch(() => undefined);
}
