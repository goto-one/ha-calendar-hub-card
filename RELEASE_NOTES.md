# v0.1.0-alpha.10 – Balanced dashboard typography

## GitHub Desktop Summary

Balance agenda typography and improve eight-day timeline readability

## GitHub Desktop Description

- Adjust the agenda's Balanced preset to 52px rows with 46px centered date stamps.
- Increase agenda title and metadata typography to 15px and 12.5px for readability in real dashboards.
- Refine event icon alignment and spacing while preserving Compact and Comfortable presets.
- Show eight responsive square days by default, with 18px date numbers and 11px weekdays on standard-width cards.
- Add container-aware typography for narrow 44px tiles without losing mobile touch targets.
- Keep the 14-day swipeable lookahead and existing calendar interactions unchanged.
- Preserve explicitly saved visible-day settings (for example 9 days in existing alpha.9 cards).
- Preserve the live-confirmed Room Temp & Humidity Card frame/shadow styling and permanently visible editor version.
- Keep all waste artwork, calendar data handling, and editable appearance options unchanged.
- Pass 30 Node tests and Chromium layout, editor, desktop and touch checks.
- Refresh screenshots, QA notes, and instructions.

## Git Bash – tag and push after publishing main

```bash
git tag -a v0.1.0-alpha.10 -m "HA Calendar Hub Card alpha.10"
git push origin v0.1.0-alpha.10
```

This is a custom HACS Dashboard repository release. The live Home Assistant test of alpha.10 is still pending.
