/**
 * Node-side SSR entry for the local-only prerenderer.
 *
 * Uses the transformed `AppShell` with an explicit `initialLocale`, and the
 * same `MemoryRouter` + basename pattern as `src/prerender/entry.tsx`, so each
 * prerendered document contains real localized markup on first paint.
 */
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from '../../../src/App';
import { localizedPath } from '../../../src/i18n/localeUrlRules';
import {
  localeBasePath,
  type AcceptanceLocale,
} from './routing';
import type { PublicRoutePath } from '../../../src/seo/publicRoutes';

export {
  APP_METADATA,
  DEMO_METADATA,
  NOT_FOUND_METADATA,
  PUBLIC_ROUTES,
} from '../../../src/seo/publicRoutes';
export { renderSitemapXml } from '../../../src/seo/sitemap';
export { documentLocaleAttributes } from '../../../src/i18n/storage';
export { publishedLocales } from '../../../src/i18n/translations';
export { ACCEPTANCE_LOCALES, localizedMetadata, localizedFallbackMetadata, localizedCopy } from './routing';

export function renderLocalizedRoute(path: PublicRoutePath, locale: AcceptanceLocale): string {
  return renderToString(
    <MemoryRouter initialEntries={[localizedPath(path, locale)]} basename={localeBasePath(locale)}>
      <MotionConfig reducedMotion="user">
        <AppShell theme="light" setTheme={() => undefined} isDark={false} initialLocale={locale} />
      </MotionConfig>
    </MemoryRouter>,
  );
}
