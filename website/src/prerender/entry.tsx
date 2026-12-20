/* eslint-disable react-refresh/only-export-components -- build-time SSR entry, not a Fast Refresh module */
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AppShell } from '../App';
import type { PublicRoutePath } from '../seo/publicRoutes';

export {
  APP_METADATA,
  DEMO_METADATA,
  NOT_FOUND_METADATA,
  PUBLIC_ROUTES,
  buildPublicMetadata,
} from '../seo/publicRoutes';
export { renderSitemapXml } from '../seo/sitemap';

/**
 * Renders one public page through the exact same shell the browser hydrates.
 *
 * `MemoryRouter` keeps a single router instance inside the prerender bundle,
 * which avoids the duplicate-package context failure that `StaticRouter`
 * imports can hit in some Node runners.
 */
export function renderRoute(path: PublicRoutePath): string {
  return renderToString(
    <MemoryRouter initialEntries={[path]}>
      <MotionConfig reducedMotion="user">
        <AppShell theme="light" setTheme={() => undefined} isDark={false} />
      </MotionConfig>
    </MemoryRouter>,
  );
}
