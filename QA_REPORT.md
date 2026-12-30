# QA Report – v0.1.0-alpha.11

## Scope

Targeted refinement of agenda date badges and horizontal day numbers based on the full Home Assistant dashboard screenshot. All HA calendar logic, artwork, editor settings and the proven Room Temp & Humidity Card frame/shadow styling are unchanged.

## Automated checks

`npm run check`: syntax validation, self-contained build with six embedded transparent PNGs, built JavaScript syntax verification, **32/32 passing Node regression tests**. Tests cover backwards compatibility, event classification, image fallback, persistent editor version, eight-day timeline and the newly adjusted numeric CSS.

## Offline Chromium, actual distributable JavaScript

Run `python tools/qa-browser-alpha11.py` after `npm run build`. The demo uses sample events, **not live Home Assistant data**.

Desktop configuration: 450px card width, 1200px browser viewport, eight target visible days, 14-day timeline range, Balanced agenda layout.

| Property | Measured |
|---|---:|
| Complete day squares visible | 8 |
| Day square size | 49 x 49px |
| Balanced agenda row height | 52px |
| Agenda date field | 49 x 46px |
| Agenda date number | 14.5px / weight 600, tabular figures |
| Agenda weekday | 11px |
| Agenda title / details | 15px / 12.5px (unchanged) |
| Timeline number | 17px / weight 600, tabular figures |
| Timeline weekday | 11.5px |
| Agenda Compact / Comfortable row heights | 44 / 60px |
| Outer card border and radius | 0px / 12px (Room parity) |
| Shadow | 0 0 5px black (Room parity) |

Additional assertions: date numbers fit within badge boundaries, no JavaScript page errors, live density/editor updates work, permanent version matches `package.json` in both editor tabs.

Mobile: 390px viewport, minimum 44px square day targets; no document-level horizontal overflow. Native touch scrolling changed scrollLeft by 193px with no accidental selected date. Full visual results are in `design/alpha11-refined-purple.png`, `design/alpha11-mobile.png` and `design/alpha10-vs-alpha11.png`.

## Existing configurations

Explicitly saved `timeline_visible_days: 9` continues to mean nine visible days; the default and recommended value is eight. All existing calendar and waste configuration properties are kept. Installed-version visibility in the editor is permanent.

## Live Home Assistant verification

User confirmed the alpha.7 Room-style outer frame in the real dashboard and supplied an alpha.10 dashboard screenshot guiding alpha.11. **Alpha.11 is verified offline but not yet confirmed in the live Home Assistant instance.**
