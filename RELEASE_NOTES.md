# HA Calendar Hub Card v0.2.0

## GitHub Desktop - Summary

Automatically fit complete timeline days to available card width

## GitHub Desktop - Description

- Remove the manual visible-day count setting from the graphical editor.
- Calculate how many complete, readable square day tiles fit at every card width.
- Keep day tiles within touch-friendly limits instead of shrinking and clipping them.
- Reserve separate navigation gutters only when more days exist than fit.
- Preserve swipe, mouse dragging, animated arrows, and the current scroll position when selecting a day.
- Continue supporting the total timeline range (`timeline_days`).
- Ignore the obsolete `timeline_visible_days` key from older YAML safely.
- Preserve the existing dark/light modes, transparent surfaces, bin images, and verified card frame styling.
- Keep the installed version permanently visible in every editor tab.
- Pass 65 automated tests and Chromium checks across 36 card-width and timeline-range combinations.
- Refresh the short English and German installation guides.

## Publishing

After committing and pushing `main`:

```bash
git tag -a v0.2.0 -m "HA Calendar Hub Card v0.2.0"
git push origin v0.2.0
```

GitHub Actions runs checks and publishes the self-contained `ha-calendar-hub-card.js` release asset for HACS custom repositories.
