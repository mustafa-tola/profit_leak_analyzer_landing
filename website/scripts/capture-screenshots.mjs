/**
 * Local visual regression capture for the public site.
 *
 * Chrome cannot reach the loopback dev server in this environment, so the
 * harness intercepts requests and serves the built `dist/` documents through
 * the same routing simulator used by `browser-check.mjs`. No test-only
 * dependencies are added.
 *
 * Usage: node scripts/capture-screenshots.mjs <output-directory> [route]
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { MIME_TYPES, resolveRequest } from './lib/vercel-static-server.mjs';

const outputDirectory = resolve(process.cwd(), process.argv[2] ?? 'artifacts/screenshots');
const route = process.argv[3] ?? '/';
const websiteRoot = process.cwd();
const distRoot = resolve(websiteRoot, 'dist');
const origin = 'http://localhost:5173';
const viewports = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 900 },
];

const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const chrome = chromeCandidates.find((candidate) => existsSync(candidate));
if (!chrome) throw new Error('No Chrome/Edge binary found. Set CHROME_PATH to run screenshot capture.');

const vercelConfig = JSON.parse(await readFile(join(websiteRoot, 'vercel.json'), 'utf8'));
const profile = await mkdtemp(join(tmpdir(), 'marginovia-screenshots-'));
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
    const list = this.listeners.get(method) ?? [];
    list.push(listener);
    this.listeners.set(method, list);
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
  await send('Network.enable');
  await send('Network.setCacheDisabled', { cacheDisabled: true });
  await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });

  const loadWaiters = [];
  cdp.on('Page.loadEventFired', (_params, eventSession) => {
    if (eventSession !== sessionId) return;
    for (const done of loadWaiters.splice(0)) done();
  });

  async function goto(path) {
    const loaded = new Promise((done) => loadWaiters.push(done));
    await send('Page.navigate', { url: `${origin}${path}` });
    await loaded;
  }

  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    return result.result.value;
  }

  const routeSlug = route === '/' ? 'home' : route.replace(/^\//, '').replace(/[^a-z0-9]+/gi, '-');
  const selector = process.env.CAPTURE_SELECTOR;

  const format = selector ? 'webp' : 'png';
  // Render each source at its native device density before clipping. Never resize a bitmap.
  // Beyond-viewport capture omits scrollbars. Reserve the same layout while measuring
  // to avoid a line wrap shifting the panel between measurement and capture.
  if (selector) await send('Emulation.setScrollbarsHidden', { hidden: true });
  const renderWidths = selector === '#sample-findings' ? [494, 810] : [1280];
  const densities = selector === '#sample-summary' ? [1, 1.5, 2, 3, 4.5] : [1, 2, 3];
  const targets = selector
    ? renderWidths.flatMap(width => densities.map(dpr => ({ width, height: 900, dpr })))
    : process.env.CHECK_DENSITIES
      ? viewports.flatMap(viewport => [2, 3].map(dpr => ({ ...viewport, dpr })))
      : viewports;
  for (const viewport of targets) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: viewport.dpr ?? 1,
      mobile: viewport.width < 768,
    });
    for (const theme of ['light', 'dark']) {
      await goto(route);
      await evaluate('document.fonts.ready.then(() => true)');
      if (theme === 'dark') {
        await evaluate(`document.querySelector('footer button[aria-label="Switch to dark mode"]').click()`);
      }
      await sleep(700);
      await evaluate("document.querySelector('header')?.style.setProperty('position', 'static')");
      await evaluate('document.fonts.ready.then(() => true)');
      if (route === '/') {
        const checks = await evaluate(`(async () => {
          const results = [];
          for (const selector of ['#top img', '#capabilities img']) {
            const img = document.querySelector(selector);
            img.scrollIntoView({block: 'center', behavior: 'instant'});
            await img.decode();
            await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
            const box = img.getBoundingClientRect();
            if (!img.complete || !img.naturalWidth || !box.width || box.bottom < 0 || box.top > innerHeight ||
                !img.currentSrc.endsWith('-${theme}.webp')) throw Error('Invalid product screenshot: ' + img.currentSrc);
            const file = img.currentSrc.split('/').pop();
            const pixels = Number(file.match(/-([0-9]+)-(light|dark)/)?.[1] ?? 512);
            if (pixels + 1 < box.width * devicePixelRatio ||
                Math.abs(box.height - box.width * img.naturalHeight / img.naturalWidth) > 2) {
              throw Error('Undersized or stretched image: ' + file);
            }
            if (selector === '#top img' && innerWidth === 768) {
              const column = document.querySelector('#top h1').getBoundingClientRect();
              if (Math.abs(column.left - box.left) > 2 || Math.abs(column.right - box.right) > 2) {
                throw Error('Tablet preview is not aligned to hero content');
              }
            }
            results.push([selector, file, pixels, box.width, box.height]);
          }
          window.scrollTo({top: 0, behavior: 'instant'});
          return results;
        })()`);
        console.log(viewport.width, theme, viewport.dpr ?? 1, JSON.stringify(checks));
        if (process.env.CHECK_DENSITIES) continue;
      }
      const captureOptions = {
        format,
        ...(selector && { quality: 100 }),
        captureBeyondViewport: true,
        fromSurface: true,
      };
      if (selector) {
        const rect = await evaluate(`(() => {
          const target = document.querySelector(${JSON.stringify(selector)});
          if (!target) throw new Error('Capture selector not found: ' + ${JSON.stringify(selector)});
          window.scrollTo({ top: 0, behavior: 'instant' });
          const box = target.getBoundingClientRect();
          return { x: box.x + scrollX, y: box.y + scrollY, width: box.width, height: box.height };
        })()`);
        console.log(selector, viewport.width, theme, viewport.dpr, rect.width, rect.height);
        await sleep(200);
        captureOptions.clip = {
          x: Math.max(0, rect.x),
          y: Math.max(0, rect.y),
          width: rect.width,
          height: rect.height,
          scale: 1,
        };
        captureOptions.captureBeyondViewport = true;
      }
      const { data } = await send('Page.captureScreenshot', captureOptions);
      const density = selector ? `-${viewport.dpr}x` : '';
      const filename = join(outputDirectory, `${routeSlug}-${viewport.width}${density}-${theme}.${format}`);
      await writeFile(filename, Buffer.from(data, 'base64'));
      console.log(filename);
    }
  }
}

try {
  await mkdir(outputDirectory, { recursive: true });
  await main();
} finally {
  child.kill();
  await rm(profile, { recursive: true, force: true }).catch(() => undefined);
}
