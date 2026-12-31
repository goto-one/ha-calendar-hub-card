# QA Report — HA Calendar Hub Card v0.1.0-alpha.16

**Status:** All automated/offline browser checks passed. Live Home Assistant confirmation is pending.

## Automated regression checks

- `npm run check` — PASS: JavaScript syntax, single-file HACS build and **49/49 Node tests**.
- `python3 tools/qa-browser-alpha16.py` — PASS: Chromium using the actual bundled card and fixture calendars; no runtime JavaScript exceptions.

## What was verified in Chromium

1. **Legacy Auto appearance:** Purple user-style dashboard stays transparent (`rgba(0,0,0,0)`) with the unchanged Room-style `0 0 5px black` shadow and native HA text colors.
2. **Forced Light:** Glass background `rgba(248,250,254,.94)`, foreground `#223047`, muted text `#56677f`, blue accent and restrained dark shadow.
3. **Forced Dark:** Glass background `rgba(17,24,42,.89)`, foreground `#edf2fb`, muted text `#b0bfd5`, lighter blue accent and restrained dark shadow.
4. **Custom appearance:** Independent text/accent/divider colors, opaque background and dynamically adjustable card padding, event font size, day numeral size and tile radius all alter computed CSS.
5. **Editor:** Five configuration tabs; independent theme selection controls; collapsible calendar and waste-type entries; persistently visible installed version in all tabs; theme changes reach card preview through config-changed.
6. **Safe initial color choices:** When custom colors are enabled from a fixed light preset, the color inputs first inherit the active light palette (no light text on light background).
7. **HA theme changes:** Auto + glass follows `hass.themes.darkMode` updates while leaving the underlying YAML unchanged.
8. **Timeline regression:** Scrolling to a later day and selecting it does not replace the timeline DOM or reset its scroll position.
9. **Mobile:** 390px viewport renders without page-wide horizontal overflow; light mode remains legible.
10. **Legacy visuals:** The previously verified outer-frame CSS, waste-bin assets, transparent arrow gradients and minimum day touch-target sizes remain in the bundle.

## Screenshots

- `design/alpha16-auto-purple.png` — backward-compatible transparent Auto appearance
- `design/alpha16-light.png` — explicit Light palette
- `design/alpha16-dark.png` — explicit Dark palette
- `design/alpha16-custom.png` — custom colors, sizes and opaque background
- `design/alpha16-editor-theme.png` — visual theme picker
- `design/alpha16-editor-layout.png` — structured layout options
- `design/alpha16-editor-waste.png` — collapsed waste categories
- `design/alpha16-mobile-light.png` — mobile layout

The fixture/demo uses example dates and does not access the user's Home Assistant instance.
