import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  APPROVED_PUBLIC_PATHS,
  DEMO_METADATA,
  OG_IMAGE_HEIGHT,
  OG_IMAGE_WIDTH,
  PUBLIC_ROUTES,
  assertValidPublicRoutes,
  buildPublicMetadata,
  canonicalFor,
  isAppPath,
  isDemoPath,
  type PublicRoutePath,
} from '../seo/publicRoutes';
import { renderSitemapXml } from '../seo/sitemap';

const websiteRoot = process.cwd();
const read = (relativePath: string) => readFileSync(resolve(websiteRoot, relativePath), 'utf8');
const readBytes = (relativePath: string) => readFileSync(resolve(websiteRoot, relativePath));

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

function rewriteDestination(path: string) {
  return (config.rewrites ?? []).find((rule) => matchesSource(path, rule.source))?.destination;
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

describe('M2 SEO: generated sitemap.xml', () => {
  const sitemap = renderSitemapXml();
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

  it('lists only the canonical public pages from the registry', () => {
    expect(locations).toEqual([
      'https://marginovia.com/',
      'https://marginovia.com/industries',
      'https://marginovia.com/privacy',
      'https://marginovia.com/terms',
    ]);
  });

  it('is generated from the same registry the prerenderer uses', () => {
    expect(locations).toEqual(PUBLIC_ROUTES.map((route) => canonicalFor(route)));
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

  it('is the only sitemap shipped, so the static copy cannot conflict', () => {
    expect(existsSync(resolve(websiteRoot, 'public/sitemap.xml'))).toBe(false);
  });
});

describe('M2 SEO: public route registry', () => {
  it('covers exactly the four approved pages with unique metadata', () => {
    expect(PUBLIC_ROUTES.map((route) => route.path)).toEqual(PUBLIC_SOURCES);
    expect(new Set(PUBLIC_ROUTES.map((route) => route.title)).size).toBe(4);
    expect(new Set(PUBLIC_ROUTES.map((route) => route.description)).size).toBe(4);
    expect(new Set(PUBLIC_ROUTES.map((route) => route.outputFile)).size).toBe(4);
  });

  it('never treats the private workspace as a public route', () => {
    for (const route of PUBLIC_ROUTES) {
      expect(isAppPath(route.path)).toBe(false);
      expect(route.outputFile).not.toBe('app.html');
    }
  });

  it('builds one absolute canonical and indexable robots for every public page', () => {
    for (const route of PUBLIC_ROUTES) {
      const metadata = buildPublicMetadata(route);
      expect(metadata.canonical).toBe(`https://marginovia.com${route.path}`);
      expect(metadata.robots).toBe('index, follow');
      expect(metadata.metas.some((meta) => meta.key === 'keywords')).toBe(false);
    }
  });

  it('shares one metadata object between static and client rendering', () => {
    for (const route of PUBLIC_ROUTES) {
      const metadata = buildPublicMetadata(route);
      const keys = metadata.metas.map((meta) => meta.key);

      expect(keys).toEqual(
        expect.arrayContaining([
          'description',
          'og:title',
          'og:description',
          'og:url',
          'og:image',
          'og:image:alt',
          'og:type',
          'og:site_name',
          'twitter:card',
          'twitter:title',
          'twitter:description',
          'twitter:image',
        ])
      );
      expect(metadata.metas.find((meta) => meta.key === 'og:url')?.content).toBe(metadata.canonical);
      expect(metadata.metas.find((meta) => meta.key === 'og:title')?.content).toBe(metadata.title);
    }
  });
});

describe('redesign SEO: isolated sample report', () => {
  const sitemap = renderSitemapXml();

  it('keeps /demo outside the indexable registry and sitemap', () => {
    expect(PUBLIC_ROUTES.map((route) => route.path)).not.toContain('/demo');
    expect(PUBLIC_SOURCES).not.toContain('/demo');
    expect(sitemap).not.toContain('/demo');
    expect(isDemoPath('/demo')).toBe(true);
    expect(isDemoPath('/demo/')).toBe(false);
    expect(isDemoPath('/app')).toBe(false);
    expect(isDemoPath('/')).toBe(false);
  });

  it('applies noindex metadata without a canonical or social tags', () => {
    const keys = DEMO_METADATA.metas.map((meta) => meta.key);

    expect(DEMO_METADATA.title).toBe('Sample reconciliation report \u2014 Marginovia');
    expect(DEMO_METADATA.robots).toBe('noindex, nofollow');
    expect(DEMO_METADATA.canonical).toBeUndefined();
    expect(keys).toContain('description');
    expect(keys.some((key) => key.startsWith('og:'))).toBe(false);
    expect(keys.some((key) => key.startsWith('twitter:'))).toBe(false);
    expect(keys).not.toContain('keywords');
    expect(DEMO_METADATA.metas.find((meta) => meta.key === 'description')?.content).toContain('synthetic');
  });

  it('rewrites /demo to its own document rather than the private shell', () => {
    expect(rewriteDestination('/demo')).toBe('/demo.html');
    expect(rewriteDestination('/demo')).not.toBe('/app.html');
    expect(rewriteDestination('/demo.html')).toBeUndefined();
  });

  it('marks both /demo and its static document noindex', () => {
    expect(matchingHeaderValues('/demo', 'X-Robots-Tag')).toContain('noindex');
    expect(matchingHeaderValues('/demo.html', 'X-Robots-Tag')).toContain('noindex');
  });

  it('mirrors the sample route in the static-host fallback', () => {
    const lines = read('public/_redirects')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#'));

    const demoRule = lines.find((line) => line.split(/\s+/)[0] === '/demo');
    expect(demoRule?.split(/\s+/).slice(0, 3)).toEqual(['/demo', '/demo.html', '200']);
    expect(lines.some((line) => line.startsWith('/demo/'))).toBe(false);
  });

  it('emits the sample shell without adding a sitemap entry', () => {
    const prerenderer = read('scripts/prerender.mjs');

    expect(prerenderer).toContain("writeFile(join(distDir, 'demo.html')");
    expect(prerenderer).toContain('DEMO_METADATA');
    expect(prerenderer).toContain('renderSitemapXml()');
  });
});

describe('M2 SEO: registry validation', () => {
  const cloneRoutes = () => PUBLIC_ROUTES.map((route) => ({ ...route }));

  it('accepts the shipped registry', () => {
    expect(() => assertValidPublicRoutes()).not.toThrow();
    expect(PUBLIC_ROUTES.map((route) => route.path)).toEqual([...APPROVED_PUBLIC_PATHS]);
  });

  it('rejects a duplicate path', () => {
    const routes = cloneRoutes();
    routes[1].path = '/';
    expect(() => assertValidPublicRoutes(routes)).toThrow(/duplicate path/);
  });

  it('rejects duplicate output files, titles and descriptions', () => {
    for (const field of ['outputFile', 'title', 'description'] as const) {
      const routes = cloneRoutes();
      routes[1][field] = routes[0][field];
      expect(() => assertValidPublicRoutes(routes), field).toThrow(new RegExp(`duplicate ${field}`));
    }
  });

  it('rejects authenticated workspace paths and the reserved private shell file', () => {
    const workspace = cloneRoutes();
    workspace[0].path = '/app' as PublicRoutePath;
    expect(() => assertValidPublicRoutes(workspace)).toThrow(/workspace routes must never be prerendered/);

    const reserved = cloneRoutes();
    reserved[1].outputFile = 'app.html';
    expect(() => assertValidPublicRoutes(reserved)).toThrow(/reserved for the private application shell/);
  });

  it('rejects malformed paths and a missing approved route', () => {
    const trailingSlash = cloneRoutes();
    trailingSlash[1].path = '/industries/' as PublicRoutePath;
    expect(() => assertValidPublicRoutes(trailingSlash)).toThrow(/lowercase absolute path/);

    expect(() => assertValidPublicRoutes(cloneRoutes().slice(0, 3))).toThrow(/expected exactly 4 public routes/);
  });
});

describe('M2 SEO: brand and social assets', () => {
  it('ships a 1200×630 social image rather than a placeholder', () => {
    const png = readBytes('public/og-image.png');
    expect(png.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(png.readUInt32BE(16)).toBe(OG_IMAGE_WIDTH);
    expect(png.readUInt32BE(20)).toBe(OG_IMAGE_HEIGHT);
    expect(png.length).toBeGreaterThan(10_000);
  });

  it('ships a 180×180 touch icon and a crawlable favicon set', () => {
    const icon = readBytes('public/apple-touch-icon.png');
    expect(icon.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
    expect(icon.readUInt32BE(16)).toBe(180);
    expect(icon.readUInt32BE(20)).toBe(180);

    for (const asset of ['public/favicon.svg', 'public/favicon.ico']) {
      expect(existsSync(resolve(websiteRoot, asset)), asset).toBe(true);
      expect(readBytes(asset).length, asset).toBeGreaterThan(0);
    }
  });

  it('links real icon files and never a data-URI favicon', () => {
    const shell = read('index.html');
    expect(shell).toContain('href="/favicon.ico"');
    expect(shell).toContain('href="/favicon.svg"');
    expect(shell).toContain('href="/apple-touch-icon.png"');
    expect(shell).not.toMatch(/rel="icon"[^>]*href="data:/);
  });
});

describe('M2 SEO: Vercel routing', () => {
  const rewrites = config.rewrites ?? [];

  it('serves each public page from its own prerendered document', () => {
    for (const route of PUBLIC_ROUTES) {
      expect(rewriteDestination(route.path), route.path).toBe(`/${route.outputFile}`);
    }
  });

  it('never sends a public page to the private application shell', () => {
    for (const route of PUBLIC_ROUTES) {
      expect(rewriteDestination(route.path)).not.toBe('/app.html');
    }
  });

  it('serves every authenticated route from the private shell', () => {
    for (const source of APP_SOURCES) {
      expect(rewriteDestination(source), source).toBe('/app.html');
    }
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
  it('rewrites every valid freight route to the private shell', () => {
    for (const route of VALID_FREIGHT_ROUTES) {
      expect(rewriteDestination(route)).toBe('/app.html');
    }
  });

  it('does not keep the unrestricted freight wildcard', () => {
    expect((config.rewrites ?? []).some((rule) => rule.source === '/app/freight/:path*')).toBe(false);
    expect((config.rewrites ?? []).some((rule) => rule.source.startsWith('/app/freight/:'))).toBe(false);
  });

  it('does not rewrite unknown freight routes, so the platform can return a real 404', () => {
    expect(rewriteDestination('/app/freight/nonexistent-test')).toBeUndefined();
    expect(rewriteDestination('/app/freight/jobs/extra')).toBeUndefined();
    expect(rewriteDestination('/app/freightx')).toBeUndefined();
    expect(rewriteDestination('/app/nonexistent-test')).toBeUndefined();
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

describe('M2 SEO: private shell and public documents', () => {
  it('marks the private shell and every nested app route noindex', () => {
    expect(findHeader('/app', 'X-Robots-Tag')?.value).toBe('noindex');
    expect(findHeader('/app/:path*', 'X-Robots-Tag')?.value).toBe('noindex');
    expect(findHeader('/app.html', 'X-Robots-Tag')?.value).toBe('noindex');
  });

  it('marks the prerendered aliases noindex so they cannot compete with canonicals', () => {
    for (const route of PUBLIC_ROUTES.filter((entry) => entry.path !== '/')) {
      expect(matchingHeaderValues(`/${route.outputFile}`, 'X-Robots-Tag'), route.outputFile).toContain('noindex');
    }
  });

  it('does not apply noindex to the canonical public pages', () => {
    for (const route of PUBLIC_ROUTES) {
      expect(matchingHeaderValues(route.path, 'X-Robots-Tag'), route.path).not.toContain('noindex');
    }
  });

  it('does not apply noindex globally', () => {
    const globalNoindex = config.headers?.some(
      (rule) => rule.source === '/(.*)' && rule.headers?.some((header) => header.key === 'X-Robots-Tag')
    );
    expect(globalNoindex).toBeFalsy();
  });

  it('keeps the source shell a noindex template with no marketing metadata', () => {
    const shell = read('index.html');

    expect(shell).toContain('<meta name="robots" content="noindex, nofollow" />');
    expect(shell).not.toMatch(/rel="canonical"/);
    expect(shell).not.toMatch(/og:title|twitter:card/);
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
