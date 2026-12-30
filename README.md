# HA Calendar Hub Card

A configurable Home Assistant dashboard card that combines **upcoming events**, **graphic waste collection countdowns**, and a **scrollable day timeline**. All configuration can be done in a visual Lovelace editor.

![Actual offline Chromium preview: visible frame around a transparent card](design/alpha6-visible-frame-dark.png)

[View the original concept illustration](design/preview-concept.png) · [View the updated artwork on contrasting colors](design/waste-transparency-QA-v2.jpg)

> The screenshot above is captured from the **real card in its offline demo**, using sample events and a colorful page background. It is not a screenshot of a real Home Assistant instance.

> **Status: v0.1.0-alpha.6.** Previous alphas have been exercised in Home Assistant. This release passes 20 Node tests and a focused offline Chromium check. Alpha.6 still needs to be verified in a real Home Assistant installation.

## What is included?

- **Agenda:** Combine any number of `calendar.*` entities; sort upcoming entries chronologically; show all-day and timed events, birthdays and holiday icons, and a real today/no-events status.
- **Waste collection:** Recognize configurable event-title patterns in any selected calendar; display the next pickup of each waste category in chronological order with relative countdown and date. The time after which today's pickup disappears is configurable.
- **Original artwork:** Six freshly generated coordinated waste images with genuine-alpha transparent PNG files: bio, residual, paper, yellow bin, yellow bag and glass. Each shows a suitable pictogram on the front and is optimized for themed dashboards. The images are embedded in the build, so no additional resource setup is required.
- **Custom images:** Choose a built-in illustration, use a `/local/` or HTTP(S) image URL, **or upload a PNG/JPEG/WebP in the editor**. Uploaded files are resized to fit 512 pixels and stored as a WebP data URL in the Lovelace card config. MDI icons are available as fallbacks or an intentional icon-only mode.
- **Timeline:** Configurable number of **square** day tiles (default 14), with event icons, color-coded markers, native touch swiping, mouse drag scrolling without a visible scrollbar, and a click-to-filter interaction. Scroll position survives updates.
- **Visual editor:** Add/remove calendars, toggle their involvement in the agenda, timeline and waste detection; customize event rules, artwork, layout and appearance.
- **Home Assistant themes:** Follow theme variables, use a transparent card or optional subtle gradient; **choose a separate transparent / subtle / theme background for the inner event, waste and day tiles**, and configure image size and corner radius.
- **Individually configurable borders:** All waste tiles have an understated neutral gray outline by default, with no special blue frame for the next pickup. Select neutral, theme-accent, custom-color or borderless mode; adjust the waste border thickness and radius without changing the overall card.
- **Visible outer frame even when transparent:** Alpha 6 fixes the transparent-background rule which previously removed the entire card shadow. The card outline now remains visible even if the Home Assistant theme uses a fully transparent card-border color. Select soft / theme / none outer-shadow modes in the editor.
- **Standalone:** No dependency on Mushroom, Trash Card, Card Mod, or a separate HA integration.

## Installation — custom HACS repository

1. Create/publish the GitHub repository `goto-one/ha-calendar-hub-card` with the files in this ZIP.
2. Push a release tag, such as `v0.1.0-alpha.6`; the GitHub Actions workflow runs tests, builds the distributable and publishes **`ha-calendar-hub-card.js`** as a release asset.
3. In Home Assistant, open **HACS → Custom repositories** (the menu is usually at the upper right).
4. Add `https://github.com/goto-one/ha-calendar-hub-card`, category **Dashboard**.
5. Find **HA Calendar Hub Card**, install and reload your browser (or reload Home Assistant resources if prompted).
6. Add a new card in your Home Assistant dashboard and select **HA Calendar Hub Card**. Configure it through the visual editor.

This repository is intended for installation as a **custom** HACS repository; official HACS default-catalog inclusion is not planned.

> The repository does not yet exist merely because you downloaded this ZIP. Publish it under your GitHub account first, then HACS will be able to access it.

### Manual alternative

Copy `ha-calendar-hub-card.js` into `config/www/`, then register a JavaScript dashboard resource:

```yaml
url: /local/ha-calendar-hub-card.js
type: module
```

Home Assistant dashboard card definition (YAML optional; not required for normal setup):

```yaml
type: custom:ha-calendar-hub-card
```

Use the visual editor to select calendar entities and configure waste categories.

## Defaults

| Setting | Default |
|---|---|
| Agenda lookahead | 14 days |
| Visible agenda entries | 5 |
| Timeline | 14 days |
| Waste pickup search | 60 days |
| Waste display | Nearest pickup per category, maximum 6 categories |
| Hide today's waste pickup | 10:00 local time |
| Refresh interval | 60 seconds |
| Built-in waste images | 6 transparent graphics |
| Theme mode | Native theme |
| Inner event/waste/day surfaces | Fully transparent (changeable in visual editor) |
| Timeline scrolling | Native touch swipe and desktop mouse drag, scrollbar hidden |

## Visual editor

The editor has four panels:

**Calendar:** Add any Home Assistant entity from the `calendar` domain, choose label and icon/color, and optionally exclude its entries from specific areas. Waste matching uses event titles and does not require a separate waste calendar.

**Waste:** Define labels, comma-separated title patterns, choose built-in imagery, upload a private image or use an image URL, select a fallback MDI icon and color. The yellow bag has its own illustration; it is disabled by default to avoid duplicate generic yellow-container matches.

