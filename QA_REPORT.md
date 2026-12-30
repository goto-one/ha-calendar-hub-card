# QA – v0.1.0-alpha.4

## Automated checks

- `npm run check`: **15/15 Node tests passed**.
- `npm run lint`: syntax-checks all JavaScript source modules and the bundler. This is a syntax check, **not** a full third-party ESLint/static-analysis pass.
- `npm run build`: generates the single HACS JavaScript file with all original transparent PNGs and both external source stylesheets embedded.
- Regression checks include calendar event classification, timezones and exclusive all-day ends, legacy alpha.3 configuration normalization, custom color safety, and the absence of the first-tile accent.
- New tests cover neutral, accent, custom and borderless waste settings, independent border width/radius, and conditional editor controls.

## Local Chromium smoke tests (not Home Assistant)

- All waste tiles receive **the same neutral border by default**, including the earliest pickup; no `.waste-tile.first` accent class exists.
- Borderless mode produces a computed `0px` border.
- Custom color and 3px width are applied live in the card (`rgb(186, 146, 239)` in the test).
- Switching back to neutral gray restores a uniform 1px border.
- Display editor options for show/hide name, date, countdown and images still work.
- Custom headings and the percentage-based image size editor continue working; an image at 150% scales as expected.
- Timeline clicks remain selectable and touch scrolling works in mobile emulation (`scrollLeft` ~479px), without selecting a day accidentally.
- No JavaScript page errors observed in the offline test.
- Actual offline-rendered screenshots: `design/demo-editor-alpha4.png`, `design/demo-purple-alpha4.png`, `design/demo-mobile-alpha4.png`.

## Code audit / refactor

- Extracted two readable CSS source files, now included by a deterministic dependency-free builder.
- Centralized release version in `package.json` and preserved the single-file distribution format.
- Reformatted source JavaScript; clarified the end-date fallback of missing calendar event end times.
- Custom-image uploader now releases blob URLs and checks that a waste type still exists before writing back to config.
- Documented coding standards in `CONTRIBUTING.md`.

## Artwork

All six original transparent waste images from alpha.2 are unchanged in alpha.4. This release focuses on the neutral tile borders and source-code quality, not on regenerating artwork.

## Remaining validation

This version has **not** yet been tested inside the user's actual Home Assistant installation. Native HA CSS and state handling, cache invalidation and HACS update detection still require a live alpha.4 test. Existing configurations are covered by automated regression tests but should also be checked in HA before replacing the known-working card.
