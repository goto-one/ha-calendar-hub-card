# v0.1.0-alpha.2 – Transparent surfaces, refined artwork and touch timeline

## GitHub Desktop Summary (English)

`Refine transparent card surfaces, waste artwork and swipeable calendar timeline`

## GitHub Desktop Description (English)

- Make agenda rows, date blocks, waste pickup tiles and calendar day cells genuinely transparent by default, including on colorful dashboard backgrounds.
- Add a visual editor control for transparent, subtly tinted, or theme-colored inner surfaces, without requiring YAML changes.
- Replace all six default waste illustrations with newly generated, genuine-alpha PNG assets in a coordinated left-facing 3D perspective.
- Improve the pictograms printed on the bins and remove the bright edge artifacts caused by the former extraction method.
- Allow native horizontal finger swiping on mobile devices and mouse dragging on desktops, without visible timeline/waste scrollbars.
- Keep day selection working after dragging and preserve the horizontal scroll position when the card re-renders.
- Use square day tiles and fix an offline-demo layout overflow on narrow screens.
- Add updated PNG source plate, transparent asset regeneration script, artwork QA and screenshots from the actual offline card.
- Keep compatibility with existing alpha.1 calendar and waste-type configurations; bump version to v0.1.0-alpha.2.

## Git Bash – existing repository (recommended)

In the existing `ha-calendar-hub-card` clone, update or replace the project files from the alpha.2 ZIP, **keeping the `.git` directory**.

```bash
git status
git add -A
git commit -m "Refine Calendar Hub UI and swipe gestures in alpha.2"
git push origin main
git tag -a v0.1.0-alpha.2 -m "Calendar Hub Card alpha.2"
git push origin v0.1.0-alpha.2
```

GitHub Actions runs the checks and creates the alpha.2 release with `ha-calendar-hub-card.js` attached. Custom HACS users will then see a new version, though browser resource refresh/caching may cause a delay.

## Git Bash – only for a brand-new repository

After creating an empty public GitHub repository at `https://github.com/goto-one/ha-calendar-hub-card`, run these commands from the extracted ZIP folder:

```bash
git init
git branch -M main
git add -A
git commit -m "Add HA Calendar Hub Card v0.1.0-alpha.2"
git remote add origin https://github.com/goto-one/ha-calendar-hub-card.git
git push -u origin main
git tag -a v0.1.0-alpha.2 -m "Calendar Hub Card alpha.2"
git push origin v0.1.0-alpha.2
```

Do **not** run the repository initialization commands again when the repo already exists.

## Verification

```bash
npm run check
```

Expected: all 8 automated tests pass, syntax checks succeed and the single-file build is created. A separate local-browser QA has also verified transparent computed styles, six loaded images, desktop mouse dragging, day selection, persistence of timeline position and simulated mobile touch swiping.

**Note:** alpha.1 was tested by the project owner in Home Assistant. This specific alpha.2 update still needs an in-Home-Assistant test. Keep the existing Lovelace card config; `surface_style` defaults to `transparent` automatically.
