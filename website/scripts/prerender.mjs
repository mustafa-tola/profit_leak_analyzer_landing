#!/usr/bin/env node
/**
 * Build-time prerenderer for the four approved public pages.
 *
 * Pipeline (runs after `vite build --manifest`):
 *   1. Build a Node-side bundle of `src/prerender/entry.tsx`.
 *   2. Render each registry route to real HTML with the shared app shell.
 *   3. Compose one document per route from the shared metadata registry and
 *      the client build's fingerprinted assets.
 *   4. Emit the private `app.html` shell with no marketing metadata and an
 *      empty root, then the sitemap, and remove intermediate artifacts.
 *
 * The client entry (`src/index.tsx`) hydrates documents that carry
 * `data-prerendered="true"` and creates a fresh root in `app.html`.
 */
import { readFile, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import { localeBootScript } from './lib/locale-boot.mjs';

const root = process.cwd();
const distDir = join(root, 'dist');
const ssrOutDir = join(root, '.prerender');
const manifestPath = join(distDir, '.vite', 'manifest.json');

const ICON_LINKS = [
  '<link rel="icon" href="/favicon.ico" sizes="32x32" />',
  '<link rel="icon" type="image/svg+xml" href="/favicon.svg" />',
  '<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />',
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

async function buildPrerenderBundle() {
  await build({
    root,
    publicDir: false,
    logLevel: 'warn',
    build: {
      ssr: 'src/prerender/entry.tsx',
      outDir: '.prerender',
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
  if (!found) {
    throw new Error(`No JavaScript entry chunk in ${manifestPath}`);
  }

  const [entryKey, entryChunk] = found;
  const staticKeys = [entryKey, ...(entryChunk.imports ?? [])];
  const cssFiles = [...new Set(staticKeys.flatMap((key) => manifest[key]?.css ?? []))];
  if (cssFiles.length === 0) {
    throw new Error(`Entry chunk ${entryKey} has no CSS in ${manifestPath}`);
  }

  return {
    entryScript: `<script type="module" src="/${entryChunk.file}"></script>`,
    // Vite normally injects these into index.html; composing the documents
    // ourselves means we must reproduce them from the manifest.
    stylesheets: cssFiles.map((file) => `<link rel="stylesheet" href="/${file}" />`),
    preloads: (entryChunk.imports ?? [])
      .map((key) => manifest[key]?.file)
      .filter(Boolean)
      .map((file) => `<link rel="modulepreload" href="/${file}" />`),
  };
}

function renderDocument(metadata, { body, prerendered, assets, localeAttributes, bootScript }) {
  const metaTags = [
    `<meta name="robots" content="${escapeHtml(metadata.robots)}" />`,
    ...metadata.metas.map(
      (meta) => `<meta ${meta.attr}="${meta.key}" content="${escapeHtml(meta.content)}" />`,
    ),
  ];
  const canonical = metadata.canonical
    ? [`<link rel="canonical" href="${escapeHtml(metadata.canonical)}" />`]
    : [];
  const alternates = (metadata.alternates ?? []).map(
    (alt) => `<link rel="alternate" hreflang="${escapeHtml(alt.hreflang)}" href="${escapeHtml(alt.href)}" />`,
  );
  const rootAttributes = prerendered ? ' data-prerendered="true"' : '';

  return `<!doctype html>
<html lang="${escapeHtml(localeAttributes.lang)}" dir="${escapeHtml(localeAttributes.dir)}">
  <head>
    <meta charset="UTF-8" />
    <script>try{if(localStorage.getItem('marginovia.theme')==='dark')document.documentElement.classList.add('dark')}catch{}</script>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    ${bootScript}
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=Inter+Display:wght@500;600;700&amp;display=swap" />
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

function report(documents) {
  for (const document of documents) {
    console.log(
      `prerendered ${document.path.padEnd(12)} -> dist/${document.file} (${document.bytes} bytes)`,
    );
  }
}

async function main() {
  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  } catch {
    throw new Error(
      `Missing client build manifest at ${manifestPath}. Run "vite build --manifest" first.`,
    );
  }

  const assets = readClientAssets(manifest);
  const prerender = await import(`${pathToFileURL(join(ssrOutDir, 'entry.mjs')).href}?v=${Date.now()}`);

  const defaultAttributes = prerender.documentLocaleAttributes(prerender.DEFAULT_LOCALE);
  const bootSettings = Object.fromEntries(
    prerender.publishedLocales().map((code) => [code, prerender.documentLocaleAttributes(code)]),
  );
  const bootScript = localeBootScript(bootSettings);
  const written = [];

  for (const route of prerender.PUBLIC_ROUTES) {
    const body = prerender.renderRoute(route.path);
    if (!body.includes(route.heading)) {
      throw new Error(
        `Prerendered ${route.path} does not contain its expected heading "${route.heading}".`,
      );
    }
    const html = renderDocument(prerender.buildLocaleMetadata(route), {
      body,
      prerendered: true,
      assets,
      localeAttributes: defaultAttributes,
      bootScript,
    });
    await writeFile(join(distDir, route.outputFile), html, 'utf8');
    written.push({ path: route.path, file: route.outputFile, bytes: Buffer.byteLength(html) });
  }

  const appHtml = renderDocument(prerender.APP_METADATA, {
    body: '',
    prerendered: false,
    assets,
    localeAttributes: defaultAttributes,
    bootScript,
  });
  await writeFile(join(distDir, 'app.html'), appHtml, 'utf8');

  // The sample report is a real public page but a noindex shell: an empty root
  // avoids a homepage→demo hydration mismatch while keeping it out of the
  // sitemap and the indexable route registry.
  const demoHtml = renderDocument(prerender.DEMO_METADATA, {
    body: '',
    prerendered: false,
    assets,
    localeAttributes: defaultAttributes,
    bootScript,
  });
  await writeFile(join(distDir, 'demo.html'), demoHtml, 'utf8');

  const sitemap = prerender.renderSitemapXml();
  await writeFile(join(distDir, 'sitemap.xml'), sitemap, 'utf8');

  report(written);
  console.log(`prerendered private shell -> dist/app.html (${Buffer.byteLength(appHtml)} bytes)`);
  console.log(`emitted noindex sample shell -> dist/demo.html (${Buffer.byteLength(demoHtml)} bytes)`);
  console.log(`generated sitemap -> dist/sitemap.xml (${Buffer.byteLength(sitemap)} bytes)`);

  await rm(join(distDir, '.vite'), { recursive: true, force: true });
}

try {
  await buildPrerenderBundle();
  await main();
} finally {
  await rm(ssrOutDir, { recursive: true, force: true });
}
