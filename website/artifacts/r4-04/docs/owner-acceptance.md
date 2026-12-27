# R4-04 — Owner acceptance record

**Branch:** `r4-04-acceptance-local` (created from reviewed commit `a5e8f65` — R4-03B.1).
**Preserved review baseline:** `a5e8f65` is untouched.
**Status:** R4-03B.2 conditional approval recorded; OA-07 pending owner action. No push, merge or deploy.

## Owner-reported outcome (R4-03B.2)

| Item | Owner result | R4-04 status |
|---|---|---|
| Conditional approval of R4-03B.2 | Granted | Recorded |
| Owner acceptance tests passed | 8 reported passed | Recorded |
| OA-07 (physical Android device check) | Awaiting owner result | **PENDING — owner action required** |

The repository contains no per-test identifiers or titles for the eight passing owner tests. They are therefore recorded as "passed — owner report" without inventing test names or evidence. If the owner supplies the test IDs and device/browser notes, they can be attached to this record without changing any result.

## Evidence available in the reviewed commit (`a5e8f65`)

- `review/tests.md`: build passed; Vitest 252 passed / 1 skipped (Prisma DB integration test skipped); localization 44/44; static SEO 94/94; browser 135/135; automated accessibility checks passed on `/` and `/demo` at 390/768/1280 in both themes; homepage performance thresholds met.
- `review/README.md` and `review/browser.json`: 72 passing integrated draft-preview combinations (Urdu and Roman Urdu × 6 paths × 3 widths × 2 themes) with no overflow or clipped measured text; smallest measured text 12 CSS px.
- `review/check.mjs`: 1,188 key paths per draft plus 13 localized metadata fields; key parity, non-empty values, placeholders, protected tokens, numeric values, IDs, links and provisional/unconfirmed-loss qualifiers passed.
- `review/sheet.csv`: approval columns are blank for all rows; independent human linguistic and financial sign-off is outstanding (see `translation-approvals.md`).

## Scope of the conditional approval

Conditional approval permits local acceptance work only. It does **not** authorize publishing Urdu or Roman Urdu, enabling regional languages, pushing, merging or deploying. Production remains English-only (`APPROVED_TRANSLATIONS = { en }`, `LOCALES` has one `published` entry).

## Pending owner-action items

| ID | Action | Status |
|---|---|---|
| OA-07 | Physical Android device verification of localized URLs, RTL first paint, Urdu font readability, themes, persistence and accessibility | **PENDING** — instructions in `android-oa07-instructions.md` |
| LING-UR / FIN-UR | Native-speaker linguistic and financial sign-off for Urdu (`review/sheet.csv` approval fields) | **PENDING** |
| LING-URR / FIN-URR | Native-speaker linguistic and financial sign-off for Roman Urdu (`review/sheet.csv` approval fields) | **PENDING** |
| A11Y-SR | NVDA / VoiceOver / TalkBack screen-reader and 200%/400% zoom manual audit | **PENDING** |
| OG-LOCALE | Owner decision on `og:locale = ur_PK` shared by `ur` and `urr` before any future publication | **PENDING** |

All results in this document are local evidence or owner-reported outcomes; none certify human translation meaning or production publication readiness.
