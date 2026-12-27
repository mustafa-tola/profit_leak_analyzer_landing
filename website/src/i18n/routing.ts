import reviewMetadata from '../../review/metadata.json';
import { buildLocaleMetadata, localizedPath } from './localeUrlRules';
import { DEFAULT_LOCALE, type LocaleCode } from './locales';
import { isPublishedLocale } from './translations';
import { getPublicRoute, type DocumentMetadata, type PublicRoute } from '../seo/publicRoutes';

export function localeFromPathname(path: string): LocaleCode {
  const prefix = path.split('/')[1];
  return isPublishedLocale(prefix) && prefix !== DEFAULT_LOCALE &&
    getPublicRoute(path.slice(prefix.length + 1) || '/') ? prefix : DEFAULT_LOCALE;
}

export function localizedUrlFor(target: LocaleCode, url: Location): string | undefined {
  const current = localeFromPathname(url.pathname);
  const path = current === DEFAULT_LOCALE ? url.pathname : url.pathname.slice(current.length + 1) || '/';
  const route = getPublicRoute(path);
  return route && isPublishedLocale(target) ? localizedPath(route.path,target) + url.hash : undefined;
}

function localizedCopy(key: string, locale: LocaleCode) {
  const pair = reviewMetadata[key as keyof typeof reviewMetadata];
  return locale === 'ur' ? pair?.[0] : locale === 'urr' ? pair?.[1] : undefined;
}

function overrideMeta(metas: DocumentMetadata['metas'], key: string, content: string) {
  return metas.map((meta) => (meta.key === key ? { ...meta, content } : meta));
}

/** Public route metadata with localized title, description and social tags. */
export function localizedMetadata(route: PublicRoute, locale: LocaleCode): DocumentMetadata {
  const base = buildLocaleMetadata(route, locale);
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
