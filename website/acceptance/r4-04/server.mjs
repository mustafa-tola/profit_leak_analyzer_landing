#!/usr/bin/env node
/**
 * Explicit loopback static server for the R4-04 local-only acceptance build.
 *
 * Serves `artifacts/r4-04.1/local-dist` on 127.0.0.1 with no wildcard locale
 * catch-all: only `en`, `ur` and `urr` localized routes resolve to HTML;
 * `/sd`, `/pa`, `/ps`, `/br`, `/en` and unknown paths return 404.
 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, extname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const DIST_DIR = resolve(here, '..', '..', 'artifacts', 'r4-04.1', 'local-dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

const NOINDEX = 'noindex, nofollow';
const PUBLIC_ROUTES = ['/', '/industries', '/privacy', '/terms'];
const LOCALES = { en: '', ur: '/ur', urr: '/urr' };

const APP_PATHS = [
  '/app', '/app/upload', '/app/exceptions', '/app/settlements', '/app/reports',
  '/app/history', '/app/settings', '/app/help', '/app/freight',
  '/app/freight/import', '/app/freight/dashboard', '/app/freight/jobs', '/app/freight/findings',
];

/** Explicit localized document map: { pathname -> { file, robots, status } }. */
export function buildRouteMap() {
  const map = new Map();
  for (const [locale, prefix] of Object.entries(LOCALES)) {
    for (const route of PUBLIC_ROUTES) {
      const path = prefix === '' ? route : `${prefix}${route === '/' ? '' : route}`;
      const file = locale === 'en'
        ? (route === '/' ? 'index.html' : `${route.slice(1)}.html`)
        : `${locale}${route === '/' ? '.html' : `/${route.slice(1)}.html`}`;
      map.set(path, { file, status: 200 });
    }
  }
  map.set('/demo', { file: 'demo.html', status: 200, noindex: true });
  for (const path of APP_PATHS) map.set(path, { file: 'app.html', status: 200, noindex: true });

  // Direct `.html` aliases resolve explicitly, always noindex to prevent
  // duplicate indexed URLs alongside the clean localized paths.
  for (const entry of [...map.values()]) {
    map.set(`/${entry.file}`, { file: entry.file, status: 200, noindex: true });
  }
  map.set('/404.html', { file: '404.html', status: 200, noindex: true });
  return map;
}

const ROUTE_MAP = buildRouteMap();
const STATIC_FILES = new Set(['sitemap.xml', 'robots.txt', 'og-image.png', 'favicon.ico', 'favicon.svg', 'apple-touch-icon.png']);

/** Resolves a pathname to a local response recipe without any filesystem globbing. */
export function resolveLocal(pathname) {
  let clean = pathname;
  try {
    clean = decodeURIComponent(pathname);
  } catch {
    return { status: 400, file: '404.html', noindex: true };
  }
  if (clean !== '/' && clean.endsWith('/')) {
    return { status: 308, redirect: clean.replace(/\/+$/, '') || '/' };
  }
  if (clean.includes('\\') || clean.includes('..')) {
    return { status: 404, file: '404.html', noindex: true };
  }

  const route = ROUTE_MAP.get(clean);
  if (route) {
    return { status: route.status, file: route.file, noindex: Boolean(route.noindex) };
  }
  const relative = clean.replace(/^\/+/, '');
  if (STATIC_FILES.has(relative)) return { status: 200, file: relative };
  if (/^assets\/[A-Za-z0-9._-]+$/.test(relative)) return { status: 200, file: relative };
  if (/^images\/[A-Za-z0-9._-]+$/.test(relative)) return { status: 200, file: relative };
  return { status: 404, file: '404.html', noindex: true };
}

export async function startServer({ port = Number(process.env.PORT ?? 0), distDir = DIST_DIR } = {}) {
  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://127.0.0.1');
    const resolved = resolveLocal(url.pathname);
    const headers = { 'Cache-Control': 'no-store' };
    if (resolved.noindex) headers['X-Robots-Tag'] = NOINDEX;

    if (resolved.status === 308) {
      const location = url.search ? `${resolved.redirect}${url.search}` : resolved.redirect;
      response.writeHead(308, { ...headers, Location: location }).end();
      return;
    }

    const target = resolve(distDir, resolved.file);
    const rel = relative(resolve(distDir), target);
    if (rel.startsWith('..') || resolve(distDir, rel) !== target) {
      response.writeHead(404, { ...headers, 'X-Robots-Tag': NOINDEX }).end();
      return;
    }
    let body;
    try {
      body = await readFile(target);
    } catch {
      response.writeHead(404, { ...headers, 'X-Robots-Tag': NOINDEX }).end();
      return;
    }
    response.writeHead(resolved.status, {
      ...headers,
      'Content-Type': MIME_TYPES[extname(target).toLowerCase()] ?? 'application/octet-stream',
    }).end(body);
  });

  await new Promise((ready) => server.listen(port, '127.0.0.1', ready));
  const actualPort = server.address().port;
  return {
    server,
    port: actualPort,
    base: `http://127.0.0.1:${actualPort}`,
    close: () => new Promise((done) => server.close(done)),
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const instance = await startServer({ port: Number(process.env.PORT ?? 5194) });
  console.log(`R4-04 local acceptance server: ${instance.base}`);
}