**Display:** Enable/disable agenda, waste and timeline individually. Set each range, entry limit, "today" cut-off time, polling interval, and show-or-hide waste events in the general agenda.

**Design:** Choose theme / transparent / gradient background, **fully transparent / subtly tinted / theme tile surfaces**, image size (40–200%), the overall card radius, and the waste tile border mode (neutral / accent / custom / none), width and radius; the **outer card** has independent border mode, width, and soft/theme/none shadow settings. **Display** also includes editable, individually hideable headings and independent waste picture/name/countdown/date switches. The default inner surface style remains fully transparent. Waste tile borders are now separately configurable and neutral gray by default.

Custom image files uploaded via the editor **are embedded in that dashboard configuration**. This supports a pure-editor workflow without a storage integration. To keep the configuration smaller, use a `/local/` image URL for many large custom images. For local images, upload the file separately to `config/www/`.

## Event handling and compatibility

This version first requests events through Home Assistant's calendar WebSocket interface (`calendar/event/list`). If unavailable, it attempts the `calendar.get_events` service with response data. Calendar errors are isolated per calendar and displayed as a warning without crashing the card.

Important implementation notes:

- `calendar.*` entities must already exist and be accessible to your user.
- All-day event end dates are treated as **exclusive**; timed events use their actual start/end and the viewer's locale/timezone.
- Title-based classification is customizable; overlapping patterns prefer the **longest matching phrase**.
- The status "no events today" comes from calendar event data, **not** from an `on/off` calendar state.
- The countdown assumes the pickup is represented by the event's start date; it is automatically updated over time.
- This is a read-only display card; it does not modify any calendar entries.

## Source layout and coding standards

Styles are maintained in `src/styles/card.css` and `src/styles/editor.css`, and are embedded automatically in the single distributable JavaScript at build time. `src/core.js` contains pure calendar/configuration functions; `src/card.js` and `src/editor.js` contain the card and the graphical editor. The build remains dependency-free. The release version is read from `package.json`.

Run `npm run check` to syntax-check the sources, build the release JS and execute the **20 regression tests**. See `CONTRIBUTING.md` for the coding conventions and maintenance checklist.

## Offline demo

Open `demo/index.html` in a browser after extracting the ZIP. It loads the distributable JavaScript from `dist/ha-calendar-hub-card.js`, provides sample calendars/events relative to the current day, and shows the card next to a live editor mock. The demo does not connect to Home Assistant.

## Development

Node.js 20+; no npm dependencies are required for the card or build tool.

```bash
npm run check
```

The command rebuilds both `dist/ha-calendar-hub-card.js` and the root-level `ha-calendar-hub-card.js`, checks JavaScript syntax, and runs Node-based unit tests. The build inlines the six PNG files under `assets/waste/` so HACS only needs the single JavaScript file.

### File layout

- `src/core.js`: configuration defaults, calendar normalization, classification, filtering, countdown logic
- `src/card.js`: responsive, themed Lovelace UI and user interaction
- `src/styles/card.css` and `src/styles/editor.css`: separate, maintainable source stylesheets (both embedded in the final JS)
- `src/editor.js`: complete visual editor and custom image upload
- `src/main.js`: custom element registration
- `assets/waste/`: original transparent artwork
- `design/waste-source-alpha-v2.png`: original six-bin artwork source with RGBA alpha
- `tools/prepare-waste-assets.py`: reproducibly prepares six transparent PNGs from the artwork source (Pillow needed only for asset editing)
- `tools/build.mjs`: self-contained JavaScript build
- `tests/`: 20 automated regression tests
- `CONTRIBUTING.md` and `.editorconfig`: code-style conventions and formatting settings
- `.github/workflows/release.yml`: build/test and tagged GitHub Release automation
- `demo/index.html`: offline sample preview

## Outer frame, soft shadow, and dashboard stability (alpha.6)

- **Design → Outer card frame**: Home Assistant theme (default), subtle grey, custom color or none; border width 0–5 px. The border remains visible when the card's background is transparent. The theme border is blended with a subtle neutral tint for visibility if the theme itself specifies a transparent border.
- **Design → Outer shadow**: soft (default), theme, or none. Alpha.5 accidentally disabled the entire shadow for transparent backgrounds; alpha.6 keeps shadow and background settings independent. For a dashboard with room-climate cards, try `background: transparent`, `card_border_mode: subtle`, `card_border_width: 1`, `card_shadow_mode: soft`, and `radius: 14`.
- The offline Chromium smoke test injects an explicitly transparent theme card border to validate that the outer frame still has visible computed color and shadow.
- To minimize intermittent vertical dashboard jumping, updated HA state objects no longer cause an unconditional full Shadow DOM replacement. Identical HTML is reused, and the card opts out of browser scroll anchoring. Real calendar/event changes can still change card height as expected.
- If a jump remains, inspect other dashboard cards and the browser console; a local browser test cannot fully reproduce the layout orchestration of a live HA dashboard.

## Known limitations

- Home Assistant runtime and exact version compatibility still require validation on a real installation. Calendar interfaces can differ across releases.
- No dedicated built-in HA media browser integration yet. Editor upload and URL/image paths are implemented.
- Event classification is pattern-based; complex semantic categories, event editing and notification automations are out of scope.
- The six revised images are generated specifically for the project and exported from an original RGBA source, not cut out from opaque third-party photos. Review on other device themes is still welcome.

## License

MIT for repository source and original bundled graphics. This project is independent and is not affiliated with or endorsed by Home Assistant or any waste collection operator.
