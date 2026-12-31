# v0.1.0-alpha.16 — Complete light/dark themes and organized visual editor

## GitHub Desktop Summary

Add complete light/dark palettes and reorganize visual configuration

## GitHub Desktop Description

- Introduce Auto, Light, and Dark appearance modes with separate, contrast-aware palettes.
- Keep existing custom Home Assistant dashboard styling unchanged in Auto mode.
- Add glass, solid, transparent, and custom background surfaces with light/dark defaults.
- Support optional custom text, secondary text, accent, and divider colors.
- Split the visual editor into Calendar, Waste, Content, Layout, and Design tabs.
- Make calendar and waste-type settings collapsible for easier navigation.
- Expose typography, spacing, tile dimensions, and corner radii as bounded editor controls.
- Preserve the original Room Temp & Humidity Card outer-border behavior in Auto mode.
- Retain transparent animated timeline arrows and stable swipe/date selection.
- Keep the installed version permanently visible in every editor tab.
- Preserve existing calendar selections, waste graphics, and Lovelace YAML configuration.
- Add comprehensive theme, migration, color-validation, and layout regression tests.
- Pass 49 automated tests and offline Chromium light/dark/mobile/editor checks.
- Update documentation, design previews, and release instructions.

## Git Bash — create release after committing and pushing main

```bash
git tag -a v0.1.0-alpha.16 -m "HA Calendar Hub Card alpha.16"
git push origin v0.1.0-alpha.16
```

This repository is intended for use through a **custom HACS Dashboard repository**. No default HACS catalog submission is required. The v0.1.0-alpha.16 release has been tested offline; live verification in Home Assistant is still pending.
