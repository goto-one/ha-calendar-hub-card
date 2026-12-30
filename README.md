# HA Calendar Hub Card

A fully editor-configurable Home Assistant dashboard card that combines **calendar events**, **graphic waste collection countdowns**, and a **swipeable day timeline**. It is intentionally designed for use as a **custom HACS dashboard repository**, not the official HACS default catalog.

![Real offline component on a colorful transparent dashboard background](design/demo-purple-alpha3.png)

*The screenshot shows the real HTML/JavaScript card in an offline demo with sample events. It is **not** a screenshot from a live Home Assistant installation.*

> **Version: `v0.1.0-alpha.3`.** The previous alpha was seen running in Home Assistant. This release has passed 11 automated tests and local desktop/mobile Chromium checks; verification against a live Home Assistant instance is still pending.

## Features

- **Calendar agenda:** Merge any number of HA `calendar.*` entities, display all-day/timed events, show birthdays/holidays with matching event icons, and report if no events remain today.
- **Waste collection:** Classify event titles with editable patterns for bio, residual, paper, yellow bin, yellow sack, glass, and custom types. Display next pickups in chronological order or limit to one per category. A configurable cut-off hides today's pickups after a set time.
- **Original artwork:** Six coordinated, transparent PNG illustrations with left-facing three-quarter perspective and type-specific pictograms. They are inlined in `ha-calendar-hub-card.js`; no manual image installation needed. You can also use custom `/local/`/HTTP(S) images, upload PNG/JPEG/WebP through the editor, or select an icon-only mode.
- **Configurable pickup tiles (alpha.3):** Show/hide the artwork, waste name, countdown ("In 3 Tagen") and absolute date separately. Artwork-only tiles are supported.
- **Percentage-based image sizing (alpha.3):** A visual slider from **40–200%**. **100% preserves alpha.2 sizes** and any existing custom `image_size` base value. PNGs keep their proportions and remain limited by their tile width.
- **Configurable headings (alpha.3):** Edit or hide the card title and each of the three section titles independently. Default section titles are localized. Unnecessary top-right hints are removed, and the version label is optional and off by default.
- **Day timeline:** Square day tiles with matching event icons, configurable range, native touch swipe and desktop mouse drag without a visible scrollbar. Tapping a day filters the agenda; an accessible reset button remains even when headings are disabled.
- **Themed transparency:** Main card theme/transparent/gradient options plus transparent/subtle/theme inner surfaces. Works with colorful, light, and dark dashboards.
- **Visual editor:** Select HA calendars, manage classification rules and custom imagery, change display switches and styling. **No YAML editing required.**

## Install via custom HACS repository

1. Publish this project to GitHub as `https://github.com/goto-one/ha-calendar-hub-card` (or your own repository). **Do not remove the existing `.git` folder when upgrading an existing clone.**
2. Push the `v0.1.0-alpha.3` tag; the supplied GitHub Actions workflow runs tests, builds the distributable JS and attaches `ha-calendar-hub-card.js` to a GitHub Release.
3. In Home Assistant, open **HACS → Custom repositories** and register the URL as category **Dashboard**. If alpha.2 was installed already, keep your existing custom repository.
4. Install or update HA Calendar Hub Card in HACS and reload the dashboard/browser when prompted.
5. Add the card via the Lovelace card picker and configure everything in the visual editor. Existing configurations remain supported.

Detailed update instructions (German): [INSTALLATION_DE.md](INSTALLATION_DE.md). GitHub Desktop commit text and Git Bash commands: [RELEASE_NOTES.md](RELEASE_NOTES.md).

## Visual editor

The four tabs are **Kalender**, **Müll**, **Anzeige**, and **Design** (with labels displayed in German in this alpha).

