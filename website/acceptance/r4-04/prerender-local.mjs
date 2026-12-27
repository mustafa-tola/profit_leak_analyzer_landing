#!/usr/bin/env node
/**
 * Local-only production-equivalent build and prerenderer for R4-04.
 *
 * Builds a minified Vite client bundle plus SSR prerender bundle with the
 * in-memory `localAcceptancePlugin()`, then emits localized HTML documents for
 * `en`, `ur` and `urr` into `artifacts/r4-04.1/local-dist/`. No production source,
 * production `dist/`, or regional locale is touched.
 */
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const root = process.cwd();
const distDir = join(root, 'artifacts', 'r4-04.1', 'local-dist');
const ssrOutDir = join(root, 'artifacts', 'r4-04.1', '.prerender');
const manifestPath = join(distDir, '.vite', 'manifest.json');
const configFile = join(root, 'acceptance', 'r4-04', 'vite.config.mjs');
const ssrEntry = 'acceptance/r4-04/local/ssr-entry.tsx';

const ICON_LINKS = [
  '<link rel="icon" href="/favicon.ico" sizes="32x32" />',
  '<link rel="icon" type="image/svg+xml" href="/favicon.svg" />',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />',
];

const HEADING_KEYS = {
  '/': 'brand.heroHeading',
  '/industries': 'industries.intro.title',
  '/privacy': 'legal.documents.privacy.title',
  '/terms': 'legal.documents.terms.title',
};

