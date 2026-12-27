#!/usr/bin/env node
/**
 * Local-only cold-load performance comparison across en / ur / urr.
 *
 * 3 sequential cold loads per locale (9 total), each in a fresh Chrome profile,
 * cache disabled, 390x844 @ DPR 2, 4x CPU slowdown, 150 ms latency,
 * 1.6 Mbps down / 0.75 Mbps up, external HTTPS blocked.
 * Reports FCP, LCP, load, longest task, CLS, overflow, transferred bytes,
 * DOM nodes, computed font family and document.fonts.ready duration.
 */
import { writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { RESULTS, launchChrome, sleep, withServer, writeResult } from './lib/cdp.mjs';

const LOCALES = [
  { code: 'en', path: '/', lang: 'en', dir: 'ltr' },
  { code: 'ur', path: '/ur', lang: 'ur-PK', dir: 'rtl' },
  { code: 'urr', path: '/urr', lang: 'ur-Latn-PK', dir: 'ltr' },
];
const RUNS_PER_LOCALE = 3;
const THRESHOLDS = { fcpMs: 4000, lcpMs: 6000, loadMs: 8000, longestTaskMs: 1500, cls: 0.1, overflowPx: 1, domNodes: 4000, totalBytes: 2_000_000 };

const INSTRUMENTATION = `
  window.__cls = 0;
  window.__longTasks = [];
  window.__fcp = 0;
  window.__lcp = 0;
  try {
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  } catch (e) {}
  try {
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) window.__longTasks.push(e.duration);
    }).observe({ type: 'longtask', buffered: true });
  } catch (e) {}
  try {
    new PerformanceObserver(list => {
      for (const e of list.getEntries()) if (e.name === 'first-contentful-paint') window.__fcp = e.startTime;
    }).observe({ type: 'paint', buffered: true });
  } catch (e) {}
  try {
    new PerformanceObserver(list => {
      const entries = list.getEntries();
      if (entries.length) window.__lcp = entries[entries.length - 1].startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch (e) {}
`;

const COLLECT = `(() => {
  const nav = performance.getEntriesByType('navigation')[0];
  const resources = performance.getEntriesByType('resource');
  const docBytes = nav ? (nav.transferSize || nav.encodedBodySize || 0) : 0;
  const resourceBytes = resources.reduce((sum, e) => sum + (e.transferSize || e.encodedBodySize || 0), 0);
  const fontResources = resources.filter(e => /\\.(woff2?|ttf|otf)($|\\?)/.test(e.name));
  const h1 = document.querySelector('h1');
  return {
    fcpMs: Math.round(window.__fcp || performance.getEntriesByName('first-contentful-paint')[0]?.startTime || 0),
    lcpMs: Math.round(window.__lcp || 0),
    loadMs: Math.round(nav?.loadEventEnd || 0),
    domContentLoadedMs: Math.round(nav?.domContentLoadedEventEnd || 0),
    longestTaskMs: Math.round(Math.max(0, ...window.__longTasks)),
    longTaskCount: window.__longTasks.length,
    cls: Number(window.__cls.toFixed(4)),
    overflowPx: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    documentBytes: docBytes,
    resourceBytes,
    totalBytes: docBytes + resourceBytes,
    domNodes: document.querySelectorAll('*').length,
    fontFamily: getComputedStyle(document.body).fontFamily,
    headingFontFamily: h1 ? getComputedStyle(h1).fontFamily : '',
    fontRequests: fontResources.length,
    fontLoadDurationMs: fontResources.length
      ? Math.round(Math.max(...fontResources.map(e => e.responseEnd - e.startTime)))
      : 0,
    fontReadyMs: Math.round(window.__fontReadyAt || 0),
    lang: document.documentElement.lang,
    dir: document.documentElement.dir,
  };
})()`;

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

function renderMarkdown(report) {
  const lines = [
    '# R4-04 Local performance comparison',
    '',
    'Cold loads: 3 sequential runs per locale, fresh Chrome profile each run, cache disabled,',
    '390x844 @ DPR 2, 4x CPU slowdown, 150 ms latency, 1.6 Mbps down / 0.75 Mbps up, external HTTPS blocked.',
    '',
    '| Locale | Runs | FCP (ms) | LCP (ms) | Load (ms) | Longest task (ms) | CLS | Total bytes | DOM nodes | Font (body) | Font ready (ms) |',
    '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | ---: |',
  ];
  for (const summary of report.summaries) {
    lines.push(`| ${summary.locale} | ${summary.runs} | ${summary.median.fcpMs} | ${summary.median.lcpMs} | ${summary.median.loadMs} | ${summary.median.longestTaskMs} | ${summary.median.cls} | ${summary.median.totalBytes} | ${summary.median.domNodes} | ${summary.fontFamily} | ${summary.median.fontReadyMs} |`);
  }
  lines.push('', 'Thresholds: FCP < 4000 ms, LCP < 6000 ms, load < 8000 ms, longest task < 1500 ms, CLS < 0.1, overflow <= 1 px, DOM nodes <= 4000, transfer <= 2 MB.', '');
  lines.push(`Checks: ${report.passed} passed, ${report.failed} failed.`, '');
  return lines.join('\n');
}

export async function runPerformanceCompare() {
  const desktop = process.argv.includes('--desktop');
  const previous = process.argv.includes('--previous-header');
  const output = previous ? 'performance-previous' : desktop ? 'performance-desktop' : 'performance';
  const serve = previous ? work => work({base:'http://127.0.0.1:5194'}) : withServer;
  const checks = [];
  const add = (name, pass, detail = '') => checks.push({ name, pass: Boolean(pass), detail });
  const runs = [];

  await serve(async ({ base }) => {
    if (previous) {
      const html = await (await fetch(base)).text();
      if (!/<footer[^>]*>[\s\S]*?data-locale-ui="theme-toggle"/.test(html)) {
        throw new Error('Expected the preserved R4-04 footer controls on port 5194');
      }
    }
    for (const locale of LOCALES) {
      for (let run = 1; run <= RUNS_PER_LOCALE; run += 1) {
        const chrome = await launchChrome();
        try {
          const { send, evaluate, navigate } = chrome;
          await send('Emulation.setDeviceMetricsOverride', {
            width: desktop ? 1280 : 390, height: desktop ? 900 : 844, deviceScaleFactor: desktop ? 1 : 2, mobile: !desktop,
          });
          await send('Emulation.setCPUThrottlingRate', { rate: 4 });
          await send('Network.setCacheDisabled', { cacheDisabled: true });
          await send('Network.setBlockedURLs', { urls: ['https://*'] });
          await send('Network.emulateNetworkConditions', {
            offline: false,
            latency: 150,
            downloadThroughput: Math.round(1.6 * 1024 * 1024 / 8),
            uploadThroughput: Math.round(0.75 * 1024 * 1024 / 8),
          });
          await send('Page.addScriptToEvaluateOnNewDocument', {
            source: `${INSTRUMENTATION}
              document.fonts.ready.then(() => { window.__fontReadyAt = performance.now(); });`,
          });
          await navigate(`${base}${locale.path}`);
          await sleep(1800);
          const metrics = await evaluate(COLLECT);
          runs.push({ locale: locale.code, run, path: locale.path, ...metrics });
        } finally {
          await chrome.close();
        }
      }
    }
  });

  const summaries = LOCALES.map((locale) => {
    const rows = runs.filter((item) => item.locale === locale.code);
    const keys = ['fcpMs', 'lcpMs', 'loadMs', 'longestTaskMs', 'cls', 'totalBytes', 'documentBytes', 'resourceBytes', 'domNodes', 'fontReadyMs', 'overflowPx'];
    const medianValues = Object.fromEntries(keys.map((key) => [key, median(rows.map((row) => row[key]))]));
    return {
      locale: locale.code,
      path: locale.path,
      runs: rows.length,
      median: medianValues,
      perRun: rows,
      fontFamily: rows[0]?.fontFamily ?? '',
      headingFontFamily: rows[0]?.headingFontFamily ?? '',
    };
  });

  for (const summary of summaries) {
    const m = summary.median;
    const label = summary.locale;
    add(`${label} FCP < ${THRESHOLDS.fcpMs} ms`, m.fcpMs > 0 && m.fcpMs < THRESHOLDS.fcpMs, `${m.fcpMs} ms`);
    add(`${label} LCP < ${THRESHOLDS.lcpMs} ms`, m.lcpMs > 0 && m.lcpMs < THRESHOLDS.lcpMs, `${m.lcpMs} ms`);
    add(`${label} load < ${THRESHOLDS.loadMs} ms`, m.loadMs > 0 && m.loadMs < THRESHOLDS.loadMs, `${m.loadMs} ms`);
    add(`${label} longest task < ${THRESHOLDS.longestTaskMs} ms`, m.longestTaskMs < THRESHOLDS.longestTaskMs, `${m.longestTaskMs} ms`);
    add(`${label} CLS < ${THRESHOLDS.cls}`, m.cls < THRESHOLDS.cls, String(m.cls));
    add(`${label} no horizontal overflow`, m.overflowPx <= THRESHOLDS.overflowPx, `${m.overflowPx} px`);
    add(`${label} DOM nodes <= ${THRESHOLDS.domNodes}`, m.domNodes <= THRESHOLDS.domNodes, String(m.domNodes));
    add(`${label} transfer <= ${THRESHOLDS.totalBytes} bytes`, m.totalBytes <= THRESHOLDS.totalBytes, `${m.totalBytes} bytes`);
    add(`${label} zero external font downloads`,
      summary.perRun.every((row) => row.fontRequests === 0),
      `requests=${summary.perRun.map((r) => r.fontRequests).join(',')}`);
    add(`${label} locale attributes`,
      summary.perRun.every((row) => row.lang === LOCALES.find((l) => l.code === summary.locale).lang &&
        row.dir === LOCALES.find((l) => l.code === summary.locale).dir),
      `${summary.perRun[0]?.lang}/${summary.perRun[0]?.dir}`);
  }

  const passed = checks.filter((item) => item.pass).length;
  const failed = checks.filter((item) => !item.pass).length;
  const report = {
    passed, failed,
    conditions: {
      runsPerLocale: RUNS_PER_LOCALE,
      viewport: desktop ? '1280x900 @ DPR 1 (desktop)' : '390x844 @ DPR 2 (mobile)',
      cpuThrottling: 4,
      latencyMs: 150,
      downloadMbps: 1.6,
      uploadMbps: 0.75,
      cacheDisabled: true,
      externalHttpsBlocked: true,
      freshProfilePerRun: true,
    },
    thresholds: THRESHOLDS,
    summaries,
    checks,
  };
  await writeResult(output + '.json', report);
  await writeFile(join(RESULTS, output + '.md'), renderMarkdown(report).replace('390x844 @ DPR 2', desktop ? '1280x900 @ DPR 1' : '390x844 @ DPR 2'), 'utf8');
  console.log(`performance-compare: ${passed} passed, ${failed} failed (9 cold loads)`);
  if (failed) console.log(checks.filter((c) => !c.pass).map((c) => `- ${c.name}: ${c.detail}`).join('\n'));
  if (failed) process.exitCode = 1;
  return { passed, failed };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await runPerformanceCompare();
}
