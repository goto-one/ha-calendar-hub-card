# v0.1.0-alpha.17 — Heating Topology appearance parity

## GitHub Desktop Summary

Align light/dark appearance with Heating Topology Card and keep opacity independent

## GitHub Desktop Description

- Match the Heating Topology Card's Auto / Light / Dark theme selection and its theme-aware colors.
- Follow `hass.themes.darkMode` in Auto mode and react to Home Assistant appearance changes.
- Fix Alpha 16's implicit glass background: selecting Light or Dark no longer changes surface opacity.
- Preserve the existing transparent background, Room Temp & Humidity outer frame and shadow by default.
- Allow independent colors and opacities for agenda, waste collection and timeline surfaces.
- Add optional shadow color, opacity, blur, spread and X/Y offset controls.
- Keep user-selected explicit glass, solid and custom backgrounds available without automatic overrides.
- Preserve all calendar entities, artwork, waste recognition and animated timeline arrows.
- Retain click-to-select scrolling without resetting the strip.
- Always display the installed version in every visual-editor tab.
- Expand automated coverage to 55 tests and verify the modes in Chromium, including mobile layout.
- Update offline demo, screenshots, documentation and release instructions.

## Git Bash — after pushing the main branch

```bash
git tag -a v0.1.0-alpha.17 -m "HA Calendar Hub Card alpha.17"
git push origin v0.1.0-alpha.17
```

This is a custom HACS Dashboard repository, not a submission to the default catalogue. Home Assistant live testing is pending.
