# Marginovia · Non-production release readiness

**Planning only · 20 December 2026.** The [approved design](DESIGN-ACCEPTANCE.md) is frozen at `1d88154`. The following checks are pending. Use isolated local test environments, synthetic data and separate test accounts. Keep booking disabled and all published prices indicative. Do not change the approved UI.

## 1. Manual accessibility

**Responsible role** · Accessibility reviewer

- On the homepage and /demo, use keyboard only to traverse the header, menu, anchors, report controls, FAQs and footer. Check Escape, focus return, visible focus, no traps and no sticky-header obstruction.
- Test NVDA with Chrome or Firefox on Windows and VoiceOver with Safari on iOS. Verify heading structure, link purpose, table associations, financial amounts, image alternatives, theme state, disabled booking notice and error announcements where applicable.
- Check both themes for WCAG 2.2 AA contrast, non-color status cues, target sizes, 200% text enlargement and reflow at 320 CSS px or 400% zoom. Verify financial content remains readable.

**Pass when** the reviewer records the browser, assistive technology, WCAG criterion, result and evidence for each check, with no unresolved applicable AA failures. Record any failure as a separate change request.

## 2. Physical devices

**Responsible role** · QA

- Cover iPhone Safari, Android Chrome, iPad Safari and a desktop browser. Record device, OS, browser version, actual CSS viewport, orientation, theme and network conditions. Include sizes near the 390, 768 and 1280 px references.
- Exercise cold loads, refresh, back navigation, rotation, menu access, theme switching, pricing alignment and /demo. Scroll to Core Product before and after changing themes. Confirm both images paint and all four findings show amounts. Check no unintended page overflow or clipped controls.
- Repeat cold loads with normal font delivery. Record LCP, CLS and interaction responsiveness where measurable. Compare with the saved lab runs and explain differences. The earlier emulator excluded external fonts.

**Pass when** the device matrix has screenshots and observations for both themes, no blocking visual or functional issues and no unexplained material regression. Mark unavailable devices untested.

## 3. Demo request integration

**Responsible roles** · Business owner, engineering and privacy reviewer

- Obtain written confirmation of the receiving business, HTTPS destination, permitted fields, data retention, access, deletion, support contact and applicable privacy disclosures. Agree on request validation, success acknowledgement, duplicate handling, timeouts and error responses.
- Keep the approval flag off. Review the contract using offline fixtures. Test missing configuration, invalid inputs, redirects, HTML responses, timeouts, duplicate submissions and unsuccessful responses. No submission may display success without verified acceptance.
- Only after separate owner authorization, validate a synthetic request against an isolated test receiver. Trace one received request end to end, check redaction and failure recovery, then remove the test data. Do not use production credentials or customer data.

**Pass when** the owner and reviewer accept signed-off handling terms and documented receipt and failure evidence. Enabling booking requires a separate explicit decision even after these tests pass.

## 4. Commercial pricing

**Responsible roles** · Commercial owner and finance

Review Free PKR 0, Growth PKR 3,500 and Business PKR 7,500 monthly as proposals. Confirm currency, billing interval, tax treatment, quotas, transaction definition, overages, feature access, support and invitation terms. Compare every promised entitlement with available functionality and document any mismatch.

**Pass when** a dated, versioned plan matrix has written commercial approval and engineering confirmation. Until then retain indicative pricing, invitation-only access and no checkout. Any proposed copy or UI update remains subject to the freeze.

## 5. M4.1.2 compatibility

**Responsible roles** · Authentication lead and QA

- Keep the standalone design repository separate from the original `website` checkout. Record the exact staging revision before testing. The observed M4.1.2 reference was `45d40ca094074b3f50558e2e93acd32674812bd3`. Compare route ownership, auth providers, shell and theme props, prerender entry, environment variables, redirects and indexing rules without merging.
- After authorization for a disposable compatibility build, use independent dependencies, generated Prisma client and a dedicated test database. Exercise signed-out, invited, signed-in, expired and signed-out-again sessions. Confirm anonymous /demo uses synthetic data only, protected workspaces require authentication and invitation-only access remains enforced.
- With two synthetic tenants, verify isolation of uploads, run histories, findings, reports and exports. Confirm switching accounts clears prior state. Run the previously skipped Prisma integration test, financial golden fixtures, API and routing suites, SEO and accessibility checks. Recheck /demo noindex, sitemap exclusion and canonical URLs.

**Pass when** all required checks pass against the recorded candidate, no cross-tenant exposure or auth regressions occur and a reviewer confirms the approved design and financial outputs are unchanged.

## Decision record

Save each run outside the frozen evidence under `artifacts/readiness/<date>/<candidate>/`. Record reviewer, commit, environment, expected and actual results, evidence links, open issues and decision. Review available resources before consequential runs and retain a checkpoint after each stage.

Report each gate as passed, failed or pending. Stop on exposure of tenant data, unauthorized transmission, altered calculations or unexpected access. Preserve sanitized evidence and isolate the candidate. Submit the completed record to the owner for a separate release decision. No action here authorizes a merge, push, booking activation or deployment.
