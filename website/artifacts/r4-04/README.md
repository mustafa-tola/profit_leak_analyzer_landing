# R4-04 local multilingual acceptance

**Awaiting owner review.** The [owner record](docs/owner-acceptance.md) preserves conditional approval, eight reported passes and pending OA-07. The [translation register](docs/translation-approvals.md) records no new linguistic or financial approvals. Keep the drafts unpublished.

## Review the local build

Open [English](http://127.0.0.1:5194/), [Urdu](http://127.0.0.1:5194/ur) or [Roman Urdu](http://127.0.0.1:5194/urr). Each language has a home page, industries, privacy and terms. The footer switches language and theme. The URL takes precedence over stored preferences. The [shared sample report](http://127.0.0.1:5194/demo) stays in English. The [local sitemap](http://127.0.0.1:5194/sitemap.xml) uses production-domain URLs for comparison only.

The harness builds one minified multilingual client and prerenders 12 documents. It injects the three test locales into a separate local build. The production build retains four English sitemap entries. Neither generated build is committed. [Defects and retests](docs/defects.md) identify fixes that exist only in the acceptance harness.

## Automated evidence

| Coverage | Result |
|---|---|
| [Production regression](docs/baseline-regression.md) and [logs](results/production.md) | Build and type checks passed. 252 tests passed, one Prisma integration test skipped. Lint reported 11 warnings, no errors. Localization 44/44, static SEO 94/94 and browser 135/135. Accessibility and performance smoke checks passed. |
| [Localized URLs and SEO](results/seo-url.json) | 198 checks passed across status codes, links, localized metadata, canonical URLs, alternates and sitemap. |
| [Persistence](results/persistence.json) and [first paint](results/first-paint.json) | 15 preference checks passed. All 12 prerendered pages retained the correct direction before hydration with stale preferences. |
| [Browser matrix](results/browser-matrix.json) | 982 assertions passed. 72 localized page states, six shared demo states and three missing-page checks. |
| [Accessibility tree and keyboard](results/a11y-keyboard.json) | 248 checks passed. Includes names, labels, mobile menu, Escape, focus, FAQ and theme controls. |
| [WCAG automation](results/wcag.json) | axe-core 4.14.1 reported no violations across 78 states. Desktop Tab sequences matched 340 expected visible stops across 13 pages. Some contrast checks required additional review. |
| [Fonts and reflow](results/fonts.json) | No page overflow in 26 checks at 320 CSS pixels. Supplemental computed contrast ratios for selector and chart text ranged from 4.76 to 15.66. |
| [Performance comparison](results/performance.md) and [raw metrics](results/performance.json) | 30 checks passed. Three cold loads per language with throttling. All median CLS values were zero. Urdu reported a later font-ready event than the other languages. External HTTPS was blocked and the measurements are local. |

The [84 screenshots](screenshots/) include all four localized pages plus the shared demo in light and dark themes at 390, 768 and 1280 pixels, and six narrow home captures. Examples include [Urdu mobile](screenshots/ur-home-320-light.png), [Roman Urdu tablet](screenshots/urr-industries-768-dark.png) and [English desktop](screenshots/en-home-1280-light.png).

## Pending owner checks

1. Complete [OA-07 on physical Android](docs/android-oa07-instructions.md). Return device, browser version, URL, theme, expected and observed behavior, and screenshots.
2. Check NVDA, VoiceOver or TalkBack output for headings, links, navigation, the language control, mixed-script amounts, reference numbers and provisional findings. Verify focus stays visible when moving forward and backward. Check actual 200% and 400% zoom and remaining contrast cases. Automated results cannot establish WCAG 2.2 AA conformance.
3. Record linguistic and financial decisions only against reviewed rows in a working copy of the [approval sheet](../../review/sheet.csv). The catalog generator overwrites the blank template.

## Reproduce

From the website directory with project dependencies installed and Chrome or Edge available, run these commands in PowerShell. The axe installation is isolated from application dependencies and only needed for the WCAG test.

```powershell
npm.cmd install --ignore-scripts --no-audit --no-fund --prefix review/acceptance/tools.local axe-core@4.14.1
node acceptance/r4-04/prerender-local.mjs
foreach ($test in 'fonts','first-paint','seo-url-check','wcag','language-persistence','a11y-keyboard','browser-matrix','performance-compare') {
  node "acceptance/r4-04/tests/$test.mjs"
  if ($LASTEXITCODE -ne 0) { throw "$test failed" }
}
node acceptance/r4-04/server.mjs
```

The server binds to loopback. Stop with Ctrl+C. Vite flags the multilingual bundle for exceeding 500 kB. The current scope leaves bundle optimization for separate review.