- **Kalender:** Add/remove any known `calendar.*` entity; edit its name, icon and accent color, and decide whether it contributes to agenda, day timeline and/or waste detection.
- **Müll:** Create/delete waste types, enter comma-separated match patterns, choose a bundled image, upload an image or enter an image URL, set the fallback MDI icon and color.
- **Anzeige:** Enable/disable agenda, waste area and timeline; independently show/hide all four headings (main/agenda/waste/timeline), customize heading strings, and individually choose image, name, countdown and date on waste tiles. Also controls preview ranges, number of events/pickups, whether only the next pickup per type is shown, and the pickup cut-off time.
- **Design:** Theme/transparent/gradient background; transparent/subtle/theme internal surfaces; **waste artwork size from 40–200%**; corner radius; compact mode; optional version label.

The `title` property of an existing card is preserved. The new section-specific title properties default to localized labels. To **hide** a heading, uncheck its "Titel anzeigen" control; an empty custom section-title field means **use the standard title**. An empty main `title` string leaves the header invisible.

### New optional configuration properties (alpha.3)

| Property | Default | Description |
| --- | --- | --- |
| `show_title` | `true` | Show/hide the main card title. |
| `agenda_title`, `waste_title`, `timeline_title` | `''` | Custom section titles; empty means localized standard title. |
| `show_agenda_title`, `show_waste_title`, `show_timeline_title` | `true` | Independent heading visibility. |
| `waste_show_image` | `true` | Show waste artwork/icon. |
| `waste_show_label` | `true` | Show waste type name. |
| `waste_show_countdown` | `true` | Show relative countdown. |
| `waste_show_date` | `true` | Show absolute date. |
| `waste_image_scale` | `100` | Art size percentage (clamped to 40–200). |
| `show_version` | `false` | Optional footer with build version. |

You **do not** need to add these to YAML; the editor manages them and defaults are filled automatically. `image_size` in pixels remains supported as a backwards-compatible base size. `waste_image_scale: 100` preserves that base. Existing `background: transparent`, calendar entities, and the complete `waste_types` array are preserved.

## Calendar data and behavior

The card first requests events through Home Assistant's calendar WebSocket interface (`calendar/event/list`). If unavailable, it attempts the `calendar.get_events` service with response data. Individual calendar failures are isolated. All-day event end dates are exclusive; overlapping pattern matches prefer the most specific/longest phrase. Countdown calculations use local days.

This is read-only and has no integrations or mandatory third-party custom-card dependencies. Uploaded images are resized to a maximum of 512 pixels and converted to embedded WebP data URLs in the Lovelace config. For many custom images, a separately hosted `/local/...` path is more economical.

## Development and offline demo

Node.js >=20 is required for build/tests; **there are no production npm dependencies**.

```bash
npm run check
```

This builds the self-contained `ha-calendar-hub-card.js` at the repository root and in `dist/`, checks syntax and runs the test suite. Open `demo/index.html` to try the full card and editor with sample calendar entries without Home Assistant. Local desktop/mobile QA and screenshots: [QA_REPORT.md](QA_REPORT.md).

Project map:

- `src/core.js` — calendar data, classification, filtering, config normalization
- `src/card.js` — responsive Lovelace card, presentation, drag/swipe, image fallback
- `src/editor.js` — full visual configuration editor, image upload
- `src/main.js` — custom element registration
- `assets/waste/` — six original transparent PNG files
- `tools/build.mjs` — builds one HACS-ready JS file and embeds all graphics
- `tools/qa-browser.py` — optional Playwright/Chromium UI QA script
- `tests/` — deterministic Node tests
- `.github/workflows/release.yml` — automated checks and tagged releases
- `demo/` — offline UI demo
- `design/` — UI screenshot references and source/QA images

## Known limitations

- This new alpha.3 has not yet been verified against the owner's running Home Assistant installation. WebSocket/service response details and frontend editor behavior may differ across HA versions.
- The editor UI is currently German; event labels follow the HA language where supported.
- There is no separate HA media-library picker yet. Upload to the card config, local paths and HTTP(S) sources are supported.
- Waste detection currently uses editable title keywords rather than a dedicated backend integration.

## License

MIT for the custom code and original bundled assets. No images from reference websites were copied. The project is independent and not affiliated with or endorsed by Home Assistant or waste collection operators.
