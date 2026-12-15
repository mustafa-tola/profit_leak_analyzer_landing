/**
 * Browser-based checks for the M2 prerendered build.
 *
 * This environment blocks Chrome/Edge from opening HTTP connections to
 * loopback servers, so the test drives headless Chrome over the DevTools
 * protocol and fulfils every request from `dist/` with `Fetch` interception.
 * The browser still runs its real renderer, real JavaScript and real React
 * hydration; only the transport is replaced. Requests are resolved with the
 * same `vercel.json` simulator used by `seo:smoke`, so direct loads exercise
 * the same rewrite/redirect/404 rules.
 *
 * Checks cover: hydration of the four prerendered documents, lazy chart
 * content replacing its fallback, metadata changes on client-side navigation,
 * back/forward, the private shell, the not-found page for unknown public and
 * workspace paths, and hydration console errors.
 */
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { MIME_TYPES, resolveRequest } from './lib/vercel-static-server.mjs';

const websiteRoot = process.cwd();
const root = resolve(websiteRoot, 'dist');
const vercelConfig = JSON.parse(await readFile(join(websiteRoot, 'vercel.json'), 'utf8'));
const ORIGIN = 'http://localhost:5173';

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);

const chrome = CHROME_CANDIDATES.find((candidate) => existsSync(candidate));
if (!chrome) {
  console.error('No Chrome/Edge binary found. Set CHROME_PATH to run the browser checks.');
  process.exit(1);
}

const PAGES = [
  {
    path: '/',
    title: 'Financial Reconciliation & Profit Leak Detection | Marginovia',
    heading: 'Every rupee, reconciled and accounted for.',
    chart: true,
  },
  {
    path: '/industries',
    title: 'Freight & E-commerce Reconciliation | Marginovia',
    heading: 'Built for your business',
  },
  {
    path: '/privacy',
    title: 'Privacy Policy | Marginovia',
    heading: 'Privacy Policy',
  },
  {
    path: '/terms',
    title: 'Terms of Service | Marginovia',
    heading: 'Terms of Service',
  },
];

const results = [];
function record(name, condition, detail = '') {
  results.push({ name, passed: Boolean(condition), detail: String(detail) });
}

function sleep(ms) {
  return new Promise((done) => setTimeout(done, ms));
}

const profile = await mkdtemp(join(tmpdir(), 'marginovia-m2-browser-'));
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

let browserSocketUrl = '';
let chromeStderr = '';
child.stderr.on('data', (chunk) => {
  const text = chunk.toString();
  chromeStderr += text;
  const match = text.match(/DevTools listening on (ws:\/\/\S+)/);
  if (match) browserSocketUrl = match[1];
});

