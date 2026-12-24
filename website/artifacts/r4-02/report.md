# R4-02 — Localization Foundation

Branch: `r4-02-localization-foundation` from approved commit `b3b50eb68e7bb53236ea05697d83d789a8bf2133` (R4-01.1).
Status: Ready for owner review; local commit only. No translated content published, no push/merge/deploy.

## Architecture

```
src/i18n/
  locales.ts         7-locale registry (code, native/English name, BCP-47 lang, dir, og:locale, status)
  enMessages.ts      shared message tree sourced directly from approved src/data/* English modules
  translations.ts    approval gate: publishedLocales(), getMessages(), assertTranslationGate()
  glossary.ts        shared financial terminology glossary + protected token checks
  localeUrlRules.ts  localized paths, canonical, hreflang, og:locale, sitemap rules
  storage.ts         guarded localStorage + document lang/dir updates
  localeContext.ts   context, English fallback, useLocale()
  LocaleProvider.tsx shared browser/prerender provider
  __tests__/         unit + SSR markup tests
src/components/LanguageSelector.tsx   accessible footer selector (all 7 locales, only English enabled)
scripts/lib/locale-boot.mjs           shared pre-hydration lang/dir boot script
scripts/localization-check.mjs        44 runtime + static checks incl. RTL test fixture
docs/localization-url-seo-rules.md    written URL/metadata/canonical/hreflang spec
```

Approved English remains the single source of truth: `enMessages.ts` imports the existing `src/data/*` values instead of duplicating copy, and no component's English wording was rewritten.

### Locale support

| Code | Language | `lang` | `dir` | Status |
|---|---|---|---|---|
| `en` | English (default) | `en` | `ltr` | published |
| `ur` | Urdu (اردو) | `ur-PK` | `rtl` | registered, not published |
| `urr` | Roman Urdu | `ur-Latn-PK` | `ltr` | registered, not published |
| `sd` | Sindhi (سنڌي) | `sd-PK` | `rtl` | registered, not published |
| `pa` | Punjabi (پنجابی, Shahmukhi) | `pa-PK` | `rtl` | registered, not published |
| `ps` | Pashto (پښتو) | `ps-PK` | `rtl` | registered, not published |
| `br` | Balochi (بلوچی) | `br-PK` | `rtl` | registered, not published |

### URL, metadata, canonical and hreflang rules (defined before implementation)

Full spec: `docs/localization-url-seo-rules.md`. Implemented in `src/i18n/localeUrlRules.ts` and wired into `src/seo/sitemap.ts`, `src/components/DocumentMetadata.tsx`, `src/seo/applyMetadata.ts`, and `scripts/prerender.mjs`.

- Default English stays unprefixed (`/`, `/industries`, `/privacy`, `/terms`) with the exact existing canonicals, titles, descriptions and four-URL sitemap.
- Future approved locales use `/{locale}{path}` with self-referencing canonicals, `og:url`/`og:locale` per locale, `hreflang="x-default"` pointing to English, and one `hreflang` per published locale. Unapproved locale paths never get alternates or sitemap entries and must 404.
- `/demo` and `/app/*` are never localized, never indexable, and carry no canonical, social tags or hreflang alternates.
- `localStorage` preference and query parameters never affect SEO URLs.
- Today's public documents emit only `x-default` and `en` alternates, both pointing to the existing English canonical.

### Financial glossary and approval gate

`src/i18n/glossary.ts` defines 12 plain-business-language terms, their required qualifications (example data, flagged items need review / not a confirmed loss, invitation-only access, volume and access confirmed before setup), and do-not-translate tokens (`PKR`, amounts, `CSV`, `SAMPLE-ORD-204`, `ORD-2041`, `SHP-3310`, percentages, `Marginovia`), with `assertProtectedTokensPreserved()` for future translation review.

`assertTranslationGate()` runs on import and in tests. A locale is usable only when its registry status is `published` **and** its catalog is complete against the English message tree (every leaf, including array entries, non-empty) with all protected financial tokens preserved; otherwise `getMessages()` returns English. `buildLocaleMetadata()`, `hreflangAlternatesFor()`, `isPublishedLocalizedPath()` and `sitemapUrls()` apply the same gate, so unapproved content cannot leak into UI, head tags, or URLs.

### Language selector, persistence, LTR/RTL

- Footer selector with visible `Language` label, `aria-describedby` help ("More languages coming soon."), all 7 options visible and only English enabled; keyboard focusable with visible focus ring, no horizontal overflow at 390/768/1280.
- `localStorage['marginovia.locale']` stores the approved choice; stale, invalid or unapproved stored values resolve to English. Document `lang`/`dir` are set before hydration by a tiny head script (only published locales) and kept in sync by `LocaleProvider`.
- Static and prerendered documents ship `<html lang="en" dir="ltr">`. RTL rules in `src/index.css` apply only under `[dir="rtl"]`; amounts and reference IDs are `direction: ltr; unicode-bidi: isolate`. RTL layout is verified with a browser-injected test fixture never shipped in `dist/`.

