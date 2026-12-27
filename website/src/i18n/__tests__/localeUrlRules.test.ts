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

  it('emits x-default plus en, ur-PK and ur-Latn-PK hreflang alternates', () => {
    expect(hreflangAlternatesFor(home)).toEqual([
      { hreflang: X_DEFAULT, href: 'https://marginovia.com/' },
      { hreflang: 'en', href: 'https://marginovia.com/' },
      { hreflang: 'ur-PK', href: 'https://marginovia.com/ur' },
      { hreflang: 'ur-Latn-PK', href: 'https://marginovia.com/urr' },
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
    // sd is still registered/unpublished - must be excluded
    const attempted = ['en', 'sd'] as const;
    expect(hreflangAlternatesFor(home, attempted)).toEqual([
      { hreflang: X_DEFAULT, href: 'https://marginovia.com/' },
      { hreflang: 'en', href: 'https://marginovia.com/' },
    ]);
    expect(buildLocaleMetadata(home, 'sd', attempted).canonical).toBe('https://marginovia.com/');
    expect(sitemapUrls(attempted)).toHaveLength(PUBLIC_ROUTES.length);
    expect(isPublishedLocalizedPath('/sd/industries', attempted)).toBe(false);
    expect(isPublishedLocalizedPath('/sd', attempted)).toBe(false);
    expect(isPublishedLocalizedPath('/sd/industries', attempted)).toBe(false);
    // Published locales (en, ur, urr) ARE in the sitemap
    expect(sitemapUrls()).toHaveLength(PUBLIC_ROUTES.length * 3);
    expect(renderSitemapXml()).toContain('/ur/');
    expect(renderSitemapXml()).toContain('/urr/');
  });
});