async function waitForSocketUrl() {
  const deadline = Date.now() + 25000;
  while (!browserSocketUrl && Date.now() < deadline) {
    if (child.exitCode !== null) break;
    await sleep(100);
  }
  if (!browserSocketUrl) {
    throw new Error(`Chrome did not expose a DevTools socket.\n${chromeStderr.slice(-2000)}`);
  }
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
      for (const listener of this.listeners.get(message.method) ?? []) {
        listener(message.params, message.sessionId);
      }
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
  await waitForSocketUrl();

  const socket = new WebSocket(browserSocketUrl);
  await new Promise((open, error) => {
    socket.onopen = open;
    socket.onerror = () => error(new Error('Could not open the DevTools socket.'));
  });

  const cdp = new Cdp(socket);
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
  const send = (method, params) => cdp.send(method, params, sessionId);

  const consoleMessages = [];
  const pageExceptions = [];
  cdp.on('Runtime.consoleAPICalled', (params, eventSession) => {
    if (eventSession !== sessionId) return;
    if (params.type !== 'error' && params.type !== 'warning') return;
    consoleMessages.push(params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
  });
  cdp.on('Runtime.exceptionThrown', (params, eventSession) => {
    if (eventSession !== sessionId) return;
    pageExceptions.push(params.exceptionDetails?.exception?.description ?? params.exceptionDetails?.text ?? 'unknown');
  });

  // Serve every request from dist/, applying the vercel.json rules.
  cdp.on('Fetch.requestPaused', async (params, eventSession) => {
    if (eventSession !== sessionId) return;
    const url = new URL(params.request.url);

    if (url.origin !== ORIGIN) {
      // Clerk and Google Fonts are the only external origins the pages use.
      // Let them reach the real network so the app renders as it would in
      // production; fail everything else fast so nothing can hang the run.
      const readOnly = process.env.SEO_READ_ONLY === '1';
      if (/clerk|gstatic|googleapis/.test(url.hostname) &&
          (!readOnly || ['GET', 'HEAD'].includes(params.request.method))) {
        await send('Fetch.continueRequest', { requestId: params.requestId }).catch(() => undefined);
      } else {
        await send('Fetch.failRequest', { requestId: params.requestId, errorReason: 'Aborted' }).catch(
          () => undefined,
        );
      }
      return;
    }

    const pathname = decodeURIComponent(url.pathname);
    const resolved = await resolveRequest(vercelConfig, root, pathname);

    if (resolved.type === 'redirect') {
      await send('Fetch.fulfillRequest', {
        requestId: params.requestId,
        responseCode: resolved.status,
        responseHeaders: [
          { name: 'Location', value: resolved.location },
          { name: 'Cache-Control', value: 'no-store' },
        ],
      });
      return;
    }

    let file = resolved.type === 'file' ? resolved.file : join(root, '404.html');
    let status = resolved.type === 'file' ? 200 : 404;
    if (!(await stat(file).catch(() => null))) {
      file = join(root, '404.html');
      status = 404;
    }

    const body = await readFile(file);
    await send('Fetch.fulfillRequest', {
      requestId: params.requestId,
      responseCode: status,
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
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `
      window.__layoutShifts = [];
      try {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) window.__layoutShifts.push(entry.value);
          }
        }).observe({ type: 'layout-shift', buffered: true });
      } catch {}
    `,
  });

  const loadWaiters = [];
  cdp.on('Page.loadEventFired', (_params, eventSession) => {
    if (eventSession !== sessionId) return;
    for (const resolveLoad of loadWaiters.splice(0)) resolveLoad();
  });

  function waitForLoad(timeout = 30000) {
    return new Promise((resolveLoad, reject) => {
      const timer = setTimeout(() => reject(new Error('Page load timed out')), timeout);
      loadWaiters.push(() => {
        clearTimeout(timer);
        resolveLoad();
      });
    });
  }

  async function goto(path) {
    const loaded = waitForLoad();
    await send('Page.navigate', { url: `${ORIGIN}${path}` });
    await loaded;
  }

  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    }
    return result.result.value;
  }

  async function waitFor(expression, timeout = 15000) {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      if (await evaluate(expression).catch(() => false)) return true;
      await sleep(150);
    }
    return false;
  }

  const SNAPSHOT = `(() => ({
    title: document.title,
    h1Count: document.querySelectorAll('h1').length,
    h1: (document.querySelector('h1')?.textContent ?? '').replace(/\\s+/g, ' ').trim(),
    canonical: document.querySelector('link[rel="canonical"]')?.href ?? null,
    robots: document.querySelector('meta[name="robots"]')?.content ?? null,
    keywords: document.querySelectorAll('meta[name="keywords"]').length,
    prerendered: document.getElementById('root')?.dataset.prerendered === 'true',
    chart: document.querySelectorAll('.recharts-wrapper').length,
    loadingFallback: !!document.querySelector('#demo [role="status"], #demo [role="alert"]'),
    navs: document.querySelectorAll('header[aria-label="Primary navigation"]').length,
    footers: document.querySelectorAll('footer').length,
    ogCount: document.querySelectorAll('meta[property^="og:"]').length,
    ogUrl: document.querySelector('meta[property="og:url"]')?.content ?? null,
    rootChildren: document.getElementById('root')?.childElementCount ?? 0,
    tables: document.querySelectorAll('table').length,
    text: document.body.innerText,
  }))()`;

  const snapshot = () => evaluate(SNAPSHOT);

  let hydratedLayout = null;
  let cumulativeLayoutShift = 0;

  function clientNavigate(path) {
    return evaluate(
      `history.pushState({}, '', ${JSON.stringify(path)}); window.dispatchEvent(new PopStateEvent('popstate')); true`,
    );
  }

  // ── Prerendered documents hydrate with real content ──────────────────────

  // Compare the server-rendered layout (scripts disabled) with the hydrated
  // layout at the top of the homepage. The chart is the only async region, so
  // this is where a fallback/real-content height mismatch would show up.
  const GEOMETRY = `(() => {
    const box = (selector) => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return { top: Math.round(rect.top + window.scrollY), height: Math.round(rect.height) };
    };
    return { header: box('header'), h1: box('h1'), demo: box('#demo'), footer: box('footer') };
  })()`;

  await send('Emulation.setScriptExecutionDisabled', { value: true });
  await goto('/');
  await evaluate('document.fonts.ready.then(() => true)');
  await sleep(300);
  const staticLayout = await evaluate(GEOMETRY);
  await send('Emulation.setScriptExecutionDisabled', { value: false });

  for (const page of PAGES) {
    await goto(page.path);
    if (page.chart) {
      await evaluate('document.fonts.ready.then(() => true)');
      await sleep(500);
      const deferred = await evaluate(`(() => {
        window.__demo = document.getElementById('demo');
        window.__demoHeight = window.__demo.offsetHeight;
        return !!document.querySelector('#expenses-heading')?.closest('section').querySelector('table') && !document.querySelector('.recharts-wrapper') &&
          !performance.getEntriesByType('resource').some(r => r.name.includes('ChartLayer'));
      })()`);
      record('home defers the chart above the demo', deferred);
      await evaluate(`window.__demo.scrollIntoView({ behavior: 'instant' })`);
      await waitFor(`document.querySelectorAll('.recharts-wrapper').length > 0`, 20000);
      await sleep(500);
      record('chart activation preserves demo height', await evaluate('window.__demo.offsetHeight === window.__demoHeight'));
      record('home keeps the original demo anchor', await evaluate("window.__demo === document.getElementById('demo')"));
      await evaluate("window.scrollTo({ top: 0, behavior: 'instant' })");
    }
    if (page.path === '/') {
      await evaluate('document.fonts.ready.then(() => true)');
      hydratedLayout = await evaluate(GEOMETRY);
      cumulativeLayoutShift = await evaluate(
        '(window.__layoutShifts ?? []).reduce((total, value) => total + value, 0)',
      );
    }
    const state = await snapshot();

    record(`${page.path} hydrates the prerendered markup`, state.prerendered, state.prerendered);
    record(`${page.path} keeps exactly one h1`, state.h1Count === 1, state.h1Count);
    record(`${page.path} keeps its real heading`, state.h1.includes(page.heading), state.h1);
    record(`${page.path} keeps its approved title`, state.title === page.title, state.title);
    record(
      `${page.path} keeps one absolute canonical`,
      state.canonical === `https://marginovia.com${page.path}`,
      state.canonical,
    );
    record(`${page.path} stays indexable with no keywords`, state.robots === 'index, follow' && state.keywords === 0, state.robots);
    record(`${page.path} keeps one navigation and footer`, state.navs === 1 && state.footers === 1, `${state.navs}/${state.footers}`);

    if (page.chart) {
      record('home renders the lazy chart after hydration', state.chart > 0, state.chart);
      record('home removes the loading fallback', !state.loadingFallback);
    }
  }

  // ── Layout stability between prerender and hydration ─────────────────────
  if (staticLayout && hydratedLayout) {
    record(
      'home: header and heading do not move during hydration',
      Math.abs(staticLayout.header.top - hydratedLayout.header.top) <= 2 &&
        Math.abs(staticLayout.h1.top - hydratedLayout.h1.top) <= 2,
      `header ${staticLayout.header.top}→${hydratedLayout.header.top}, h1 ${staticLayout.h1.top}→${hydratedLayout.h1.top}`,
    );
    record(
      'home: everything above the chart stays put during hydration',
      Math.abs(staticLayout.demo.top - hydratedLayout.demo.top) <= 2,
      `demo top ${staticLayout.demo.top}→${hydratedLayout.demo.top}`,
    );
    record(
      'home: the chart region keeps its prerendered height',
      Math.abs(hydratedLayout.demo.height - staticLayout.demo.height) <= 1,
      `demo height ${staticLayout.demo.height}→${hydratedLayout.demo.height} (skeleton → live chart)`,
    );
    record(
      'home: cumulative layout shift stays in the good range',
      cumulativeLayoutShift < 0.1,
      cumulativeLayoutShift.toFixed(4),
    );
  }

  // ── Client-side navigation between marketing pages ───────────────────────
  await goto('/');
  await clientNavigate('/industries');
  await waitFor(`document.title === 'Freight & E-commerce Reconciliation | Marginovia'`, 12000);
  let state = await snapshot();
  record('client nav: industries heading renders', state.h1.includes('Built for your business'), state.h1);
  record('client nav: marketing title updates', state.title === 'Freight & E-commerce Reconciliation | Marginovia', state.title);
  record(
    'client nav: canonical updates with the route',
    state.canonical === 'https://marginovia.com/industries',
    state.canonical,
  );
  record('client nav: og:url follows the canonical', state.ogUrl === 'https://marginovia.com/industries', state.ogUrl);
  record('client nav: still one h1 after route change', state.h1Count === 1, state.h1Count);

  // Home's chart is imported from an effect rather than React.lazy; make sure
  // it still mounts when the user returns to home without a full reload.
  await clientNavigate('/#demo');
  const chartAfterClientNav = await waitFor(
    `document.querySelectorAll('.recharts-wrapper').length > 0`,
    20000,
  );
  state = await snapshot();
  record('client nav: returning home renders the chart again', chartAfterClientNav, state.chart);
  record('client nav: home keeps one h1 after returning', state.h1Count === 1, state.h1Count);
  await clientNavigate('/industries');
  await waitFor(`document.title === 'Freight & E-commerce Reconciliation | Marginovia'`, 12000);

  // ── Marketing → private workspace ────────────────────────────────────────
  await clientNavigate('/app');
  await waitFor(`document.title === 'Marginovia workspace'`, 12000);
  state = await snapshot();
  record('client nav: private shell title replaces marketing title', state.title === 'Marginovia workspace', state.title);
  record('client nav: private shell removes the canonical', state.canonical === null, state.canonical);
  record('client nav: private shell is noindex', (state.robots ?? '').includes('noindex'), state.robots);
  record(
    'client nav: private shell shows no marketing headline',
    !/(Every rupee, reconciled|Built for your business|Privacy Policy|Terms of Service)/.test(state.text),
    state.text.slice(0, 120).replace(/\s+/g, ' '),
  );
  record('client nav: private shell removes all social tags', state.ogCount === 0, state.ogCount);

  // ── Browser history ──────────────────────────────────────────────────────
  await evaluate('history.back(); true');
  await waitFor(`document.title === 'Freight & E-commerce Reconciliation | Marginovia'`, 12000);
  state = await snapshot();
  record(
    'history back: returns to the industries document metadata',
    state.title === 'Freight & E-commerce Reconciliation | Marginovia' &&
      state.canonical === 'https://marginovia.com/industries',
    `${state.title} / ${state.canonical}`,
  );

  await evaluate('history.forward(); true');
  await waitFor(`document.title === 'Marginovia workspace'`, 12000);
  state = await snapshot();
  record(
    'history forward: returns to the private shell metadata',
    state.title === 'Marginovia workspace' && state.canonical === null,
    `${state.title} / ${state.canonical}`,
  );

  // ── Unknown public path on the client ────────────────────────────────────
  await clientNavigate('/this-page-does-not-exist-xyz');
  await waitFor(`document.querySelector('h1')?.textContent.includes('We could not find that page')`, 12000);
  state = await snapshot();
  record('unknown path: renders the existing NotFoundPage', state.h1Count === 1 && state.h1.includes('We could not find that page'), state.h1);
  record('unknown path: is noindex and canonical-free', state.canonical === null && (state.robots ?? '').includes('noindex'), state.robots);
  record('unknown path: shows no financial tables', state.tables === 0, state.tables);

  // ── Unknown workspace path on the client ─────────────────────────────────
  await clientNavigate('/app/nonexistent-test');
  const sawWorkspaceNotFound = await waitFor(
    `document.querySelector('h1')?.textContent.includes('We could not find that page')`,
    20000,
  );
  state = await snapshot();
  record('invalid workspace path: renders the existing NotFoundPage', sawWorkspaceNotFound && state.h1Count === 1, state.h1);
  record('invalid workspace path: is canonical-free', state.canonical === null, state.canonical);

  // ── Direct load of the private shell ─────────────────────────────────────
  await goto('/app/upload');
  const mounted = await waitFor(`document.getElementById('root')?.childElementCount > 0`, 25000);
  state = await snapshot();
  record('direct load: private shell mounts its client content', mounted, state.rootChildren);
  record('direct load: private title is applied', state.title === 'Marginovia workspace', state.title);
  record('direct load: private shell is noindex', (state.robots ?? '').includes('noindex'), state.robots);
  record('direct load: private shell keeps no canonical', state.canonical === null, state.canonical);
  record('direct load: private shell shows no marketing headline', !state.h1.includes('Every rupee'), state.h1);

  // ── Direct 404 for an unknown workspace path ─────────────────────────────
  await goto('/app/nonexistent-test?direct=1');
  state = await snapshot();
  record(
    'direct load: unknown workspace path serves the branded 404 document',
    state.title === 'Page not found — Marginovia' && state.h1.includes('We could not find that page'),
    `${state.title} / ${state.h1}`,
  );
  record('direct load: 404 document exposes no canonical', state.canonical === null, state.canonical);

  // ── Hydration and runtime errors ─────────────────────────────────────────
  const hydrationProblems = [...consoleMessages, ...pageExceptions].filter((line) =>
    /Hydration failed|Minified React error|did not match|server rendered|client-side/i.test(line),
  );
  for (const line of hydrationProblems) {
    record('no hydration mismatch or recoverable error logged', false, line.trim().slice(0, 300));
  }
  if (hydrationProblems.length === 0) {
    record('no hydration mismatch or recoverable error logged', true);
  }
}

try {
  await main();
} catch (error) {
  record('browser harness completed', false, error?.stack ?? String(error));
} finally {
  child.kill();
  await rm(profile, { recursive: true, force: true }).catch(() => undefined);
}

for (const result of results) {
  console.log(`${result.passed ? 'PASS' : 'FAIL'}  ${result.name}${result.detail ? ` (${result.detail})` : ''}`);
}

const failures = results.filter((result) => !result.passed).length;
console.log(`\n${results.length - failures}/${results.length} browser checks passed.`);
if (failures > 0) process.exitCode = 1;
