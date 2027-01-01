# Changelog

## v0.1.0-beta.1 — First beta: compact theme dropdown and calmer agenda dates (2027-01-01)

- Replace large appearance choice buttons with an ordinary Auto / Light / Dark dropdown, matching the Heating Topology Card editor style. Preserve its HA-driven theme behavior and independent opacity.
- Display weekday and date without a nested border by default; add a short vertical divider before the event icon for a calmer agenda.
- Add `agenda_date_style: separator | boxed` with an editor dropdown to restore the previous framed date appearance when desired.
- Keep existing 52px balanced rows, day numbers, text, waste graphics, horizontal swipe navigation, scroll stability and Room-card-compatible shadow/border behavior.
- Keep the installed version visible on all five editor tabs, independent of the dashboard footer setting.
- Pass 59 automated Node tests and targeted offline Chromium checks of both date styles, theme dropdown changes, light/dark palettes, editor live preview, scrolling, compact/comfortable rows and mobile layout.
- Existing YAML remains valid; no required configuration changes. Home Assistant live validation of beta.1 is still pending.


## v0.1.0-alpha.17 — Align light/dark behavior with Heating Topology Card v0.7.3

- Auto follows the actual Home Assistant `hass.themes.darkMode` value, matching Heating Topology. Light and Dark use color tokens aligned with its two palettes.
- Separate appearance mode from background transparency: choosing Light/Dark no longer creates a glass or opaque background. Existing `background_color`, `background_opacity`, frame and shadow are preserved.
- Retain explicit `glass`, `solid`, `transparent`, and custom background options for users who choose them; default `theme_surface: auto` respects existing opacity in all modes.
- Support independent background color/opacity settings for agenda, waste collection and timeline. Individual overrides are opt-in and do not change existing `surface_style` behavior.
- Add optional outer-shadow color, opacity, blur, spread and offsets with the original Room-Card `0 0 5px black` as the unchanged default.
- Update the graphical editor, live HA theme detection, offline demo, QA, screenshots and documentation. No YAML migration or calendar/waste rule changes required.
- 55 Node tests, a self-contained HACS build and offline Chromium theme, transparency, panel, scroll and mobile tests passed. Home Assistant live confirmation remains pending.


## v0.1.0-alpha.16 — Comprehensive light/dark presets and organized settings

- Complete Light/Dark appearance palettes for text, metadata, dividers, accents, status and shadows; Auto preserves the user's existing Home Assistant styling.
- Configurable glass, solid, transparent and custom surfaces; custom foreground and accent colors validated as safe hex values.
- Visual editor reorganized into five tabs with collapsible groups and compact calendar/waste entries.
- Individual controls for 18 sizing/typography/spacing/radius values with safe bounds and layout reset.
- Retain the proven Room Temp & Humidity outer border, animated transparent arrows, stable timeline, all original waste images and existing YAML.
- 49 Node tests and offline Chromium checks of light/dark/auto, theme switches, custom colors, editor and mobile layout passed.


## 0.1.0-alpha.15 - 2026-12-31

### Transparent timeline arrows with soft visibility transitions

- Use transparent backgrounds for the timeline navigation buttons in both Home Assistant light and dark themes. Remove the alpha.14 tinted gradient and blur treatment so custom dashboard backgrounds remain visible through each button.
- Keep the 30px dedicated navigation gutters and restrained 3D contour: a subtle neutral border plus very light inset highlight/shadow instead of a filled button.
- Fade arrow opacity over 240ms and shift/scale gently over 260ms when a direction becomes available or unavailable. Unlike `display:none`, the CSS visibility state permits real transitions.
- Keep hidden directions inaccessible to keyboard focus, prevent pointer interactions with unavailable arrows, and respect `prefers-reduced-motion`.
- Preserve seven fully visible day squares with gutters, no scroll reset on day selection, touch swipe, mouse drag, calendar logic, artwork, and Room Temp & Humidity outer-frame parity.
- Show version `v0.1.0-alpha.15` permanently in the visual editor. No YAML migration is necessary.
- Pass 40/40 Node tests and Chromium checks for actual fade-in/out, theme transparency, 30px gutters, selection, resize, reduced motion, and mobile touch.


## 0.1.0-alpha.14 - 2026-12-31

### Dedicated arrow gutters and restrained 3D navigation

- Replace overlay chevrons with fixed left/right 30px navigation gutters inside the timeline. Arrows can no longer cover the day tiles.
- When the timeline scrolls and arrows are enabled, give up one visible day slot for the navigation gutters (default 8 → 7 days in a typical 450px dashboard column); disable arrows to retain the full eight-day layout.
- Preserve the side slots when one direction is unavailable, preventing lateral layout movement as arrows appear/disappear. Return the full width when the entire timeline fits.
- Apply a gentle theme-aware beveled gradient, light border, restrained shadows, hover/pressed states and reduced-motion support.
- Keep existing YAML, date typography, selected-day scroll preservation, native touch/mouse gestures and the Room Temp & Humidity Card frame/shadow exactly as before.
- Adjust the editor explanation, keep the built version permanently visible and add three regression tests.
- Pass 38/38 automated Node tests and targeted compiled-bundle Chromium desktop/mobile tests, including side gutters, arrow navigation, day selection, touch and no-overscroll.


