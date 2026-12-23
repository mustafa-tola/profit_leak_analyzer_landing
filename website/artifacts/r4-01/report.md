# R4-01 / R4-01.1 — English landing-page content simplification: final acceptance

Branch: `r4-01-english-content-simplification` (from `origin/main` @ `2e6e9d3`)
Owner content approval: **Approved as-is** (R4-01.1)
Status: Committed locally only. Not pushed, merged, or deployed.

## Content comparison

Visible landing-page words (rendered `dist/index.html`; `<script>`, `<style>`, `<svg>` and tags removed, words starting with a letter counted):

| | Before | After | Change |
|---|---:|---:|---:|
| Visible words | 1,222 | 777 | **−36.4%** |
| `dist/index.html` size | 52,461 B | 38,773 B | −26.1% |

### What changed
- Hero, "How it works", capabilities, demo, trust, pricing, FAQ, lead form, nav and footer rewritten in short sentences and common business words.
- Merged the home e-commerce and freight workflow blocks into one compact "Two workflows" section (`SolutionSections.tsx`, `Home.tsx`); detailed workflow explanations stay on `/industries`.
- Removed repeated calls to action: pricing cards now use one plain "Choose {plan}" link to the invitation form; the header CTA points to the sample report.
- Reduced FAQs from 6 to 4 and trust principles from 4 to 3; removed the "What happens next" repeat from the lead form.
- Final plain-language pass replaced "onboarding" with "setting up your account" and simplified the screen-reader findings caption.

### Plain business language verification
Rendered homepage text was read end-to-end: short sentences, common business words, no technical reconciliation jargon in explanatory copy. The only format name kept is "CSV", which tells owners which files they already have; sample-table source references and example amounts are retained as product evidence.

### Qualifications kept
- "Real product screen. Figures are examples. Flagged items need review." / "Example data"
- "A flagged item needs review. It is not a confirmed loss."
- "Prices are in PKR. New accounts are by invitation. We confirm volume and access before setting up your account."
- "Online requests are not open yet." with disabled submit until a verified destination exists.

## Accessibility findings review (26 initial findings → 0 genuine defects)

All 26 findings reproduced identically on the untouched `origin/main` build. Each was traced to an obsolete test expectation in `website/scripts/accessibility-check.mjs`, not a real accessibility defect:

| Finding count | Obsolete expectation | Evidence | Correction (requirements kept or strengthened) |
|---:|---|---|---|
| 6 | Header CTA had to read literally `Explore sample report` | Header CTA is visible (150 px wide) at 390/768/1280 with the approved plain label `View sample report`, linking to `/demo` | Assert the approved label and visibility; kept the "Menu overlaps CTA" guard |
| 6 | Forbade any `a.action-fill[href="/#request-demo"]` ("Primary booking action") from an older no-booking-CTA design | The filled `Choose Growth` card link is intentional emphasis of one plan; the invitation form stays disabled | Removed the obsolete prohibition; kept the "Booking enabled" guard (disabled submit, no enabled inputs) and now require all 3 pricing links to point to `/#request-demo` |
| 6 | `#pricing` had to contain the jargon word `indicative` | Plain-language qualification is present: PKR prices, invitation-only accounts, volume and access confirmed before account setup | Require `PKR`, `invitation`, and the plain setup-confirmation wording — stronger than the old single-word check |
| 2 | Pricing action tops had to align at 768 px | Cards stack below Tailwind's `lg` (1024 px) breakpoint; at 1280 px all three actions share top 4280 px | Align check applies at `innerWidth >= 1024` where cards are side-by-side; still require exactly 3 pricing links |
| 6 | Applied the homepage `#demo` amount-cell selector to `/industries`, which has no demo table | On `/` there are exactly 4 amount cells and 0 clipped at all viewports; `/industries` has 0 such cells | Require 4 cells on `/` and check visibility/no-clipping on any amount cells wherever present |

Untouched genuine accessibility guards all pass: WCAG 2.2 AA contrast ratios (light and dark), `h1` count, heading order, `alt` attributes, labelled form controls, named interactive elements and full AX-tree accessible names, Escape returning focus to the mobile menu button, mobile menu links, no horizontal overflow, visible sample CTA, disabled booking form, and unclipped financial amounts.

## Page length comparison (full-page headless Chrome screenshots)

| Viewport | Theme | Before | After | Change |
|---|---|---:|---:|---:|
| 390 (mobile) | light | 13,920 px | 10,190 px | −3,730 px (−26.8%) |
| 390 (mobile) | dark | 13,920 px | 10,190 px | −3,730 px (−26.8%) |
| 768 (tablet) | light | 12,014 px | 8,748 px | −3,266 px (−27.2%) |
| 768 (tablet) | dark | 12,014 px | 8,748 px | −3,266 px (−27.2%) |
| 1280 (desktop) | light | 8,279 px | 6,451 px | −1,828 px (−22.1%) |
| 1280 (desktop) | dark | 8,279 px | 6,451 px | −1,828 px (−22.1%) |

Screenshots: `before/home-{390,768,1280}-{light,dark}.png` and `after/home-{390,768,1280}-{light,dark}.png` in this folder.

## Final regression results

| Check | Result |
|---|---|
| `npm run build` | PASS — prerendered `/`, `/industries`, `/privacy`, `/terms`, `app.html`, `demo.html`, `sitemap.xml` |
| `npm run test` | PASS — 224 passed, 1 skipped (28 test files passed, 1 skipped) |
| `npm run lint` | PASS (0 errors; 1 pre-existing warning in `src/data/sampleReport.ts:5`) |
| `npm run seo:smoke` | PASS — 94/94 |
| `npm run seo:browser` | PASS — 135/135 (hydration, metadata, private-route parity, 404s, no console errors) |
| `scripts/accessibility-check.mjs / /industries /demo` | **PASS — no violations** (18 route × viewport × theme checks) |
| `scripts/performance-check.mjs /` | PASS — CLS 0, horizontal overflow 0, DOM nodes 572 → 415, script bytes 289,982 → 280,487, load 217 → 215 ms, longest task 130 → 106 ms |

Not run: manual WCAG 2.2 AA audit, real-device testing, production/Vercel deploy checks.

## Local preview

`npm run preview -- --host 127.0.0.1 --port 4175 --strictPort` → http://127.0.0.1:4175/ (`/`, `/industries`, `/demo` all return 200).

## Out of scope / untouched

No localization, no financial logic, authentication or tenant-isolation changes, no push/merge/deploy.
