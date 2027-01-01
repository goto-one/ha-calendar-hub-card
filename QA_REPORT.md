# QA - v0.2.0

- `npm run check`: **65/65** Node regression tests passed (including 3 new responsive timeline tests).
- `python3 tools/qa-browser-v0.2.0.py`: Chromium desktop checks passed at card widths **280, 320, 360, 390, 450, 470, 540, 750 and 1000 px**, each with **3, 7, 14 and 60** total timeline days (**36 layouts**).
- No clipped day tile, non-square cell or sub-44px touch target in the tested desktop and mobile layouts.
- Example: **450px card -> 7 full visible days** with arrows; **540px -> 8**. The number adjusts automatically as the dashboard column changes size.
- Legacy YAML `timeline_visible_days` ignored in runtime and removed from the visual editor. `timeline_days` remains configurable.
- Navigation gutters appear only when necessary; no gutters when every day fits or arrows are disabled.
- Selecting a later day retains the same timeline DOM node and scroll offset.
- Dark/Light appearance, original waste images, and Room Card-style border/shadow remain unchanged; existing theme and appearance tests passed.
- The version is always visible in every editor tab.

**Limit:** These tests ran in automated Node/Chromium environments, not in the user's live Home Assistant dashboard.
