# R4-03B local translation review

Draft only. English remains the sole published language. No production source or configuration was edited.

Open [preview.html](preview.html) directly in Chrome. The language control changes the sample homepage and settlement card. Search below them for any key, value or amount across all three languages. The [CSV](sheet.csv) contains the same review material. Use UTF-8 and import columns as text to preserve leading zeros. Screenshots are [English](en.png), [Urdu](ur.png) and [Roman Urdu](urr.png).

## Coverage and checks

The source at `822c058` has 1,188 string paths, exceeding the 1,018 documented in R4-03A. Public has 231, data 135, workspace 472 and freight 350. The flat JSON files use the exact paths from the approval gate. Navigation targets, identifiers and technical field names stay fixed. The 13 additional metadata strings from publicRoutes.ts are stored as Urdu and Roman Urdu pairs in metadata.json. Shared social descriptions and titles reuse the corresponding route text.

From website on Node 24, run `node review/check.mjs` to rebuild sheet.csv and preview-data.js after edits. Both drafts passed key parity, nonempty values, the application validator, per-key placeholders, protected tokens, numeric values, IDs, links and explicit provisional and unconfirmed-loss wording checks. The English source diff was clean. Node may report a module type warning while importing TypeScript.

Financial review covered expected versus recorded amounts, overdue versus unknown due dates, balances versus losses, adverse differences versus net variance, and the resolved-parcel denominator for RTO. In the example, PKR 38,240 across 47 orders remains provisional. The 273 returns divided by 1,425 resolved parcels round to 19.2%. The 61 parcels in transit are excluded.

[Regression results](tests.md) cover the unchanged English application. Build passed, Vitest passed 252 tests with the Prisma repository integration test skipped, localization passed 44 checks, static SEO passed 94 and browser tests passed 135. Accessibility smoke checks and homepage performance thresholds passed. Run these commands from website.

```powershell
npm.cmd run build
npm.cmd test -- --maxWorkers=1 --minWorkers=1
node scripts/localization-check.mjs
node scripts/accessibility-check.mjs
node scripts/performance-check.mjs
node scripts/seo-smoke.mjs
node scripts/browser-check.mjs
```

## Pending review

The preview uses installed Noto Naskh Arabic, Segoe UI or Tahoma for Urdu and system fonts for Latin text. It downloads no fonts. It is a standalone sample. Full translated routes, assistive technology and mobile rendering still need review before release.

Urdu was drafted from Roman Urdu with a spelling dictionary and wording corrections. Native speakers should check grammar, business terminology, form fragments, mixed-script readability and financial qualifications against English. Independent linguistic and financial review was unavailable. Automated checks do not certify meaning.

Record corrections by key in the JSON drafts, regenerate the review materials and refresh screenshots. Keep both drafts outside the application until native-speaker and owner approval.
