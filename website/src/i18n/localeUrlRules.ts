/**
 * Locale-specific URL, metadata, canonical, hreflang and sitemap rules.
 *
 * All outputs derive from the translation approval gate: only published
 * locales receive URLs, alternates or sitemap entries. Full rule spec:
 * docs/localization-url-seo-rules.md
 */
import {
  PUBLIC_ROUTES,
  SITE_ORIGIN,
  buildPublicMetadata,
  type DocumentMetadata,
  type PublicRoute,
} from '../seo/publicRoutes';
import { DEFAULT_LOCALE, getLocaleDefinition, ogLocaleFor, type LocaleCode } from './locales';
import { publishedLocales } from './translations';

export type HreflangAlternate = { hreflang: string; href: string };
export const X_DEFAULT = 'x-default';

/** Default English stays unprefixed; approved non-English locales use /{locale}. */
export function localizedPath(englishPath: string, locale: LocaleCode): string {
  if (locale === DEFAULT_LOCALE) return englishPath;
  return `/${locale}${englishPath === '/' ? '' : englishPath}`;
}

export function canonicalUrlFor(route: PublicRoute, locale: LocaleCode = DEFAULT_LOCALE): string {
  return `${SITE_ORIGIN}${localizedPath(route.path, locale)}`;
}

/** Intersects a caller-supplied list with the actual published-catalog approval gate. */
function approvedLocales(locales: readonly LocaleCode[] = publishedLocales()): LocaleCode[] {
  const approved = publishedLocales();
  return locales.filter((code) => approved.includes(code));
}

/** One x-default plus one alternate per published locale; never unapproved ones. */
export function hreflangAlternatesFor(
  route: PublicRoute,
  locales: readonly LocaleCode[] = publishedLocales(),
): HreflangAlternate[] {
  return [
    { hreflang: X_DEFAULT, href: `${SITE_ORIGIN}${route.path}` },
    ...approvedLocales(locales).flatMap((code) => {
      const definition = getLocaleDefinition(code);
      if (!definition || definition.status !== 'published') return [];
      return [{ hreflang: definition.htmlLang, href: canonicalUrlFor(route, code) }];
    }),
  ];
}

export function buildLocaleMetadata(
  route: PublicRoute,
  locale: LocaleCode = DEFAULT_LOCALE,
  locales: readonly LocaleCode[] = publishedLocales(),
): DocumentMetadata {
  const base = buildPublicMetadata(route);
  const allowed = approvedLocales(locales);
  const effectiveLocale = allowed.includes(locale) ? locale : DEFAULT_LOCALE;
  const canonical = canonicalUrlFor(route, effectiveLocale);
  return {
    ...base,
    canonical,
    alternates: hreflangAlternatesFor(route, allowed),
    metas: base.metas.map((meta) => {
      if (meta.attr === 'property' && meta.key === 'og:url') return { ...meta, content: canonical };
      if (meta.attr === 'property' && meta.key === 'og:locale') {
        return { ...meta, content: ogLocaleFor(effectiveLocale) };
      }
      return meta;
    }),
  };
}

export function sitemapUrls(locales: readonly LocaleCode[] = publishedLocales()): string[] {
  return approvedLocales(locales).flatMap((locale) =>
    PUBLIC_ROUTES.map((route) => canonicalUrlFor(route, locale)),
  );
}

/** Rejects unapproved locale prefixes so they can 404 rather than serve English. */
export function isPublishedLocalizedPath(
  pathname: string,
  locales: readonly LocaleCode[] = publishedLocales(),
): boolean {
  for (const locale of approvedLocales(locales)) {
    if (locale === DEFAULT_LOCALE) continue;
    const prefix = `/${locale}`;
    if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return true;
  }
  return false;
}
