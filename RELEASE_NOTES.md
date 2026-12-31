# v0.1.0-alpha.13 - Context-aware timeline arrows and stable day selection

## GitHub Desktop Summary

Add adaptive timeline arrows and stop jumps after selecting later days

## GitHub Desktop Description

- Add subtle previous/next arrows that appear only when additional timeline days are available in that direction.
- Keep all eight visible day tiles and existing touch/mouse gestures without adding layout width.
- Add an optional navigation-arrow toggle to the visual editor (enabled by default).
- Fix selecting a day beyond the initially visible range resetting the timeline's horizontal scroll position.
- Update only the agenda and selected-day marker without replacing the day-strip DOM.
- Keep the render cache synchronized to avoid unnecessary rebuilds during subsequent background refreshes.
- Keep scroll offsets and arrow visibility correct after actual data refreshes and responsive layout changes.
- Preserve the approved alpha.12 typography and the verified Room Temp & Humidity Card frame/shadow styling.
- Maintain backward-compatible YAML settings and a permanently visible editor version.
- Pass 35 automated Node tests and dedicated Chromium desktop/mobile/touch checks.
- Update German installation instructions, README, screenshots and release notes.

## Git Bash - tag and push after publishing main

```bash
git tag -a v0.1.0-alpha.13 -m "HA Calendar Hub Card alpha.13"
git push origin v0.1.0-alpha.13
```

The repository is for installation as a custom HACS Dashboard repository, not the official HACS catalog. Live Home Assistant verification is still pending.
