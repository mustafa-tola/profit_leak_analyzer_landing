/**
 * Local-only acceptance routing and localized metadata.
 *
 * Imported exclusively by the in-memory Vite transforms in
 * `acceptance/r4-04/vite.config.mjs`. Production sources and `dist/` are never
 * modified. Only `en`, `ur` and `urr` are published inside this harness;
 * `sd`, `pa`, `ps` and `br` remain unapproved and unavailable.
 */
import reviewMetadata from '../../../review/metadata.json';
import { buildLocaleMetadata } from '../../../src/i18n/localeUrlRules';
import {
  APP_METADATA,
  DEMO_METADATA,
  NOT_FOUND_METADATA,
  type DocumentMetadata,
  type PublicRoute,
} from '../../../src/seo/publicRoutes';

export const ACCEPTANCE_LOCALES = ['en', 'ur', 'urr'] as const;
export type AcceptanceLocale = (typeof ACCEPTANCE_LOCALES)[number];

type LocalizedMetadataMap = Record<string, [string, string]>;
const metadataMap = reviewMetadata as LocalizedMetadataMap;

/** Index 0 is Urdu, index 1 is Roman Urdu; English falls back to production copy. */
export function localizedCopy(key: string, locale: AcceptanceLocale): string | undefined {
  if (locale === 'en') return undefined;
  return metadataMap[key]?.[locale === 'ur' ? 0 : 1];
}

export function localeFromPathname(pathname?: string): AcceptanceLocale {
  const value = pathname ?? (typeof window === 'undefined' ? '/' : window.location.pathname);
  if (/^\/urr(?:\/|$)/.test(value)) return 'urr';
  if (/^\/ur(?:\/|$)/.test(value)) return 'ur';
  return 'en';
}

export function localeBasePath(locale: AcceptanceLocale = localeFromPathname()): string {
  return locale === 'en' ? '' : `/${locale}`;
}

/** Strips an approved locale prefix so all route matching happens on English paths. */
export function englishPathFrom(pathname: string): string {
  const locale = localeFromPathname(pathname);
  if (locale === 'en') return pathname || '/';
  const stripped = pathname.slice(locale.length + 1);
  return stripped ? (stripped.startsWith('/') ? stripped : `/${stripped}`) : '/';
}

/**
 * Maps the current URL onto the same English route under the target locale.
 * Hash fragments are preserved; tracking query strings are dropped. Private and
 * sample-report paths (`/demo`, `/app/*`) stay unprefixed.
 */
export function localizedUrlFor(code: string, currentHref?: string): string {
  const target: AcceptanceLocale = (ACCEPTANCE_LOCALES as readonly string[]).includes(code)
    ? (code as AcceptanceLocale)
    : 'en';
  const href = currentHref ?? (typeof window === 'undefined' ? '/' : window.location.href);
  const url = new URL(href, 'http://local-acceptance.invalid');
  const englishPath = englishPathFrom(url.pathname);
  if (englishPath === '/demo' || englishPath === '/app' || englishPath.startsWith('/app/')) {
    return `${englishPath}${url.hash}`;
  }
  const path = target === 'en' ? englishPath : `/${target}${englishPath === '/' ? '' : englishPath}`;
  return `${path}${url.hash}`;
}

function overrideMeta(metas: DocumentMetadata['metas'], key: string, content: string) {
  return metas.map((meta) => (meta.key === key ? { ...meta, content } : meta));
}

/** Public route metadata with localized title, description and social tags. */
export function localizedMetadata(route: PublicRoute, locale: AcceptanceLocale): DocumentMetadata {
  const base = buildLocaleMetadata(route, locale, ACCEPTANCE_LOCALES, ACCEPTANCE_LOCALES);
  if (locale === 'en') return base;

  const title = localizedCopy(`${route.path}.title`, locale) ?? base.title;
  const description = localizedCopy(`${route.path}.description`, locale) ?? route.description;
  const imageAlt = localizedCopy('image.alt', locale);
  let metas = overrideMeta(base.metas, 'description', description);
  metas = overrideMeta(metas, 'og:title', title);
  metas = overrideMeta(metas, 'og:description', description);
  metas = overrideMeta(metas, 'twitter:title', title);
  metas = overrideMeta(metas, 'twitter:description', description);
  if (imageAlt) {
    metas = overrideMeta(metas, 'og:image:alt', imageAlt);
    metas = overrideMeta(metas, 'twitter:image:alt', imageAlt);
  }
  return { ...base, title, metas };
}

/**
 * Noindex document metadata for the private workspace, sample report and 404.
 * Never carries a canonical link, hreflang alternates or social tags.
 */
export function localizedFallbackMetadata(
  kind: 'app' | 'demo' | '404',
  locale: AcceptanceLocale,
): DocumentMetadata {
  const base = kind === 'app' ? APP_METADATA : kind === 'demo' ? DEMO_METADATA : NOT_FOUND_METADATA;
  if (locale === 'en') return base;

  const key = kind === '404' ? '404.title' : `/${kind}.title`;
  const title = localizedCopy(key, locale) ?? base.title;
  let metas = base.metas;
  if (kind === 'demo') {
    const description = localizedCopy('/demo.description', locale);
    if (description) metas = overrideMeta(metas, 'description', description);
  }
  return { ...base, title, metas };
}
