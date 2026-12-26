# R4-03A — Translation Readiness

Branch: `r4-03a-translation-readiness` from approved `90b681e3f364c1bf17109c5cb343f174b0b9fc4c` (R4-02).
Status: ready for owner review. Local commit only; no published translations, no newly enabled languages, no push/merge/deploy.

## Coverage correction at R4-03B.1

The original table counted 1,018 keys. Recursively counting string leaves in the approved 822c058 catalog gives 1,188. Public increased by 78 in the count, data by 88, workspace by 4 and freight by 0. This is a documentation correction. The English catalog did not change. The 13 additional metadata fields live outside the catalog. See [review instructions](../review/README.md).

## Shared translation structure

`src/data/*` remains the canonical English source. `src/i18n/enMessages.ts` (`as const`) spreads four catalog modules, so a future translation cannot drift from approved English copy:

| Module | Scope | Leaf keys |
|---|---|---:|
| `src/i18n/catalog/public.ts` | public pages, footer, language selector, legal docs, sample report notice | 231 |
| `src/i18n/catalog/data.ts` | approved data-module strings (brand, navigation, pricing, FAQs, industries, KPIs, findings and qualifications) | 135 |
| `src/i18n/catalog/workspace.ts` | navigation, sign-in, app shell, dashboard, upload, exceptions, settlements, reports, history, settings, help, validation and status messages | 472 |
| `src/i18n/catalog/freight.ts` | freight workspace navigation, forms, file picker, jobs, findings, dashboard, exports, chart labels and aria labels | 350 |
| **Total** | | **1188** |

- `src/i18n/useTranslation.ts` provides `MessageKey` (typed recursive paths including array indices), `Translate`, `indexedKey()`, `createTranslator()` for non-hook contexts, `useTranslation()` for React, English fallback per key, and `{param}` interpolation. `tsc --noEmit` rejects unknown keys at compile time.
- `Catalog = DeepWiden<Messages>` widens literal leaves to `string` while keeping arrays readonly, so future locale catalogs can be type-checked against the English tree.
- Public-facing text is wired through typed `t(key)` in navigation, forms, buttons, cards, accessibility labels (`aria-label`, `aria-describedby`, `title`, `alt`, `placeholder`), validation, status, notices and metadata-adjacent UI. There are **769 static `t(key)` call sites** and **0 unknown catalog keys**.
- Non-hook pure helpers (`analysis-adapter.ts`, `findingPresentation.ts`, `freightFormat.ts`, `freightState.ts`, `freightDashboardPresentation.ts`, `freightViewModels.ts`, `freightPresentation.ts`, `localeUrlRules.ts`) accept an optional `translate` defaulting to the English translator, so existing English unit tests stay exact while React passes `t`.
- `FreightState.notice` is a `MessageKey | null` resolved at render time; `KpiRow` resolves sample labels/details/notes via `indexedKey('dashboard.kpis', index, ...)`; live KPI labels, details and progress come from `analysis-adapter.ts` with `t` injected by the views.
- `APPROVED_TRANSLATIONS` remains English-only. `assertTranslationGate()` and `translationProblems()` enforce complete leaf parity, non-empty translations, unchanged `{param}` placeholders and preserved protected tokens before a locale can reach UI, metadata, canonical/hreflang or sitemap.

### Protected tokens (never translated)

Financial amounts, currency codes (`PKR`), reference numbers (`SAMPLE-ORD-204`, `ORD-2041`, `SHP-3310`), CSV identifiers (`seller_id`), sample fixture paths, file-size units (`KB`, `MB`) and the `Marginovia` brand wordmark stay unchanged. They are isolated with `direction: ltr; unicode-bidi: isolate` under `.money` / `[data-locale-token='financial']` in `src/index.css`.

## Layout and RTL readiness

- Replaced physical directional Tailwind utilities with logical equivalents (`ms-`/`me-`, `ps-`/`pe-`, `ps-`/`pe-`, `border-s`/`border-e`, `rounded-s`/`rounded-e`, `start-`/`end-`, `text-start`/`text-end`) across 31 TSX files and `src/index.css`.
- Corrected RTL spacing, alignment, borders, directional chevrons/arrows, charts and keyboard navigation order. Directional icons flip via logical transforms rather than duplicating assets.
- CSS has no logical keyword for `background-position`; `[dir='rtl'] .form-select` mirrors the select arrow explicitly, and `[dir='rtl'] :is(input, select, textarea, .alert)` sets `text-align: start`.
- `scripts/rtl-audit.mjs` reports 0 physical directional tokens in UI source and verifies the RTL and financial-token CSS rules (`artifacts/r4-03a/rtl-audit.json`).