const OUTPUT_FILES = {
  en: { '/': 'index.html', '/industries': 'industries.html', '/privacy': 'privacy.html', '/terms': 'terms.html' },
  ur: { '/': 'ur.html', '/industries': 'ur/industries.html', '/privacy': 'ur/privacy.html', '/terms': 'ur/terms.html' },
  urr: { '/': 'urr.html', '/industries': 'urr/industries.html', '/privacy': 'urr/privacy.html', '/terms': 'urr/terms.html' },
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function buildClient() {
  await build({ configFile, logLevel: 'warn' });
}

async function buildPrerenderBundle() {
  await build({
    configFile,
    logLevel: 'warn',
    publicDir: false,
    build: {
      ssr: ssrEntry,
      outDir: 'artifacts/r4-04.1/.prerender',
      emptyOutDir: true,
      minify: false,
      rollupOptions: {
        output: { entryFileNames: 'entry.mjs', chunkFileNames: '[name]-[hash].mjs' },
      },
    },
  });
}

function readClientAssets(manifest) {
  const entries = Object.entries(manifest).filter(([, chunk]) => chunk.isEntry);
  const found = entries.find(([, chunk]) => chunk.file?.endsWith('.js'));
  if (!found) throw new Error(`No JavaScript entry chunk in ${manifestPath}`);
  const [entryKey, entryChunk] = found;
  const staticKeys = [entryKey, ...(entryChunk.imports ?? [])];
  const cssFiles = [...new Set(staticKeys.flatMap((key) => manifest[key]?.css ?? []))];
  if (cssFiles.length === 0) throw new Error(`Entry chunk ${entryKey} has no CSS in ${manifestPath}`);

  return {
    entryScript: `<script type="module" src="/${entryChunk.file}"></script>`,
    stylesheets: cssFiles.map((file) => `<link rel="stylesheet" href="/${file}" />`),
    preloads: (entryChunk.imports ?? [])
      .map((key) => manifest[key]?.file)
      .filter(Boolean)
      .map((file) => `<link rel="modulepreload" href="/${file}" />`),
  };
}

function renderDocument(metadata, { body, prerendered, assets, localeAttributes }) {
  const metaTags = [
    `<meta name="robots" content="${escapeHtml(metadata.robots)}" />`,
    ...metadata.metas
      .filter((meta) => meta.key !== 'robots')
      .map((meta) => `<meta ${meta.attr}="${meta.key}" content="${escapeHtml(meta.content)}" />`),
  ];
  const canonical = metadata.canonical
    ? [`<link rel="canonical" href="${escapeHtml(metadata.canonical)}" />`]
    : [];
  const alternates = (metadata.alternates ?? []).map(
    (alt) => `<link rel="alternate" hreflang="${escapeHtml(alt.hreflang)}" href="${escapeHtml(alt.href)}" />`,
  );
  const rootAttributes = prerendered ? ' data-prerendered="true"' : '';

  // No Google Fonts link: external HTTPS is intentionally blocked in local tests.
  return `<!doctype html>
<html lang="${escapeHtml(localeAttributes.lang)}" dir="${escapeHtml(localeAttributes.dir)}">
  <head>
    <meta charset="UTF-8" />
    <script>try{if(localStorage.getItem('marginovia.theme')==='dark')document.documentElement.classList.add('dark')}catch{}</script>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light dark" />
    <title>${escapeHtml(metadata.title)}</title>
${[...metaTags, ...canonical, ...alternates].map((line) => `    ${line}`).join('\n')}
${ICON_LINKS.map((line) => `    ${line}`).join('\n')}
${[...assets.stylesheets, ...assets.preloads].map((line) => `    ${line}`).join('\n')}
  </head>
  <body>
    <div id="root"${rootAttributes}>${body}</div>
    ${assets.entryScript}
  </body>
</html>
`;
}

function routingDescription() {
  const localizedRewrites = {};
  for (const [locale, files] of Object.entries(OUTPUT_FILES)) {
    localizedRewrites[locale === 'en' ? '' : `/${locale}`] = Object.fromEntries(
      Object.entries(files).map(([route, file]) => [route, `/${file}`]),
    );
  }
  const noindexPaths = ['/demo', '/ur/demo', '/urr/demo', '/app'];
  const appPaths = [
    '/app/upload', '/app/exceptions', '/app/settlements', '/app/reports', '/app/history',
    '/app/settings', '/app/help', '/app/freight', '/app/freight/import',
    '/app/freight/dashboard', '/app/freight/jobs', '/app/freight/findings',
  ];
  return {
    harness: 'R4-04 local-only multilingual acceptance',
    publishedLocales: ['en', 'ur', 'urr'],
    unapprovedLocales: ['sd', 'pa', 'ps', 'br'],
    localizedRewrites,
    noindexRoutes: [...noindexPaths, ...appPaths],
    noindexAliasHeaderRules: [
      { source: '*.html', status: 200, headers: { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' } },
      { source: '/demo', status: 200, headers: { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' } },
      { source: '/app', status: 200, headers: { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' } },
      { source: '/app/:path*', status: 200, headers: { 'X-Robots-Tag': 'noindex, nofollow', 'Cache-Control': 'no-store' } },
    ],
    unavailablePrefixes: ['/sd', '/pa', '/ps', '/br', '/en'],
  };
}

async function main() {
  // Copy public assets first so generated HTML documents (notably 404.html)
  // are never overwritten by production static files.
  await cp(join(root, 'public'), distDir, { recursive: true });

  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  } catch {
    throw new Error(`Missing local client build manifest at ${manifestPath}`);
  }
  const assets = readClientAssets(manifest);
  const prerender = await import(`${pathToFileURL(join(ssrOutDir, 'entry.mjs')).href}?v=${Date.now()}`);

  const locales = prerender.ACCEPTANCE_LOCALES;
  const published = prerender.publishedLocales();
  if (JSON.stringify(published) !== JSON.stringify(['en', 'ur', 'urr'])) {
    throw new Error(`Local acceptance publishedLocales() mismatch: ${JSON.stringify(published)}`);
  }
  // URL-specific HTML owns lang and dir from the first paint.
  const drafts = {};
  for (const code of ['ur', 'urr']) {
    drafts[code] = JSON.parse(await readFile(join(root, 'review', `${code}.json`), 'utf8'));
  }
  const written = [];

  for (const locale of locales) {
    const localeAttributes = prerender.documentLocaleAttributes(locale);
    for (const route of prerender.PUBLIC_ROUTES) {
      const body = prerender.renderLocalizedRoute(route.path, locale);
      const expectedHeading = locale === 'en' ? route.heading : drafts[locale][HEADING_KEYS[route.path]];
      if (!expectedHeading || !body.includes(expectedHeading)) {
        throw new Error(
          `Localized ${locale} ${route.path} missing expected heading "${expectedHeading}"`,
        );
      }
      const metadata = prerender.localizedMetadata(route, locale);
      const html = renderDocument(metadata, {
        body,
        prerendered: true,
        assets,
        localeAttributes,
      });
      const file = OUTPUT_FILES[locale][route.path];
      const target = join(distDir, file);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, html, 'utf8');
      written.push({ locale, path: route.path, file, bytes: Buffer.byteLength(html) });
    }
  }

  const defaultAttributes = prerender.documentLocaleAttributes('en');
  for (const [file, metadata] of [
    ['app.html', prerender.APP_METADATA],
    ['demo.html', prerender.DEMO_METADATA],
    ['404.html', prerender.NOT_FOUND_METADATA],
  ]) {
    const html = renderDocument(metadata, {
      body: '',
      prerendered: false,
      assets,
      localeAttributes: defaultAttributes,
    });
    await writeFile(join(distDir, file), html, 'utf8');
    written.push({ locale: 'en', path: `/${file}`, file, bytes: Buffer.byteLength(html) });
  }

  const sitemap = prerender.renderSitemapXml();
  const locCount = (sitemap.match(/<loc>/g) ?? []).length;
  if (locCount !== 12) throw new Error(`Expected 12 sitemap URLs, got ${locCount}`);
  await writeFile(join(distDir, 'sitemap.xml'), sitemap, 'utf8');
  written.push({ locale: 'all', path: '/sitemap.xml', file: 'sitemap.xml', bytes: Buffer.byteLength(sitemap) });

  const routing = routingDescription();
  await writeFile(join(distDir, 'local-routing.json'), JSON.stringify(routing, null, 2) + '\n', 'utf8');

  for (const document of written) {
    console.log(`local-prerendered ${document.locale.padEnd(4)} ${document.path.padEnd(14)} -> local-dist/${document.file} (${document.bytes} bytes)`);
  }
  console.log(`copied public assets -> local-dist/ and wrote local-routing.json (${Buffer.byteLength(JSON.stringify(routing))} bytes)`);
  console.log(`sitemap URLs: ${locCount}; published locales: ${published.join(', ')}`);
}

try {
  await buildClient();
  await buildPrerenderBundle();
  await main();
} finally {
  await rm(join(distDir, '.vite'), { recursive: true, force: true });
  await rm(ssrOutDir, { recursive: true, force: true });
}
