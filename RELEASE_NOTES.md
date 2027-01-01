# HA Calendar Hub Card v0.1.0-beta.1 — first beta

## GitHub Desktop Summary

Refine agenda date separators and simplify theme mode selection for first beta

## GitHub Desktop Description

- Publish the first beta of HA Calendar Hub Card.
- Replace the large Auto/Light/Dark appearance buttons with a compact native dropdown.
- Retain the Heating Topology Card theme behavior and independent background opacity.
- Replace nested date boxes with subtle vertical dividers in agenda rows by default.
- Add a visual layout setting to switch between the new divider and classic framed dates.
- Preserve current agenda dimensions, typography and event icons.
- Keep the verified Room Temp & Humidity Card frame and shadow styling unchanged.
- Preserve calendar, waste collection, images, timeline swipe navigation and stable day selection.
- Keep the installed version permanently visible in every visual-editor tab.
- Maintain backward compatibility with existing Lovelace YAML; no migration required.
- Pass all 59 Node regression tests and compiled-bundle Chromium desktop/mobile/editor checks.
- Refresh English and German documentation, comparison screenshots and release instructions.

## Git Bash — after pushing the main branch

```bash
git tag -a v0.1.0-beta.1 -m "HA Calendar Hub Card beta.1"
git push origin v0.1.0-beta.1
```

Distribution: user-added HACS Dashboard repository, no standard-catalog submission. Real Home Assistant beta verification is pending.
