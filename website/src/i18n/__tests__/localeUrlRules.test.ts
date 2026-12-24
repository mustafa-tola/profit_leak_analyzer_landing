import { describe, expect, it } from 'vitest';
import { PUBLIC_ROUTES, SITE_ORIGIN } from '../../seo/publicRoutes';
import { renderSitemapXml } from '../../seo/sitemap';
import {
  X_DEFAULT,
  buildLocaleMetadata,
  canonicalUrlFor,
  hreflangAlternatesFor,
  isPublishedLocalizedPath,
  localizedPath,
  sitemapUrls,
} from '../localeUrlRules';
import { documentLocaleAttributes } from '../storage';

const home = PUBLIC_ROUTES[0];

describe('locale URL, canonical and hreflang rules', () => {
  it('keeps default English unprefixed and prefixes approved non-English locales', () => {
    expect(localizedPath('/', 'en')).toBe('/');
    expect(localizedPath('/industries', 'en')).toBe('/industries');
    expect(localizedPath('/', 'ur')).toBe('/ur');
    expect(localizedPath('/industries', 'ur')).toBe('/ur/industries');
    expect(canonicalUrlFor(home, 'en')).toBe(`${SITE_ORIGIN}/`);
  });

  it('emits only published locale alternates plus x-default', () => {
    expect(hreflangAlternatesFor(home)).toEqual([
      { hreflang: X_DEFAULT, href: 'https://marginovia.com/' },
      { hreflang: 'en', href: 'https://marginovia.com/' },
    ]);

    const metadata = buildLocaleMetadata(home);
    expect(metadata.canonical).toBe('https://marginovia.com/');
    expect(metadata.alternates).toEqual(hreflangAlternatesFor(home));
    expect(metadata.metas.find((meta) => meta.key === 'og:url')?.content).toBe('https://marginovia.com/');
    expect(metadata.metas.find((meta) => meta.key === 'og:locale')?.content).toBe('en_US');
  });

  it('defines prefixed canonical, hreflang and RTL attributes for registry locales', () => {
    expect(canonicalUrlFor(home, 'ur')).toBe('https://marginovia.com/ur');
    expect(canonicalUrlFor(PUBLIC_ROUTES[1], 'ur')).toBe('https://marginovia.com/ur/industries');
    expect(localizedPath('/', 'pa')).toBe('/pa');
    expect(documentLocaleAttributes('ur')).toEqual({ lang: 'ur-PK', dir: 'rtl' });
    expect(documentLocaleAttributes('pa')).toEqual({ lang: 'pa-PK', dir: 'rtl' });
    expect(documentLocaleAttributes('en')).toEqual({ lang: 'en', dir: 'ltr' });
  });

  it('refuses to emit alternates or sitemap URLs for registered but unapproved locales', () => {
    const attempted = ['en', 'ur'] as const;
    expect(hreflangAlternatesFor(home, attempted)).toEqual([
      { hreflang: X_DEFAULT, href: 'https://marginovia.com/' },
      { hreflang: 'en', href: 'https://marginovia.com/' },
    ]);
    expect(buildLocaleMetadata(home, 'ur', attempted).canonical).toBe('https://marginovia.com/');
    expect(sitemapUrls(attempted)).toHaveLength(PUBLIC_ROUTES.length);
    expect(isPublishedLocalizedPath('/ur/industries', attempted)).toBe(false);
    expect(isPublishedLocalizedPath('/ur')).toBe(false);
    expect(isPublishedLocalizedPath('/ur/industries')).toBe(false);
    expect(sitemapUrls()).toEqual(PUBLIC_ROUTES.map((route) => `${SITE_ORIGIN}${route.path}`));
    expect(renderSitemapXml()).not.toContain('/ur/');
  });
});
