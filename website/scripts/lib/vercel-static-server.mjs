/**
 * Shared static-server simulator for the deploy-time routing rules.
 *
 * It reproduces the parts of `vercel.json` that can be simulated offline:
 * the `/index.html` redirect, `trailingSlash: false`, the explicit document
 * and workspace rewrites, response headers and the branded 404 document.
 *
 * It cannot reproduce platform behaviour that only exists on Vercel (edge
 * caching, `X-Vercel-*` headers, actual `X-Robots-Tag` handling), so tests must
 * state which claims come from this simulation and which are asserted against
 * `vercel.json` directly.
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

export const MIME_TYPES = {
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

export function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Matcher for the Vercel `source` syntax used here: exact, :path, :path* and :file(<regex>). */
export function matchesSource(path, source) {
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

export function headerValues(config, path, key) {
  return (config.headers ?? [])
    .filter((rule) => matchesSource(path, rule.source))
    .flatMap((rule) => rule.headers ?? [])
    .filter((header) => header.key.toLowerCase() === key.toLowerCase())
    .map((header) => header.value);
}

async function isFile(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

/**
 * Resolves a request path the way `vercel.json` should route it.
 * Returns `{ type: 'redirect' }`, `{ type: 'file' }` or `{ type: 'notFound' }`.
 */
export async function resolveRequest(config, root, pathname) {
  if (pathname !== '/' && pathname.endsWith('/')) {
    return { type: 'redirect', status: 308, location: pathname.replace(/\/+$/, '') };
  }

  for (const rule of config.redirects ?? []) {
    if (matchesSource(pathname, rule.source)) {
      return { type: 'redirect', status: rule.permanent ? 308 : 307, location: rule.destination };
    }
  }

  const relative = normalize(pathname).replace(/^([/\\])+/, '');
  const direct = join(root, relative);
  if (await isFile(direct)) return { type: 'file', file: direct };

  const asDirectory = join(root, relative, 'index.html');
  if (await isFile(asDirectory)) return { type: 'file', file: asDirectory };

  for (const rule of config.rewrites ?? []) {
    if (!matchesSource(pathname, rule.source)) continue;
    const destination = join(root, normalize(rule.destination).replace(/^([/\\])+/, ''));
    if (await isFile(destination)) return { type: 'file', file: destination };
  }

  return { type: 'notFound' };
}

/**
 * Starts the simulated host.
 *
 * `extraRoutes` lets a test expose synthetic documents (used by the browser
 * check for client-side navigation) without polluting `dist/`.
 */
export async function startStaticServer({ root, config, port = 0, extraRoutes = {} }) {
  const server = createServer(async (request, response) => {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const pathname = decodeURIComponent(url.pathname);
    const extra = Object.hasOwn(extraRoutes, pathname) && extraRoutes[pathname];

    if (extra) {
      response
        .writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
        })
        .end(extra);
      return;
    }

    const resolved = await resolveRequest(config, root, pathname);

    if (resolved.type === 'redirect') {
      const location = url.search ? `${resolved.location}${url.search}` : resolved.location;
      response
        .writeHead(resolved.status, {
          Location: location,
          'Cache-Control': 'public, max-age=0, must-revalidate',
        })
        .end();
      return;
    }

    const headers = { 'Cache-Control': 'public, max-age=0, must-revalidate' };
    const robots = headerValues(config, pathname, 'X-Robots-Tag').join(', ');
    if (robots) headers['X-Robots-Tag'] = robots;

    if (resolved.type === 'file') {
      const body = await readFile(resolved.file);
      response
        .writeHead(200, {
          ...headers,
          'Content-Type': MIME_TYPES[extname(resolved.file).toLowerCase()] ?? 'application/octet-stream',
        })
        .end(body);
      return;
    }

    const notFound = await readFile(join(root, '404.html')).catch(() => Buffer.from('Not found'));
    response
      .writeHead(404, {
        ...headers,
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, max-age=0, must-revalidate',
      })
      .end(notFound);
  });

  await new Promise((ready) => server.listen(port, '127.0.0.1', ready));
  const address = server.address();
  return { server, base: `http://127.0.0.1:${address.port}` };
}
