/**
 * Local visual regression capture for the public site.
 *
 * Chrome cannot reach the loopback dev server in this environment, so the
 * harness intercepts requests and serves the built `dist/` documents through
 * the same routing simulator used by `browser-check.mjs`. No test-only
 * dependencies are added.
 *
 * Usage:
 *   node scripts/capture-screenshots.mjs <output-directory> [route]
 *   node scripts/capture-screenshots.mjs --rtl-matrix [output-directory]
 *
 * `--rtl-matrix` captures test-only LTR/RTL × light/dark × 390/768/1280
 * screenshots of the built English page (direction applied at runtime) plus
 * an injected RTL content fixture that is never shipped in `dist/`.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { MIME_TYPES, resolveRequest } from './lib/vercel-static-server.mjs';

const rtlMatrix = process.argv[2] === '--rtl-matrix';
const outputDirectory = resolve(
  process.cwd(),
  rtlMatrix
    ? (process.argv[3] ?? 'artifacts/r4-03a/rtl-screenshots')
    : (process.argv[2] ?? 'artifacts/screenshots'),
);
const route = rtlMatrix ? '/' : (process.argv[3] ?? '/');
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

  if (rtlMatrix) {
    await send('Emulation.setScrollbarsHidden', { hidden: true });
    const manifest = [];
    // Test-only RTL content fixture: injected in the browser, never in dist/.
    const rtlFixture = `<section class="card p-5" data-locale-test="rtl-fixture"><h1>مثال: رقم Meaning</h1>` +
      `<p>طریقہ: <span class="money" data-locale-token="financial">PKR 3,500</span> — ` +
      `<span data-locale-token="financial">SAMPLE-ORD-204</span></p>` +
      `<div class="table-wrap"><table class="table"><thead><tr><th>نام</th><th>رقم</th></tr></thead>` +
      `<tbody><tr><td>نمونہ</td><td class="money">PKR 12,460</td></tr></tbody></table></div>` +
      `<select class="form-select w-full" aria-label="ٹیسٹ"><option>انتخاب</option></select></section>`;

    for (const viewport of viewports) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: viewport.width,
        height: viewport.height,
        deviceScaleFactor: 1,
        mobile: viewport.width < 768,
      });
      for (const theme of ['light', 'dark']) {
        for (const dir of ['ltr', 'rtl']) {
          await goto(route);
          await evaluate('document.fonts.ready.then(() => true)');
          if (await evaluate("document.documentElement.classList.contains('dark')") !== (theme === 'dark')) {
            await evaluate(`document.querySelector('header [data-locale-ui="theme-toggle"]').click()`);
          }
          await sleep(500);
          await evaluate(`document.documentElement.dir = ${JSON.stringify(dir)}`);
          await evaluate("document.querySelector('header')?.style.setProperty('position', 'static')");
          const metrics = await evaluate(`(() => ({
            dir: document.documentElement.dir,
            overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            dark: document.documentElement.classList.contains('dark'),
          }))()`);
          const filename = join(outputDirectory, `matrix-${viewport.width}-${theme}-${dir}.png`);
          const { data } = await send('Page.captureScreenshot', {
            format: 'png',
            captureBeyondViewport: true,
            fromSurface: true,
          });
          await writeFile(filename, Buffer.from(data, 'base64'));
          manifest.push({ ...metrics, viewport: viewport.width, theme, dir, file: filename });
          console.log(filename, JSON.stringify(metrics));
        }
      }

      // Injected RTL fixture (test-only, RTL direction) for script + token isolation.
      await goto(route);
      await sleep(400);
      await evaluate(`(() => {
        document.documentElement.lang = 'ur-PK';
        document.documentElement.dir = 'rtl';
        const host = document.createElement('div');
        host.id = 'rtl-test-fixture';
        host.className = 'mx-auto max-w-5xl px-5 py-8';
        host.innerHTML = ${JSON.stringify(rtlFixture)};
        document.body.prepend(host);
        return true;
      })()`);
      const fixtureMetrics = await evaluate(`(() => {
        document.documentElement.lang = 'ur-PK';
        document.documentElement.dir = 'rtl';
        const token = document.querySelector('[data-locale-token="financial"]');
        const table = document.querySelector('#rtl-test-fixture .table');
        const select = document.querySelector('#rtl-test-fixture .form-select');
        return {
          dir: document.documentElement.dir,
          tableAlign: getComputedStyle(table).textAlign,
          tokenDirection: getComputedStyle(token).direction,
          selectBackgroundPosition: getComputedStyle(select).backgroundPosition,
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      })()`);
      for (const theme of ['light', 'dark']) {
        await evaluate(`(() => {
          const isDark = document.documentElement.classList.contains('dark');
          if (isDark !== ${theme === 'dark'}) document.querySelector('header [data-locale-ui="theme-toggle"]').click();
          return true;
        })()`);
        await sleep(400);
        const rect = await evaluate(`(() => {
          const el = document.querySelector('#rtl-test-fixture');
          const box = el.getBoundingClientRect();
          window.scrollTo({ top: 0, behavior: 'instant' });
          return { x: Math.max(0, box.x + scrollX), y: Math.max(0, box.y + scrollY), width: box.width, height: box.height };
        })()`);
        const filename = join(outputDirectory, `rtl-fixture-${viewport.width}-${theme}.png`);
        const { data } = await send('Page.captureScreenshot', {
          format: 'png',
          captureBeyondViewport: true,
          fromSurface: true,
          clip: { ...rect, scale: 1 },
        });
        await writeFile(filename, Buffer.from(data, 'base64'));
        manifest.push({ ...fixtureMetrics, viewport: viewport.width, theme, dir: 'rtl', fixture: true, file: filename });
        console.log(filename, JSON.stringify(fixtureMetrics));
      }
    }
    await writeFile(join(outputDirectory, 'rtl-matrix.json'), JSON.stringify(manifest, null, 2) + '\n');
    const failures = manifest.filter((item) => item.overflow > 1);
    if (failures.length) throw new Error(`RTL matrix horizontal overflow: ${JSON.stringify(failures)}`);
    return;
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
      if (await evaluate("document.documentElement.classList.contains('dark')") !== (theme === 'dark')) {
        await evaluate(`document.querySelector('header [data-locale-ui="theme-toggle"]').click()`);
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
