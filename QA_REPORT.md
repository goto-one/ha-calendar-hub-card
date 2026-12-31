# QA Report – HA Calendar Hub Card v0.1.0-alpha.15

**Status:** Offline checks passed; live Home Assistant installation test pending.

## Automated checks

- `npm run check` – PASS: JavaScript syntax, self-contained build and **40/40** Node regression tests.
- `python3 tools/qa-browser-alpha15.py` – PASS: compiled card in headless Chromium with fixture data; no JavaScript page errors.

## Verified in Chromium

- The nav buttons have `background-color: rgba(0, 0, 0, 0)` in the purple theme and light theme.
- A newly revealed left arrow smoothly changes opacity from 0 to 0.84 (240ms); a hidden arrow fades back to 0. The button simultaneously moves/scales over 260ms.
- Hidden direction buttons are disabled, have `aria-hidden=true`, tab index -1 and `visibility:hidden` after the transition; visible ones are keyboard accessible.
- `prefers-reduced-motion: reduce` disables the transition and transform.
- Side gutters stay 30px, seven square days are visible at 450px card width, day tiles do not overlap arrows.
- Right arrow scrolls; left arrow appears; unavailable directions fade out at either end.
- Selecting a day beyond the initially visible seven preserves the same timeline node and its offset; unchanged renders preserve the offset too.
- Six dates fitting without overflow releases navigation gutters; resizing the card toggles gutters correctly.
- Touch scrolling works at 390px mobile viewport with no page-wide horizontal overflow.
- Editor shows the correct installed version on the Display tab, independent of dashboard footer.

## Unchanged functional baseline

- Room Temp & Humidity Card outer background/border/shadow implementation from alpha.7.
- Waste bin graphics, event querying, 14-day timeline range, date typography, read-only calendar features and existing Lovelace YAML compatibility.

## Generated review screenshots

- `design/alpha15-timeline-first.png`
- `design/alpha15-timeline-after-scroll.png`
- `design/alpha15-light.png`
- `design/alpha15-mobile.png`
- `design/alpha15-editor.png`
- `design/alpha14-vs-alpha15-navigation.png`

The offline demo uses sample events rather than the user's live calendars.
