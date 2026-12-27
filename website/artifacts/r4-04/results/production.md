# Production regression logs

Captured locally on the reviewed production sources. Console escapes and the local workspace path were removed.

## accessibility.log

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

## browser.log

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
PASS  home: everything above the preview stays put during hydration (demo top 4484→4484)
PASS  home: the preview keeps its prerendered height (demo height 813→813)
PASS  home: cumulative layout shift stays in the good range (0.0033)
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

## build.log

~~~text
> profit-leak-analyzer@0.0.1 build
> npx vite build --manifest && node scripts/prerender.mjs

vite v5.4.21 building for production...
transforming...
✓ 2998 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                        1.49 kB │ gzip:   0.77 kB
dist/.vite/manifest.json               1.69 kB │ gzip:   0.41 kB
dist/assets/index-BgvR-tm0.css        55.73 kB │ gzip:  10.17 kB
dist/assets/Alert-BshW1UxC.js          4.60 kB │ gzip:   1.64 kB
dist/assets/AppPage-DDbwu0W5.js       73.42 kB │ gzip:  17.23 kB
dist/assets/index-Cut5DWws.js        113.56 kB │ gzip:  31.47 kB
dist/assets/FreightPage-Gr18oZof.js  136.68 kB │ gzip:  32.76 kB
dist/assets/index-sqLjduVe.js        346.34 kB │ gzip: 102.43 kB
dist/assets/ChartLayer-Dr7MrZUj.js   374.85 kB │ gzip: 104.16 kB
✓ built in 7.52s
prerendered /            -> dist/index.html (39955 bytes)
prerendered /industries  -> dist/industries.html (13701 bytes)
prerendered /privacy     -> dist/privacy.html (20307 bytes)
prerendered /terms       -> dist/terms.html (19759 bytes)
prerendered private shell -> dist/app.html (1315 bytes)
emitted noindex sample shell -> dist/demo.html (1506 bytes)
generated sitemap -> dist/sitemap.xml (356 bytes)
~~~

## lint.log

~~~text
> profit-leak-analyzer@0.0.1 lint
> eslint . --ext .js,.jsx,.ts,.tsx


website\acceptance\r4-04\local\ssr-entry.tsx
  25:10  warning  Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components  react-refresh/only-export-components
  26:10  warning  Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components  react-refresh/only-export-components
  27:10  warning  Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components  react-refresh/only-export-components
  28:30  warning  Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components  react-refresh/only-export-components
  28:49  warning  Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components  react-refresh/only-export-components
  28:76  warning  Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components  react-refresh/only-export-components
  30:17  warning  Fast refresh only works when a file only exports components. Use a new file to share constants or functions between components  react-refresh/only-export-components

website\review\entry.tsx
  40:10  warning  Fast refresh only works when a file has exports. Move your component(s) to a separate file  react-refresh/only-export-components
  85:12  warning  Forbidden non-null assertion                                                                @typescript-eslint/no-non-null-assertion

website\review\preview-data.js
  1:7  warning  'messages' is assigned a value but never used  @typescript-eslint/no-unused-vars

website\src\data\sampleReport.ts
  5:17  warning  Forbidden non-null assertion  @typescript-eslint/no-non-null-assertion

✖ 11 problems (0 errors, 11 warnings)
~~~

## localization.log

