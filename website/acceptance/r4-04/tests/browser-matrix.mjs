#!/usr/bin/env node
/**
 * Headless Chrome CDP browser matrix for R4-04.
 *
 * 3 locales x 4 public routes x 3 widths x 2 themes, plus the shared /demo
 * and /missing per locale, 78 viewport screenshots, raw-HTML
 * first-paint RTL assertions and a JS-disabled prerendered RTL check.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  ROOT, SCREENSHOTS, launchChrome, sleep, withServer, writeResult,
} from './lib/cdp.mjs';

const ORIGIN = 'https://marginovia.com';
const LOCALES = [
  { code: 'en', prefix: '', lang: 'en', dir: 'ltr', metaIndex: null },
  { code: 'ur', prefix: '/ur', lang: 'ur-PK', dir: 'rtl', metaIndex: 0 },
  { code: 'urr', prefix: '/urr', lang: 'ur-Latn-PK', dir: 'ltr', metaIndex: 1 },
];
const ROUTES = [
  { path: '/', headingKey: 'brand.heroHeading', enHeading: 'See what was paid, what is missing, and why.' },
  { path: '/industries', headingKey: 'industries.intro.title', enHeading: 'Built for your business' },
  { path: '/privacy', headingKey: 'legal.documents.privacy.title', enHeading: 'Privacy Policy' },
  { path: '/terms', headingKey: 'legal.documents.terms.title', enHeading: 'Terms of Service' },
];
const WIDTHS = [
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 900 },
];
const THEMES = ['light', 'dark'];
const DEMO_AMOUNTS = ['PKR 3,520,640', 'PKR 2,846,300', 'PKR 674,340', 'PKR 38,240'];
const ENGLISH_LEAKS = [
  'Weight surcharge without weight evidence',
  'Settlement delay',
  'Payout variance',
  'Unexpected return fee',
  'Unsupported surcharge',
  'Prices are in PKR. New accounts are by invitation.',
];

const reviewMetadata = JSON.parse(await readFile(join(ROOT, 'review', 'metadata.json'), 'utf8'));
const drafts = {
  ur: JSON.parse(await readFile(join(ROOT, 'review', 'ur.json'), 'utf8')),
  urr: JSON.parse(await readFile(join(ROOT, 'review', 'urr.json'), 'utf8')),
};

const DOM_STATE = `(() => {
  const root = document.documentElement;
  const h = document.querySelector('h1');
  const visible = [...document.querySelectorAll('h1,h2,h3,p,button,a,th,td,summary,label,span')]
    .filter(el => el.clientWidth && el.innerText.trim() && !el.matches('.sr-only'));
  const clips = visible
    .filter(el => el.scrollWidth > el.clientWidth + 2 ||
      (el.scrollHeight > el.clientHeight + 3 && getComputedStyle(el).overflowY === 'hidden'))
    .map(el => [el.tagName, el.innerText.slice(0, 50), el.clientWidth, el.scrollWidth]);
  return {
    lang: root.lang,
    dir: root.dir,
    computedDir: getComputedStyle(root).direction,
    heading: h ? h.innerText.trim() : '',
    align: h ? getComputedStyle(h).textAlign : '',
    title: document.title,
    canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href') ?? '',
    hreflangs: [...document.querySelectorAll('link[rel="alternate"][hreflang]')]
      .map(el => el.getAttribute('hreflang') + '=' + el.getAttribute('href')),
    robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '',
    overflow: Math.max(0, root.scrollWidth - root.clientWidth),
    clips,
    minPx: visible.length ? Math.min(...visible.map(el => parseFloat(getComputedStyle(el).fontSize))) : 0,
    bodyFont: getComputedStyle(document.body).fontFamily,
    headingFont: h ? getComputedStyle(h).fontFamily : '',
    mainFont: getComputedStyle(document.querySelector('main') || document.body).fontFamily,
    cls: Number((window.__cls || 0).toFixed(4)),
    dark: root.classList.contains('dark'),
    summary: document.querySelector('#sample-summary')?.innerText ?? '',
    innerText: document.body.innerText,
    demoAmountCells: [...document.querySelectorAll('#demo tbody td')].map(el => el.innerText.trim()),
  };
})()`;

function localizedPath(locale, route) {
  return locale === 'en' ? route : `${locale.prefix}${route === '/' ? '' : route}` || '/';
}

const ENGLISH_TITLES = {
  '/': 'Financial Reconciliation & Profit Leak Detection | Marginovia',
  '/industries': 'Freight & E-commerce Reconciliation | Marginovia',
  '/privacy': 'Privacy Policy | Marginovia',
  '/terms': 'Terms of Service | Marginovia',
  '/demo': 'Sample reconciliation report — Marginovia',
  '/missing': 'Page not found — Marginovia',
};

function expectedTitle(locale, route) {
  if (locale.metaIndex !== null) {
    if (route === '/missing') return reviewMetadata['404.title'][locale.metaIndex];
    if (route === '/demo') return reviewMetadata['/demo.title'][locale.metaIndex];
    return reviewMetadata[`${route}.title`][locale.metaIndex];
  }
  return ENGLISH_TITLES[route];
}

function expectedHeading(locale, route) {
  const item = ROUTES.find((r) => r.path === route);
  if (item) return locale.metaIndex === null ? item.enHeading : drafts[locale.code][item.headingKey];
  if (route === '/demo') return locale.metaIndex === null ? 'Sample reconciliation report' : drafts[locale.code]['demo.title'];
  return locale.metaIndex === null ? 'We could not find that page' : drafts[locale.code]['notFound.title'];
}

export async function runBrowserMatrix() {
  const checks = [];
  const records = [];
  const add = (name, pass, detail = '') => checks.push({ name, pass: Boolean(pass), detail });
  await mkdir(SCREENSHOTS, { recursive: true });

  await withServer(async ({ base }) => {
    const chrome = await launchChrome();
    try {
      const { send, evaluate, navigate, cdp } = chrome;
      await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
      await send('Page.addScriptToEvaluateOnNewDocument', {
        source: `window.__cls = 0;
          try { new PerformanceObserver(list => {
            for (const e of list.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
          }).observe({ type: 'layout-shift', buffered: true }); } catch (e) {}`,
      });

      const waitReady = async (label = '') => {
        for (let i = 0; i < 60; i += 1) {
          const ready = await evaluate(
            "Boolean(document.querySelector('#root h1')) && document.readyState === 'complete'",
          );
          if (ready) return;
          await sleep(100);
        }
        const diag = await evaluate(
          '({url:location.href,ready:document.readyState,h1:document.querySelector("h1")?.innerText,root:document.getElementById("root")?.innerHTML.slice(0,120)})',
        );
        throw new Error(`Page did not render an h1 in time (${label}): ${JSON.stringify(diag)}`);
      };

      const recordCase = async ({ locale, route, width, theme, url, noindex, screenshot }) => {
        const state = await evaluate(DOM_STATE);
        const expectedH1 = expectedHeading(locale, route);
        const expectedCanonical = noindex ? '' : `${ORIGIN}${localizedPath(locale, route)}`;
        const expectedHreflangs = noindex ? [] : [
          `x-default=${ORIGIN}${route}`,
          `en=${ORIGIN}${route}`,
          `ur-PK=${ORIGIN}/ur${route === '/' ? '' : route}`,
          `ur-Latn-PK=${ORIGIN}/urr${route === '/' ? '' : route}`,
        ];
        const leaks = locale.metaIndex === null
          ? []
          : ENGLISH_LEAKS.filter((text) => state.innerText.includes(text));
        const label = `${locale.code} ${url} ${theme} @${width}`;
        const results = {
          langDir: state.lang === locale.lang && state.dir === locale.dir && state.computedDir === locale.dir,
          heading: state.heading.includes(expectedH1),
          title: state.title === expectedTitle(locale, route),
          align: state.align === 'start',
          metadata: state.canonical === expectedCanonical &&
            JSON.stringify(state.hreflangs) === JSON.stringify(expectedHreflangs) &&
            state.robots === (noindex ? 'noindex, nofollow' : 'index, follow'),
          overflow: state.overflow <= 1,
          clips: state.clips.length === 0,
          minFont: state.minPx >= 12,
          fontFamily: locale.code !== 'ur' ||
            (/Noto Naskh Arabic/.test(state.bodyFont) && /Noto Naskh Arabic/.test(state.headingFont)),
          cls: noindex || state.cls < 0.1,
          theme: state.dark === (theme === 'dark'),
          untranslatedEnglish: leaks.length === 0,
        };
        for (const [key, pass] of Object.entries(results)) {
          add(`${label} ${key}`, pass, key === 'clips' ? JSON.stringify(state.clips.slice(0, 2))
            : key === 'untranslatedEnglish' ? leaks.join(' | ')
            : key === 'minFont' ? `min=${state.minPx}px`
            : key === 'cls' ? `cls=${state.cls}`
            : key === 'fontFamily' ? `body=${state.bodyFont}; h1=${state.headingFont}; main=${state.mainFont}`
            : key === 'heading' ? `expected="${expectedH1}" got="${state.heading.slice(0, 60)}"`
            : key === 'title' ? `expected="${expectedTitle(locale, route)}" got="${state.title}"`
            : '');
        }
        const row = {
          locale: locale.code, route, width, theme, url, noindex,
          expectedHeading: expectedH1, ...state,
          leaks, results,
        };
        delete row.innerText;
        records.push(row);
        if (screenshot) {
          const { data } = await send('Page.captureScreenshot', {
            format: 'png',
            captureBeyondViewport: false,
            fromSurface: true,
          });
          const name = `${locale.code}-${route === '/' ? 'home' : route.slice(1)}-${width}-${theme}.png`;
          await writeFile(join(SCREENSHOTS, name), Buffer.from(data, 'base64'));
        }
      };

      for (const locale of LOCALES) {
        for (const route of [...ROUTES.map((r) => r.path), ...(locale.code==='en'?['/demo']:[])]) {
          for (const viewport of WIDTHS) {
            await send('Emulation.setDeviceMetricsOverride', {
              width: viewport.width,
              height: viewport.height,
              deviceScaleFactor: 1,
              mobile: viewport.width === 390,
            });
            const url = localizedPath(locale, route);
            await navigate(`${base}${url}`);
            await waitReady();
            await sleep(180);
            for (const theme of THEMES) {
              if (await evaluate("document.documentElement.classList.contains('dark')") !== (theme === 'dark')) {
                await evaluate("document.querySelector('header [data-locale-ui=\"theme-toggle\"]').click()");
                await sleep(350);
              }
              await recordCase({
                locale, route, width: viewport.width, theme, url,
                noindex: route === '/demo',
                screenshot: true,
              });
            }
          }
        }

        // Extra noindex route checks per locale (/demo and /missing).
        for (const route of ['/missing']) {
          await send('Emulation.setDeviceMetricsOverride', {
            width: 1280, height: 900, deviceScaleFactor: 1, mobile: false,
          });
          const url = localizedPath(locale, route);
          const response = await fetch(`${base}${url}`);
          add(`${locale.code} ${url} HTTP status`,
            response.status === (route === '/missing' ? 404 : 200) &&
            response.headers.get('x-robots-tag')?.includes('noindex'),
            `status=${response.status}`);
          await navigate(`${base}${url}`);
          await waitReady(`${locale.code} ${url}`);
          await sleep(200);
          await recordCase({ locale, route, width: 1280, theme: await evaluate("document.documentElement.classList.contains('dark')") ? 'dark' : 'light', url, noindex: true, screenshot: false });
        }
      }

      // First-paint RTL from raw HTML, with JS disabled in Chrome.
      for (const locale of LOCALES.filter((item) => item.metaIndex !== null)) {
        const raw = await (await fetch(`${base}${locale.prefix}`)).text();
        add(`${locale.code} raw HTML first-paint <html lang/dir>`,
          raw.includes(`<html lang="${locale.lang}" dir="${locale.dir}">`));
        add(locale.code+' no preference override in head', !raw.split('</head>')[0].includes('marginovia.locale'));
      }

      await send('Emulation.setScriptExecutionDisabled', { value: true });
      await send('Emulation.setDeviceMetricsOverride', {
        width: 1280, height: 900, deviceScaleFactor: 1, mobile: false,
      });
      await navigate(`${base}/ur`, { waitForLoad: true });
      const { root } = await send('DOM.getDocument', { depth: -1 });
      const { nodeId: htmlId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: 'html' });
      const { attributes } = await send('DOM.getAttributes', { nodeId: htmlId });
      const htmlAttrs = Object.fromEntries(
        Array.from({ length: attributes.length / 2 }, (_, i) => [attributes[i * 2], attributes[i * 2 + 1]]),
      );
      const { nodeId: h1Id } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: 'h1' });
      const { outerHTML } = await send('DOM.getOuterHTML', { nodeId: h1Id });
      add('JS-disabled /ur prerendered RTL document attrs',
        htmlAttrs.lang === 'ur-PK' && htmlAttrs.dir === 'rtl',
        JSON.stringify(htmlAttrs));
      add('JS-disabled /ur prerendered Urdu h1', outerHTML.includes(drafts.ur['brand.heroHeading']));
      await send('Emulation.setScriptExecutionDisabled', { value: false });

      // One shared, unprefixed demo.
      {
        const locale = LOCALES[0];
        const url = '/demo';
        await navigate(`${base}${url}`);
        await waitReady();
        await sleep(250);
        const summary = await evaluate("document.querySelector('#sample-summary')?.innerText ?? ''");
        const missing = DEMO_AMOUNTS.filter((amount) => !summary.includes(amount));
        add(`${locale.code} /demo financial amounts`, missing.length === 0, missing.join(', '));
      }
    } finally {
      await chrome.close();
    }
  });

  const passed = checks.filter((item) => item.pass).length;
  const failed = checks.filter((item) => !item.pass).length;
  await writeResult('browser-matrix.json', {
    passed, failed, matrixChecks: 78, screenshots: 78, checks, records,
  });
  console.log(`browser-matrix: ${passed} passed, ${failed} failed; ${records.length} rows, 78 screenshots`);
  if (failed) {
    const grouped = new Map();
    for (const item of checks.filter((c) => !c.pass)) {
      const key = item.name.replace(/^.*?( @\d+| \/demo| \/missing)/, '');
      grouped.set(key, (grouped.get(key) ?? 0) + 1);
    }
    console.log('failure groups:', [...grouped.entries()].map(([k, n]) => `${n}x ${k}`).join('; '));
    process.exitCode = 1;
  }
  return { passed, failed };
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await runBrowserMatrix();
}
