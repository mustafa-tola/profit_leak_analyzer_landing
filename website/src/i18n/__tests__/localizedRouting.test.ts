import { describe, expect, it } from 'vitest';
import { PUBLIC_ROUTES, SITE_ORIGIN } from '../../seo/publicRoutes';
import { enMessages, type Catalog } from '../enMessages';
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
import { APPROVED_TRANSLATIONS, publishedLocales, translationProblems } from '../translations';

const home = PUBLIC_ROUTES[0];
const industries = PUBLIC_ROUTES[1];

/** Test-only simulation: never mutates APPROVED_TRANSLATIONS or LOCALES. */
const futureApproved = ['en', 'ur', 'urr', 'pa'] as const;

describe('future localized routing simulation (en, ur, urr, pa)', () => {
  it('maps English paths to unprefixed English and prefixed non-English paths', () => {
    expect(localizedPath('/', 'en')).toBe('/');
    expect(localizedPath('/industries', 'en')).toBe('/industries');
    expect(localizedPath('/', 'ur')).toBe('/ur');
    expect(localizedPath('/industries', 'ur')).toBe('/ur/industries');
    expect(localizedPath('/', 'urr')).toBe('/urr');
    expect(localizedPath('/privacy', 'pa')).toBe('/pa/privacy');
    expect(canonicalUrlFor(home, 'en')).toBe(`${SITE_ORIGIN}/`);
    expect(canonicalUrlFor(home, 'ur')).toBe(`${SITE_ORIGIN}/ur`);
    expect(canonicalUrlFor(industries, 'urr')).toBe(`${SITE_ORIGIN}/urr/industries`);
    expect(canonicalUrlFor(home, 'pa')).toBe(`${SITE_ORIGIN}/pa`);
  });

  it('emits x-default plus distinct en, ur-PK, ur-Latn-PK and pa-PK hreflang alternates', () => {
    expect(hreflangAlternatesFor(home, futureApproved, futureApproved)).toEqual([
      { hreflang: X_DEFAULT, href: `${SITE_ORIGIN}/` },
      { hreflang: 'en', href: `${SITE_ORIGIN}/` },
      { hreflang: 'ur-PK', href: `${SITE_ORIGIN}/ur` },
      { hreflang: 'ur-Latn-PK', href: `${SITE_ORIGIN}/urr` },
      { hreflang: 'pa-PK', href: `${SITE_ORIGIN}/pa` },
    ]);
    expect(hreflangAlternatesFor(industries, futureApproved, futureApproved)).toEqual([
      { hreflang: X_DEFAULT, href: `${SITE_ORIGIN}/industries` },
      { hreflang: 'en', href: `${SITE_ORIGIN}/industries` },
      { hreflang: 'ur-PK', href: `${SITE_ORIGIN}/ur/industries` },
      { hreflang: 'ur-Latn-PK', href: `${SITE_ORIGIN}/urr/industries` },
      { hreflang: 'pa-PK', href: `${SITE_ORIGIN}/pa/industries` },
    ]);
  });

  it('sets canonical, og:url and og:locale for each simulated published locale', () => {
    const urr = buildLocaleMetadata(industries, 'urr', futureApproved, futureApproved);
    expect(urr.canonical).toBe(`${SITE_ORIGIN}/urr/industries`);
    expect(urr.metas.find((meta) => meta.key === 'og:url')?.content).toBe(`${SITE_ORIGIN}/urr/industries`);
    expect(urr.metas.find((meta) => meta.key === 'og:locale')?.content).toBe('ur_PK');
    expect(urr.alternates).toEqual(hreflangAlternatesFor(industries, futureApproved, futureApproved));

    const pa = buildLocaleMetadata(industries, 'pa', futureApproved, futureApproved);
    expect(pa.canonical).toBe(`${SITE_ORIGIN}/pa/industries`);
    expect(pa.metas.find((meta) => meta.key === 'og:url')?.content).toBe(`${SITE_ORIGIN}/pa/industries`);
    expect(pa.metas.find((meta) => meta.key === 'og:locale')?.content).toBe('pa_PK');

    const ur = buildLocaleMetadata(industries, 'ur', futureApproved, futureApproved);
    expect(ur.canonical).toBe(`${SITE_ORIGIN}/ur/industries`);
    expect(ur.metas.find((meta) => meta.key === 'og:locale')?.content).toBe('ur_PK');

    const unapproved = buildLocaleMetadata(industries, 'sd', futureApproved, futureApproved);
    expect(unapproved.canonical).toBe(`${SITE_ORIGIN}/industries`);
    expect(unapproved.metas.find((meta) => meta.key === 'og:locale')?.content).toBe('en_US');
  });

  it('writes sitemap entries only for the four public routes of each approved locale', () => {
    const urls = sitemapUrls(futureApproved, futureApproved);
    expect(urls).toEqual(
      futureApproved.flatMap((locale) => PUBLIC_ROUTES.map((route) => canonicalUrlFor(route, locale))),
    );
    expect(urls).toHaveLength(futureApproved.length * PUBLIC_ROUTES.length);
    expect(urls.every((url) => url.startsWith(SITE_ORIGIN))).toBe(true);
    expect(urls.some((url) => url.includes('/demo') || url.includes('/app'))).toBe(false);
  });

  it('recognizes only approved localized prefixes', () => {
    for (const path of ['/ur', '/ur/industries', '/urr', '/urr/industries', '/pa', '/pa/privacy']) {
      expect(isPublishedLocalizedPath(path, futureApproved, futureApproved)).toBe(true);
    }
    for (const path of ['/xx/', '/demo', '/app/freight', '/', '/industries', '/urdu']) {
      expect(isPublishedLocalizedPath(path, futureApproved, futureApproved)).toBe(false);
    }
  });

  it('applies Shahmukhi RTL and Roman Urdu LTR document attributes', () => {
    expect(documentLocaleAttributes('pa')).toEqual({ lang: 'pa-PK', dir: 'rtl' });
    expect(documentLocaleAttributes('urr')).toEqual({ lang: 'ur-Latn-PK', dir: 'ltr' });
    expect(documentLocaleAttributes('ur')).toEqual({ lang: 'ur-PK', dir: 'rtl' });
  });

  it('includes en, ur and urr in the production approval gate', () => {
    expect(publishedLocales()).toEqual(['en', 'ur', 'urr']);
    expect(Object.keys(APPROVED_TRANSLATIONS)).toEqual(['en', 'ur', 'urr']);
    expect(hreflangAlternatesFor(home)).toEqual([
      { hreflang: X_DEFAULT, href: `${SITE_ORIGIN}/` },
      { hreflang: 'en', href: `${SITE_ORIGIN}/` },
      { hreflang: 'ur-PK', href: `${SITE_ORIGIN}/ur` },
      { hreflang: 'ur-Latn-PK', href: `${SITE_ORIGIN}/urr` },
    ]);
    expect(sitemapUrls()).toHaveLength(PUBLIC_ROUTES.length * 3);
  });

  it('rejects changed protected tokens and mismatched placeholders on a simulated catalog', () => {
    const changedToken: Catalog = structuredClone(enMessages);
    changedToken.dashboard.kpis[0].value = 'PKR 48,240';
    expect(translationProblems(changedToken)).toEqual(
      expect.arrayContaining([expect.stringContaining('Protected financial tokens changed')]),
    );

    const changedPlaceholder: Catalog = structuredClone(enMessages);
    changedPlaceholder.qualifications.sampleData = 'Example data {count}';
    expect(translationProblems(changedPlaceholder)).toEqual(
      expect.arrayContaining([expect.stringContaining('Interpolation placeholders changed')]),
    );
  });
});
