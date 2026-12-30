# v0.1.0-alpha.1 – First functional alpha

## GitHub Desktop Summary

`Add Calendar Hub Card alpha with agenda, waste images, timeline and visual editor`

## GitHub Desktop Description

- Add a standalone Lovelace card supporting multiple Home Assistant calendar entities.
- Implement the upcoming-events agenda, today status, waste pickup countdowns and a scrollable day timeline.
- Include six original transparent waste-bin/bag illustrations, displayed with per-category labels and fallback MDI icons.
- Provide a four-tab visual configuration editor covering calendars, waste matching, custom image upload, display and theme settings.
- Add dependency-free build tooling, automated tests, offline interactive demo and custom HACS repository metadata.
- Add GitHub Actions to validate main and publish tagged releases with a single JavaScript asset.

## Git Bash – create / publish repository

Use this once from the extracted project directory, after creating the empty `goto-one/ha-calendar-hub-card` GitHub repository:

```bash
git init
git branch -M main
git add .
git commit -m "Add HA Calendar Hub Card v0.1.0-alpha.1"
git remote add origin https://github.com/goto-one/ha-calendar-hub-card.git
git push -u origin main
```

If the repository is already initialized, **do not** repeat `git init` or `git remote add`.

## Git Bash – release tag and push

```bash
git tag -a v0.1.0-alpha.1 -m "First functional Calendar Hub alpha"
git push origin v0.1.0-alpha.1
```

GitHub Actions will run `npm run check` and publish a GitHub Release with `ha-calendar-hub-card.js` attached. Custom HACS users can then install and update the card.

## Verification

```bash
npm run check
```

Expected results: `ha-calendar-hub-card.js` builds, `node --check` passes, and all unit tests pass.

**Known gap:** No successful runtime validation inside a real Home Assistant installation has been performed yet. Keep your existing calendar setup during the initial test.
