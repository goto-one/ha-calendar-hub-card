# QA Report – v0.1.0-alpha.9

## Build and regression tests

`npm run check` succeeded: **28/28 Node tests passed**, syntax checks and the self-contained JS build passed. Two new tests cover default adaptive day slots, editor configuration, range validation and agenda density. The confirmed Room-card frame/shadow checks and alpha.8 color-bar tests remain green.

## Offline Chromium: actual bundled card + demo events

Test: `python tools/qa-browser-alpha9.py` (Chromium, Playwright, dependency-free demo fixtures).

**Desktop** (1200x850 viewport, 470px card):

| Property | Measured |
|---|---:|
| Complete day squares visible | **9** |
| Day square width x height | **45.33 x 45.33 px** |
| Total timeline days loaded | 14 |
| Balanced agenda row height | **46px** |
| Compact agenda row height | 40px |
| Comfortable agenda row height | 56px |
| When target is 7 visible days | 59.42px wide day squares |
| Outer card border (Room match) | 0px |
| Outer card radius (Room match) | 12px |
| Shadow (Room match) | `0 0 5px black` |

**Mobile** (390x844 touch viewport):

- Day squares remain **44px wide minimum**; 6 fully visible at the narrower effective card width, remaining squares are swipeable.
- No document-level horizontal overflow.
- Simulated native finger swipe scrolled the timeline while keeping day selection empty.
- No JavaScript page errors in either environment.

## Screenshots

- `design/alpha9-refined-purple.png` – actual built card, 9 square dates, refined event rows, purple dashboard background.
- `design/alpha8-vs-alpha9.png` – before/after screenshots from the actual alpha.8 and alpha.9 offline bundles at identical card widths.
- `design/alpha9-mobile.png` – touch-sized narrow layout.
- `design/alpha9-editor-settings.png` – new visual-editor controls.

## Live Home Assistant verification

Alpha.7 frame parity is explicitly confirmed in the user's live HA. The user supplied a real-world screenshot of alpha.8. **Alpha.9 has been tested offline, but has not yet been confirmed installed/running in Home Assistant.**
