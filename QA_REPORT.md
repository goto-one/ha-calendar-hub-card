# QA Report – v0.1.0-alpha.8

## Automated checks

`npm run check`: **26 of 26 Node regression tests passed**. JavaScript lint/syntax checks and the self-contained production build succeeded.

New checks verify that the right-side colored agenda stripes are omitted by default, restored by `show_event_accents: true`, and controlled from the visual editor. The original colored event icons remain intact. Older calendar configurations still normalize and render, and the room-card frame/shadow regression checks remain green.

## Offline Chromium verification

A real Chromium browser loaded the build in `demo/index.html` with sample calendars, six embedded bin images, and the custom visual editor.

- Default display: no `.event-accent` elements, while `.event-symbol` icons still render.
- Editor **Anzeige → Terminliste**: toggle on creates one colored accent per event; toggle off removes them immediately.
- The editor permanently shows **v0.1.0-alpha.8** on all four tabs even with `show_version: false`.
- The confirmed outer-frame defaults stay unchanged: transparent fill, **0px** actual border, **12px** radius and the exact `0 0 5px black` shadow.
- Simulated touch scrolling moved the horizontal day strip by more than 40px without selecting a day.
- **No JavaScript page errors** were reported.

Screenshots generated from the actual offline card:

- `design/alpha8-agenda-without-bars.png` – default clean agenda.
- `design/alpha8-agenda-with-bars.png` – opt-in accent bars.
- `design/alpha8-editor-preview.png` – graphic editor preview.

## Live Home Assistant status

The **Alpha 7 outer-frame implementation** was explicitly confirmed working by the user in the live Home Assistant dashboard on 30 December 2026. **Alpha 8** has not yet been live-verified; test the event-toggle update using HACS after publishing the release.
