# v0.1.0-alpha.15 – Transparent animated timeline navigation

## GitHub Desktop Summary

Make timeline arrows transparent with smooth fade-in and fade-out

## GitHub Desktop Description

- Remove tinted backgrounds and blur from the timeline navigation buttons.
- Keep arrow buttons fully transparent in dark, light and custom dashboard themes.
- Retain the 30px navigation gutters and subtle border/inset 3D detail.
- Add 240ms opacity fades and 260ms gentle motion when directions appear or disappear.
- Replace display-based hiding with accessible animated visibility states.
- Prevent hidden arrows from receiving keyboard focus or pointer interaction.
- Respect the reduced-motion system preference.
- Preserve stable scroll position after selecting later dates and all existing touch/mouse gestures.
- Keep all calendar, waste graphics and Room Temp & Humidity outer frame styling unchanged.
- Keep the installed version permanently visible in the graphical editor.
- Pass all 40 Node tests and Chromium dark/light/mobile/reduced-motion checks.
- Update screenshots, documentation and installation instructions.

## Git Bash – tag and push after publishing main

```bash
git tag -a v0.1.0-alpha.15 -m "HA Calendar Hub Card alpha.15"
git push origin v0.1.0-alpha.15
```

This repository is installed as a custom HACS Dashboard repository, not through the official HACS catalog. Live verification inside Home Assistant remains pending.