## Affected files

New: `website/docs/localization-url-seo-rules.md`, `website/artifacts/r4-02/report.md`, `website/src/i18n/{locales,enMessages,translations,glossary,localeUrlRules,storage,localeContext}.ts`, `website/src/i18n/LocaleProvider.tsx`, `website/src/i18n/__tests__/{locales,localeUrlRules,selector}.test.{ts,tsx}`, `website/src/components/LanguageSelector.tsx`, `website/scripts/lib/locale-boot.mjs`, `website/scripts/localization-check.mjs`.

Modified: `website/index.html`, `website/src/App.tsx`, `website/src/components/Footer.tsx`, `website/src/components/DocumentMetadata.tsx`, `website/src/seo/publicRoutes.ts`, `website/src/seo/applyMetadata.ts`, `website/src/seo/sitemap.ts`, `website/src/prerender/entry.tsx`, `website/scripts/prerender.mjs`, `website/src/index.css`.

Unchanged: `website/vercel.json`, `website/public/_redirects`, `website/public/robots.txt`, all `src/data/*` approved English copy, financial calculation code, authentication and tenant isolation.

## Validation results

| Check | Result |
|---|---|
| `npx tsc --noEmit` | PASS (0 errors) |
| `npm run build` | PASS — all prerendered docs + sitemap |
| `npm run test` | PASS — 239 passed, 1 skipped (31 test files passed, 1 skipped) |
| `npm run lint` | PASS — 0 errors, 1 pre-existing warning (`src/data/sampleReport.ts:5`) |
| `npm run seo:smoke` | PASS — 94/94 |
| `npm run seo:browser` | PASS — 135/135 |
| `scripts/accessibility-check.mjs / /industries /demo` | PASS — no violations |
| `scripts/performance-check.mjs /` | PASS — CLS 0, overflow 0, DOM 429 |
| `scripts/localization-check.mjs` | PASS — 44/44 |

### English unchanged evidence

Compared a clean build of approved `b3b50eb` against this branch; visible `<main>` text is byte-identical on every public page:

| Document | `<main>` SHA-256 (12 chars) | Words |
|---|---|---:|
| `index.html` | `3d78b32d739f` | 710 |
| `industries.html` | `48eca596097c` | 134 |
| `privacy.html` | `62a8eed82c48` | 613 |
| `terms.html` | `96fa7035f38c` | 470 |

These hashes are now frozen in `scripts/localization-check.mjs`. The only visible English addition is the footer language control (+25 words: label, option labels, help note); homepage total visible words 777 → 802.

### Localization-specific checks (44/44)

- `<html lang="en" dir="ltr">` and matching boot script on all 6 emitted documents; only `x-default`/`en` alternates on public docs, none on private/noindex shells; approved English `<main>` text hashes frozen and verified.
- Selector labelled, 7 options, only English enabled, keyboard focus + visible focus, ArrowDown cannot select an unapproved option, no horizontal overflow at 390/768/1280.
- Persistence: unapproved (`ur`), invalid (`xx-invalid`), prototype-key (`constructor`, `toString`, `__proto__`), and approved (`en`) stored values all resolve to English; `en` is saved.
- RTL test content injected at runtime at 390/768/1280: `dir="rtl"`, table text aligns right, select arrow mirrors left, financial tokens stay `ltr`, zero horizontal overflow.

## Unresolved issues / owner decisions

1. **Punjabi script:** `pa-PK` is registered as Shahmukhi (RTL), the usual Pakistani convention. If Gurmukhi is also needed, add a separate script-specific locale (`pa-Guru-PK`, LTR) instead of flipping direction on `pa`.
2. **Roman Urdu metadata:** uses `ur-Latn-PK` for a distinct `hreflang` while `og:locale` stays `ur_PK` (Open Graph has no script subtag). Confirm before publication.
3. **Component-level RTL audit:** the foundation adds `[dir="rtl"]` rules for shared components and isolates financial tokens, but individual components still contain Tailwind physical utilities (`ml-`, `pr-`, `border-r`, `text-left`). A component-by-component logical-property pass is required before any RTL locale is published.
4. **Pre-hydration flash for RTL:** the boot script is in place, but actual RTL first paint is only exercised with injected test content until a real RTL locale is approved.
5. **Translation extraction:** `enMessages.ts` establishes the shared structure and source-of-truth keys; components do not yet call `getMessages()` for every inline string. That extraction belongs to the first approved translation slice so English rendering stays untouched now.
6. **Manual WCAG 2.2 AA audit and real-device testing** were not run.

## Out of scope / untouched

No translated content published, no localization of financial values, no changes to financial calculations, authentication or tenant isolation, no push/merge/deploy.