## 0.1.0-alpha.13 - 2026-12-31

### Context-aware timeline arrows and stable date selection

- Add unobtrusive left/right overlay arrows to the horizontal timeline. The arrows appear **only** if additional days can be reached in that direction, and disappear at the corresponding end of the strip or when the timeline fits without scrolling.
- Add `timeline_show_arrows` (default `true`) to **Editor → Anzeige → Navigation der Tagesleiste**; leave touch swipe, mouse drag and eight-day proportions unchanged.
- Fix later-day selection resetting the horizontal position: selecting or deselecting a date now refreshes **only the agenda and selected date styling**, leaving the live timeline DOM untouched.
- Keep the cached markup synchronized with in-place updates so unchanged background refreshes do not cause redundant card rebuilds.
- Restore timeline scroll offset after real data updates and respond to resizing with the correct arrow visibility.
- Maintain backward compatibility with all alpha.12 YAML and the Room Temp & Humidity Card frame and shadow behavior; editor version remains permanently visible.
- Pass 35 Node regression tests and dedicated offline Chromium checks for overflow, arrow navigation, late-day selection, subsequent rerenders, reset action, editor setting and native touch scrolling.


## 0.1.0-alpha.12 - 2026-12-31

### Lighter date typography

- Reduce agenda date figures to 14px, font weight 400 and opacity 0.88; preserve the 49 x 46px date field and unchanged weekday labels.
- Reduce timeline date figures to 16px, font weight 400 and opacity 0.88; use 15px on tiles narrower than 48px.
- Preserve title/meta typography, row heights, eight responsive square days, swipe interactions, calendar and waste logic, and the Room Temp & Humidity outer frame/shadow parity.
- Keep the installed version permanently visible in all editor tabs, independent of the dashboard footer.
- Add focused regression tests and offline Chromium desktop/mobile comparison.


## 0.1.0-alpha.11 – 2026-12-30

### Date typography polish

- Keep the alpha.10 agenda typography, 52px balanced rows, calendar logic and all artwork unchanged.
- Refine the vertical date field from 46px to 49px wide (46px high), set weekday labels to 11px, and use 14.5px/600-weight tabular date figures instead of 15px/700.
- Make square timeline date numbers 17px/600-weight (previously 18px/700), with slightly more readable 11.5px weekday labels; tune the 44px narrow-tile typography without changing touch targets.
- Apply proportional date-field widths to the Compact and Comfortable density presets.
- Preserve explicitly saved visible-day settings and recommend eight simultaneous days for a typical dashboard column.
- Retain the live-confirmed Room Temp & Humidity Card outer-frame/shadow parity and permanent editor version on all tabs.
- Pass 32 Node regression tests and offline Chromium desktop/mobile/touch checks; verify date text fits and no horizontal document overflow occurs.


## 0.1.0-alpha.10 – 2026-12-30

- Rebalance typography after reviewing the complete main Home Assistant dashboard: 52px **Balanced** agenda rows with 46px date stamps, 15px event titles and 12.5px event details.
- Tune Compact / Balanced / Comfortable presets to 44 / 52 / 60px while keeping wrap-safe event layout and consistent icon alignment.
- Change the default visible timeline count from **9** to **8** square days. At a 450px card width, all eight fit at 49 × 49px instead of appearing tiny; keep 14 days in the swipeable range.
- Make desktop timeline date numbers 18px and weekday labels 11px; use CSS container queries to scale typography inside narrow 44px touch tiles without losing square proportions.
- Keep explicit alpha.9 `timeline_visible_days: 9` configurations intact. To switch an existing card to eight days, set 8 through the editor or YAML.
- Do not change the confirmed Room Temp & Humidity outer-frame model, permanent editor version, waste illustrations, calendar data, or interaction logic.
- Expand automated coverage to **30 Node regression tests** and verify eight visible squares, typography, editor, frame/shadow and mobile touch in Chromium.

## 0.1.0-alpha.9 – 2026-12-30

- Refine agenda typography and spacing: balanced rows are approximately **46px high** instead of 53px, with smaller 43px date stamps, 20px icons, narrower gaps and more consistent rhythm.
- Add **agenda row density** (`agenda_density: compact | balanced | comfortable`) in the visual editor. The three row-height targets are approximately 40 / 46 / 56px.
- Replace fixed **72px** day tiles with responsive **square** tiles. At a 470px card width the default shows **9 complete days** instead of approximately 6, while retaining a minimum 44px touch target on narrow cards.
- Add `timeline_visible_days` (default **9**, range 6–14) independently of the timeline range (`timeline_days`, default 14). The timeline remains swipeable and clickable.
- Improve multiple-event icon handling in small squares: one icon plus `+N` when more than two event kinds share a day; the day tooltip includes event titles.
- Preserve the live-confirmed Room Temp & Humidity outer-frame CSS, permanent editor version, waste graphics, transparency, and image scaling. Existing YAML needs no changes.
- Extend automated coverage to **28 passing Node tests** and Chromium desktop/mobile layout, configuration, frame-parity and touch-interaction checks.

