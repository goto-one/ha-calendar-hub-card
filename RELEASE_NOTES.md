# v0.1.0-alpha.6 – Visible outer frame on transparent dashboards

## GitHub Desktop Summary

Fix transparent card outer frame and add configurable shadow

## GitHub Desktop Description

- Fix the transparent background rule that unintentionally removed the entire card shadow.
- Retain the outer frame while keeping the card interior fully transparent.
- Improve theme border contrast when Home Assistant themes define a transparent or barely visible border.
- Add three outer-shadow modes: soft (default), theme, and none.
- Provide the new setting directly in the visual configuration editor.
- Preserve existing calendar, waste, title, timeline and transparency settings.
- Add regression tests for border and shadow behavior with legacy YAML configuration.
- Pass 20 automated Node tests and offline Chromium verification, including deliberately transparent theme borders.
- Update documentation, screenshots and installation instructions.

## Publish tag after pushing main

```bash
git tag -a v0.1.0-alpha.6 -m "HA Calendar Hub Card alpha.6"
git push origin v0.1.0-alpha.6
```

This change is verified in the offline browser/demo only. Exact appearance in the user's Home Assistant theme still requires a real dashboard check.