~~~text
PASS  index.html declares en / ltr
PASS  index.html applies only published locales before hydration
PASS  industries.html declares en / ltr
PASS  industries.html applies only published locales before hydration
PASS  privacy.html declares en / ltr
PASS  privacy.html applies only published locales before hydration
PASS  terms.html declares en / ltr
PASS  terms.html applies only published locales before hydration
PASS  app.html declares en / ltr
PASS  app.html applies only published locales before hydration
PASS  demo.html declares en / ltr
PASS  demo.html applies only published locales before hydration
PASS  index.html keeps approved English <main> text unchanged (3d78b32d739f)
PASS  index.html publishes only x-default and en alternates (x-default=https://marginovia.com/, en=https://marginovia.com/)
PASS  industries.html keeps approved English <main> text unchanged (48eca596097c)
PASS  industries.html publishes only x-default and en alternates (x-default=https://marginovia.com/industries, en=https://marginovia.com/industries)
PASS  privacy.html keeps approved English <main> text unchanged (62a8eed82c48)
PASS  privacy.html publishes only x-default and en alternates (x-default=https://marginovia.com/privacy, en=https://marginovia.com/privacy)
PASS  terms.html keeps approved English <main> text unchanged (96fa7035f38c)
PASS  terms.html publishes only x-default and en alternates (x-default=https://marginovia.com/terms, en=https://marginovia.com/terms)
PASS  app.html has no hreflang alternates
PASS  demo.html has no hreflang alternates
PASS  index.html boot script matches prerender boot script
PASS  boot script guards inherited object keys
PASS  @390: document is en / ltr (en/ltr)
PASS  @390: labelled selector with seven languages, only English enabled ({"lang":"en","dir":"ltr","selectValue":"en","selectVisible":true,"labelText":"Language","helpText":"More languages coming soon.","describedBy":"language-help","optionCount":7,"enabled":["en"],"overflow":0})
PASS  @390: no horizontal overflow (0px)
PASS  @768: document is en / ltr (en/ltr)
PASS  @768: labelled selector with seven languages, only English enabled ({"lang":"en","dir":"ltr","selectValue":"en","selectVisible":true,"labelText":"Language","helpText":"More languages coming soon.","describedBy":"language-help","optionCount":7,"enabled":["en"],"overflow":0})
PASS  @768: no horizontal overflow (0px)
PASS  @1280: document is en / ltr (en/ltr)
PASS  @1280: labelled selector with seven languages, only English enabled ({"lang":"en","dir":"ltr","selectValue":"en","selectVisible":true,"labelText":"Language","helpText":"More languages coming soon.","describedBy":"language-help","optionCount":7,"enabled":["en"],"overflow":0})
PASS  @1280: no horizontal overflow (0px)
PASS  keyboard focus reaches selector with visible focus and cannot select unapproved languages ({"focused":true,"outline":"solid","value":"en","changes":0,"stored":null})
PASS  persistence (unapproved): resolves to approved English ({"lang":"en","dir":"ltr","value":"en","stored":"ur"})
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

## performance.log

~~~text
{
  "route": "/",
  "cls": 0,
  "longTaskCount": 2,
  "longestTaskMs": 251,
  "scriptRequests": 1,
  "scriptBytes": 346782,
  "totalRequests": 6,
  "totalBytes": 448282,
  "domNodes": 429,
  "domContentLoadedMs": 241,
  "loadMs": 403,
  "horizontalOverflow": 0
}
PASS: performance thresholds met.
~~~

## seo-smoke.log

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
PASS  Prerendered HTML references fingerprinted JS and CSS (/assets/index-BgvR-tm0.css, /assets/index-sqLjduVe.js)
PASS  HT-24 /assets/index-BgvR-tm0.css returns 200 with the right MIME type (text/css; charset=utf-8)
PASS  HT-24 /assets/index-sqLjduVe.js returns 200 with the right MIME type (text/javascript; charset=utf-8)
PASS  Social/icon asset /og-image.png is available (200)
PASS  Social/icon asset /favicon.ico is available (200)
PASS  Social/icon asset /favicon.svg is available (200)
PASS  Social/icon asset /apple-touch-icon.png is available (200)
PASS  GET /app returns the private shell with no marketing content (1315 bytes)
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
PASS  GET /sitemap.xml is XML and lists exactly the four canonical pages (https://marginovia.com/, https://marginovia.com/industries, https://marginovia.com/privacy, https://marginovia.com/terms)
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
PASS  Registered app routes parity: vercel rewrites == _redirects == allowlist (no extras) (see vercel.json rewrites and public/_redirects app entries)
PASS  _redirects fallback uses no wildcard or splat app routes
PASS  _redirects lists every app route and points at the private shell
PASS  _redirects points public routes at their own documents

94/94 static SEO smoke checks passed.
~~~

## source-lint.log

~~~text
website\src\data\sampleReport.ts
  5:17  warning  Forbidden non-null assertion  @typescript-eslint/no-non-null-assertion

1 problem (0 errors, 1 warning)
~~~

## test.log

~~~text
> profit-leak-analyzer@0.0.1 test
> vitest run --maxWorkers=1 --minWorkers=1


 RUN  v2.1.9 website

 ✓ src/__tests__/seo.test.ts (50 tests) 24ms
 ✓ src/api/__tests__/analysis-api.test.ts (18 tests) 257ms
 ✓ src/freight/__tests__/validation.test.ts (14 tests) 62ms
 ✓ src/pages/freight/__tests__/freightDashboardPresentation.test.ts (6 tests) 8ms
 ✓ src/pages/__tests__/marketingRebrand.test.tsx (9 tests) 311ms
 ✓ src/pages/freight/__tests__/freightState.test.ts (12 tests) 7ms
 ✓ src/freight/__tests__/rules.test.ts (8 tests) 71ms
 ✓ src/engine/__tests__/regression.test.ts (13 tests) 34ms
 ✓ src/i18n/__tests__/localizedRouting.test.ts (8 tests) 40ms
 ✓ src/i18n/__tests__/locales.test.ts (10 tests) 143ms
 ✓ src/pages/freight/__tests__/freightViewModels.test.ts (6 tests) 6ms
 ✓ src/freight/__tests__/reliability.test.ts (5 tests) 32ms
 ✓ src/api/__tests__/prisma-repository.test.ts (4 tests) 9ms
 ✓ src/ingestion/__tests__/ingestion.test.ts (10 tests) 11ms
 ✓ src/freight/__tests__/settlement.test.ts (4 tests) 37ms
 ✓ src/freight/__tests__/golden-fixture.test.ts (4 tests) 37ms
 ✓ src/freight/__tests__/determinism.test.ts (5 tests) 59ms
 ✓ src/freight/__tests__/exports.test.ts (6 tests) 36ms
 ✓ src/i18n/__tests__/useTranslation.test.tsx (4 tests) 9ms
 ✓ src/lib/__tests__/export.test.ts (6 tests) 5ms
 ✓ src/freight/__tests__/evidence.test.ts (4 tests) 30ms
 ✓ src/api/__tests__/clerk-auth.test.ts (6 tests) 12ms
 ✓ src/pages/freight/__tests__/freightFormat.test.ts (10 tests) 7ms
 ✓ src/i18n/__tests__/localeUrlRules.test.ts (4 tests) 77ms
 ✓ src/freight/__tests__/cohort.test.ts (2 tests) 21ms
 ✓ src/freight/__tests__/limits.test.ts (3 tests) 95ms
 ✓ src/i18n/__tests__/selector.test.tsx (2 tests) 118ms
 ✓ src/engine/__tests__/money.test.ts (8 tests) 6ms
 ✓ src/pages/freight/__tests__/freightRouting.test.tsx (3 tests) 294ms
 ↓ src/api/__tests__/prisma-repository.integration.test.ts (1 test | 1 skipped)
 ✓ src/pages/freight/__tests__/freightExport.test.ts (1 test) 18ms
 ✓ src/pages/freight/__tests__/freightDashboard.test.tsx (1 test) 40ms
 ✓ src/api/__tests__/cors.test.ts (2 tests) 3ms
 ✓ src/engine/__tests__/dates.test.ts (4 tests) 4ms

 Test Files  33 passed | 1 skipped (34)
      Tests  252 passed | 1 skipped (253)
   Start at  19:20:06
   Duration  17.27s (transform 1.24s, setup 0ms, collect 5.78s, tests 1.92s, environment 6ms, prepare 3.04s)
~~~

## tsc.log

~~~text
Exit 0, no diagnostics
~~~
