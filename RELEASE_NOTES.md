# v0.1.0-alpha.9 – Refined proportions and responsive timeline

## GitHub Desktop Summary

Refine calendar proportions and fit more square days in the timeline

## GitHub Desktop Description

- Reduce agenda row height and refine date stamps, icon size and text spacing for a cleaner layout.
- Add Compact, Balanced and Comfortable agenda density presets to the visual editor.
- Replace fixed 72px day tiles with adaptive square tiles, with 9 visible at a typical 470px card width.
- Keep a minimum 44px touch target on narrow layouts, with native swipe and mouse drag.
- Add a separate control for the target number of visible days (6–14) without changing the configured timeline range.
- Handle crowded days with an icon plus count marker and full event details in tooltips.
- Keep all six waste illustrations and preserve the confirmed Room Temp & Humidity outer frame and shadow styling.
- Preserve the always-visible editor version and all existing user settings without YAML migration.
- Pass 28 Node tests, Chromium desktop/mobile layout checks, editor interactions and touch scrolling.
- Update screenshots, QA report and documentation.

## Git Bash – tag and push after publishing main

```bash
git tag -a v0.1.0-alpha.9 -m "HA Calendar Hub Card alpha.9"
git push origin v0.1.0-alpha.9
```

The repository is for a custom HACS Dashboard installation. The live Home Assistant test of this release is still pending.
