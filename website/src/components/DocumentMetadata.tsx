import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { applyDocumentMetadata } from '../seo/applyMetadata';
import {
  APP_METADATA,
  DEMO_METADATA,
  NOT_FOUND_METADATA,
  getPublicRoute,
  isAppPath,
  isDemoPath,
} from '../seo/publicRoutes';
import { localizedMetadata } from '../i18n/routing';
import type { LocaleCode } from '../i18n/locales';

/**
 * Owns every document-level metadata tag for the single-page app.
 *
 * Public marketing and legal routes get their title, description, canonical
 * and social tags from the shared registry. Private workspaces and unknown
 * paths get a noindex, canonical-free document, and every tag from the
 * previous page is removed.
 */
export function DocumentMetadata({ locale = 'en' }: { locale?: LocaleCode }) {
  const { pathname } = useLocation();

  useEffect(() => {
    const route = getPublicRoute(pathname);
    const metadata = route
      ? localizedMetadata(route, locale)
      : isAppPath(pathname)
        ? APP_METADATA
        : isDemoPath(pathname)
          ? DEMO_METADATA
          : NOT_FOUND_METADATA;
    applyDocumentMetadata(metadata);
  }, [pathname, locale]);

  return null;
}
