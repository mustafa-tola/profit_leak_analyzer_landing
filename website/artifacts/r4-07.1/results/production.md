# Local production test output

Final logs, paths and terminal color codes removed. The test suite used an isolated PostgreSQL 16 cluster. The checked-in schema generated the Prisma client.

## build

~~~text
> profit-leak-analyzer@0.0.1 build
> npx vite build --manifest && node scripts/prerender.mjs

vite v5.4.21 building for production...
transforming...
✓ 3003 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                        1.36 kB │ gzip:   0.69 kB
dist/.vite/manifest.json               1.69 kB │ gzip:   0.41 kB
dist/assets/index-DGlG5aM-.css        58.52 kB │ gzip:  10.75 kB
dist/assets/Alert-DcjHxqAb.js          4.60 kB │ gzip:   1.65 kB
dist/assets/AppPage-DBHrHv5g.js       73.42 kB │ gzip:  17.23 kB
dist/assets/index-DqVlg3li.js        113.56 kB │ gzip:  31.48 kB
dist/assets/FreightPage-D5dM4pwV.js  136.67 kB │ gzip:  32.76 kB
dist/assets/ChartLayer-D3qFs6XD.js   374.85 kB │ gzip: 104.16 kB
dist/assets/index-Cgiov7JF.js        475.40 kB │ gzip: 145.90 kB
✓ built in 10.57s
prerendered /            -> dist/index.html (40774 bytes)
prerendered /industries  -> dist/industries.html (14374 bytes)
prerendered /privacy     -> dist/privacy.html (20974 bytes)
prerendered /terms       -> dist/terms.html (20422 bytes)
prerendered /ur          -> dist/ur.html (45337 bytes)
prerendered /ur/industries -> dist/ur/industries.html (16006 bytes)
prerendered /ur/privacy  -> dist/ur/privacy.html (24274 bytes)
prerendered /ur/terms    -> dist/ur/terms.html (22826 bytes)
prerendered /urr         -> dist/urr.html (41728 bytes)
prerendered /urr/industries -> dist/urr/industries.html (14756 bytes)
prerendered /urr/privacy -> dist/urr/privacy.html (21200 bytes)
prerendered /urr/terms   -> dist/urr/terms.html (20541 bytes)
prerendered private shell -> dist/app.html (1186 bytes)
emitted noindex sample shell -> dist/demo.html (1377 bytes)
generated sitemap -> dist/sitemap.xml (874 bytes)
~~~

## test-postgres

~~~text
> profit-leak-analyzer@0.0.1 test
> vitest run --maxWorkers=1 --minWorkers=1


 RUN  v2.1.9 website

 ✓ src/__tests__/seo.test.ts (50 tests) 25ms
 ✓ src/api/__tests__/analysis-api.test.ts (18 tests) 272ms
 ✓ src/freight/__tests__/validation.test.ts (14 tests) 84ms
 ✓ src/pages/__tests__/marketingRebrand.test.tsx (9 tests) 67ms
 ✓ src/pages/freight/__tests__/freightDashboardPresentation.test.ts (6 tests) 9ms
 ✓ src/pages/freight/__tests__/freightState.test.ts (12 tests) 8ms
 ✓ src/freight/__tests__/rules.test.ts (8 tests) 103ms
 ✓ src/engine/__tests__/regression.test.ts (13 tests) 41ms
 ✓ src/i18n/__tests__/locales.test.ts (10 tests) 96ms
 ✓ src/i18n/__tests__/localizedRouting.test.ts (8 tests) 17ms
 ✓ src/pages/freight/__tests__/freightViewModels.test.ts (6 tests) 6ms
 ✓ src/freight/__tests__/reliability.test.ts (5 tests) 39ms
 ✓ src/api/__tests__/prisma-repository.test.ts (4 tests) 8ms
 ✓ src/ingestion/__tests__/ingestion.test.ts (10 tests) 10ms
 ✓ src/freight/__tests__/settlement.test.ts (4 tests) 63ms
 ✓ src/freight/__tests__/golden-fixture.test.ts (4 tests) 58ms
 ✓ src/freight/__tests__/determinism.test.ts (5 tests) 61ms
 ✓ src/freight/__tests__/exports.test.ts (6 tests) 53ms
 ✓ src/i18n/__tests__/useTranslation.test.tsx (4 tests) 10ms
 ✓ src/lib/__tests__/export.test.ts (6 tests) 4ms
 ✓ src/freight/__tests__/evidence.test.ts (4 tests) 35ms
 ✓ src/i18n/__tests__/localeUrlRules.test.ts (4 tests) 7ms
 ✓ src/api/__tests__/clerk-auth.test.ts (6 tests) 14ms
 ✓ src/pages/freight/__tests__/freightFormat.test.ts (10 tests) 20ms
 ✓ src/freight/__tests__/cohort.test.ts (2 tests) 25ms
 ✓ src/freight/__tests__/limits.test.ts (3 tests) 100ms
 ✓ src/i18n/__tests__/selector.test.tsx (2 tests) 28ms
 ✓ src/engine/__tests__/money.test.ts (8 tests) 6ms
 ✓ src/pages/freight/__tests__/freightRouting.test.tsx (3 tests) 37ms
 ✓ src/api/__tests__/prisma-repository.integration.test.ts (1 test) 81ms
 ✓ src/pages/freight/__tests__/freightExport.test.ts (1 test) 16ms
 ✓ src/pages/freight/__tests__/freightDashboard.test.tsx (1 test) 40ms
 ✓ src/api/__tests__/cors.test.ts (2 tests) 3ms
 ✓ src/engine/__tests__/dates.test.ts (4 tests) 4ms

 Test Files  34 passed (34)
      Tests  253 passed (253)
   Start at  17:25:24
   Duration  18.29s (transform 1.37s, setup 0ms, collect 6.71s, tests 1.45s, environment 7ms, prepare 3.35s)