### Locale script and direction confirmation

| Code | Language | `lang` | `dir` | `og:locale` | Published |
|---|---|---|---|---|---|
| `en` | English | `en` | `ltr` | `en_US` | yes |
| `ur` | Urdu (اردو) | `ur-PK` | `rtl` | `ur_PK` | no |
| `urr` | Roman Urdu | `ur-Latn-PK` | `ltr` | `ur_PK` | no |
| `sd` | Sindhi (سنڌي) | `sd-PK` | `rtl` | `sd_PK` | no |
| `pa` | Punjabi (پنجابی, **Shahmukhi**) | `pa-PK` | `rtl` | `pa_PK` | no |
| `ps` | Pashto (پښتو) | `ps-PK` | `rtl` | `ps_PK` | no |
| `br` | Balochi (بلوچی) | `br-PK` | `rtl` | `br_PK` | no |

Punjabi `pa` is Shahmukhi / RTL; Roman Urdu `urr` is `ur-Latn-PK` / LTR with a distinct `hreflang` from `ur-PK`. Both choices are documented in `docs/localization-url-seo-rules.md` and exercised by `src/i18n/__tests__/localizedRouting.test.ts` (8 tests simulating future approval of `en`, `ur`, `urr`, `pa` without changing production gate state).

## Untranslated text and missing translation keys

`scripts/translation-coverage.mjs` (TypeScript AST scan) plus `scripts/translation-coverage-allowlist.json` generate `artifacts/r4-03a/translation-coverage.{json,md}`:

- **Uncovered public-facing JSX strings: 0.** The 10 literal strings found are intentional protected tokens (3 `marginovia` SVG wordmarks, 3 `PKR`, `Marginovia`, `seller_id`, `KB)`, `n8n/sample-data/PLA_Realistic_Mixed_Stress/`), each allowlisted with a reason.
- **Unknown catalog keys: 0.** All 769 static `t(key)` call sites resolve to the English catalog; runtime-generated `sampleSlices[i].label` keys resolve through `indexedKey()`.
- **Coverage at R4-03B.1** English, Urdu and Roman Urdu each cover 1,188 paths. Both translations remain unpublished drafts. The four other regional locales remain disabled.

Runtime API error fallbacks in `src/pages/AppPage.tsx` and `src/lib/api.ts` are mapped through `workspace.errors.*` / `workspace.signIn.*` where generated by this app; opaque server-provided error messages are passed through verbatim rather than invented.

## Remaining defects / owner decisions

1. No approved translations exist for any of the six non-English locales (1,188 keys each). Publishing a locale requires a reviewed catalog, `translationProblems()` parity pass, and flipping its registry status — all intentionally deferred.
2. `og:locale` for Roman Urdu (`urr`) shares `ur_PK` with Urdu because Open Graph has no script subtag; `hreflang` remains distinct (`ur-Latn-PK` vs `ur-PK`). Confirm before publication.
3. Punjabi (`pa`) is Shahmukhi / RTL. If Gurmukhi is also required, add a separate `pa-Guru-PK` (LTR) locale rather than flipping `pa`.
4. RTL verification uses browser-injected test content and runtime `dir="rtl"` on the built English page; first-paint RTL with a real localized catalog is only exercised once an RTL locale is approved.
5. Manual WCAG 2.2 AA screen-reader and real-device testing were not run; automated accessibility checks passed on `/`, `/industries`, `/demo` at 390/768/1280 in both themes.
6. One pre-existing ESLint warning remains (`source:warning src/data/sampleReport.ts:5`, forbidden non-null assertion); unrelated to R4-03A.

## Out of scope / untouched

Approved English `<main>` copy on the four public documents is byte-identical (frozen SHA-256 hashes). Financial calculations, authentication, tenant isolation, routing allowlists, SEO metadata/canonical/hreflang/sitemap, `vercel.json`, `_redirects`, and `robots.txt` are unchanged. No translated content is shipped in `dist/`.
