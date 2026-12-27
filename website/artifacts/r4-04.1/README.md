# R4-04.1 public website acceptance

Local review only. Branch `r4-04-1-header-acceptance` preserves `9c44f8f`. Production remains English only. The isolated preview supports English, Urdu and Roman Urdu, with four regional options disabled. The demo remains a shared English page.

## Changes and defects

- Moved the two preference controls into the sticky header. Removed both from the footer. The compact layout keeps the controls visible. Below 768 CSS pixels the sample report is available in the menu and homepage hero. Below 1280 pixels primary navigation and sign-in use the menu.
- Saved the theme on user action and applied it before styles load. Existing locale selection and URL precedence remain intact. No catalog, approved copy, financial engine, authentication or tenant isolation changes. Workspace page changes only pass header and footer props.
- Fixed outdated test expectations after the move. The marketing regression expected a footer toggle. The accessibility smoke test selected the first button as the menu and required a closed-menu header CTA at phone widths. The new checks assert unique header controls, a visible hero CTA on phones, the menu link and separation from the actual menu button. Both suites passed on rerun.
- No confirmed outstanding header defects in the tested states. Manual acceptance remains open. No independent reviewer was available.
- **Open performance issue.** The [initial preview](results/performance-initial.json) and [repeat](results/performance.md) each passed 27/30. With 4x CPU throttling, the median longest tasks exceeded 1,500 ms in English, Urdu and Roman Urdu. The repeat measured 3,713, 3,963 and 3,305 ms respectively. The [previous footer preview](results/performance-previous.md) on port 5194 measured 4,003, 4,051 and 3,850 ms in this session with identical settings. The failure also occurs on the preserved preview. Its cause remains unresolved. Keep the performance gate open and profile main-thread work before sign-off. To repeat the comparison, serve the preserved footer build on port 5194 and run the performance script with `--previous-header`, then without the flag.

## Evidence

| Check | Result |
|---|---|
| [Production logs](results/production.md) | Build and TypeScript passed. 252 tests passed, one Prisma integration skipped. Lint had 11 warnings and no errors. Localization 44/44, SEO 94/94 and browser 135/135. Accessibility and performance passed. Homepage load 377 ms, CLS 0, no horizontal overflow. |
| [Browser matrix](results/browser-matrix.json) and [screenshots](screenshots/) | 982 checks passed. Home, industries, privacy and terms in each locale plus shared demo at 390, 768 and 1280 px in both themes. |
| [Header](results/header.json) | 24 checks passed. At 320, 390, 640, 768, 1024, 1280 and 1440 px, both controls stayed separate, at least 44 px and stationary across theme changes. Reload and accessible names checked per language. |
| [First paint](results/first-paint.json), [preferences](results/persistence.json), [localized SEO](results/seo-url.json) | 12 pre-hydration checks with saved dark theme, 15 persistence and 198 URL/SEO checks passed. |
| [Keyboard](results/a11y-keyboard.json) and [axe](results/wcag.json) | 248 checks passed. No axe violations in 78 states. Tab sequence matched visible DOM controls on all 13 light desktop pages. Automated coverage alone cannot establish WCAG 2.2 AA conformance. |
| [Keyboard walkthrough](results/keyboard-walkthrough.json) | Inspected Chrome key events on Urdu mobile. Tab reached logo, language, theme and menu. Space switched theme and opened the menu. Escape from the first link restored menu focus. Rows give key, tag, name or ID, focus-visible, dark and menu-open flags. |
| [Contrast and fonts](results/fonts.json) | Reviewed axe's incomplete contrast cases using rendered colors. Selector text 14.82 and 15.66 to 1, SVG text 4.76 and 6.96 to 1 in light and dark. No document overflow across 26 narrow cases. |
| [Chrome zoom](results/zoom.json) | 52/52 passed using fresh Chrome profiles at 200% and 400% with device scale fixed to 1. Reviewed [Roman Urdu at 200%](screenshots/urr-zoom-200.png) and [Urdu at 400%](screenshots/ur-zoom-400.png). |
| [Performance comparison](results/performance.md) | Three throttled cold loads per locale. Local lab timings vary with machine load. |

Desktop header captures show [English](screenshots/en-header.png), [Urdu](screenshots/ur-header.png) and [Roman Urdu](screenshots/urr-header.png).

## Owner actions pending

1. Follow the [physical Android and TalkBack instructions](docs/android-oa07-instructions.md) for OA-07. Use port 5195 for this revision.
2. Confirm live screen-reader speech with NVDA or Narrator and VoiceOver where available. Verify the language name, selected value, disabled options, theme action after each toggle, menu state, reading direction and PKR amounts. Browser accessibility trees were inspected here. Speech could not be monitored.
3. Repeat with a physical keyboard and desktop browser zoom controls at 200% and 400%. Check visible focus in both themes, Tab and Shift+Tab, Space, Enter, Escape and continued access to all content. Record URL, browser, device, language, theme and observed result. The automated keyboard report tracks this separate human check.
4. Eight previously reported owner passes were aggregate evidence only. No new item-level linguistic or financial evidence was provided. All four approval columns across 1,201 [review rows](../../review/sheet.csv) remain blank. Record a decision with reviewer and supporting evidence for each reviewed item only.

## Local reproduction

From website with dependencies installed, use the Android instructions to rebuild and serve the preview. Run the following checks individually in PowerShell. The WCAG script uses axe-core from the existing local review tools directory.

~~~powershell
npm.cmd run build
npm.cmd test -- --maxWorkers=1 --minWorkers=1
npm.cmd run lint
node node_modules/typescript/bin/tsc --noEmit
node scripts/seo-smoke.mjs
foreach ($name in 'localization','browser','accessibility','performance') { node "scripts/$name-check.mjs" }
node acceptance/r4-04/prerender-local.mjs
foreach ($name in 'header','zoom','first-paint','fonts','language-persistence','seo-url-check','wcag','a11y-keyboard','browser-matrix','performance-compare') { node "acceptance/r4-04/tests/$name.mjs" }
~~~
