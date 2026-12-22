/**
 * Registered private application routes.
 *
 * This is the deploy-routing allowlist for the private SPA shell (`app.html`).
 * It must stay in lockstep with:
 * - React routes in `src/App.tsx`
 * - workspace allowlists in `src/pages/AppPage.tsx` and `src/pages/freight/FreightPage.tsx`
 * - explicit rewrites in `vercel.json` and `public/_redirects`
 *
 * Unknown `/app/*` paths are intentionally NOT listed here so hosts return a
 * genuine 404 (no wildcard/catch-all rewrite).
 */
export const APP_ROUTES = [
  '/app',
  '/app/upload',
  '/app/exceptions',
  '/app/settlements',
  '/app/reports',
  '/app/history',
  '/app/settings',
  '/app/help',
  '/app/freight',
  '/app/freight/import',
  '/app/freight/dashboard',
  '/app/freight/jobs',
  '/app/freight/findings',
];

export const UNKNOWN_APP_ROUTES = [
  '/app/nonexistent-test',
  '/app/nonexistent-test/nested',
  '/app/freight/nonexistent-test',
  '/app/freight/jobs/extra',
  '/app/freightx',
];
