# QA Report – v0.1.0-alpha.13

## Scope

Context-sensitive timeline arrows and a targeted fix for the reported jump back to the beginning after selecting a later day. The existing alpha.12 typography, dimensions, waste assets, event logic, outer-card shadow/frame styling and permanent editor version remain unchanged.

## Node syntax, build, and regression tests

`npm run check`: **35 of 35 tests pass.** The standalone distributable includes six embedded transparent waste PNGs and requires no extra runtime dependencies.

New focused regression tests confirm:
- The optional timeline-arrow setting defaults to `true`, is editable and appears as accessible labeled buttons.
- Selecting and deselecting later dates updates the agenda without replacing the full card or moving the timeline position.
- Previous alpha.7 border parity, alpha.12 typography and all calendar/waste components retain their existing automated checks.

## Offline Chromium – actual compiled bundle

Run `python tools/qa-browser-alpha13.py` after `npm run check`. The browser loads the repository's offline demo with sample events only.

| Test | Result |
|---|---|
| 450px-wide card, 14 days, 8 visible days | 49 × 49px square tiles, existing dimensions preserved |
| Initial state | Left arrow hidden; right arrow shown only because more days remain |
| Click right arrow | Horizontal scroll moves and left arrow appears |
| Select a day beyond original viewport | Selected date changes, **same timeline DOM node**, scrollLeft unchanged, no extra render write |
| Force another unchanged card update | DOM and scroll position unchanged |
| Reset day filter | Selection clears without scrolling |
| Scroll to end | Right arrow hidden; left arrow shown |
| Show only 6 calendar days | Both arrows hidden automatically because content fits |
| Disable arrow setting | Both arrow buttons omitted; hidden scrollbar/touch gestures unaffected |
| Editor | New checkbox available under Anzeige; version remains `v0.1.0-alpha.13` |
| Native simulated mobile finger swipe | Timeline moves; no unwanted day selection; no dashboard-wide horizontal overflow |
| Browser runtime | No JavaScript page errors |

## Output screenshots

- `design/alpha13-right-arrow.png`: initial position with only the right arrow.
- `design/alpha13-timeline-arrows.png`: selected later day, both arrows available.
- `design/alpha13-editor-navigation.png`: new graphical-editor navigation option.
- `design/alpha13-mobile.png`: mobile touchscreen layout after a simulated swipe.

## Live HA verification

Alpha.13 has not yet been verified in the user's Home Assistant installation. The reported problem could vary with frontend/device behavior, so the next practical check should swipe several days right, tap one, then verify the strip retains its exact position, including after a refresh.
