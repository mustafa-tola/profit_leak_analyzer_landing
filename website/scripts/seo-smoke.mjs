/**
 * Static-production smoke test for the M1 SEO build output.
 *
 * This serves `dist/` with a plain static server: it proves the built HTML,
 * fingerprinted assets, robots.txt and sitemap.xml are present with the right
 * MIME types, and that unknown paths/assets are 404s. The local server cannot
 * emulate Vercel's header rules (it always sends Vercel's default
 * `public, max-age=0, must-revalidate`), so cache-header claims are asserted
 * against `vercel.json` directly rather than against this server.
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';

const websiteRoot = process.cwd();
const root = resolve(websiteRoot, 'dist');
const vercelConfig = JSON.parse(await readFile(join(websiteRoot, 'vercel.json'), 'utf8'));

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

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Matcher for the Vercel `source` syntax used here: exact, :path, :path* and :file(<regex>). */
function matchesSource(path, source) {
  if (source === path) return true;
  const fileRule = source.match(/^(.*)\/:file\((.*)\)$/);
  if (fileRule) {
    const [, base, pattern] = fileRule;
    const match = path.match(new RegExp(`^${escapeRegExp(base)}/([^/]+)$`));
    return Boolean(match) && new RegExp(`^(?:${pattern})$`).test(match[1]);
  }
  if (source.endsWith('/:path*')) {
    const base = source.slice(0, -'/:path*'.length);
    return path === base || path.startsWith(`${base}/`);
  }
  if (source.endsWith('/:path')) {
    const base = source.slice(0, -'/:path'.length);
    return new RegExp(`^${escapeRegExp(base)}/[^/]+$`).test(path);
  }
  return false;
}

function cacheHeaderValues(path) {
  return (vercelConfig.headers ?? [])
    .filter((rule) => matchesSource(path, rule.source))
    .flatMap((rule) => rule.headers ?? [])
    .filter((header) => header.key.toLowerCase() === 'cache-control')
    .map((header) => header.value);
}

function hasLongLivedCache(path) {
  return cacheHeaderValues(path).some((value) => {
    if (/immutable/i.test(value)) return true;
    const maxAge = value.match(/max-age=(\d+)/);
    return Boolean(maxAge) && Number(maxAge[1]) > 0;
  });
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
  check('Missing asset returns 404', missingAsset.status === 404);
  check(
    'vercel.json applies no long-lived cache to a missing /assets path',
    !hasLongLivedCache('/assets/does-not-exist.js'),
    cacheHeaderValues('/assets/does-not-exist.js').join(', ') || 'platform default'
  );

  const missingHashAsset = await fetch(`${base}/assets/index-AbCd1234.js`);
  check('Missing hash-like asset returns 404', missingHashAsset.status === 404);
  check(
    'vercel.json applies no long-lived cache to a missing hash-like asset',
    !hasLongLivedCache('/assets/index-AbCd1234.js'),
    cacheHeaderValues('/assets/index-AbCd1234.js').join(', ') || 'platform default'
  );

  const missingPage = await fetch(`${base}/this-page-does-not-exist-xyz`);
  check('Unknown public path returns 404', missingPage.status === 404);

  check('Branded 404 document exists', await fileExists(join(root, '404.html')));

  const redirectLines = (await readFile(join(root, '_redirects'), 'utf8').catch(() => ''))
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('#'));
  const redirectSources = redirectLines.map((line) => line.split(/\s+/)[0]);
  const validFreightRoutes = [
    '/app/freight',
    '/app/freight/import',
    '/app/freight/dashboard',
    '/app/freight/jobs',
    '/app/freight/findings',
  ];
  // `_redirects` is not read by Vercel; it is the SPA fallback for any plain
  // static host, kept in sync with vercel.json so both agree on valid routes.
  check(
    '_redirects fallback uses no wildcard or splat app routes',
    !redirectSources.some(
      (source) => source.startsWith('/app') && (source.includes('*') || source.includes(':splat'))
    )
  );
  check(
    '_redirects lists every valid freight route explicitly',
    validFreightRoutes.every((route) => redirectSources.includes(route))
  );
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