## 0.1.0-alpha.8 – 2026-12-30

- Make the vertical colored accent strips on the **right side of agenda events** optional (`show_event_accents`). The default is `false`, including for existing Alpha 7 configurations.
- Add **Editor → Anzeige → Terminliste → Farbige Balken rechts neben Terminen anzeigen**. The editor updates the card preview immediately and retains the setting when saved.
- Keep event icons, their event colors, event data and calendar matching unchanged.
- Preserve the exact Room Temp & Humidity Card border/shadow behavior confirmed in Alpha 7, and retain the permanently visible editor version on all tabs.
- Add regression tests for default-off, explicit opt-in, editor visibility, legacy settings and original appearance; **26/26 Node tests passed**.
- Verify the live toggle, card appearance, version display and horizontal touch scrolling in offline Chromium; no JavaScript page errors.

## 0.1.0-alpha.7 – 2026-12-30

- Replaced the approximate calendar outer-frame styling with the actual Room Temp & Humidity Card v1.5.4 appearance model. Default actual border is 0 px; the exact default shadow is `0 0 5px black`.
- Added editable background color/opacity, border color/opacity, border width (0–8 px), corner radius (0–40 px) and shadow checkbox, with matching HA border CSS variables.
- Added an **always-visible version header inside the visual editor** on every tab, independently of the optional version footer on the card.
- Migrated legacy corner radius and shadow settings; deprecated the alpha.5/6 border modes that failed to match the Room card.
- Retained calendar, waste display, graphics, interaction, timeline touch scrolling and rendering optimizations.
- Verified computed CSS parity against the genuine Room v1.5.4 JS in Chromium; added regression checks (23/23 passing).

## 0.1.0-alpha.6 – 2026-12-30

- Fix a real transparent-card framing bug: alpha.5 explicitly disabled the card shadow whenever `background: transparent` was selected.
- Keep an outer drop shadow around transparent cards (separately configurable as soft/theme/none).
- Make the theme-based border visible on custom dark dashboards, even when `--ha-card-border-color` is transparent, by blending in a neutral border tint.
- Add **Design → Outer card frame → Shadow** to the visual editor. Preserve all existing YAML: old configurations get the new soft shadow by default.
- Add tests for border/shadow modes, legacy config and transparent theme borders; verify in offline Chromium with deliberately transparent theme-border variables.

## 0.1.0-alpha.5 – 2026-12-30

- Add a configurable border around the entire card, defaulting to the Home Assistant theme color, including transparent backgrounds.
- Reduce dashboard vertical jumping by avoiding unnecessary DOM replacement on HA state updates and opting out of scroll anchoring.
- Add regression tests for the new border options and render stability.

## 0.1.0-alpha.4 – 2026-12-30

- Remove the blue special border from the first/nearest waste tile. All tiles now default to the same neutral gray border.
- Add **Design → Waste collection tile borders** with neutral, HA-accent, custom-color and no-border modes; support border width and corner radius independently from the full card.
- Preserve all existing alpha.3 calendar and appearance settings without requiring YAML changes.
- Move both CSS stylesheets into `src/styles/` for readable, maintainable source code; embed them automatically in the single HACS JavaScript bundle.
- Standardize JavaScript formatting, clarify all-day end-date fallback logic, centralize the release version in `package.json`, and tidy custom-image uploading and temporary object URL handling.
- Add `CONTRIBUTING.md` with coding conventions and a syntax-check script.
- Expand Node regression tests to **15 passing tests** and verify all border modes, live editor updates, transparent surfaces and mobile touch scrolling in offline Chromium.

## 0.1.0-alpha.3 – 2026-12-30

- Add editable / individually hideable main and section headings.
- Remove redundant header, waste and timeline helper captions; hide footer version by default.
- Make waste image, label, relative countdown and absolute date independently optional.
- Add a 40–200% waste-image scale slider in the visual editor; 100% preserves legacy `image_size` settings.
- Preserve existing configurations and gesture behavior.

## 0.1.0-alpha.2 – 2026-12-30

- Make event rows, date labels, waste tiles and day squares fully transparent by default; add a visual-editor choice for transparent, subtle and theme surface backgrounds.
- Regenerate six original RGBA bin/bag images with a consistent left-facing orientation and pictograms; eliminate artifacts from old background extraction.
- Add native mobile touch swiping and desktop mouse dragging for the horizontal day timeline; hide scrollbars without losing keyboard accessibility or click-to-select behavior.
- Preserve horizontal timeline and waste-strip positions during data refreshes and selection changes.
- Give the day timeline genuinely square tiles and improve the offline demo's mobile layout.

## 0.1.0-alpha.1 – 2026-12-30

- First functional HA Calendar Hub Card alpha.
- Multiple calendar sources and event classification with local timezone support.
- Agenda, today's schedule status and clickable day timeline.
- Waste pickup countdowns and transparent inlined artwork for six waste categories.
- Visual editor with calendar picker, waste image presets, custom upload, layout settings.
- Offline demo, Node test suite, HACS metadata and release workflow.
