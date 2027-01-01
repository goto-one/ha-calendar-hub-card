# QA Report — HA Calendar Hub Card v0.1.0-beta.1

**Status:** Source lint, HACS bundle build and 59/59 Node tests passed. Offline Chromium tests also passed. Live Home Assistant beta verification is pending.

## Changes covered

- Compact Auto/Light/Dark native select in the graphical Design editor.
- `agenda_date_style: separator` as new default: date has no border, no fill, short 1px x 28px divider; 52px balanced row is unchanged.
- `agenda_date_style: boxed` restores the previous date frame and hides the divider.
- Existing opacity, shadow, calendar, waste, navigation and editor-version behavior remains unchanged.

## Automated checks

```bash
npm run check
python3 tools/qa-browser-beta1.py
```

`npm run check` validates JavaScript syntax, rebuilds two identical standalone JS artifacts with six embedded original PNGs, and runs all **59 Node tests** without failures.

## Chromium regression tests

- Default separator: real computed CSS border `0px`, transparent date background, `1px` wide `28px` high divider, balanced row stays `52px`.
- Legacy framed option: real date border `1px`, divider hidden, row height stays `52px`.
- Theme dropdown: exactly one native select with Auto, Hell and Dunkel; changed selection applies live and preserves transparency.
- Editor: date style can be switched in Layout, version `v0.1.0-beta.1` stays visible in all tabs.
- Navigation: selecting a later date preserves the original timeline DOM and horizontal scroll offset.
- Compact/comfortable mode: separator remains borderless; mobile layout has no horizontal page overflow.
- No JavaScript exceptions observed during testing.

Screenshots are in `design/beta1-*.png`. Tests were run in a locally compiled Chromium browser on sample data, not in a live Home Assistant dashboard.
