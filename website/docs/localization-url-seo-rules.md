# R4-02 — Locale URL, metadata, canonical and hreflang rules

Status: **Defined before implementation.** Only English is published in this foundation phase; no translated content is shipped.

Source of truth in code: `src/i18n/locales.ts`, `src/i18n/localeUrlRules.ts`, `src/seo/publicRoutes.ts`.

## 1. Supported locales

| Code | Language | BCP-47 `lang` | `dir` | `og:locale` | Foundation status |
|---|---|---|---|---|---|
| `en` | English (default) | `en` | `ltr` | `en_US` | published |
| `ur` | Urdu (اردو) | `ur-PK` | `rtl` | `ur_PK` | registered, not published |
| `urr` | Roman Urdu | `ur-Latn-PK` | `ltr` | `ur_PK` | registered, not published |
| `sd` | Sindhi (سنڌي) | `sd-PK` | `rtl` | `sd_PK` | registered, not published |
| `pa` | Punjabi (پنجابی / Shahmukhi) | `pa-PK` | `rtl` | `pa_PK` | registered, not published |
| `ps` | Pashto (پښتو) | `ps-PK` | `rtl` | `ps_PK` | registered, not published |
| `br` | Balochi (بلوچی) | `br-PK` | `rtl` | `br_PK` | registered, not published |

Note on Roman Urdu (`urr`): Roman Urdu is Urdu written in Latin script, registered as `ur-Latn-PK` with `dir="ltr"`. This gives it a distinct `hreflang` from Urdu (`ur`, `ur-PK`, `rtl`), while `og:locale` is `ur_PK` for both because Open Graph locales do not carry script subtags. Confirm this choice with the owner before publishing.

Note on Punjabi (`pa`): Pakistani Punjabi is Shahmukhi (Arabic script), so `pa` is registered as `pa-PK` with `dir="rtl"` and `og:locale` `pa_PK`. If Gurmukhi (`pa-Guru-PK`, `ltr`) is also required, add a separate script-specific locale rather than flipping direction on `pa`.

## 2. URL strategy

- **Default English is unprefixed:** `/`, `/industries`, `/privacy`, `/terms`. No `/en` alias is published, so existing canonicals, redirects, sitemap, and links stay unchanged.
- **Approved non-English locales use a path prefix:** `/{locale}{englishPath}`, e.g. `/ur/industries`. Locale codes are lowercase and drawn only from the registry.
- **Unapproved locale prefixes must 404** (never serve English under `/ur/...`): this avoids duplicate content and prevents unapproved translations from appearing.
- `/demo` and `/app/*` are **never localized** and are never given a locale prefix. They remain `noindex, nofollow` with no canonical, no social tags, and no hreflang alternates.
- Query parameters (`?lang=...`, UTM parameters) and `localStorage` preference **never change the canonical, sitemap, hreflang, or document `<link>` URLs**. They are UI-only until translated URLs are published.
- No locale cookies, no automatic IP/language redirects, and no `Accept-Language` rewriting.

## 3. Canonical, alternates and hreflang

For every published locale document of a public route:

- Exactly **one self-referencing absolute canonical**: `https://marginovia.com{localizedPath}`.
- One `<link rel="alternate" hreflang="x-default" href="https://marginovia.com{englishPath}" />` pointing to default English.
- One `<link rel="alternate" hreflang="{published locale}" href="https://marginovia.com/{locale}{englishPath}" />` per published locale, including `en` (`hreflang="en"`).
- Tags appear in the prerendered `<head>` **and** via the client metadata updater on SPA navigation, from the same rule function.
- No alternates for unapproved locales. No alternates on `/demo`, `/app/*`, `404`, or alias `.html` documents.
- `og:url` equals that document's canonical; `og:locale` equals that locale's `og:locale` value.
- `<html lang>` and `<html dir>` match the document's active locale.

In this foundation phase (only `en` published) the homepage emits `hreflang="x-default"` and `hreflang="en"`, both pointing to `https://marginovia.com/`, with no other locale alternates.

## 4. Sitemap and robots

- `sitemap.xml` contains only **published** locale URLs, canonically absolute, with no `<lastmod>`, no query strings, and no `/app` or `/demo` paths.
- While only English is published, the sitemap remains exactly the four existing English URLs.
- `robots.txt` stays unchanged: `Allow: /` and `Sitemap: https://marginovia.com/sitemap.xml`.

## 5. Publishing gate (no incomplete or unapproved translations)

- A locale is considered **published** only if its entry in `LOCALES` has `status: 'published'` **and** `APPROVED_TRANSLATIONS` contains a complete catalog for it: a non-empty string for every required translation key (including array entries), with all protected financial tokens preserved. `publishedLocales()` returns that exact set.
- `assertTranslationGate()` runs at import time and in tests: it throws if any catalog exists for an unapproved locale, or if an approved catalog is incomplete.
- `getMessages(locale)` returns the approved catalog for published locales only; every other locale resolves to the approved English catalog. There is no partial or machine-translated fallback path.
- The `hreflang` set, sitemap entries, and selector availability all derive from `publishedLocales()`, so no UI or SEO surface can drift from the approval gate.

## 6. Document attributes, persistence and layout

- Static and prerendered shells ship `<html lang="en" dir="ltr">`.
- A tiny pre-hydration head script reads `localStorage['marginovia.locale']` and applies `lang`/`dir` **only for published locales** (so no flash of wrong direction once RTL locales ship, and no effect from stale or unapproved stored values today).
- Runtime state applies `lang`/`dir` on `document.documentElement` whenever the active locale changes, and saves the choice under `marginovia.locale`. Storage access is guarded for SSR and disabled storage.
- RTL layout uses `[dir="rtl"]` rules and logical CSS properties; financial tokens (`PKR`, amounts, percentages, order/shipment/sample reference numbers) stay LTR-isolated (`dir="ltr"`, `unicode-bidi: isolate`) so numbers and IDs never reverse.

## 7. Changes required when a locale is approved (out of scope for R4-02)

1. Add the completed, reviewed catalog to `APPROVED_TRANSLATIONS`, set the locale's `status` to `'published'` in `LOCALES`, and confirm `assertTranslationGate()` passes.
2. Add explicit prerender entries and `vercel.json` / `public/_redirects` rewrites for `/{locale}` + each public path (no catch-all), plus `X-Robots-Tag: noindex` on alias files.
3. Extend the prerenderer to emit one document per published locale with localized `<html lang>/<dir>`, `hreflang` alternates, and sitemap entries.
4. Localize UI strings through `getMessages(locale)` and verify qualified financial wording against `src/i18n/glossary.ts`.
5. Run the full regression + accessibility + RTL layout + SEO suites.

Until those steps are approved and completed, no translated text is published.
