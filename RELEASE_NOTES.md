# v0.1.0-alpha.14 – In-flow timeline navigation buttons

## GitHub Desktop Summary

Refine timeline arrows with dedicated slots and subtle 3D styling

## GitHub Desktop Description

- Move previous/next arrows out of the day strip into dedicated 30px side slots.
- Avoid overlapping or obscuring calendar days with navigation controls.
- Reserve one day slot when arrows are needed: seven visible days with the default eight-day target.
- Keep both side slots stable while individual arrows appear or disappear.
- Restore full-width day tiles automatically when the entire timeline fits or arrows are disabled.
- Add gentle theme-aware 3D shading, inset highlights, hover/pressed states and reduced-motion support.
- Preserve touch swipe, desktop drag and stable scroll position after later-day selection.
- Preserve the confirmed Room Temp & Humidity Card outer frame, typography, images and calendar logic.
- Keep the installed version visible on every graphical editor tab.
- Pass all 38 Node regression tests and Chromium desktop/mobile interaction checks.
- Update the README, German installation guide, QA report and release screenshots.

## Git Bash – tag and push after publishing main

```bash
git tag -a v0.1.0-alpha.14 -m "HA Calendar Hub Card alpha.14"
git push origin v0.1.0-alpha.14
```

This repository is installed as a custom HACS Dashboard repository, not through the official HACS catalog. Live verification inside Home Assistant remains pending.
