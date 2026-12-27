# R4-03A — Translation Readiness Report

Branch: `r4-03a-translation-readiness` from approved `90b681e3f364c1bf17109c5cb343f174b0b9fc4c` (R4-02).
Local commit: `HEAD` of `r4-03a-translation-readiness` (run `git rev-parse HEAD`; exact SHA recorded in the review handover). Local only; no push/merge/deploy.
Status: ready for owner review. No translations published, no newly enabled languages.

## Result

All public-facing copy, navigation, forms, accessibility labels, validation and status messages are extracted into a typed shared catalog sourced from the approved `src/data/*` English modules. Physical directional utilities were replaced with logical properties and RTL behavior verified at 390/768/1280 in both themes. Approved English renders byte-for-byte unchanged; the production approval gate stays English-only.

## Verification results

| Check | Result |
|---|---|
| `npx.cmd tsc --noEmit` | PASS — 0 errors (`MessageKey` typing enforced) |
| `npm.cmd run lint` | PASS — 0 errors, 1 pre-existing warning (`src/data/sampleReport.ts:5`) |
| `npm.cmd run test` | PASS — 252 passed, 1 skipped (33 test files passed, 1 skipped) |
| `npm.cmd run build` | PASS — Vite build + 4 prerendered public docs, private shell, demo shell, 4-URL sitemap |
| `node scripts/localization-check.mjs` | PASS — 44/44 (incl. frozen English `<main>` hashes + RTL fixture) |
| `npm.cmd run seo:smoke` | PASS — 94/94 |
| `npm.cmd run seo:browser` | PASS — 135/135 (no hydration mismatch or recoverable error) |
| `node scripts/accessibility-check.mjs / /industries /demo` | PASS — 0 violations across 390/768/1280 × light/dark |
| `node scripts/performance-check.mjs /` | PASS — CLS 0, overflow 0, DOM 429, DCL 167 ms, load 269 ms |
| `node scripts/translation-coverage.mjs --write` | PASS — 0 uncovered strings, 0 unknown keys, 10 allowlisted protected tokens |
| `node scripts/rtl-audit.mjs` | PASS — 0 physical directional tokens, all 4 CSS checks true |
| `node scripts/capture-screenshots.mjs --rtl-matrix` | PASS — 18 captures, 0 horizontal overflow in every configuration |
| `src/i18n/__tests__/localizedRouting.test.ts` | PASS — 8/8 future approved-locale simulations (`en`, `ur`, `urr`, `pa`) |

### English unchanged evidence

Frozen `<main>` SHA-256 hashes verified by `scripts/localization-check.mjs` against approved `b3b50eb`/`90b681e`:

| Document | `<main>` SHA-256 (12 chars) |
|---|---|
| `index.html` | `3d78b32d739f` |
| `industries.html` | `48eca596097c` |
| `privacy.html` | `62a8eed82c48` |
| `terms.html` | `96fa7035f38c` |

## Translation coverage

Generated artifacts: `artifacts/r4-03a/translation-coverage.json`, `artifacts/r4-03a/translation-coverage.md`, `artifacts/r4-03a/rtl-audit.json`.

| Metric | Value |
|---|---:|
| Source files scanned | 211 |
| Catalog leaf keys (English source of truth) | 1018 |
| Typed `t(key)` call sites | 769 |
| Unknown catalog keys | 0 |
| Public-facing JSX strings found | 10 |
| Intentional exceptions (allowlisted) | 10 |
| Uncovered public-facing strings | 0 |
| Published locales | `en` |
| Registered but untranslated locales | `ur`, `urr`, `sd`, `pa`, `ps`, `br` (1018 keys each untranslated) |

Catalog modules: `public.ts` 153, `data.ts` 47, `workspace.ts` 468, `freight.ts` 350.
Allowlisted strings: `marginovia` (3 SVG wordmarks), `PKR` (3), `Marginovia`, `seller_id`, `KB)`, `n8n/sample-data/PLA_Realistic_Mixed_Stress/`.

### Locale script and direction

- Punjabi `pa` = `pa-PK` Shahmukhi, `dir="rtl"`, `og:locale="pa_PK"`.
- Roman Urdu `urr` = `ur-Latn-PK`, `dir="ltr"`, distinct `hreflang`, `og:locale="ur_PK"`.
- `APPROVED_TRANSLATIONS` stays `en` only; future localized routing/canonical/hreflang/sitemap/metadata rules are covered by `src/i18n/__tests__/localizedRouting.test.ts` without enabling any language.

## Screenshots and RTL matrix

`artifacts/r4-03a/rtl-screenshots/` contains 18 PNG captures and `rtl-matrix.json` (metrics for every capture):

- `matrix-{390,768,1280}-{light,dark}-{ltr,rtl}.png` — 12 captures of the built English page with direction applied at runtime, both themes, all three viewports. Every capture recorded `overflow: 0`, and `dark: true/false` matched the requested theme.
- `rtl-fixture-{390,768,1280}-{light,dark}.png` — 6 captures of a test-only RTL content fixture injected in the browser (never shipped in `dist/`). Every capture recorded `dir: "rtl"`, `tableAlign: "start"`, `tokenDirection: "ltr"` for financial amounts/reference IDs, `selectBackgroundPosition: "12px 50%"` (mirrored arrow), `overflow: 0`.

Representative captures reviewed: `matrix-390-light-rtl.png` (mobile RTL, no clipping or reversed amounts) and `rtl-fixture-1280-light.png` (RTL table alignment, LTR-isolated `PKR 3,500` / `SAMPLE-ORD-204`, mirrored select arrow).

## Remaining defects / owner decisions

1. All 1018 catalog keys remain untranslated for each of the six non-English locales; translation and review are deferred until approved.
2. Roman Urdu `og:locale` (`ur_PK`) is shared with Urdu because Open Graph has no script subtag; `hreflang` stays distinct (`ur-Latn-PK`).
3. Punjabi `pa` is Shahmukhi/RTL; Gurmukhi would need a separate `pa-Guru-PK` (LTR) locale.
4. RTL first-paint with a real localized catalog is untested until an RTL locale is approved; current RTL checks use injected test content and runtime `dir`.
5. Manual WCAG 2.2 AA screen-reader and real-device testing were not run.
6. One pre-existing ESLint warning (`src/data/sampleReport.ts:5`) remains untouched.

Full detail: `docs/r4-03a-translation-readiness.md`.

## Out of scope / untouched

No published translations, no enabled languages, no localized URLs shipped, no changes to financial calculations, authentication, tenant isolation, SEO routing/metadata allowlists, `_redirects`, `vercel.json`, `robots.txt`, or approved `src/data/*` English copy. No push, merge, or deploy.
