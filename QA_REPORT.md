# QA Report — HA Calendar Hub Card v0.1.0-alpha.17

**Status:** Source lint, HACS build, 55/55 Node regression tests and offline Chromium checks passed. Live Home Assistant verification pending.

## Reference

Actual source of `ha-heating-topology-card` v0.7.3 (`src/card.js`, `src/styles/card.css` and `src/configuration/appearance.js`) was compared. Calendar Hub now uses the same dark-mode detection from `hass.themes.darkMode` and separates palette selection from independent background opacity.

## Automated checks

`npm run check`: **55 tests passed, zero failures**; `node --check` on all modules; bundled `ha-calendar-hub-card.js` rebuilt successfully with six embedded original PNG assets.

## Browser QA

Run `python3 tools/qa-browser-alpha17.py` to reproduce the following local Chromium assertions:

- **Auto dark → light:** real `hass.themes.darkMode` switch selects dark foreground `#e0e6eb` and light `#25313b`, while the outer surface remains `rgba(0,0,0,0)` and shadow stays `0 0 5px black`.
- **Forced dark:** explicit selection overrides a light host dashboard while keeping the surface transparent.
- **Independent panels:** agenda `rgba(0,159,128,.25)`, waste `rgba(171,85,0,0)` and timeline `rgba(40,116,173,.65)` are applied separately without changing the outer card opacity.
- **Editor:** new advanced section and shadow settings visible in Design; installed version always visible; theme controls work.
- **Navigation:** selecting a later date leaves the exact same timeline element in place with unchanged horizontal scroll position.
- **Mobile:** 390px viewport renders without page-level horizontal overflow.
- No JavaScript exceptions observed during the verification.

## Screenshots

- `design/alpha17-auto-dark-transparent.png`: Auto + dark HA theme on a custom purple background.
- `design/alpha17-auto-light-transparent.png`: Auto + light HA theme on a pale background.
- `design/alpha17-independent-surfaces.png`: explicit independent backgrounds.
- `design/alpha17-editor-appearance.png`: graphical Design editor.
- `design/alpha17-mobile.png`: mobile card rendering.

## Compatibility

- No migration is required for Alpha 15/16 installations; calendars and waste configuration are retained.
- Explicit `glass`/`solid` backgrounds remain selectable, but no longer implicitly follow a manual Light/Dark selection.
- Existing Room Temp & Humidity outer-frame CSS geometry, transparent animated arrows, date typography, waste PNGs and editor version visibility are unchanged.
