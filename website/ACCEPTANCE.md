# Marginovia landing page acceptance

**Final decision · 20 December 2026 · Approved and frozen.** The owner accepted commit `1d88154` and closed all nine visual defects. See the [signed-off design record](DESIGN-ACCEPTANCE.md) and [non-production readiness plan](RELEASE-READINESS.md). The earlier review below and the original closure report describe the state before final approval.

---

20 December 2026 · Local review · Branch `redesign/landing-acceptance`

**Ready for design review. Booking and commercial approval remain open.** This checkpoint builds on the supplied uncommitted redesign in the standalone website repository, relative to its baseline `7ae0479`. The original M4.1.2 checkout remains separate. No merge, push, production submission or deployment was performed.

## Decisions needed before release

- No verified destination was supplied. The form is disabled and links to the sample report. Obtain an owner-approved HTTPS endpoint and agree on its response contract. Set `VITE_DEMO_REQUEST_ENDPOINT` for a test build, verify actual receipt and error handling with synthetic information, and review privacy and terms before enabling collection. The current client expects a successful non-HTML HTTP response without redirects. No delivery or response time has been verified.
- Free PKR 0, Growth PKR 3,500 and Business PKR 7,500 per month match the baseline pricing file. The terms describe illustrative plans. No authoritative transaction limits or enforced plan entitlements were found. Prices and features remain indicative. Confirm them before publishing binding offers. All onboarding actions go to the invitation form.
- Automated checks do not certify WCAG 2.2 AA. Complete manual screen reader, keyboard, zoom and device testing before formal sign-off. No production database or M4.1.2 integration was exercised.

## Implementation and product evidence

The [file inventory](artifacts/changed-files.txt) covers the 51 implementation, configuration, test and asset changes, including inherited work. The homepage moves from the reconciliation overview through three workflow steps, capabilities, separate seller and freight examples, sample findings, verification, pricing, FAQ and the invitation request. The shared navigation and footer preserve sign-in and theme control. Original marketing metadata, canonical URLs, prerendered pages and the home demo anchor are retained.

- The two WebP panels were captured from the synthetic report at `/demo` using `#sample-report-overview` and `#sample-findings`. The report has a separate noindex shell and headers, and is absent from the sitemap. The homepage loads no chart.
- The e-commerce sample in `src/data/dashboard.ts` reconciles PKR 3,520,640 expected to PKR 2,846,300 settled and PKR 674,340 outstanding. The latter comprises 412,500 not yet due, 168,900 overdue, 38,240 disputed and 54,700 unmatched. The four provisional groups sum to PKR 38,240 across 47 orders. They are not incremental losses. Marketing tests match each group amount and example reference to dashboard evidence. These are synthetic examples, not customer outcomes.
- The 12-job freight preview uses partial data. The golden fixture in `src/freight/fixtures/sample/expected-output.json` shows nine comparable jobs, PKR 340,000 expected gross profit, PKR 190,000 recorded comparable gross profit and a negative PKR 150,000 variance. All-job receivables and payables are PKR 250,000 and PKR 67,000. The fixture has 15 findings. No live freight upload is advertised.
- No financial engine, API, authentication, schema or tenant logic changed. The app and freight page wrappers pass the theme control to the footer. Tests cover deterministic calculations, evidence, fixture outputs and account scoping in the standalone baseline. No certifications or recovery claims were added.

## Local checks

| Check | Result |
| --- | --- |
| Vite build and prerender, TypeScript, source ESLint, Git whitespace | Passed |
| Vitest, one worker | 224 passed, one Prisma integration test skipped with database testing disabled |
| Static SEO and browser checks | 93/93 and 62/62 passed |
| Accessibility | Home and demo passed all 12 route, width and theme combinations in headless Chromium |
| Performance | Desktop budget passed with zero CLS and zero horizontal overflow |

Accessibility checks cover headings, labels, accessible names, alt text, visible HTML text on solid backgrounds, horizontal overflow, mobile links, Escape focus return and footer theme switching. The final run measures settled colors after the dashboard's 150 ms transitions. An independent reviewer checked the execution plan and saved results.

| Local desktop measurement | Baseline | Redesign |
| --- | ---: | ---: |
| Script bytes | 472,302 | 354,683 |
| Resource bytes | 528,775 | 468,841 |
| Requests | 4 | 6 |
| DOM nodes | 1,142 | 527 |
| Longest task, ms | 230 | 130 |
| DOMContentLoaded, ms | 122 | 130 |
| Load, ms | 332 | 250 |
| CLS | 0 | 0 |

Single local runs at 1280 px are directional. There were two additional image requests and DOMContentLoaded took 8 ms longer. Field performance, network variability and mobile timing remain unverified.

## Full-page screenshots

| Viewport | Before | After |
| --- | --- | --- |
| 390 px | [light](artifacts/screenshots/baseline/home-390-light.png) · [dark](artifacts/screenshots/baseline/home-390-dark.png) | [light](artifacts/screenshots/after/home-390-light.png) · [dark](artifacts/screenshots/after/home-390-dark.png) |
| 768 px | [light](artifacts/screenshots/baseline/home-768-light.png) · [dark](artifacts/screenshots/baseline/home-768-dark.png) | [light](artifacts/screenshots/after/home-768-light.png) · [dark](artifacts/screenshots/after/home-768-dark.png) |
| 1280 px | [light](artifacts/screenshots/baseline/home-1280-light.png) · [dark](artifacts/screenshots/baseline/home-1280-dark.png) | [light](artifacts/screenshots/after/home-1280-light.png) · [dark](artifacts/screenshots/after/home-1280-dark.png) |

Fresh captures use the same script against the baseline and final build. Desktop and tablet PNGs exclude the browser's 15 px scrollbar. The header was held in normal flow for full-page capture. Raw logs and additional draft captures remain in the local artifacts directory.

## Reproduce

From `updated_landing_page/website`, use Node 24 with a local dependency installation. Verification used the matching lockfile's installed dependencies via a temporary directory junction. Never generate Prisma clients through a shared installation.

```powershell
npm.cmd ci
$env:PLA_TEST_DATABASE = '0'
npm.cmd run build
npm.cmd test -- --maxWorkers=1 --minWorkers=1
node node_modules/typescript/bin/tsc --noEmit
node node_modules/eslint/bin/eslint.js src --ext .ts,.tsx
npm.cmd run seo:smoke
npm.cmd run seo:browser
node scripts/accessibility-check.mjs / /demo
node scripts/performance-check.mjs /
node scripts/capture-screenshots.mjs artifacts/screenshots/after /
```
