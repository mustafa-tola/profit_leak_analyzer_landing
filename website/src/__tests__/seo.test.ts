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

function findHeader(source: string, key: string) {
  return config.headers?.find((rule) => rule.source === source)?.headers?.find((header) => header.key === key);
}

function assetCachePattern() {
  const source = config.headers?.find((rule) => rule.source.startsWith('/assets/'))?.source;
  const match = source?.match(/^\/assets\/:file\((.*)\)$/);
  if (!match) throw new Error('Expected an /assets/:file(...) cache header source');
  return new RegExp(`^/assets/${match[1]}$`);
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
  const publicSources = ['/', '/industries', '/privacy', '/terms'];
  const appSources = [
    '/app',
    '/app/upload',
    '/app/exceptions',
    '/app/settlements',
    '/app/reports',
    '/app/history',
    '/app/settings',
    '/app/help',
    '/app/freight',
    '/app/freight/:path*',
  ];

  it('rewrites only known document and app routes to the SPA shell', () => {
    expect(rewrites.map((rule) => rule.source)).toEqual([...publicSources, ...appSources]);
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

describe('M1 SEO: static assets and not-found pages', () => {
  it('keeps immutable caching for fingerprinted assets only', () => {
    const matchesAsset = assetCachePattern();

    expect(matchesAsset.test('/assets/index-DD-vrca2.css')).toBe(true);
    expect(matchesAsset.test('/assets/index-B-et84wi.js')).toBe(true);
    expect(matchesAsset.test('/assets/does-not-exist.js')).toBe(false);
  });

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
