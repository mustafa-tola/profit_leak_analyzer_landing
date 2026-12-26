#!/usr/bin/env node
/**
 * R4-02 localization foundation checks.
 *
 * Verifies document language/direction, the language selector, preference
 * persistence, keyboard access, responsive layout, and RTL rendering using a
 * test-only fixture injected at runtime (never shipped in dist/).
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { MIME_TYPES, resolveRequest } from './lib/vercel-static-server.mjs';
import { localeBootScript } from './lib/locale-boot.mjs';

const websiteRoot = process.cwd();
const distRoot = resolve(websiteRoot, 'dist');
const origin = 'http://localhost:5173';
const vercelConfig = JSON.parse(await readFile(join(websiteRoot, 'vercel.json'), 'utf8'));

const results = [];
function check(name, condition, detail = '') {
  results.push({ name, passed: Boolean(condition), detail });
}

// ── Static document invariants ─────────────────────────────────────────────
const APPROVED_MAIN_SHA256 = {
  'index.html': '3d78b32d739f',
  'industries.html': '48eca596097c',
  'privacy.html': '62a8eed82c48',
  'terms.html': '96fa7035f38c',
};

function mainVisibleText(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
  const text = main
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(?:nbsp|amp|quot|#39|middot|rarr);/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text;
}

const expectedBoot = localeBootScript({ en: { lang: 'en', dir: 'ltr' } });
for (const file of ['index.html', 'industries.html', 'privacy.html', 'terms.html', 'app.html', 'demo.html']) {
  const html = await readFile(join(distRoot, file), 'utf8');
  check(`${file} declares en / ltr`, html.includes('<html lang="en" dir="ltr">'));
  check(`${file} applies only published locales before hydration`, html.includes(expectedBoot));
}
for (const file of ['index.html', 'industries.html', 'privacy.html', 'terms.html']) {
  const html = await readFile(join(distRoot, file), 'utf8');
  const hash = createHash('sha256').update(mainVisibleText(html)).digest('hex').slice(0, 12);
  check(
    `${file} keeps approved English <main> text unchanged`,
    hash === APPROVED_MAIN_SHA256[file],
    hash,
  );
  const alternates = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  check(
    `${file} publishes only x-default and en alternates`,
    alternates.length === 2 &&
      alternates[0][1] === 'x-default' &&
      alternates[1][1] === 'en' &&
      !alternates.some((match) => /\/ur\/|\/sd\/|\/pa\/|\/ps\/|\/br\//.test(match[2])),
    alternates.map((match) => `${match[1]}=${match[2]}`).join(', '),
  );
}
for (const file of ['app.html', 'demo.html']) {
  const html = await readFile(join(distRoot, file), 'utf8');
  check(`${file} has no hreflang alternates`, !html.includes('rel="alternate"'));
}
check(
  'index.html boot script matches prerender boot script',
  (await readFile(join(websiteRoot, 'index.html'), 'utf8')).includes(expectedBoot),
);
check(
  'boot script guards inherited object keys',
  expectedBoot.includes('Object.prototype.hasOwnProperty.call(m,v)'),
);

// ── Headless Chrome runtime checks ─────────────────────────────────────────
const chromeCandidates = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const chrome = chromeCandidates.find((candidate) => existsSync(candidate));
if (!chrome) throw new Error('No Chrome/Edge binary found. Set CHROME_PATH to run localization checks.');

const profile = await mkdtemp(join(tmpdir(), 'marginovia-l10n-'));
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
const deadline = Date.now() + 25000;
while (!socketUrl && Date.now() < deadline && child.exitCode === null) await sleep(100);
if (!socketUrl) throw new Error(`Chrome did not expose a DevTools socket.\n${chromeStderr.slice(-2000)}`);

const socket = new WebSocket(socketUrl);
await new Promise((done, fail) => {
  socket.onopen = done;
  socket.onerror = fail;
});
let nextId = 0;
const pending = new Map();
const listeners = new Map();
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id) {
    const task = pending.get(message.id);
    if (!task) return;
    pending.delete(message.id);
    if (message.error) task.reject(new Error(JSON.stringify(message.error)));
    else task.resolve(message.result);
    return;
  }
  for (const listener of listeners.get(message.method) ?? []) listener(message.params, message.sessionId);
};
const send = (method, params = {}, sessionId) =>
  new Promise((resolvePromise, reject) => {
    const id = ++nextId;
    pending.set(id, { resolve: resolvePromise, reject });
    socket.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
  });
const on = (method, listener) => listeners.set(method, [...(listeners.get(method) ?? []), listener]);

try {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const s = (method, params) => send(method, params, sessionId);

  on('Fetch.requestPaused', async (params, eventSession) => {
    if (eventSession !== sessionId) return;
    const url = new URL(params.request.url);
    if (url.origin !== origin) {
      await s('Fetch.failRequest', { requestId: params.requestId, errorReason: 'Aborted' }).catch(() => undefined);
      return;
    }
    const resolved = await resolveRequest(vercelConfig, distRoot, decodeURIComponent(url.pathname));
    const file = resolved.type === 'file' ? resolved.file : join(distRoot, '404.html');
    const body = await readFile(file);
    await s('Fetch.fulfillRequest', {
      requestId: params.requestId,
      responseCode: resolved.type === 'file' ? 200 : 404,
      responseHeaders: [
        { name: 'Content-Type', value: MIME_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream' },
        { name: 'Cache-Control', value: 'no-store' },
      ],
      body: body.toString('base64'),
    }).catch(() => undefined);
  });

  await s('Page.enable');
  await s('Runtime.enable');
  await s('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  const loaders = [];
  on('Page.loadEventFired', (_params, eventSession) => {
    if (eventSession !== sessionId) return;
    for (const done of loaders.splice(0)) done();
  });
  const evaluate = async (expression) => {
    const result = await s('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.exception?.description ?? result.exceptionDetails.text);
    }
    return result.result.value;
  };
  const navigate = async (route = '/') => {
    const loaded = new Promise((done) => loaders.push(done));
    await s('Page.navigate', { url: `${origin}${route}` });
    await loaded;
    await sleep(300);
  };

  const viewports = [390, 768, 1280];
  for (const width of viewports) {
    await s('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: width < 768,
    });
    await navigate('/');
    const state = await evaluate(`(() => {
      const select = document.querySelector('[data-locale-ui="language"]');
      const label = document.querySelector('label[for="language-select"]');
      const options = [...(select?.options ?? [])];
      const help = document.querySelector('#language-help');
      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      return {
        lang: document.documentElement.lang,
        dir: document.documentElement.dir,
        selectValue: select?.value,
        selectVisible: select ? select.getBoundingClientRect().width > 0 : false,
        labelText: label?.textContent.trim(),
        helpText: help?.textContent.trim(),
        describedBy: select?.getAttribute('aria-describedby'),
        optionCount: options.length,
        enabled: options.filter(o => !o.disabled).map(o => o.value),
        overflow,
      };
    })()`);
    check(`@${width}: document is en / ltr`, state.lang === 'en' && state.dir === 'ltr', `${state.lang}/${state.dir}`);
    check(
      `@${width}: labelled selector with seven languages, only English enabled`,
      state.selectVisible &&
        state.labelText === 'Language' &&
        state.describedBy === 'language-help' &&
        state.helpText === 'More languages coming soon.' &&
        state.optionCount === 7 &&
        JSON.stringify(state.enabled) === '["en"]' &&
        state.selectValue === 'en',
      JSON.stringify(state),
    );
    check(`@${width}: no horizontal overflow`, state.overflow <= 1, `${state.overflow}px`);
  }

  // Keyboard access at desktop width
  await s('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 1, mobile: false });
  await navigate('/');
  const keyboard = await evaluate(`(() => {
    const select = document.querySelector('[data-locale-ui="language"]');
    select.focus();
    window.__localeChangeEvents = 0;
    select.addEventListener('change', () => { window.__localeChangeEvents++; });
    return {
      focused: document.activeElement === select,
      outline: getComputedStyle(select).outlineStyle,
      value: select.value,
    };
  })()`);
  await s('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
  await s('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
  await sleep(100);
  const afterArrow = await evaluate(`({
    value: document.querySelector('[data-locale-ui="language"]').value,
    changes: window.__localeChangeEvents,
    stored: localStorage.getItem('marginovia.locale'),
  })`);
  check(
    'keyboard focus reaches selector with visible focus and cannot select unapproved languages',
    keyboard.focused && keyboard.outline !== 'none' && keyboard.value === 'en' &&
      afterArrow.value === 'en' && afterArrow.changes === 0,
    JSON.stringify({ ...keyboard, ...afterArrow }),
  );

  // Preference persistence and gate against unapproved/stale stored values
  const readLocaleState = () =>
    evaluate(`(() => ({
      lang: document.documentElement.lang,
      dir: document.documentElement.dir,
      value: document.querySelector('[data-locale-ui="language"]')?.value,
      stored: localStorage.getItem('marginovia.locale'),
    }))()`);
  const persistence = {};
  for (const [kind, stored] of [
    ['unapproved', 'ur'],
    ['invalid', 'xx-invalid'],
    ['prototype constructor', 'constructor'],
    ['prototype toString', 'toString'],
    ['prototype __proto__', '__proto__'],
    ['approved', 'en'],
  ]) {
    await evaluate(`localStorage.setItem('marginovia.locale', ${JSON.stringify(stored)})`);
    await navigate('/');
    persistence[kind] = await readLocaleState();
    check(
      `persistence (${kind}): resolves to approved English`,
      persistence[kind].lang === 'en' &&
        persistence[kind].dir === 'ltr' &&
        persistence[kind].value === 'en',
      JSON.stringify(persistence[kind]),
    );
  }
  check('approved preference is saved', persistence.approved.stored === 'en');

  // RTL layout with a test-only fixture injected in the browser (never shipped)
  for (const width of viewports) {
    await s('Emulation.setDeviceMetricsOverride', {
      width,
      height: 900,
      deviceScaleFactor: 1,
      mobile: width < 768,
    });
    const rtl = await evaluate(`(() => {
      document.documentElement.lang = 'ur-PK';
      document.documentElement.dir = 'rtl';
      const main = document.querySelector('main') || document.body;
      main.innerHTML = '<section class="card p-5"><h1>مثال: رقم Meaning</h1>' +
        '<p>طریقہ: <span class="money" data-locale-token="financial">PKR 3,500</span> — ' +
        '<span data-locale-token="financial">SAMPLE-ORD-204</span></p>' +
        '<div class="table-wrap"><table class="table"><thead><tr><th>نام</th><th>رقم</th></tr></thead>' +
        '<tbody><tr><td>نمونہ</td><td class="money">PKR 12,460</td></tr></tbody></table></div>' +
        '<select class="form-select w-full" aria-label="ٹیسٹ"><option>انتخاب</option></select></section>';
      const token = main.querySelector('[data-locale-token="financial"]');
      const table = main.querySelector('.table');
      const select = main.querySelector('.form-select');
      return {
        direction: getComputedStyle(document.documentElement).direction,
        // Once .table switches to text-start, computed text-align may report
        // 'start' instead of 'right' in RTL; both are correct.
        tableAlign: getComputedStyle(table).textAlign,
        tokenDirection: getComputedStyle(token).direction,
        selectBackgroundPosition: getComputedStyle(select).backgroundPosition,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    })()`);
    check(
      `@${width}: RTL test content mirrors layout and isolates financial tokens`,
      rtl.direction === 'rtl' &&
        (rtl.tableAlign === 'start' || rtl.tableAlign === 'right') &&
        rtl.tokenDirection === 'ltr' &&
        rtl.selectBackgroundPosition === '12px 50%' &&
        rtl.overflow <= 1,
      JSON.stringify(rtl),
    );
  }
} finally {
  child.kill();
  await rm(profile, { recursive: true, force: true }).catch(() => undefined);
}

const failed = results.filter((result) => !result.passed);
for (const result of results) {
  console.log(`${result.passed ? 'PASS' : 'FAIL'}  ${result.name}${result.detail ? ` (${result.detail})` : ''}`);
}
console.log(`\n${results.length - failed.length}/${results.length} localization foundation checks passed.`);
if (failed.length > 0) process.exitCode = 1;
