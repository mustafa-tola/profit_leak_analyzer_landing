import { PUBLIC_ROUTES, assertValidPublicRoutes, canonicalFor } from './publicRoutes';

export const SITEMAP_FILENAME = 'sitemap.xml';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Renders the sitemap from the public route registry.
 *
 * Deliberately omits `<lastmod>`: the build has no trustworthy per-page
 * modification date, and inventing one would mislead crawlers. Query strings,
 * redirects, the private shell, API paths and error pages can never appear
 * because they are not registry entries.
 */
export function renderSitemapXml(): string {
  assertValidPublicRoutes();

  const urls = PUBLIC_ROUTES.map(
    (route) => `  <url>\n    <loc>${escapeXml(canonicalFor(route))}</loc>\n  </url>`,
  ).join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    '</urlset>',
    '',
  ].join('\n');
}
