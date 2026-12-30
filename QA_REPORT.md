# QA – v0.1.0-alpha.3

## Automated checks

- `npm run check`: **11/11 tests passing**.
- Single-file JS build compiles, then passes Node JavaScript syntax verification.
- Previous calendar tests still pass (all-day and exclusive end dates, priority of specific waste patterns, calendar error isolation, safe image URL filtering, after-cutoff pickup detection).
- New tests check title visibility, custom title strings, content visibility in waste tiles, preserving the selected-day reset action with headings hidden, percentage scaling, input bounds and alpha.2 pixel-size compatibility.

## Chromium browser UI QA (offline demo with sample calendars)

- Opened real card and visual editor in headless Chromium; no JavaScript page errors.
- Confirmed default header helper, right-side timeline hint, pickup helper and footer are absent.
- Toggling **Datum**, **Name** and **Countdown** removed their respective DOM elements while keeping the bin artwork.
- Disabling all three section titles removed them without removing the selected-day reset button.
- Restored the waste section title and renamed it successfully using the editor.
- Moved percent slider to **150%**; real rendered CSS set artwork size to **161px** from the demo's **107px** original base.
- Verified loaded embedded PNG artwork, zero runtime JavaScript exceptions.
- Emulated mobile touch swipe moved the timeline to `scrollLeft=479` without changing the selected day.

Screenshots from the **actual offline card**:

- `design/demo-purple-alpha3.png`: real component against a colored background, transparently rendered waste tiles and 135% image size.
- `design/demo-editor-alpha3.png`: card and editor with the new 150% size slider.
- `design/demo-mobile-alpha3.png`: mobile-sized layout before the touch gesture.

## Artwork and backwards compatibility

- All six transparent PNG art assets are unchanged from alpha.2, with genuine transparent backgrounds and left-facing illustrations.
- Existing calendar entity lists and waste-type pattern/image arrays continue to normalize without manual YAML updates.
- Existing `image_size` in pixels is retained as the base size. `waste_image_scale=100` preserves the old result.

## Remaining integration testing

The actual Home Assistant installation has **not** been exercised with alpha.3; its editor rendering, HACS release update and calendar service behavior need one real-world pass. The previous alpha.2 running screenshot is the reference.