~~~

## lint

~~~text
> profit-leak-analyzer@0.0.1 lint
> eslint . --ext .js,.jsx,.ts,.tsx


website\review\entry.tsx
  40:10  warning  Fast refresh only works when a file has exports. Move your component(s) to a separate file  react-refresh/only-export-components
  85:12  warning  Forbidden non-null assertion                                                                @typescript-eslint/no-non-null-assertion

website\review\preview-data.js
  1:7  warning  'messages' is assigned a value but never used  @typescript-eslint/no-unused-vars

website\src\data\sampleReport.ts
  5:17  warning  Forbidden non-null assertion  @typescript-eslint/no-non-null-assertion

✖ 4 problems (0 errors, 4 warnings)
~~~

## tsc

~~~text
Exit 0, no diagnostics
~~~

## localization

~~~text
PASS  index.html declares en / ltr
PASS  index.html does not override direction from storage
PASS  industries.html declares en / ltr
PASS  industries.html does not override direction from storage
PASS  privacy.html declares en / ltr
PASS  privacy.html does not override direction from storage
PASS  terms.html declares en / ltr
PASS  terms.html does not override direction from storage
PASS  app.html declares en / ltr
PASS  app.html does not override direction from storage
PASS  demo.html declares en / ltr
PASS  demo.html does not override direction from storage
PASS  index.html keeps approved English <main> text unchanged (3d78b32d739f)
PASS  index.html publishes exactly the approved alternates (x-default=https://marginovia.com/, en=https://marginovia.com/, ur-PK=https://marginovia.com/ur, ur-Latn-PK=https://marginovia.com/urr)
PASS  industries.html keeps approved English <main> text unchanged (48eca596097c)
PASS  industries.html publishes exactly the approved alternates (x-default=https://marginovia.com/industries, en=https://marginovia.com/industries, ur-PK=https://marginovia.com/ur/industries, ur-Latn-PK=https://marginovia.com/urr/industries)
PASS  privacy.html keeps approved English <main> text unchanged (62a8eed82c48)
PASS  privacy.html publishes exactly the approved alternates (x-default=https://marginovia.com/privacy, en=https://marginovia.com/privacy, ur-PK=https://marginovia.com/ur/privacy, ur-Latn-PK=https://marginovia.com/urr/privacy)
PASS  terms.html keeps approved English <main> text unchanged (96fa7035f38c)
PASS  terms.html publishes exactly the approved alternates (x-default=https://marginovia.com/terms, en=https://marginovia.com/terms, ur-PK=https://marginovia.com/ur/terms, ur-Latn-PK=https://marginovia.com/urr/terms)
PASS  app.html has no hreflang alternates
PASS  demo.html has no hreflang alternates
PASS  dev document respects URL locale
PASS  @390: document is en / ltr (en/ltr)
PASS  @390: labelled selector with seven languages, only published languages enabled ({"lang":"en","dir":"ltr","selectValue":"en","selectVisible":true,"labelText":"Language","helpText":"More languages coming soon.","describedBy":"language-help","optionCount":7,"enabled":["en","ur","urr"],"overflow":0})
PASS  @390: no horizontal overflow (0px)
PASS  @768: document is en / ltr (en/ltr)
PASS  @768: labelled selector with seven languages, only published languages enabled ({"lang":"en","dir":"ltr","selectValue":"en","selectVisible":true,"labelText":"Language","helpText":"More languages coming soon.","describedBy":"language-help","optionCount":7,"enabled":["en","ur","urr"],"overflow":0})
PASS  @768: no horizontal overflow (0px)
PASS  @1280: document is en / ltr (en/ltr)
PASS  @1280: labelled selector with seven languages, only published languages enabled ({"lang":"en","dir":"ltr","selectValue":"en","selectVisible":true,"labelText":"Language","helpText":"More languages coming soon.","describedBy":"language-help","optionCount":7,"enabled":["en","ur","urr"],"overflow":0})
PASS  @1280: no horizontal overflow (0px)
PASS  keyboard focus reaches selector with visible focus and cannot select unapproved languages ({"focused":true,"outline":"solid","value":"ur","stored":"ur"})
PASS  persistence (unapproved): resolves to approved English ({"lang":"en","dir":"ltr","value":"en","stored":"sd"})
PASS  persistence (stale): resolves to approved English ({"lang":"en","dir":"ltr","value":"en","stored":"ur"})
PASS  persistence (invalid): resolves to approved English ({"lang":"en","dir":"ltr","value":"en","stored":"xx-invalid"})
PASS  persistence (prototype constructor): resolves to approved English ({"lang":"en","dir":"ltr","value":"en","stored":"constructor"})
PASS  persistence (prototype toString): resolves to approved English ({"lang":"en","dir":"ltr","value":"en","stored":"toString"})
PASS  persistence (prototype __proto__): resolves to approved English ({"lang":"en","dir":"ltr","value":"en","stored":"__proto__"})
PASS  persistence (approved): resolves to approved English ({"lang":"en","dir":"ltr","value":"en","stored":"en"})
PASS  approved preference is saved
PASS  @390: RTL test content mirrors layout and isolates financial tokens ({"direction":"rtl","tableAlign":"start","tokenDirection":"ltr","selectBackgroundPosition":"12px 50%","overflow":0})
PASS  @768: RTL test content mirrors layout and isolates financial tokens ({"direction":"rtl","tableAlign":"start","tokenDirection":"ltr","selectBackgroundPosition":"12px 50%","overflow":0})
PASS  @1280: RTL test content mirrors layout and isolates financial tokens ({"direction":"rtl","tableAlign":"start","tokenDirection":"ltr","selectBackgroundPosition":"12px 50%","overflow":0})

44/44 localization foundation checks passed.
~~~

## seo-smoke

~~~text
PASS  GET / returns prerendered HTML (200 text/html; charset=utf-8)
PASS  GET / contains real body content without JavaScript (h1 count 1)
PASS  GET / has the approved title (Financial Reconciliation & Profit Leak Detection | Marginovia)
PASS  GET / has exactly one absolute canonical (https://marginovia.com/)
PASS  GET / is indexable and has no meta keywords (index, follow)
PASS  GET / declares the private shell as a separate document
PASS  GET / links crawlable icons instead of a data URI
PASS  GET / ships the complete social card
PASS  GET / leaks no credentials or customer records
PASS  GET /industries returns prerendered HTML (200 text/html; charset=utf-8)
PASS  GET /industries contains real body content without JavaScript (h1 count 1)
PASS  GET /industries has the approved title (Freight & E-commerce Reconciliation | Marginovia)
PASS  GET /industries has exactly one absolute canonical (https://marginovia.com/industries)
PASS  GET /industries is indexable and has no meta keywords (index, follow)
PASS  GET /industries declares the private shell as a separate document
PASS  GET /industries links crawlable icons instead of a data URI
PASS  GET /industries ships the complete social card
PASS  GET /industries leaks no credentials or customer records
PASS  GET /privacy returns prerendered HTML (200 text/html; charset=utf-8)
PASS  GET /privacy contains real body content without JavaScript (h1 count 1)
PASS  GET /privacy has the approved title (Privacy Policy | Marginovia)
PASS  GET /privacy has exactly one absolute canonical (https://marginovia.com/privacy)
PASS  GET /privacy is indexable and has no meta keywords (index, follow)
PASS  GET /privacy declares the private shell as a separate document
PASS  GET /privacy links crawlable icons instead of a data URI
PASS  GET /privacy ships the complete social card
PASS  GET /privacy leaks no credentials or customer records
PASS  GET /terms returns prerendered HTML (200 text/html; charset=utf-8)
PASS  GET /terms contains real body content without JavaScript (h1 count 1)
PASS  GET /terms has the approved title (Terms of Service | Marginovia)
PASS  GET /terms has exactly one absolute canonical (https://marginovia.com/terms)
PASS  GET /terms is indexable and has no meta keywords (index, follow)
PASS  GET /terms declares the private shell as a separate document
PASS  GET /terms links crawlable icons instead of a data URI
PASS  GET /terms ships the complete social card
PASS  GET /terms leaks no credentials or customer records
PASS  Public titles and descriptions are unique
PASS  Homepage links to every other public page so crawlers can reach them
PASS  Social metadata uses absolute URLs and the large card
PASS  Prerendered HTML references fingerprinted JS and CSS (/assets/index-DGlG5aM-.css, /assets/index-Cgiov7JF.js)
PASS  HT-24 /assets/index-DGlG5aM-.css returns 200 with the right MIME type (text/css; charset=utf-8)
PASS  HT-24 /assets/index-Cgiov7JF.js returns 200 with the right MIME type (text/javascript; charset=utf-8)
PASS  Social/icon asset /og-image.png is available (200)
PASS  Social/icon asset /favicon.ico is available (200)
PASS  Social/icon asset /favicon.svg is available (200)
PASS  Social/icon asset /apple-touch-icon.png is available (200)
PASS  GET /app returns the private shell with no marketing content (1186 bytes)
PASS  GET /app is noindex (noindex, nofollow)
PASS  GET /app exposes no canonical or social metadata
PASS  Private shell leaks no credentials or financial sample data
PASS  /app.html is reachable but noindex by configuration
PASS  GET /app serves the private shell (200)
PASS  GET /app/upload serves the private shell (200)
PASS  GET /app/exceptions serves the private shell (200)
PASS  GET /app/settlements serves the private shell (200)
PASS  GET /app/reports serves the private shell (200)
PASS  GET /app/history serves the private shell (200)
PASS  GET /app/settings serves the private shell (200)
PASS  GET /app/help serves the private shell (200)
PASS  GET /app/freight serves the private shell (200)
PASS  GET /app/freight/import serves the private shell (200)
PASS  GET /app/freight/dashboard serves the private shell (200)
PASS  GET /app/freight/jobs serves the private shell (200)
PASS  GET /app/freight/findings serves the private shell (200)
PASS  GET /this-page-does-not-exist-xyz returns a real 404 (404)
PASS  GET /app/nonexistent-test returns a real 404 (404)
PASS  GET /app/nonexistent-test/nested returns a real 404 (404)
PASS  GET /app/freight/nonexistent-test returns a real 404 (404)
PASS  GET /app/freight/jobs/extra returns a real 404 (404)
PASS  GET /app/freightx returns a real 404 (404)
PASS  GET /index.html redirects permanently to / (308 /)
PASS  GET /industries/ normalises to /industries (308 /industries)
PASS  Tracking parameters do not change the canonical
PASS  Tracking parameters preserve the industries canonical
PASS  Alias /industries.html is served but not indexable (200)
PASS  Alias /privacy.html is served but not indexable (200)
PASS  Alias /terms.html is served but not indexable (200)
PASS  GET /robots.txt is plain text and matches the M1 content
PASS  robots.txt does not disallow /app
PASS  GET /sitemap.xml is XML and lists exactly the twelve canonical pages (https://marginovia.com/, https://marginovia.com/industries, https://marginovia.com/privacy, https://marginovia.com/terms, https://marginovia.com/ur, https://marginovia.com/ur/industries, https://marginovia.com/ur/privacy, https://marginovia.com/ur/terms, https://marginovia.com/urr, https://marginovia.com/urr/industries, https://marginovia.com/urr/privacy, https://marginovia.com/urr/terms)
PASS  Sitemap omits lastmod, query strings and app paths
PASS  Missing asset /assets/does-not-exist.js returns 404 (404)
PASS  vercel.json applies no long-lived cache to /assets/does-not-exist.js
PASS  Missing asset /assets/index-AbCd1234.js returns 404 (404)
PASS  vercel.json applies no long-lived cache to /assets/index-AbCd1234.js
PASS  vercel.json applies no long-lived or immutable cache anywhere
PASS  vercel.json does not add a pattern cache rule for /assets
PASS  Every app route has an explicit rewrite to the private shell
PASS  No rewrite sends public pages to the private shell
PASS  Unknown app paths are not rewritten, so the platform can return 404
PASS  / maps to its own published HTML
PASS  /industries maps to its own published HTML
PASS  /privacy maps to its own published HTML
PASS  /terms maps to its own published HTML
PASS  /ur maps to its own published HTML
PASS  /ur/industries maps to its own published HTML
PASS  /ur/privacy maps to its own published HTML
PASS  /ur/terms maps to its own published HTML
PASS  /urr maps to its own published HTML
PASS  /urr/industries maps to its own published HTML
PASS  /urr/privacy maps to its own published HTML
PASS  /urr/terms maps to its own published HTML
PASS  Registered app routes parity: vercel rewrites == _redirects == allowlist (no extras) (see vercel.json rewrites and public/_redirects app entries)
PASS  _redirects fallback uses no wildcard or splat app routes
PASS  _redirects lists every app route and points at the private shell
PASS  _redirects points public routes at their own documents

106/106 static SEO smoke checks passed.
~~~

## browser

~~~text
PASS  / hydrates the prerendered markup (true)
PASS  / keeps exactly one h1 (1)
PASS  / keeps its real heading (See what was paid, what is missing, and why.)
PASS  / keeps its approved title (Financial Reconciliation & Profit Leak Detection | Marginovia)
PASS  / keeps one absolute canonical (https://marginovia.com/)
PASS  / stays indexable with no keywords (index, follow)
PASS  / keeps one navigation and footer (1/1)
PASS  homepage has a static preview without charts
PASS  /industries hydrates the prerendered markup (true)
PASS  /industries keeps exactly one h1 (1)
PASS  /industries keeps its real heading (Built for your business)
PASS  /industries keeps its approved title (Freight & E-commerce Reconciliation | Marginovia)
PASS  /industries keeps one absolute canonical (https://marginovia.com/industries)
PASS  /industries stays indexable with no keywords (index, follow)
PASS  /industries keeps one navigation and footer (1/1)
PASS  /privacy hydrates the prerendered markup (true)
PASS  /privacy keeps exactly one h1 (1)
PASS  /privacy keeps its real heading (Privacy Policy)
PASS  /privacy keeps its approved title (Privacy Policy | Marginovia)
PASS  /privacy keeps one absolute canonical (https://marginovia.com/privacy)
PASS  /privacy stays indexable with no keywords (index, follow)
PASS  /privacy keeps one navigation and footer (1/1)
PASS  /terms hydrates the prerendered markup (true)
PASS  /terms keeps exactly one h1 (1)
PASS  /terms keeps its real heading (Terms of Service)
PASS  /terms keeps its approved title (Terms of Service | Marginovia)
PASS  /terms keeps one absolute canonical (https://marginovia.com/terms)
PASS  /terms stays indexable with no keywords (index, follow)
PASS  /terms keeps one navigation and footer (1/1)
PASS  home: header and heading do not move during hydration (header 0→0, h1 170→170)
PASS  home: everything above the preview stays put during hydration (demo top 4493→4493)
PASS  home: the preview keeps its prerendered height (demo height 814→814)
PASS  home: cumulative layout shift stays in the good range (0.0016)
PASS  client nav: industries heading renders (Built for your business)
PASS  client nav: marketing title updates (Freight & E-commerce Reconciliation | Marginovia)
PASS  client nav: canonical updates with the route (https://marginovia.com/industries)
PASS  client nav: og:url follows the canonical (https://marginovia.com/industries)
PASS  client nav: still one h1 after route change (1)
PASS  sample report is noindex (noindex, nofollow)
PASS  sample report heading (Sample reconciliation report)
PASS  homepage preview avoids chart execution
PASS  client nav: home keeps one h1 after returning (1)
PASS  client nav: private shell title replaces marketing title (Marginovia workspace)
PASS  client nav: private shell removes the canonical (null)
PASS  client nav: private shell is noindex (noindex, nofollow)
PASS  client nav: private shell shows no marketing headline
PASS  client nav: private shell removes all social tags (0)
PASS  history back: returns to the industries document metadata (Freight & E-commerce Reconciliation | Marginovia / https://marginovia.com/industries)
PASS  history forward: returns to the private shell metadata (Marginovia workspace / null)
PASS  unknown path: renders the existing NotFoundPage (We could not find that page)
PASS  unknown path: is noindex and canonical-free (noindex, nofollow)
PASS  unknown path: shows no financial tables (0)
PASS  invalid workspace path: renders the existing NotFoundPage (We could not find that page)
PASS  invalid workspace path: is canonical-free (null)
PASS  direct load /app: serves private shell (not prerendered) (false)
PASS  direct load /app: mounts client content (1)
PASS  direct load /app: private title is applied (Marginovia workspace)
PASS  direct load /app: private shell is noindex (noindex, nofollow)
PASS  direct load /app: keeps no canonical (null)
PASS  direct load /app: shows no marketing headline
PASS  direct load /app/upload: serves private shell (not prerendered) (false)
PASS  direct load /app/upload: mounts client content (1)
PASS  direct load /app/upload: private title is applied (Marginovia workspace)
PASS  direct load /app/upload: private shell is noindex (noindex, nofollow)
PASS  direct load /app/upload: keeps no canonical (null)
PASS  direct load /app/upload: shows no marketing headline
PASS  direct load /app/exceptions: serves private shell (not prerendered) (false)
PASS  direct load /app/exceptions: mounts client content (1)
PASS  direct load /app/exceptions: private title is applied (Marginovia workspace)
PASS  direct load /app/exceptions: private shell is noindex (noindex, nofollow)
PASS  direct load /app/exceptions: keeps no canonical (null)
PASS  direct load /app/exceptions: shows no marketing headline
PASS  direct load /app/settlements: serves private shell (not prerendered) (false)
PASS  direct load /app/settlements: mounts client content (1)
PASS  direct load /app/settlements: private title is applied (Marginovia workspace)
PASS  direct load /app/settlements: private shell is noindex (noindex, nofollow)
PASS  direct load /app/settlements: keeps no canonical (null)
PASS  direct load /app/settlements: shows no marketing headline
PASS  direct load /app/reports: serves private shell (not prerendered) (false)
PASS  direct load /app/reports: mounts client content (1)
PASS  direct load /app/reports: private title is applied (Marginovia workspace)
PASS  direct load /app/reports: private shell is noindex (noindex, nofollow)
PASS  direct load /app/reports: keeps no canonical (null)
PASS  direct load /app/reports: shows no marketing headline
PASS  direct load /app/history: serves private shell (not prerendered) (false)
PASS  direct load /app/history: mounts client content (1)
PASS  direct load /app/history: private title is applied (Marginovia workspace)
PASS  direct load /app/history: private shell is noindex (noindex, nofollow)
PASS  direct load /app/history: keeps no canonical (null)
PASS  direct load /app/history: shows no marketing headline
PASS  direct load /app/settings: serves private shell (not prerendered) (false)
PASS  direct load /app/settings: mounts client content (1)
PASS  direct load /app/settings: private title is applied (Marginovia workspace)
PASS  direct load /app/settings: private shell is noindex (noindex, nofollow)
PASS  direct load /app/settings: keeps no canonical (null)
PASS  direct load /app/settings: shows no marketing headline
PASS  direct load /app/help: serves private shell (not prerendered) (false)
PASS  direct load /app/help: mounts client content (1)
PASS  direct load /app/help: private title is applied (Marginovia workspace)
PASS  direct load /app/help: private shell is noindex (noindex, nofollow)
PASS  direct load /app/help: keeps no canonical (null)
PASS  direct load /app/help: shows no marketing headline
PASS  direct load /app/freight: serves private shell (not prerendered) (false)
PASS  direct load /app/freight: mounts client content (1)
PASS  direct load /app/freight: private title is applied (Marginovia workspace)
PASS  direct load /app/freight: private shell is noindex (noindex, nofollow)
PASS  direct load /app/freight: keeps no canonical (null)
PASS  direct load /app/freight: shows no marketing headline
PASS  direct load /app/freight/import: serves private shell (not prerendered) (false)
PASS  direct load /app/freight/import: mounts client content (1)
PASS  direct load /app/freight/import: private title is applied (Marginovia workspace)
PASS  direct load /app/freight/import: private shell is noindex (noindex, nofollow)
PASS  direct load /app/freight/import: keeps no canonical (null)
PASS  direct load /app/freight/import: shows no marketing headline
PASS  direct load /app/freight/dashboard: serves private shell (not prerendered) (false)
PASS  direct load /app/freight/dashboard: mounts client content (1)
PASS  direct load /app/freight/dashboard: private title is applied (Marginovia workspace)
PASS  direct load /app/freight/dashboard: private shell is noindex (noindex, nofollow)
PASS  direct load /app/freight/dashboard: keeps no canonical (null)
PASS  direct load /app/freight/dashboard: shows no marketing headline
PASS  direct load /app/freight/jobs: serves private shell (not prerendered) (false)
PASS  direct load /app/freight/jobs: mounts client content (1)
PASS  direct load /app/freight/jobs: private title is applied (Marginovia workspace)
PASS  direct load /app/freight/jobs: private shell is noindex (noindex, nofollow)
PASS  direct load /app/freight/jobs: keeps no canonical (null)
PASS  direct load /app/freight/jobs: shows no marketing headline
PASS  direct load /app/freight/findings: serves private shell (not prerendered) (false)
PASS  direct load /app/freight/findings: mounts client content (1)
PASS  direct load /app/freight/findings: private title is applied (Marginovia workspace)
PASS  direct load /app/freight/findings: private shell is noindex (noindex, nofollow)
PASS  direct load /app/freight/findings: keeps no canonical (null)
PASS  direct load /app/freight/findings: shows no marketing headline
PASS  direct load: unknown workspace path serves the branded 404 document (Page not found — Marginovia / We could not find that page)
PASS  direct load: 404 document exposes no canonical (null)
PASS  no hydration mismatch or recoverable error logged

135/135 browser checks passed.
~~~

## accessibility

~~~text
Checked / light @390px
Checked / dark @390px
Checked / light @768px
Checked / dark @768px
Checked / light @1280px
Checked / dark @1280px
Checked /demo light @390px
Checked /demo dark @390px
Checked /demo light @768px
Checked /demo dark @768px
Checked /demo light @1280px
Checked /demo dark @1280px

PASS: automated accessibility checks found no violations.
~~~

## performance

~~~text
{
  "route": "/",
  "cls": 0,
  "longTaskCount": 1,
  "longestTaskMs": 81,
  "scriptRequests": 1,
  "scriptBytes": 506356,
  "totalRequests": 6,
  "totalBytes": 610654,
  "domNodes": 444,
  "domContentLoadedMs": 368,
  "loadMs": 373,
  "horizontalOverflow": 0
}
PASS: performance thresholds met.
~~~

## final-first-paint

~~~text
12 pre-hydration checks, failures 0
~~~

## final-seo-url-check

~~~text
seo-url-check: 203 passed, 0 failed
~~~

## final-route-refresh

~~~text
12 direct loads, switches and refreshes. Failed paths []
~~~

## final-language-persistence

~~~text
language-persistence: 15 passed, 0 failed
~~~

## final-browser-matrix

~~~text
browser-matrix: 952 passed, 0 failed; 78 rows, 78 screenshots
~~~

## final-wcag

~~~text
78 states 0 with issues
~~~

## final-a11y-keyboard

~~~text
a11y-keyboard: 248 passed, 0 failed; 2 manual checks pending (NVDA/VoiceOver, 200%/400% zoom)
~~~

## final-fonts

~~~text
26 checks [] overflow
~~~

## final-zoom

~~~text
52 checks, failures 0 undefined
~~~

## final-header

~~~text
27 checks, failures []
42 paint and interaction checks, failures 0
~~~
