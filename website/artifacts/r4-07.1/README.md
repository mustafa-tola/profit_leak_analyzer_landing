# R4-07.1 production locale routing

Branch `hotfix/r4-07-1-locale-routing` is based on production merge `733c7675`, which contains release `ec8d79c`. This record covers the local gate. The remote gate requires a separate Vercel deployment of the pushed commit.

## Incident and evidence

The [rebuild of the original merge](results/before.json) reproduces the owner's eight 404s. The approved release registered the translated catalogs. Sitemap and alternate generation already enumerated published locales. The production prerender loop still iterated four English paths once, and Vercel had no matching rewrites for either localized prefix.

The old acceptance build used a Vite plugin to replace source code in memory. Its own SSR entry, localized metadata, link handling, document generation and server route table supplied behavior absent from production. In production, React Router matched unprefixed paths, and the locale provider applied local storage after mount. This could neither create missing HTTP documents nor ensure direct localized URLs survived hydration.

| Defect | Change | Local result | Release gate |
|---|---|---|---|
| D1 localized 404s | Prerender every approved page and locale, route each path to its HTML file | 12/12 direct, switch and refresh cases passed | Verify preview HTTP and browser responses |
| D2 unreachable sitemap entries | Require every entry to match an actual response and explicit rewrite | 12/12 reachable | Verify preview sitemap destinations |
| D3 unreachable language alternates | Match all alternate groups to the expected production canonicals and working paths | 48/48 reachable including x-default | Verify preview alternates |

## Routing and files

- [HTML inventory](results/inventory.json) lists source paths, file sizes, language, direction, title and canonical. English uses `index.html`, `industries.html`, `privacy.html` and `terms.html`. Urdu and Roman Urdu use `ur.html` and `urr.html` plus the three corresponding subpages in each locale directory.
- `scripts/prerender.mjs` and `src/prerender/entry.tsx` render each page using the locale from its path. The browser and memory routers use matching basenames. The document owns the first paint. The saved theme is applied before styles load.
- `src/i18n/routing.ts`, `App.tsx`, `LocaleProvider.tsx` and `DocumentMetadata.tsx` use the approved metadata, locale registry and URL rules. Explicit public URLs override stored language. Switching stores the choice and navigates to the corresponding document, retaining the fragment. `PublicLink.tsx` keeps the demo and workspace unprefixed. The approved catalog gate runs at startup and reuses the verified release list. Injected catalogs remain individually checked.
- `vercel.json` and `public/_redirects` map individual paths only. The existing 13 private routes, private headers, demo shell and branded static 404 are preserved. No SPA catch-all was added.
- The old test-only router and transforms have been retired. The acceptance scripts now use `dist` and the shared simulator for `vercel.json`. A missing rewrite or prerendered document fails local acceptance. The simulator cannot certify Vercel edge behavior.

## Local validation

The [production logs](results/production.md) include the clean build and approved English content checks. The original English visible-text hashes are unchanged. No translation catalog, migration, financial engine, authentication or tenant isolation source changed.

| Check | Evidence |
|---|---|
| Regression | 253/253 tests in 34 files, including the isolated PostgreSQL integration. The stale cached client was regenerated from the tracked Prisma schema. Only a fresh loopback cluster was migrated. It was stopped after testing. |
| Routing and metadata | [203 HTTP checks](results/seo-url.json), [12 browser refresh cases](results/route-refresh.json), [12 first paints](results/first-paint.json), [15 persistence checks](results/persistence.json) |
| Browser coverage | [952 checks over 78 rendered states](results/browser-matrix.json) including shared demo, three screen widths and both themes. Missing URLs are checked against the actual shared 404. |
| Accessibility | [248 keyboard and accessibility checks](results/a11y-keyboard.json), [78 axe states](results/wcag.json), [zoom](results/zoom.json) and [fonts](results/fonts.json). Automated evidence does not certify human screen-reader speech or manual WCAG conformance. |
| Release smoke checks | 44 localization, 106 static SEO and 135 browser checks passed. Production accessibility smoke passed. |

### Performance

[English homepage comparison](results/comparison.json) uses medians of three independent uncached runs per viewport. The localized pages had no functioning baseline. Timing varies with host load.

| Viewport | Load before / after | Longest task before / after | Bytes before / after |
|---|---|---|---|
| 1280 desktop | 337 / 330 ms | 175 / 197 ms | 600,606 / 610,654 |
| 390 mobile | 408 / 364 ms | 243 / 66 ms | 574,502 / 584,550 |

The desktop longest task increased 22 ms. Both transfers grew by 10,048 bytes. All four medians showed zero layout shift and horizontal overflow. Separate throttled [mobile](results/performance.md) and [desktop](results/performance-desktop.md) checks passed 30/30 each across three languages.

## Reproduce from website

Run the following in PowerShell with the repository dependencies and local axe tools installed. The database integration requires an explicitly isolated test database with the release schema.

~~~powershell
npm.cmd run build
npm.cmd test -- --maxWorkers=1 --minWorkers=1
npm.cmd run lint
node node_modules/typescript/bin/tsc --noEmit
node scripts/seo-smoke.mjs
foreach ($name in 'localization','browser','accessibility','performance') { node "scripts/$name-check.mjs" }
foreach ($name in 'seo-url-check','route-refresh','first-paint','language-persistence','browser-matrix','wcag','a11y-keyboard','fonts','zoom','header','performance-compare') { node "acceptance/r4-04/tests/$name.mjs" }
node acceptance/r4-04/tests/performance-compare.mjs --desktop
~~~

For the remote gate set `VERCEL_PREVIEW_ORIGIN` to the HTTPS deployment origin without a trailing slash, then repeat `seo-url-check.mjs` and `route-refresh.mjs`. These checks contact the preview directly. Canonicals must still point to marginovia.com. Vercel can add a preview-wide noindex header. Public production indexing rules are checked separately. A protected login page, missing deployment or unverified route is not a pass.
