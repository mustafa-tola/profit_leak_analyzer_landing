# Marginovia visual corrections

20 December 2026 · `redesign/landing-acceptance` · Compared with `e8bb5ca`

**Nine corrections implemented and locally verified. Final owner acceptance is pending.** This report supersedes the earlier visual checklist where the primary action, mobile fields or screenshots differ. [Local preview](http://127.0.0.1:54153/) · [Sample report](http://127.0.0.1:54153/demo)

## Closure by issue

| # | Correction | Verification |
| --- | --- | --- |
| 1 | Core Product screenshot | The old tablet and phone captures showed an empty reserved image area. The full-page capture never scrolled to the lazy image. The capture script now scrolls to each image, waits for decode and paint, checks its dimensions and theme, then returns to the top. All six layouts passed. The Core Product image rendered at 348, 703 and 544 CSS px wide respectively. |
| 2 | Hero preview | A compact sample settlement summary on /demo supplies the hero screenshot. PKR 3,520,640 expected equals PKR 2,846,300 settled plus PKR 674,340 outstanding. PKR 38,240 of provisional discrepancies appears separately in amber and is not added to the total. Amounts in the accessible description use the same sample data. |
| 3 | Mobile length | Reduced padding, condensed workflow and capability rows and removed repeated copy. The unavailable form shows a notice and report link on narrow screens. At 390 px full height fell from 13,080 to 9,971 px in both themes, down 23.8%. |
| 4 | Findings amounts | Homepage and /demo source tables now place the example reference and file under the finding. Four amounts remain visible in the right column. Automated checks verified cell bounds and overflow at every tested size and theme. |
| 5 | Authentic themed images | Captured the summary and findings from /demo using the actual footer switch. All four WebP files matched repeat captures from the final build byte for byte. No filtering or recoloring was used. |
| 6 | Tablet pricing | Shared grid rows align the three actions despite wrapped text. The browser check requires a vertical difference of at most 1 CSS px at 768 and 1280 px. Both themes passed. |
| 7 | Mobile navigation | The primary action sits beside the menu button and stays available with the menu closed. The narrowest layout uses the logo mark. Visibility, menu overlap, navigation links and Escape focus return were checked. |
| 8 | Primary action | Explore sample report opens /demo from the header, hero and e-commerce sections. How it works is secondary. No filled primary link targets the unavailable booking form. |
| 9 | Commercial controls | An explicit approval gate disables booking even if an endpoint is configured. The invitation links remain secondary. Prices and features remain indicative. No endpoint was contacted and no plan entitlement was approved. |

## Final full-page captures

| Viewport | Light | Dark |
| --- | --- | --- |
| 390 px | [Light](artifacts/closure/screenshots/home-390-light.png) | [Dark](artifacts/closure/screenshots/home-390-dark.png) |
| 768 px | [Light](artifacts/closure/screenshots/home-768-light.png) | [Dark](artifacts/closure/screenshots/home-768-dark.png) |
| 1280 px | [Light](artifacts/closure/screenshots/home-1280-light.png) | [Dark](artifacts/closure/screenshots/home-1280-dark.png) |

The capture harness places the sticky header in normal flow. Desktop and tablet PNGs exclude the 15 px scrollbar. Use the live preview to review sticky behavior and zoom.

## Regression evidence

- Production build, prerender, TypeScript, source ESLint and whitespace checks passed. Vitest passed 224 tests. The database-backed Prisma integration test was skipped with database testing disabled.
- Static SEO passed 93/93. Browser tests passed 62/62. The local /demo response also returned a noindex header. No financial engine, API, authentication, tenant, schema or indexing changes were made.
- Automated accessibility and layout checks passed on / and /demo in both themes at all three widths. These checks do not certify WCAG conformance or replace manual screen reader and real-device review.
- Desktop passed the performance budget with CLS 0 and zero horizontal overflow. One desktop run measured 300 ms load and 447,724 resource bytes compared with 250 ms and 468,841 bytes in the earlier single run.
- Three cold mobile homepage runs at 390 × 844, DPR 2, 4× CPU slowdown, 150 ms latency and 1.6/0.75 Mbps used fresh headless Chrome profiles against the uncompressed loopback build. HTTPS assets including Google Fonts were blocked. Median FCP and LCP were 1,476 ms. Median load was 2,867 ms, up 91 ms from the previous review, and the median longest task was 125 ms. All runs had CLS 0, no page overflow and disabled booking. These are local samples with fallback fonts, not field measurements.

[Mobile run 1](artifacts/closure/run-1.json) · [Run 2](artifacts/closure/run-2.json) · [Run 3](artifacts/closure/run-3.json) · [Check exits](artifacts/closure/status.txt)

## Owner review

1. Check both themes at the three widths. Scroll to Core Product and confirm the findings image paints and matches the footer theme.
2. Review the hierarchy of balances, the provisional note and the readability of all four findings. Try the sample action with the mobile menu closed.
3. Check tablet pricing alignment and the unavailable booking notice. Record approval or list issues with viewport, theme and section.

No production action was taken. Keep booking disabled, pricing indicative and M4.1.2 separate pending explicit approval.
