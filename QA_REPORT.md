# QA – v0.1.0-alpha.2

## Automated checks

- `npm run check`: **8/8 tests passed**, JavaScript bundle compiled and syntax checked.
- Calendar classification and fallback functionality are preserved from alpha.1.
- The default for the newly added `surface_style` is `transparent`; existing alpha.1 configuration objects remain supported.

## Local Chromium browser smoke test (not Home Assistant)

- Agenda row, date badge, waste tile and day tile computed backgrounds: `rgba(0, 0, 0, 0)` with transparent surfaces selected.
- Four demo waste images loaded successfully (each embedded as 480x480 RGBA PNG).
- Timeline overflow detected (scroll width greater than viewport), while scrollbar is visually hidden.
- Desktop mouse drag: `scrollLeft` increased from ~0px to ~155px; no day was selected by accident.
- Following click on a day: date selection succeeded and horizontal position remained ~155px.
- Visual editor switched to `subtle` successfully, producing computed translucent tile background `rgba(145, 160, 180, 0.075)`.
- Emulated mobile touch swipe: timeline scroll position increased to ~483px, without date selection.
- No JavaScript page errors were seen in the local test.
- Responsive mobile demo fixed to prevent grid min-content overflow.

## Image checks

- All six standard PNGs are 480x480 RGBA with a genuine alpha channel and transparent outer corners.
- Original source sheet: `design/waste-source-alpha-v2.png`, generated specifically for the project with transparency, rather than external third-party photographs.
- Dark, light and colored-background visual QA: `design/waste-transparency-QA-v2.jpg`.
- Purple-background card preview (captured from the real offline component): `design/demo-purple-alpha2.png`.

## Important remaining validation

This version has **not yet been verified inside the owner's Home Assistant installation**. In particular, calendar event API availability, actual dashboard CSS inheritance, browser caching and HACS update detection still require a live alpha.2 check. The previous alpha.1 installation and configuration are the regression reference.
