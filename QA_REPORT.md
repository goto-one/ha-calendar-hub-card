# QA Report – v0.1.0-alpha.14

## Scope

Visual refinement of alpha.13's working timeline arrows: dedicated in-flow side gutters, seven visible calendar squares at typical width when navigation is enabled, and subtle theme-colored raised buttons. Existing appointment typography, waste assets, verified outer border/shadow, stable in-place date selection, and all user YAML settings are maintained.

## Node syntax, build, and regression tests

`npm run check`: **38 / 38 tests passed**, JavaScript syntax validated, single self-contained HACS JavaScript bundle rebuilt with six embedded original transparent waste-bin PNG images.

Three additional focused regression tests confirm that:
- With the default eight-day target, arrows have their own 30px gutters and the inner scroller fits seven full squares; no absolute positioning can overlap dates.
- Explicitly saved alternate day counts and disabled arrows retain backward-compatible layout calculations.
- The editor correctly documents the new behavior and keeps the built version permanently visible.

## Offline Chromium – actual compiled bundle

Run `python tools/qa-browser-alpha14.py` after `npm run check`. The browser loads the repository's offline demo calendar fixtures, without network access or live HA data.

| Check | Result |
|---|---|
| 450px-wide card; 14 loaded days; arrow mode enabled | Seven complete 46.84px square dates between separate 30px gutters |
| Initially | Left arrow hidden; right arrow shown; empty left gutter still reserved |
| After right-arrow navigation | Left arrow becomes visible; inner scroller keeps the same X-position and width |
| In-flow buttons | No overlay (`position: static`); CSS gradient, subtle border and inset highlights/shadow verified |
| Select later day after scrolling | Same timeline DOM node, no additional full-card writes, no scroll-position reset |
| Unchanged refresh | Same scroller and scroll offset |
| End of range | Forward arrow hidden; right gutter remains reserved to avoid reflow |
| All days fit | Arrows and gutters disappear, day strip restores full width |
| Arrow setting disabled | No arrow slots or buttons; original eight-day width rule remains |
| Graphical editor | Setting present under Display, correct permanent `v0.1.0-alpha.14` header |
| Native simulated touch swipe | Scroll moves without accidental day selection and without dashboard overflow |
| JavaScript exceptions | None |

## Output screenshots

- `design/alpha14-timeline-first.png` – initial seven-day layout with right arrow.
- `design/alpha14-timeline-after-scroll.png` – both arrows and later-day selection.
- `design/alpha14-editor.png` – graphical configuration and permanent version label.
- `design/alpha14-mobile.png` – swipeable mobile version.

## Live Home Assistant verification

Alpha.14 has not yet been installed and verified in the user's Home Assistant instance. The alpha.13 timeline selection behavior was confirmed functional by the user; alpha.14 preserves that logic and changes the arrow layout and appearance only.
