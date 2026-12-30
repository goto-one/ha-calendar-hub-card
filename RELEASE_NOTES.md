# v0.1.0-alpha.5 – Outer card border and dashboard stability

## GitHub Desktop Summary

Add theme-matched outer border and prevent redundant card rerenders

## GitHub Desktop Description

- Add a configurable outer border to the complete card, including transparent backgrounds.
- Default the border to the Home Assistant theme for visual consistency with other dashboard cards.
- Support subtle gray, custom-color and borderless modes with adjustable width.
- Avoid rewriting the entire Shadow DOM when the card markup has not changed.
- Stop calendar entity state notifications from triggering unnecessary full card renders.
- Disable scroll anchoring inside the card to reduce irregular dashboard page jumps.
- Preserve all existing calendar, waste-image and editor settings.
- Extend regression tests for border settings and render stability.
- Update the German installation guide and development notes.

## Publish tag after pushing main

```bash
git tag -a v0.1.0-alpha.5 -m "HA Calendar Hub Card alpha.5"
git push origin v0.1.0-alpha.5
```

Real Home Assistant verification is still required: a normal browser smoke test cannot definitively confirm the page-jump fix across all dashboards.
