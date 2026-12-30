# QA Report – v0.1.0-alpha.6

## Automated checks

- `npm run check` → **20/20 Node tests passed**.
- JavaScript syntax checked; single self-contained HACS JavaScript bundle rebuilt with all six transparent bin PNGs.
- New tests check `card_shadow_mode` normalization, legacy YAML, optional shadows, custom colors and a visible theme border string.
- No changes were made to calendar fetching, waste classification, DOM update caching, swipe handling, or card data timing.

## Real offline Chromium smoke test

Command: `python tools/qa-border-alpha6.py` (Playwright and Chromium available in the test environment).

Tests ran using the real bundled JavaScript inside the supplied offline demo, with the theme variable `--ha-card-border-color: transparent` and `--ha-card-box-shadow: none` deliberately injected.

Computed properties with `background: transparent`, `card_border_mode: theme`, `card_shadow_mode: soft`:

- Card fill: `rgba(0, 0, 0, 0)` (transparent)
- Card border width: `1px`
- Computed border color: `color(srgb 0.705882 0.745098 0.803922 / 0.292941)` (visible despite fully transparent theme border variable)
- Outer shadow: `rgba(0, 0, 0, 0.42) 0px 2px 10px 0px, rgba(0, 0, 0, 0.25) 0px 0px 6px 0px`
- Editor select for shadow successfully changed actual card between `none` and `soft`.
- Custom `#858b96` border with 2px width computed as `rgb(133, 139, 150)` and `2px`, shadow disabled as requested.
- No JavaScript page errors.

Screenshots: `design/alpha6-visible-frame-dark.png` and `design/alpha6-custom-frame-no-shadow.png`.

## Remaining verification

The exact Home Assistant theme, DOM wrappers, and visual comparison with the user's Room Climate Card are not available in the offline demo. Alpha 6 needs a real Home Assistant test to confirm the visual match.
