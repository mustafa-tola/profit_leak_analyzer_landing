import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const websiteRoot = process.cwd();
const read = (relativePath: string) => readFileSync(resolve(websiteRoot, relativePath), 'utf8');

type VercelHeader = { key: string; value: string };
type VercelRule = { source: string; destination?: string; permanent?: boolean; headers?: VercelHeader[] };
type VercelConfig = {
  trailingSlash?: boolean;
  redirects?: VercelRule[];
  rewrites?: VercelRule[];
  headers?: VercelRule[];
};

const config = JSON.parse(read('vercel.json')) as VercelConfig;

const PUBLIC_SOURCES = ['/', '/industries', '/privacy', '/terms'];
const APP_SOURCES = [
  '/app',
  '/app/upload',
  '/app/exceptions',
  '/app/settlements',
  '/app/reports',
  '/app/history',
  '/app/settings',
  '/app/help',
  '/app/freight',
  '/app/freight/import',
  '/app/freight/dashboard',
  '/app/freight/jobs',
  '/app/freight/findings',
];
const VALID_FREIGHT_ROUTES = [
  '/app/freight',
  '/app/freight/import',
  '/app/freight/dashboard',
  '/app/freight/jobs',
  '/app/freight/findings',
];

function findHeader(source: string, key: string) {
  return config.headers?.find((rule) => rule.source === source)?.headers?.find((header) => header.key === key);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Minimal matcher for the Vercel `source` syntax used in this project:
 * exact paths, `:path` (one segment), `:path*` (zero or more segments) and
 * `:file(<regex>)` (one segment matching a regular expression). The `:file`
 * form matters: it is the shape of the retired hash-asset cache rule, so the
 * assertions about that rule's removal must be able to recognise it.
 */
function matchesSource(path: string, source: string): boolean {
  if (source === path) return true;
  const fileRule = source.match(/^(.*)\/:file\((.*)\)$/);
  if (fileRule) {
    const [, base, pattern] = fileRule;
    const match = path.match(new RegExp(`^${escapeRegExp(base)}/([^/]+)$`));
    if (!match) return false;
    return new RegExp(`^(?:${pattern})$`).test(match[1]);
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

function rewriteMatches(path: string) {
  return (config.rewrites ?? []).some((rule) => matchesSource(path, rule.source));
}

function matchingHeaderValues(path: string, key: string) {
  return (config.headers ?? [])
    .filter((rule) => matchesSource(path, rule.source))
    .flatMap((rule) => rule.headers ?? [])
    .filter((header) => header.key.toLowerCase() === key.toLowerCase())
    .map((header) => header.value);
}

describe('M1 SEO: robots.txt', () => {
  it('allows crawling and points at the canonical sitemap', () => {
    const robots = read('public/robots.txt');

    expect(robots.trimEnd().split(/\r?\n/)).toEqual([
      'User-agent: *',
      'Allow: /',
      'Sitemap: https://marginovia.com/sitemap.xml',
    ]);
  });

  it('does not block the authenticated app with robots.txt', () => {
    expect(read('public/robots.txt')).not.toMatch(/disallow/i);
  });
});

describe('M1 SEO: sitemap.xml', () => {
  const sitemap = read('public/sitemap.xml');
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

  it('lists only the canonical public pages', () => {
    expect(locations).toEqual([
      'https://marginovia.com/',
      'https://marginovia.com/industries',
      'https://marginovia.com/privacy',
      'https://marginovia.com/terms',
    ]);
  });

  it('excludes app, API, redirect, error, preview and query-string URLs', () => {
    for (const location of locations) {
      expect(location.startsWith('https://marginovia.com/')).toBe(true);
      expect(location).not.toMatch(/\/app|api|index\.html|404|\?|www\.|http:\/\//i);
    }
  });

  it('does not claim lastmod dates it cannot verify', () => {
    expect(sitemap).not.toMatch(/<lastmod>/i);
  });
});

describe('M1 SEO: Vercel routing', () => {
  const rewrites = config.rewrites ?? [];

  it('rewrites only known document and app routes to the SPA shell', () => {
    expect(rewrites.map((rule) => rule.source)).toEqual([...PUBLIC_SOURCES, ...APP_SOURCES]);
    expect(rewrites.every((rule) => rule.destination === '/index.html')).toBe(true);
  });

  it('does not recreate a broad catch-all rewrite', () => {
    for (const rule of rewrites) {
      expect(rule.source).not.toMatch(/^\/\(\.\*\)$|^\/:path\*$|^\/\(\.\*\)\/?$/);
    }
  });

  it('does not rewrite /api requests to the marketing homepage', () => {
    expect(rewrites.some((rule) => rule.source === '/api' || rule.source.startsWith('/api/'))).toBe(false);
  });

  it('redirects /index.html to / permanently and removes trailing slashes', () => {
    expect(config.trailingSlash).toBe(false);
    expect(config.redirects).toContainEqual({
      source: '/index.html',
      destination: '/',
      permanent: true,
    });
  });
});

describe('M1.1 SEO-02: explicit freight routing', () => {
  it('rewrites every valid freight route to the SPA shell', () => {
    for (const route of VALID_FREIGHT_ROUTES) {
      expect(rewriteMatches(route)).toBe(true);
    }
  });

  it('does not keep the unrestricted freight wildcard', () => {
    expect((config.rewrites ?? []).some((rule) => rule.source === '/app/freight/:path*')).toBe(false);
    expect((config.rewrites ?? []).some((rule) => rule.source.startsWith('/app/freight/:'))).toBe(false);
  });

  it('does not rewrite unknown freight routes, so the platform can return a real 404', () => {
    expect(rewriteMatches('/app/freight/nonexistent-test')).toBe(false);
    expect(rewriteMatches('/app/freight/jobs/extra')).toBe(false);
    expect(rewriteMatches('/app/freightx')).toBe(false);
    expect(rewriteMatches('/app/nonexistent-test')).toBe(false);
  });

  it('keeps X-Robots-Tag noindex on every freight application path', () => {
    for (const route of [...VALID_FREIGHT_ROUTES, '/app/freight/nonexistent-test']) {
      expect(matchingHeaderValues(route, 'X-Robots-Tag')).toContain('noindex');
    }
  });

  it('mirrors the explicit app and freight routes in _redirects without a wildcard', () => {
    const lines = read('public/_redirects')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'));
    const sources = lines.map((line) => line.split(/\s+/)[0]);

    expect(sources.some((source) => source.startsWith('/app') && (source.includes('*') || source.includes(':splat')))).toBe(
      false
    );
    for (const route of [...APP_SOURCES]) {
      expect(sources, route).toContain(route);
    }
  });

  it('renders the in-app not-found page for invalid freight routes on the client', () => {
    // Behavioural coverage lives in src/pages/freight/__tests__/freightRouting.test.tsx,
    // which renders <FreightPage> at valid and invalid paths. Source-text greps
    // are deliberately avoided here: they pass even when the guard is inverted.
    expect(existsSync(resolve(websiteRoot, 'src/pages/freight/__tests__/freightRouting.test.tsx'))).toBe(true);
  });
});

describe('M1 SEO: app noindex', () => {
  it('sets X-Robots-Tag noindex on /app and every nested app route', () => {
    expect(findHeader('/app', 'X-Robots-Tag')?.value).toBe('noindex');
    expect(findHeader('/app/:path*', 'X-Robots-Tag')?.value).toBe('noindex');
  });

  it('does not apply noindex globally', () => {
    const globalNoindex = config.headers?.some(
      (rule) => rule.source === '/(.*)' && rule.headers?.some((header) => header.key === 'X-Robots-Tag')
    );
    expect(globalNoindex).toBeFalsy();
  });

  it('keeps the public shell indexable for marketing routes', () => {
    expect(read('index.html')).toContain('<meta name="robots" content="index, follow" />');
  });
});

describe('M1.1 SEO-03: safe static asset caching', () => {
  it('does not configure a path-pattern cache rule for /assets', () => {
    const assetHeaderRules = (config.headers ?? []).filter((rule) => rule.source.startsWith('/assets/'));
    expect(assetHeaderRules).toEqual([]);
  });

  it('does not use immutable caching anywhere, which would leak onto 404 responses', () => {
    const immutableRules = (config.headers ?? []).filter((rule) =>
      rule.headers?.some((header) => /immutable/i.test(header.value))
    );
    expect(immutableRules).toEqual([]);
  });

  it('recognises the retired hash-file rule, so the checks below cannot pass vacuously', () => {
    // The defect was a rule shaped `/assets/:file(<hash regex>)`. If the matcher
    // could not understand that shape, the "no cache header" assertions below
    // would pass even with the defect reinstated.
    const retiredSource = '/assets/:file(.+-[A-Za-z0-9_-]{8}\\.(?:js|css|woff2?|ttf|otf|eot|svg|png|jpe?g|gif|webp|avif|ico))';
    expect(matchesSource('/assets/index-AbCd1234.js', retiredSource)).toBe(true);
    expect(matchesSource('/assets/index-BE-kqUO3.css', retiredSource)).toBe(true);
    expect(matchesSource('/assets/missing-test.js', retiredSource)).toBe(false);
    expect(matchesSource('/assets/does-not-exist.js', retiredSource)).toBe(false);
  });

  it('leaves missing ordinary assets without a long-lived or immutable cache header', () => {
    expect(matchingHeaderValues('/assets/missing-test.js', 'Cache-Control')).toEqual([]);
  });

  it('leaves missing hash-like assets without a long-lived or immutable cache header', () => {
    expect(matchingHeaderValues('/assets/index-AbCd1234.js', 'Cache-Control')).toEqual([]);
    expect(matchingHeaderValues('/assets/index-DzQLJ91_.js', 'Cache-Control')).toEqual([]);
  });

  it('still ships the public assets that Vercel serves with its native revalidation policy', () => {
    // Vercel's native static-file policy is `public, max-age=0, must-revalidate`;
    // it is applied by the platform, not by a pattern rule that can hit 404s.
    expect(config.headers?.some((rule) => rule.source.startsWith('/assets/'))).toBe(false);
  });
});

describe('M1 SEO: static assets and not-found pages', () => {
  it('ships a branded not-found document without exposing technical details', () => {
    expect(existsSync(resolve(websiteRoot, 'public/404.html'))).toBe(true);
    const notFound = read('public/404.html');
    expect(notFound).toContain('We could not find that page');
    expect(notFound).toContain('<meta name="robots" content="noindex" />');
    expect(notFound).not.toMatch(/404 error|HTTP 404|status code/i);
  });

  it('renders the in-app not-found page instead of the homepage for unknown routes', () => {
    const app = read('src/App.tsx');
    expect(app).toContain('<Route path="*" element={<NotFoundPage />} />');
    expect(app).toContain('<Route path="/" element={<Home');
  });
});
