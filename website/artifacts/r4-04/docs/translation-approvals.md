# R4-04 — Translation approval register (evidence-based)

**Rule applied:** record an approval only where review evidence exists in the repository or in the owner's written acceptance. Automated checks are recorded as automated checks, never as human linguistic or financial sign-off.

**Publication state:** English (`en`) is the sole published locale. Urdu (`ur`) and Roman Urdu (`urr`) remain unpublished drafts in production. Regional languages (`sd`, `pa`, `ps`, `br`) are registered only and are not part of this acceptance.

## Approval register

| Locale | Draft source | Automated structural / financial-token evidence | Human linguistic approval | Human financial approval | Production publication |
|---|---|---|---|---|---|
| `en` (English, `en`, `ltr`) | `src/i18n/enMessages.ts` (1,188 leaves; 13 metadata fields in `src/seo/publicRoutes.ts`) | Approved baseline `b3b50eb` / `R4-01.1`; frozen `<main>` SHA-256 hashes in `scripts/localization-check.mjs` | Approved (R4-01.1) | Approved (R4-01.1) | **Published** |
| `ur` (Urdu, `ur-PK`, `rtl`) | `review/ur.json` (1,188 leaves) + `review/metadata.json` (13 fields, index 0) | `review/check.mjs` pass; `review/browser.json` 36 Urdu combinations (6 paths × 3 widths × 2 themes) | **PENDING — no evidence** | **PENDING — no evidence** | **Not published** |
| `urr` (Roman Urdu, `ur-Latn-PK`, `ltr`) | `review/urr.json` (1,188 leaves) + `review/metadata.json` (13 fields, index 1) | `review/check.mjs` pass; `review/browser.json` 36 Roman Urdu combinations (6 paths × 3 widths × 2 themes) | **PENDING — no evidence** | **PENDING — no evidence** | **Not published** |
| `sd`, `pa`, `ps`, `br` | None | Not drafted | Not applicable | Not applicable | **Not available** |

## What the evidence covers

From `review/README.md` and `review/check.mjs` on reviewed commit `a5e8f65`:

- 1,188 leaf paths for each of `ur` and `urr`, matching the English source tree exactly (public 231, data 135, workspace 472, freight 350).
- 13 metadata title/description/social fields in `review/metadata.json` matching `src/seo/publicRoutes.ts`.
- Non-empty values, per-key `{param}` placeholder parity, protected token parity (`PKR`, exact amounts, percentages, `SAMPLE-ORD-204`, `ORD-2041`, `SHP-3310`, `CSV`, `seller_id`, `Marginovia`), numeric accuracy, ID/href invariance, no Arabic script in `urr`, and required provisional/unconfirmed-loss qualifiers.
- 72 integrated draft-preview combinations in `review/browser.json` (Urdu and Roman Urdu × `/`, `/industries`, `/privacy`, `/terms`, `/demo`, `/missing` × 390/768/1280 × light/dark), with `dir`, heading alignment, title, demo amounts, no measured overflow or clipping, and minimum measured text 12 CSS px.
- `scripts/translation-validate.mjs` (untracked helper) is **not** runnable against the current draft layout: it expects `artifacts/r4-03b/drafts/{ur,urr}/*.json`, whereas the reviewed drafts are flat maps in `review/ur.json` and `review/urr.json`. `review/check.mjs` is the executable validation for the reviewed drafts. This is recorded as a harness/script discrepancy, not a translation defect.

## What the evidence does NOT cover

- `review/sheet.csv` has 1,201 rows (1,188 catalog paths and 13 metadata entries) and four approval columns covering linguistic and financial accuracy in each language. **All 4,804 approval cells are empty.** No reviewer name, date or decision is recorded.
- `review/README.md` states: "Independent human linguistic and financial sign-off remains outstanding. Automated checks do not certify meaning."
- R4-03B.2 conditional approval and the eight passing owner tests do not include an explicit per-language linguistic or financial translation sign-off in the repository. No approval is inferred from them.
- Automated checks cannot certify Urdu grammar, business terminology, mixed-script readability or financial qualifications in context.

Therefore **zero new translation approvals are recorded for `ur` or `urr`** in this pass, and both remain unpublished in production.
