# v0.1.0-alpha.4 — Neutral waste borders and source-code cleanup

## GitHub Desktop Summary (English)

`Add configurable neutral waste borders and refactor source layout`

## GitHub Desktop Description (English)

- Remove the blue highlight from the first/nearest waste collection tile; use the same subtle gray border for every tile by default.
- Add configurable waste tile border modes: neutral gray, theme accent, custom color, or no border.
- Make waste border width (0–5 px) and corner radius (0–40 px) independently adjustable in the visual editor.
- Keep previous alpha.3 card settings and custom calendars unchanged; no YAML migration required.
- Extract card and editor CSS into dedicated `src/styles/` files while retaining a self-contained, single-file HACS JavaScript release.
- Apply consistent formatting, centralize the release version in `package.json`, and clarify calendar date handling.
- Harden custom image uploading with safe blob URL cleanup and a check for deleted entries.
- Add documented coding conventions, explicit syntax checks, and automated regression coverage.
- Validate all border styles and editor interactions in Chromium, including mobile touch swipe.
- Pass 15 automated Node tests.

## Git Bash — update an existing repository

Copy the contents of this ZIP into the existing repository, **preserving the hidden `.git` folder**. In GitHub Desktop, commit with the English Summary and Description above and push to `main`. Then open Git Bash in that local repository:

```bash
git status
git tag -a v0.1.0-alpha.4 -m "HA Calendar Hub Card alpha.4"
git push origin v0.1.0-alpha.4
```

If you prefer the complete command-line workflow instead of GitHub Desktop:

```bash
git status
git add -A
git commit -m "Add configurable neutral waste borders and refactor source layout"
git push origin main
git tag -a v0.1.0-alpha.4 -m "HA Calendar Hub Card alpha.4"
git push origin v0.1.0-alpha.4
```

Make sure the `main` commit has been pushed before pushing the version tag. The GitHub Actions workflow `Validate and publish` checks the sources, builds the single JS file and creates the GitHub release with `ha-calendar-hub-card.js` attached. HACS custom Dashboard repositories can then discover the new tag.

## Verification

```bash
npm run check
```

Expected: all **15** Node tests pass, syntax checks succeed and both `ha-calendar-hub-card.js` and `dist/ha-calendar-hub-card.js` are generated. Optional offline Chromium UI checks:

```bash
python3 tools/qa-browser.py
```

The local browser tests are not a live Home Assistant validation. Keep the existing working alpha.3 dashboard card until you have verified alpha.4 in your own HA installation.
