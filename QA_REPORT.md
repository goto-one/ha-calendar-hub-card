# QA Report – v0.1.0-alpha.10

## Scope

Visual refinement of the agenda and timeline proportions based on the full Home Assistant dashboard screenshot. All other Calendar Hub features and the confirmed Room Temp & Humidity Card border/shadow implementation remain unchanged.

## Automated checks

`npm run check` (Node 22-compatible, no external dependencies):

- `npm run lint`: syntax checks of the card, editor, helpers, entrypoint and build tool.
- `npm run build`: self-contained JavaScript including six transparent PNGs.
- `node --check ha-calendar-hub-card.js`: built bundle valid.
- `npm run test`: **30/30** successful regression checks, including old and new visual settings, HA event handling, image fallbacks, YAML compatibility and permanent editor version.

## Real-browser measurements

`python tools/qa-browser-alpha10.py` with offline Chromium and the actual generated HACS bundle (`dist/ha-calendar-hub-card.js`). Calendar entries are demo data, not from a live Home Assistant account.

**Desktop** (450px wide card, 1200px viewport):

| Property | Measured |
|---|---:|
| Complete day squares visible | **8** |
| Day square width x height | **49 x 49px** |
| Total timeline days loaded | **14** |
| Balanced agenda row height | **52px** |
| Compact agenda row height | **44px** |
| Comfortable agenda row height | **60px** |
| When target is 7 visible days | **56.56px** wide |
| Agenda title / details font | **15 / 12.5px** |
| Timeline number font | **18px** |
| Outer card border (Room match) | **0px** |
| Outer card radius (Room match) | **12px** |
| Shadow (Room match) | **`0 0 5px black`** |

**Mobile** (390px viewport, 324px timeline width):

- Day squares remain square and at least **44px** wide; six fit completely.
- The narrow-day CSS container query adjusts typography, not touch target size.
- No document-level horizontal overflow.
- Simulated native finger swipe scrolled the timeline while keeping day selection empty.
- No uncaught JavaScript errors observed in the desktop/editor/mobile runs.

## Compatibility

- Alpha.7's physically identical Room Temp & Humidity border/shadow CSS preserved.
- Calendar loading, waste illustrations, selection logic, editor configuration and touch scrolling preserved.
- If alpha.9 users previously saved `timeline_visible_days: 9`, their explicit selection remains **9** after updating. To use the new balanced default, choose **8** in the visual editor (or YAML).

## Screenshot artifacts

- `design/alpha10-refined-purple.png` – alpha.10 offline card, 450px width, readable balanced agenda rows.
- `design/alpha9-vs-alpha10.png` – side-by-side offline rendering with the same demo events and card width.
- `design/alpha10-mobile.png` – touch-sized narrow layout.
- `design/alpha10-editor-settings.png` – editor controls.

## Live Home Assistant verification

User explicitly confirmed alpha.7 outer-frame parity in the real HA dashboard and provided an alpha.9 dashboard screenshot to guide this design correction. **Alpha.10 has passed offline tests but is not yet confirmed on the user's actual Home Assistant installation.**
