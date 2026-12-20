# Marginovia owner review

**Pending owner acceptance** · 20 December 2026 · `redesign/landing-acceptance` · `e8bb5ca`

Open the [landing page](http://127.0.0.1:54153/) and [sample report](http://127.0.0.1:54153/demo) on the preview computer. For each check, record pass, issue or untested. Record the viewport, theme, browser, reproduction steps and expected result for each issue. Use browser responsive mode at 100% zoom, then check real devices where available.

| Viewport | Light | Dark |
| --- | --- | --- |
| Desktop · 1280 × 900 | [Screenshot](artifacts/screenshots/after/home-1280-light.png) | [Screenshot](artifacts/screenshots/after/home-1280-dark.png) |
| Tablet · 768 × 1024 | [Screenshot](artifacts/screenshots/after/home-768-light.png) | [Screenshot](artifacts/screenshots/after/home-768-dark.png) |
| Mobile · 390 × 844 | [Screenshot](artifacts/screenshots/after/home-390-light.png) | [Screenshot](artifacts/screenshots/after/home-390-dark.png) |

These are full-page captures of the accepted-for-review build. The capture tool reserves 15 px for desktop and tablet scrollbars and places the header in normal flow. Verify sticky navigation in the live preview.

## Visual design

- [ ] Check all six views. Confirm logo, Inter typography, navy and emerald palette, headline and primary action feel consistent with Marginovia.
- [ ] Check financial figures align, provisional states use amber with text labels, and sample labels remain legible next to product imagery.
- [ ] Review spacing from hero through footer. Confirm e-commerce availability and freight preview status are immediately distinguishable.

## Navigation

- [ ] Select Product, Industries and Pricing. Confirm the correct section is visible below the sticky header. Check Back and Forward.
- [ ] Open and close the mobile menu by touch and Escape. Check focus returns to its button and selecting a link closes the menu.
- [ ] Confirm Sign in leads to the existing account route. Avoid entering live credentials. Check Book a demo and each plan action lead to the invitation section.
- [ ] Open Explore sample report, reload /demo and return home. Verify footer industry and legal links, theme switch and FAQ controls.

## Responsiveness

- [ ] Resize from 320 to 1440 px, including 390, 768 and 1280. Rotate to landscape. Check for page overflow, clipped buttons, price wrapping and overlapping labels.
- [ ] Scroll narrow data tables independently. Verify every amount and source reference can be reached, including with keyboard focus.
- [ ] Reload on a slow connection. Watch for jumps as fonts and screenshots load. Inspect the expanded FAQ and invitation section in both themes.

## Accessibility

- [ ] Tab and Shift+Tab through both routes. Check visible focus, logical order, absence of traps and that the header never hides focused elements.
- [ ] Use Enter and Space where appropriate. Confirm menus, FAQs and theme controls announce names and updated states with a screen reader.
- [ ] Verify heading order, landmarks, image descriptions, table headers, disabled booking notice and form labels with NVDA or VoiceOver.
- [ ] Test 200% text enlargement and 400% zoom at 1280 px. Confirm reflow and touch targets of at least 24 CSS px or adequate spacing. Check text contrast and non-color cues in both themes.

## Product accuracy and launch controls

- [ ] Confirm Upload, Reconcile and Review match the workflow. Verify that sample data is synthetic throughout and that grouped findings link to the correct example references.
- [ ] Confirm PKR 3,520,640 expected equals 2,846,300 settled plus 674,340 outstanding. The four provisional groups total PKR 38,240 across 47 orders. Do not add this to the outstanding balance.
- [ ] Check freight shows nine comparable jobs out of 12. PKR 190,000 recorded less PKR 340,000 expected yields a negative PKR 150,000 variance. Confirm 15 findings, PKR 250,000 receivables and PKR 67,000 payables.
- [ ] Confirm Free, Growth and Business show indicative monthly PKR 0, 3,500 and 7,500. Check that no transaction limit is promised and there is no self-service checkout.
- [ ] Verify all request fields and submit are disabled. Check the alternative sample link works and no submission or success message occurs. Do not send business data.

## Controlled mobile performance

Three sequential cold loads of the light homepage in headless Chrome 159 on Windows. Each used a fresh profile, disabled cache, a 390 × 844 touch viewport at DPR 2, 4× CPU slowdown, 150 ms latency, 1.6 Mbps down and 0.75 Mbps up. The loopback server served the uncompressed production build. Measurements ended three seconds after load without scrolling or interaction. External HTTPS assets were blocked, including Google Fonts. These measurements use fallback fonts and desktop browser emulation.

| Run | First contentful paint | Largest contentful paint | Load | Longest task | CLS | Overflow |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| [1](artifacts/visual-review/run-1.json) | 2204 ms | 2204 ms | 2875 ms | 131 ms | 0 | 0 px |
| [2](artifacts/visual-review/run-2.json) | 1624 ms | 1624 ms | 2741 ms | 119 ms | 0 | 0 px |
| [3](artifacts/visual-review/run-3.json) | 1612 ms | 1612 ms | 2776 ms | 113 ms | 0 | 0 px |
| Median | 1624 ms | 1624 ms | 2776 ms | 119 ms | 0 | 0 px |

Each run recorded 527 DOM elements, 442,587 resource bytes plus 47,521 document bytes, including 354,683 bytes of JavaScript within the resource total. Each passed the existing limits for CLS, overflow, resource size and DOM count. The email field and submit button were disabled in every run. This does not measure real-device interaction latency, external font loading or field performance. No equivalent mobile baseline was measured.

## Owner decision

- [ ] Accept visual design
- [ ] Request revisions with annotated issues
- [ ] Defer decision pending additional review

Reviewer ____________________   Date ____________________

Issues and device coverage ______________________________________________

Visual acceptance does not authorize enabling booking, approving commercial terms, integrating M4.1.2, merging, pushing or deploying.
