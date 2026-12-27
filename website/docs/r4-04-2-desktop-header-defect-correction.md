# R4-04.2 — Desktop Header Defect Correction

**Branch:** `r4-04-2-desktop-header` · **Baseline preserved:** commit `6e30919` (R4-04.1) — not reverted, not rebased onto main.  
**Status:** local commit only. No push, merge, or deploy. Owner acceptance pending.

## Defects reported

- HDR-01: Language selector not visible on desktop.
- HDR-02: Theme selector not visible on desktop.
- HDR-03: Automated header tests did not detect these defects (DOM presence only).

Mobile acceptance passed and is preserved.

## Root cause

In baseline commit `6e30919`, `website/src/components/Navbar.tsx` renders `LanguageSelector` and `ThemeToggle` as plain children of the header's right-hand cluster with **no responsive visibility contract**:

```jsx
<div className="ms-auto flex items-center gap-1 sm:gap-3 xl:ms-0">
  ...
  <LanguageSelector />
  <ThemeToggle theme={theme} onToggle={onToggleTheme} />
  ...
</div>
```

The cluster mixes breakpoint-dependent neighbours — primary nav (`xl:flex`), sign-in (`xl:inline`), demo (`md:block`), menu toggle (`xl:hidden`) — while the preference controls carried no `md:flex`/`md:visible` class and `website/src/index.css` had no rule forcing `visibility: visible` at desktop breakpoints (the only `@media` in baseline CSS was `prefers-reduced-motion`). The controls relied on implicit always-on presence instead of an explicit desktop visibility guarantee.

The automated test (`website/acceptance/r4-04/tests/header.mjs`, baseline) asserted only:

- DOM presence (`header.querySelector('select')`, `header.querySelector('[data-locale-ui="theme-toggle"]')`)
- bounding-box size `>= 44px` (`targets`)

It never called `checkVisibility`, never painted or hit-tested the controls, captured screenshots only at small viewports (height < 900, i.e. 320/640), and omitted the widest desktop viewport (1920). A control present in the DOM but visually hidden, overlapped, or clipped would still pass — so HDR-01/HDR-02 reached desktop acceptance undetected (HDR-03).

Root-cause evidence: `website/artifacts/r4-04.2/before/` contains pre-correction desktop captures at 390, 1024, 1280, 1440, 1920 px; `results/baseline/` contains the pre-correction build/lint/test logs.

## Corrections

No redesign, no changes to approved content, financial calculations, authentication, or tenant isolation. Navigation links and actions are untouched; the mobile header is preserved (preference children still merge into the parent flex row below 768 px, keeping the approved mobile gap/behaviour).

**`website/src/components/Navbar.tsx`**
- Wrapped `LanguageSelector` + `ThemeToggle` in a `data-header-preferences` container: `contents md:visible md:flex md:shrink-0 md:items-center md:gap-3`. `contents` keeps mobile behaviour identical to baseline (children join the parent flex row); `md:visible md:flex` establishes an explicit desktop visibility/flex contract.
- Added `md:shrink-0` to the parent right-hand cluster so the preference controls do not collapse at desktop.
- Header background: `md:bg-surface md:backdrop-filter-none` (desktop only; structural layout unchanged).

**`website/src/index.css`**
- Added desktop backstop so both controls are forced visible at `>= 768 px`:

```css
@media (min-width: 768px) {
  header [data-header-preferences] :is(select, button) {
    display: inline-flex;
    visibility: visible;
    flex: none;
  }
}
```

**`website/acceptance/r4-04/tests/header.mjs`** (corrected)
- `targets` now requires `checkVisibility({opacityProperty:true,visibilityProperty:true})`, a hit-test (`elementFromPoint` at the control centre), and `:disabled` exclusion — actual rendered visibility and interaction, not DOM presence only.
- Viewport list now includes `1920` (`[1920,1440,1280,1024,768,640,390,320]`).
- Imports the new painted test.

**`website/acceptance/r4-04/tests/header-painted.mjs`** (new)
- Reads actual screenshot pixels (independent of layout/hit tree), verifies each control is painted (pixel range > 55), hit-testable, enabled, in-bounds, and that there is no horizontal overflow (`scrollWidth <= clientWidth`) and no desktop backdrop filter.
- Requires both `language` and `theme-toggle` present and passing.
- Exercises language switching (arrow/Home), theme switching (click), and `localStorage` persistence across `en` / `ur` / `urr` × light/dark at widths `[1536, 390, 768, 1024, 1280, 1440, 1920]`.

**`website/acceptance/r4-04/tests/lib/cdp.mjs`**
- Artifacts directory updated `r4-04.1` → `r4-04.2`.

## Test results

| Check | Result |
|---|---|
| `vitest run` (regression, 33 files) | 252 passed, 1 skipped |
| `header.mjs` (CDP visibility + interaction) | 27 checks, 0 failures |
| `header-painted.mjs` (paint + interaction) | 42 checks, 0 failures |
| Vite build + prerender | Clean |
| ESLint | 0 errors (11 pre-existing warnings in unrelated files) |

## Verification matrix

- Viewports: 390, 768, 1024, 1280, 1440, 1920 px (all required; plus 1536/640/320 extra coverage)
- Languages × themes: English, Urdu, Roman Urdu × light/dark
- Both controls visible, enabled, and functional; language switching, theme switching, and `localStorage` persistence verified
- Clipping, overlap, and horizontal overflow checked (no overflow, controls in bounds, backdrop filter `none` at desktop)
- LTR (en, urr) and RTL (ur) alignment verified via `dir` and control ordering

## Screenshots

Desktop header screenshots at each required desktop width are in `website/artifacts/r4-04.2/screenshots/`, e.g. `en-1024-light.png`, `en-1024-dark.png`, `en-1280-*`, `en-1440-*`, `en-1920-*`, and the same for `ur` and `urr`, plus mobile `390` and `768`. Pre-correction "before" captures are in `website/artifacts/r4-04.2/before/`. Full per-check results: `website/artifacts/r4-04.2/results/header-painted.json`, `header.json`, `persistence.json`.

## Local commit

To be created on branch `r4-04-2-desktop-header` (source files only; generated artifacts and unrelated untracked files are excluded). Commit hash reported after commit.

## Next step

Committing locally now, then stopping for owner acceptance. No push, merge, or deploy.
