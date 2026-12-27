# OA-07 — Physical Android test instructions (PENDING owner action)

**Status: PENDING.** This test requires the owner's physical Android phone and cannot be completed on the Windows test machine. Complete these steps only after the local acceptance build has been generated.

Use a trusted Windows computer, a USB data cable and Android Chrome. Keep the preview on loopback. No public deployment, LAN binding or firewall changes are needed. Use sample data only.

## 1. Connect the phone

1. In PowerShell from the website folder, run the following commands if the local build and server are not already available.

   ```powershell
   node acceptance/r4-04/prerender-local.mjs
   $env:PORT='5195'
   node acceptance/r4-04/server.mjs
   ```

2. Check http://127.0.0.1:5195/ on Windows. Leave the server running.
3. Enable USB debugging on the Android test device. Connect to your own trusted computer and authorize this session only.
4. In desktop Chrome open `chrome://inspect/#devices`, enable USB discovery and select Port forwarding. Map device port 5195 to `127.0.0.1:5195` on the computer. Enable forwarding and confirm the device is connected. If using Android platform tools instead, run `adb reverse tcp:5195 tcp:5195`.
5. Open http://127.0.0.1:5195/ in Android Chrome. If unavailable, confirm the phone is unlocked and forwarding is active. Record connection problems separately.

## 2. Test URLs

Test these addresses in this order, using the address bar each time:

| Language | URLs to open |
|---|---|
| English | `http://127.0.0.1:5195/`, `/industries`, `/privacy`, `/terms`, `/demo` |
| Urdu | `http://127.0.0.1:5195/ur`, `/ur/industries`, `/ur/privacy`, `/ur/terms` |
| Roman Urdu | `http://127.0.0.1:5195/urr`, `/urr/industries`, `/urr/privacy`, `/urr/terms` |

`/demo` and `/app` are never translated and stay in English.

## 3. Checks to perform (record pass / issue for each)

### First paint and language
1. **Force-close Chrome** (Android Settings → Apps → Chrome → Force stop) and reopen it directly at `http://127.0.0.1:5195/ur`.
2. Watch the very first frame: the page must be right-to-left from the start, with no left-to-right flash, and Urdu text must be readable.
3. Repeat for `http://127.0.0.1:5195/urr`: text must be Roman Urdu (Latin letters), left-to-right, with no Urdu script.
4. Confirm numbers and references are not reversed: `PKR 38,240`, `PKR 412,860`, `PKR 168,900`, `19.2%`, `PKR 3,520,640`, `PKR 2,846,300`, `PKR 674,340`, `SAMPLE-ORD-204`.

Check the sticky header in both orientations. Confirm there is one language selector and one theme button, neither repeated in the footer. Change theme, reload and switch languages. Check the theme persists, the menu opens and the controls stay separate.

### Readability, themes and layout
5. For each of the four public pages in all three languages, switch between **Light** and **Dark** using the header theme button. Check that text, buttons, cards, tables and amounts stay legible and nothing runs off the screen sideways.
6. Turn the phone from portrait to landscape and back. Check the same pages again.
7. Pinch-zoom or change Android font size to **200%** and check that text wraps instead of being cut off (especially Urdu headings and the language selector).
8. Check the Urdu script font on the physical phone. Note whether Urdu renders in a clear Naskh/Nastaliq style, whether letter joins are correct, and whether any characters appear as boxes or overlapping glyphs. State the Android version and font if known.

### Language switching and persistence
9. Use the header **Language** selector on `/ur`. Switch to **Roman Urdu**, then **English**, then back to **Urdu**.
10. After each switch, confirm the address bar changes to `/urr`, `/` or `/ur` respectively, and the page content and direction match the address.
11. Reload the page and confirm the same language and URL remain. Close Chrome, reopen it at `/ur`, and confirm Urdu still appears.
12. Open `/ur` after previously choosing English; confirm the `/ur` address wins over the saved preference and Urdu appears.
13. Confirm Sindhi, Punjabi, Pashto and Balochi are listed but disabled / "coming soon" and cannot be chosen.

### Keyboard, touch and accessibility
14. If you have a Bluetooth keyboard, press **Tab** through the header, links, language selector, theme button and form area. Confirm a visible focus ring and a sensible order that follows the reading direction (right-to-left on Urdu).
15. Turn on **TalkBack** (Settings → Accessibility → TalkBack) and navigate the Urdu homepage, `/ur/industries`, `/urr` and English `/`. Check that headings, buttons, the language selector and its help text are announced clearly and that amounts are read as normal numbers.
16. Confirm every image has a description, headings are in order, and the sample report notice clearly says the figures are examples and provisional findings are not confirmed losses.

## 4. What to send back for OA-07

For each checked page/language/theme, record **Pass** or **Issue** with:

- Phone model, Android version, Chrome version, connection method.
- Exact URL, orientation, theme, zoom/font size.
- For any issue: a screenshot, what you expected, and what happened.
- Screenshots for `/ur`, `/urr` and English `/` in light and dark themes (at least 6 screenshots).

Send the results to the owner review channel. **OA-07 remains PENDING until these physical-device results are received and reviewed.** Automated desktop-browser checks do not replace this test.

## 5. Stop when finished

Disable port forwarding or run `adb reverse --remove tcp:5195` if using adb. Revoke debugging authorization and turn off USB debugging. Close the PowerShell server with `Ctrl+C`. Do not publish, push, merge or deploy the local acceptance build.
