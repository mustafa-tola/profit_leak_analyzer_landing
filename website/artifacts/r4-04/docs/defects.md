# R4-04 defect record

All fixes below are scoped to the loopback acceptance build, its tests, or its instructions. The production application at a5e8f65 is unchanged. Carry applicable UI fixes into any separately authorized release and repeat the checks there.

[Initial observations](../results/defects-found.json) and [initial failed checks](../results/before.json) precede the corrections. The starting matrix counted 117 failed assertions, with four more in the accessibility suite. Repeated assertions across themes and devices often point to one issue.

| ID | Confirmed observation | Local correction and retest |
|---|---|---|
| D01 | The example table showed four English rule labels on translated pages. | Used the corresponding reviewed rule keys and isolated reference IDs. The browser matrix checks the untranslated strings. |
| D02 | The pricing note stayed in English. | Rendered the existing pricing.note key. Rechecked every home state. |
| D03 | The heading font overrode the Urdu stack. | Applied script-specific typography to marketing headings. Chrome reported Segoe UI Semibold on this Windows machine for the narrow Urdu homepage heading. Physical phone readability remains pending. |
| D04 | Example and pricing amounts did not consistently isolate PKR in RTL. | Applied bidirectional isolation. Rechecked the computed direction and unchanged tokens. |
| D05 | Some labels measured 11 CSS pixels. | Raised these labels to at least 12 pixels in the measured public views. This is a project readability check, not a WCAG font-size rule. |
| D06 | The expanded FAQ icon extended 3 pixels beyond its button. | Added inline space and retested text bounds. |
| D07 | Stale preferences overrode the URL before hydration. | Removed the storage override from the prerendered local shell. With application bundles blocked and opposite preferences saved, all 12 URLs failed [before](../results/first-paint-before.json) and passed [after](../results/first-paint.json). |
| D08 | The first local server accepted translated demo URLs. Router links could also prefix demo or private routes. Pricing links dropped the active prefix. | Reserved /demo and /app for unprefixed navigation. Prefixed requests return 404. Pricing links use a same-document fragment. Checked rendered links, status codes and the sitemap. |
| D09 | At 320 pixels the header pushed the menu outside the viewport. | Kept the accessible home link and logo mark while hiding the wordmark below 390 pixels. Compared [original](../results/fonts-before.json) and [corrected](../results/fonts.json) widths in both themes. |
| D10 | The Android guide expected a LAN listener, but the server binds only to loopback. | Replaced firewall instructions with USB port forwarding. Physical OA-07 confirmation is pending. |
| D11 | The original screenshot loop overwrote English filenames and the server wrote a port file to a missing directory. | Named captures by actual route, language, width and theme. The server prints its URL and defaults to port 5194. |
| D12 | Whole-project lint included generated minified bundles. | Excluded only the generated acceptance output. Repeated lint passed with warnings. |

## Test findings

The keyboard test initially reported that Enter did not expand an FAQ. Focusing the visible button after scrolling and allowing the prior theme change to settle reproduced the expected expansion. No change to the FAQ state logic was required.

The first focus-order test counted controls inside collapsed details. The corrected test compares Tab traversal to visible, enabled controls. Review [the ordered control lists](../results/wcag.json) for the 13 desktop pages. Sampling starts at the top of each page. Keyboard reading order still needs a human walkthrough.

The accessibility scan marked some contrast checks incomplete, including the language selector with a background image and SVG chart labels. The supplemental [computed color checks](../results/fonts.json) cover their text and nearest solid background at 320 pixels. They cannot assess every background layer, zoom setting or screen reader.

The minified multilingual bundle triggers Vite's 500 kB chunk warning. No splitting or performance redesign was attempted. The local build includes three catalogs. Its size does not represent the English-only production bundle.
