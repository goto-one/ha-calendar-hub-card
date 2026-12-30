# v0.1.0-alpha.8 – Optional agenda accent bars

## GitHub Desktop Summary

Make agenda color bars optional and hidden by default

## GitHub Desktop Description

- Make the colored vertical stripes on the right of agenda entries optional and hide them by default.
- Add a visual editor toggle under Display → Agenda to show or hide the accent bars without YAML.
- Preserve colorful event icons and calendar-specific event colors.
- Keep existing configurations compatible and require no Lovelace YAML changes.
- Preserve the confirmed Room Temp & Humidity Card outer frame and shadow styling from alpha.7.
- Keep the installed version permanently visible in the editor on every tab.
- Maintain transparent tiles, waste bin artwork, and swipeable calendar timeline.
- Pass all 26 automated Node tests plus offline Chromium editor and touch-scroll checks.
- Update README, installation guidance, changelog, and QA screenshots.

## Git Bash – tag and push after publishing main

```bash
git tag -a v0.1.0-alpha.8 -m "HA Calendar Hub Card alpha.8"
git push origin v0.1.0-alpha.8
```

The repository is for a custom HACS Dashboard installation. The live Home Assistant test of this release is still pending.
