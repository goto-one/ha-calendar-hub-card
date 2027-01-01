# Development conventions

- Keep the implementation dependency-free, with small modules in `src/` and CSS in `src/styles/`.
- Embed styles and original transparent PNG assets into the single distributed `ha-calendar-hub-card.js` using `npm run build`.
- Keep behavior consistent with Home Assistant: `hass.themes.darkMode` drives Auto; palette and transparency stay independent.
- Preserve the proven outer-frame CSS from Room Temp & Humidity Card and the stable horizontal-scroller DOM.
- Prefer one reliable layout over multiple switches. Add an editor control only when it solves a real user need.
- Intentionally do not maintain support for removed YAML keys from versions before v0.3.0.
- Run `npm run check` before publishing. The optional `tools/qa-browser.py` smoke suite checks UI behavior in Chromium.
- Keep the installed version permanently visible in each editor tab.
