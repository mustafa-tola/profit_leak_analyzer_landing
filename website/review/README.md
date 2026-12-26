# R4-03B.1 translation QA

Draft only. English remains the sole published language. No production source or configuration was edited.

## Integrated preview

From `website` run the development server in PowerShell.

```powershell
node node_modules/vite/bin/vite.js --config review/vite.config.mjs
```

Open [Home](http://127.0.0.1:5187/) or the [sample report](http://127.0.0.1:5187/demo). Use the top bar to switch between English, Urdu and Roman Urdu or change the theme. The selection persists across reloads under `marginovia.localReview`. The local entry renders the real AppShellContent and retains the original protected routes. The preview replaces the footer picker, localizes static sample findings, and applies draft typography only in the development server. Its Vite config refuses builds. Stop with Ctrl+C.

The [offline viewer](preview.html) is also available for searching text. Root-level PNGs are historical R4-03B captures. Current [screenshots](screens/) cover the homepage and sample report.

## Approval sheet

Save a working copy of [sheet.csv](sheet.csv) before entering decisions. Regeneration replaces the blank template. Import as UTF-8 text to preserve leading zeros. Each row has four independent approval fields for linguistic and financial accuracy in each language, plus reviewer notes. No decisions are prefilled. Record reviewer name, date and reasons for corrections. Page and component groups use key paths. Financial risk is keyword-based triage, with 446 high, 642 medium and 113 low rows. Check every group.

## Coverage and checks

The source at `822c058` has 1,188 string paths, exceeding the 1,018 documented in R4-03A. Public has 231, data 135, workspace 472 and freight 350. The flat JSON files use the exact paths from the approval gate. Navigation targets, identifiers and technical field names stay fixed. The 13 additional metadata strings from publicRoutes.ts are stored as Urdu and Roman Urdu pairs in metadata.json. Shared social descriptions and titles reuse the corresponding route text.

From website on Node 24, run `node review/check.mjs` to rebuild sheet.csv and preview-data.js after edits. Both drafts passed key parity, nonempty values, the application validator, per-key placeholders, protected tokens, numeric values, IDs, links and explicit provisional and unconfirmed-loss wording checks. The English source diff was clean. Node may report a module type warning while importing TypeScript.

Compared with 834a548, 168 Urdu and 173 Roman Urdu entries changed. The English reference was used separately for each language. Review covered expected versus recorded amounts, overdue versus unknown due dates, balances versus losses, adverse differences versus net variance, and the resolved-parcel denominator for RTO. In the sample summary, PKR 3,520,640 less PKR 2,846,300 paid leaves PKR 674,340 outstanding. The provisional PKR 38,240 across 47 orders is already included in that balance. The 273 returns divided by 1,425 resolved parcels round to 19.2%. The 61 parcels in transit are excluded.

## Integrated checks

With the server running, run `node review/browser.mjs` in a second terminal from website. [Chrome evidence](browser.json) records 72 passing combinations of both draft languages, light and dark themes, widths 390, 768 and 1280, and six paths covering home, industries, privacy, terms, demo and a missing page. Checks cover selector persistence after navigation, language, direction, heading alignment, document title, demo amounts, selected untranslated labels, page overflow and text clipping. No overflow or clipping was detected in the measured elements. The smallest measured text was 12 CSS pixels. Chrome used responsive emulation with external HTTPS requests blocked. The screenshots should be reviewed on actual devices too.

The production output scan found no draft hero strings, selector ID or preview preference key across 14 built JS, HTML, JSON and CSS files. The production localization suite also confirmed the approved locale gate.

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

Urdu prefers installed Noto Naskh Arabic, Segoe UI or Tahoma. No new font downloads were added. The integrated checks did not exercise signed-in business data, physical devices or assistive technology. Some preview-only bindings target static component markup and need rechecking if those components change.

The initial Urdu draft used a Roman Urdu spelling dictionary. This pass included contextual edits against English and automated checks across all keys. Native speakers should check grammar, business terminology, form fragments, mixed-script readability and financial qualifications. Independent human linguistic and financial sign-off remains outstanding. Automated checks do not certify meaning.

Record corrections by key in the JSON drafts, regenerate the review materials and refresh screenshots. Keep both drafts outside the application until native-speaker and owner approval.
