# QA Report - v0.1.0-alpha.12

## Scope

Only the visual weight, size and opacity of the two kinds of date numbers have been adjusted. The card layout, event names, metadata, waste images, editor settings, calendar logic and confirmed Room Temp & Humidity Card frame/shadow parity remain unchanged.

## Automated checks

`npm run check`: **33/33 Node tests passed**, JavaScript source syntax checks passed, and the HACS-ready standalone bundle was built successfully with six embedded transparent PNGs.

Targeted regression checks verify:
- Agenda date numbers: 14px, normal font weight 400, opacity 0.88, tabular figures.
- Timeline date numbers: 16px, normal font weight 400, opacity 0.88, tabular figures.
- Narrow day tile numbers: 15px, unchanged minimum touch target.
- Balanced agenda rows, event title and metadata typography, day count and outer frame/shadow remain unchanged.
- Graphical editor displays the actual package version on all tabs independently of `show_version`.

## Offline Chromium, built JavaScript

Run `python tools/qa-browser-alpha12.py` after `npm run check`.
The offline demo uses **sample events, not live Home Assistant calendars**.

| Property | Measured / tested |
|---|---:|
| Complete day squares visible at 450px card width | 8 |
| Day square size | 49 x 49px |
| Balanced agenda row height | 52px |
| Agenda date field | 49 x 46px |
| Agenda number | 14px / weight 400 / opacity 0.88 |
| Agenda weekday | 11px |
| Event title / details | 15px / 12.5px (unchanged) |
| Timeline number | 16px / weight 400 / opacity 0.88 |
| Timeline weekday | 11.5px |
| Compact / Comfortable row heights | 44 / 60px |
| Outer card border and radius | 0px / 12px, reference default |
| Outer card shadow | 0 0 5px black, reference default |

Additional assertions: no JavaScript page errors, date numbers fit within their badges, changing editor density updates the preview, and editor version matches package.json.

Mobile Chromium: 390px viewport, minimum 44px square day targets; no document-level horizontal overflow. A native simulated touch drag moved the timeline by more than 40px without selecting a day.

`python tools/qa-compare-alpha11-alpha12.py /path/to/alpha11/ha-calendar-hub-card.js` renders the two distributions side by side with matching sample data and layout settings. Comparison assertions confirm that agenda row height, day-square width and event content are unchanged.

## Screenshots

- `design/alpha11-vs-alpha12.png` - same-day A/B comparison using the actual JS bundles.
- `design/alpha12-refined-purple.png` - dark dashboard theme.
- `design/alpha12-light.png` - light dashboard theme.
- `design/alpha12-mobile.png` - narrow simulated mobile viewport.
- `design/alpha12-editor-settings.png` - editor settings.

## Configuration and live verification

Existing YAML stays valid. Explicitly saved `timeline_visible_days: 9` remains nine; the recommended eight days is not forced onto saved configurations. User confirmed the Room-style border in alpha.7 and supplied alpha.10/alpha.11 dashboard feedback. Alpha.12 is verified offline, but has **not yet been verified in the user's live Home Assistant installation**.
