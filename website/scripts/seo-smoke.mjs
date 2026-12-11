/**
 * Static-production smoke test for the M1 SEO build output.
 *
 * This serves `dist/` with a plain static server: it proves the built HTML,
 * fingerprinted assets, robots.txt and sitemap.xml are present with the right
 * MIME types, and that unknown paths/assets are 404s. It does not emulate
 * Vercel rewrites, redirects or headers; those are verified separately when a
 * preview deployment is available.
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const root = resolve(process.cwd(), 'dist');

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
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const results = [];

function check(name, condition, detail = '') {
  results.push({ name, passed: Boolean(condition), detail });
}

async function fileExists(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  const pathname = decodeURIComponent(url.pathname);
  const relative = normalize(pathname).replace(/^([/\\])+/, '');
  const target = join(root, relative);

  if (!target.startsWith(root)) {
    response.writeHead(403).end('Forbidden');
    return;
  }

  const candidate = pathname.endsWith('/') || relative === '' ? join(target, 'index.html') : target;
  const body = await readFile(candidate).catch(() => null);

  if (!body) {
    const notFound = await readFile(join(root, '404.html')).catch(() => Buffer.from('Not found'));
    response
      .writeHead(404, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, must-revalidate',
      })
      .end(notFound);
    return;
  }

  response
    .writeHead(200, {
      'Content-Type': MIME_TYPES[extname(candidate).toLowerCase()] ?? 'application/octet-stream',
      'Cache-Control': 'public, max-age=0, must-revalidate',
    })
    .end(body);
});

await new Promise((resolveReady) => server.listen(0, '127.0.0.1', resolveReady));
const base = `http://127.0.0.1:${server.address().port}`;

try {
  const indexHtml = await readFile(join(root, 'index.html'), 'utf8');

  const home = await fetch(`${base}/`);
  check(
    'GET / returns the built app shell',
    home.status === 200 && home.headers.get('content-type')?.includes('text/html'),
    `${home.status} ${home.headers.get('content-type')}`
  );
  check('Built app shell mounts React', indexHtml.includes('<div id="root"></div>'));

  const references = [...indexHtml.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map((match) => match[1]);
  check('Built HTML references fingerprinted JS and CSS', references.length >= 2, references.join(', '));

  for (const reference of references) {
    const response = await fetch(`${base}${reference}`);
    const type = response.headers.get('content-type') ?? '';
    const expected = reference.endsWith('.css') ? type.includes('text/css') : /javascript/.test(type);
    check(`${reference} returns 200 with the right MIME type`, response.status === 200 && expected, type);
  }

  const robots = await fetch(`${base}/robots.txt`);
  const robotsBody = await robots.text();
  check(
    'GET /robots.txt is plain text and matches the M1 content',
    robots.status === 200 &&
      robots.headers.get('content-type')?.includes('text/plain') &&
      robotsBody.trimEnd().split(/\r?\n/).join('\n') ===
        'User-agent: *\nAllow: /\nSitemap: https://marginovia.com/sitemap.xml'
  );
  check('robots.txt does not disallow /app', !/disallow/i.test(robotsBody));

  const sitemap = await fetch(`${base}/sitemap.xml`);
  const sitemapBody = await sitemap.text();
  const sitemapType = sitemap.headers.get('content-type') ?? '';
  check(
    'GET /sitemap.xml is XML and lists four canonical pages',
    sitemap.status === 200 &&
      (sitemapType.includes('application/xml') || sitemapType.includes('text/xml')) &&
      (sitemapBody.match(/<loc>/g) ?? []).length === 4
  );

  const missingAsset = await fetch(`${base}/assets/does-not-exist.js`);
  const missingAssetCache = missingAsset.headers.get('cache-control') ?? '';
  check('Missing asset returns 404', missingAsset.status === 404);
  check('Missing asset is not cached as immutable', !/immutable/i.test(missingAssetCache), missingAssetCache);

  const missingPage = await fetch(`${base}/this-page-does-not-exist-xyz`);
  check('Unknown public path returns 404', missingPage.status === 404);

  check('Branded 404 document exists', await fileExists(join(root, '404.html')));
} finally {
  server.close();
}

const failed = results.filter((result) => !result.passed);
for (const result of results) {
  const status = result.passed ? 'PASS' : 'FAIL';
  console.log(`${status}  ${result.name}${result.detail ? ` (${result.detail})` : ''}`);
}
console.log(`\n${results.length - failed.length}/${results.length} static SEO smoke checks passed.`);

if (failed.length > 0) process.exitCode = 1;
