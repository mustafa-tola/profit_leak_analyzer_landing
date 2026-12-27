# R4-04 — Baseline production regression evidence

**Branch:** `r4-04-acceptance-local` from `a5e8f65`.
**Production source diff vs `a5e8f65`:** empty for `src/`, `scripts/`, `public/`, `index.html`, `vercel.json`, `package.json`.
**Published output:** English-only (`dist/sitemap.xml` has exactly 4 English URLs; `APPROVED_TRANSLATIONS = { en }`; only `en` has `status: 'published'`).

All commands run from `website/` on Node 24.19.0 with the production build from `a5e8f65`.

| Check | Command | Result | Log |
|---|---|---|---|
| Production build + prerender | `npm.cmd run build` | PASS (4 public docs, app/demo shells, 4-URL sitemap) | [build.log](../results/production.md) |
| TypeScript | `npx.cmd tsc --noEmit` | PASS (0 errors) | [tsc.log](../results/production.md) |
| Source ESLint | `npx.cmd eslint src scripts --ext .js,.jsx,.ts,.tsx` | PASS (0 errors, 1 pre-existing warning in `src/data/sampleReport.ts:5`) | [source-lint.log](../results/production.md) |
| Unit + integration suite | `npm.cmd test -- --maxWorkers=1 --minWorkers=1` | 252 passed, 1 skipped (Prisma DB integration skipped without `PLA_TEST_DATABASE`) | [test.log](../results/production.md) |
| Localization foundation | `node scripts/localization-check.mjs` | 44/44 passed | [localization.log](../results/production.md) |
| Static SEO smoke | `node scripts/seo-smoke.mjs` | 94/94 passed | [seo-smoke.log](../results/production.md) |
| Browser + hydration | `node scripts/browser-check.mjs` | 135/135 passed | [browser.log](../results/production.md) |
| Accessibility smoke | `node scripts/accessibility-check.mjs` | PASS, no violations | [accessibility.log](../results/production.md) |
| Homepage performance | `node scripts/performance-check.mjs` | PASS (CLS 0, overflow 0 px, load 403 ms, 448,282 bytes, 429 DOM nodes) | [performance.log](../results/production.md) |

## Unchanged protected areas

| Area | Evidence of no change |
|---|---|
| Financial logic | `git diff a5e8f65 -- src/engine src/freight src/ingestion` empty; engine regression (13), money (8), dates (4), freight rules (8), settlement (4), cohort (2), determinism (5), golden fixture (4), evidence (4), limits (3), exports (6), validation (14), reliability (5) all pass |
| Authentication | `git diff a5e8f65 -- src/api` empty; `clerk-auth.test.ts` (6), `cors.test.ts` (2), `analysis-api.test.ts` (18), `prisma-repository.test.ts` (4) pass; DB integration test remains skipped |
| Tenant isolation | `git diff a5e8f65 -- src/api src/lib prisma` empty; seller identity / CORS / repository scopes unchanged; production `/app` remains noindex, canonical-free |
| Published localization gate | `git diff a5e8f65 -- src/i18n` empty; `localization-check.mjs` 44/44 confirms English-only boot script, alternates and selector gate |

The first whole-project lint included minified local output. The scoped .eslintignore now excludes just that generated output. The repeated npm lint completed with 0 errors and 11 warnings. See [logs](../results/production.md).
