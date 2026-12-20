# R2 · Manual accessibility and real-device acceptance

**Awaiting owner results** · Frozen design `1d88154` · [Landing page](http://127.0.0.1:54153/) · [Sample report](http://127.0.0.1:54153/demo)

| Platform | Setup | Current coverage |
| --- | --- | --- |
| D · Desktop | Windows, Chrome, keyboard and NVDA | Pending owner testing. Both local routes responded. |
| A · Physical Android | Chrome, touch and TalkBack | Untested. No physical device available to the reviewer. |

Record device model, OS, browser and screen-reader versions, viewport and date. Run both routes where applicable. Start at 100% zoom in light mode. Use synthetic data only.

The links above work on the preview computer. On Android use an existing authorized connection to the same frozen build, such as Chrome USB port forwarding for port 54153. Without access, record Android as **Untested**. Desktop emulation does not count as a physical device.

| ID | Platform | Steps | Expected result |
| --- | --- | --- | --- |
| R2-01 | D, A | Open Product, Industries and Pricing. Select Explore sample report, reload /demo, then go Back. | Each heading is visible below the header. The report opens without sign-in. Back returns to the landing page. |
| R2-02 | D | Tab and Shift+Tab through both pages. Use Enter on links and Space on buttons. At narrow width open the menu and press Escape. | Focus stays visible and unobscured, follows reading order and never gets trapped. Escape closes the menu and returns focus to its button. |
| R2-03 | A | In portrait, tap the primary action with the menu closed. Return, open the menu, choose Pricing and expand an FAQ. | The primary action is reachable. Menu selection closes the menu. Taps activate only the intended control. |
| R2-04 | D, A | With NVDA or TalkBack, navigate by headings and landmarks. Read the hero image, toggle an FAQ and navigate the findings table. | The page title, image meaning, controls and expanded state are understandable. Each amount can be associated with its finding and column heading. |
| R2-05 | D, A | On /demo search for a finding by visible name. Open Details, read references, close it and clear search. | Search has an accessible label. Matching rows remain, details identify the correct finding, and clearing restores the list. |
| R2-06 | D, A | Resize desktop through 1280, 768 and 390 CSS px. Rotate Android both ways. Scroll to Core Product, findings and pricing. | The image loads. No page-wide horizontal scroll, clipping or overlap. Amounts fit without side scrolling. Tablet pricing actions align. |
| R2-07 | D, A | At 1280 px desktop width test 200% and 400% browser zoom. On Android enlarge text and pinch to zoom. Restore defaults. | Content and controls remain reachable. Desktop reflows at about 320 CSS px. Android permits magnification. No essential text disappears. |
| R2-08 | D, A | On each route use the footer switch to change to dark and back. Revisit the hero, Core Product and report. | The switch announces the next action. Both product images match the theme. Text, focus and amounts remain legible. Status is clear without color. |
| R2-09 | D, A | Compare the hero and report summary. Read all four group amounts and their example references in both themes. | Synthetic PKR totals match the reference below. Provisional findings are separate and never presented as confirmed losses. |
| R2-10 | D, A | Follow a pricing action to the invitation section. Check the notice and sample link without entering information. | Pricing stays indicative. Booking is unavailable. Fields are disabled or hidden on mobile. The sample link works. |

**Financial reference** · PKR 3,520,640 expected = 2,846,300 settled + 674,340 outstanding. The four groups of 16,830, 12,460, 4,050 and 4,900 total 38,240 provisional, already included in outstanding.

## Owner results

Use **P** for pass, **F** for fail, **U** for untested and **—** for not applicable. Replace pending cells only after testing. Record unavailable devices or assistive technology as U with a reason.

| Platform | 01 | 02 | 03 | 04 | 05 | 06 | 07 | 08 | 09 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Desktop | Pending | Pending | — | Pending | Pending | Pending | Pending | Pending | Pending | Pending |
| Android | U | — | U | U | U | U | U | U | U | U |

For each F or U, return the ID, device, route, theme, zoom, action and observed result or blocker. Include a screenshot or spoken output where useful.

**Acceptance criteria** · Every applicable check passes on both platforms, including NVDA and TalkBack. Any failure requires review. Untested or pending coverage keeps R2 open. Owner sign-off is required. Record issues separately and keep the approved design frozen.
