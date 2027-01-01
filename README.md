# HA Calendar Hub Card

A configurable Home Assistant dashboard card that combines **upcoming events**, **graphic waste collection countdowns**, and a **scrollable day timeline**. All configuration can be done in a visual Lovelace editor.

![HA Calendar Hub v0.1.0-beta.1: borderless agenda dates with subtle separators](design/beta1-agenda-separator.png)

[Compare date styles](design/beta1-before-after.png) · [Theme dropdown](design/beta1-editor-theme-dropdown.png) · [Agenda layout settings](design/beta1-editor-agenda-layout.png) · [Auto + Light](design/alpha17-auto-light-transparent.png) · [Auto + Dark](design/alpha17-auto-dark-transparent.png) · [Separate inner surfaces](design/alpha17-independent-surfaces.png) · [Layout settings](design/alpha16-editor-layout.png) · [Collapsible waste settings](design/alpha16-editor-waste.png) · [Mobile light theme](design/alpha16-mobile-light.png) · [Original bin assets](design/waste-transparency-QA-v2.jpg)

> Screenshots show the **actual compiled card in its offline demo**, using sample events. They are not captures of a live Home Assistant instance.

> **Status: v0.1.0-beta.1 — first public beta.** Retains the confirmed Room Temp & Humidity Card frame, Heating Topology-inspired Auto/Light/Dark palette logic and scroll-stable timeline. The beta introduces a compact visual-editor dropdown and a calmer date presentation. **59 automated tests and offline Chromium desktop/mobile/editor regression checks passed. Live validation of this beta in Home Assistant is pending.**

## New in beta.1 — quiet agenda dates and compact appearance editor

- **Less visual clutter:** The agenda date is no longer enclosed in a second frame. A restrained 1px separator (28px tall) divides weekday/date from the event icon and text. Row height, typography and color-coding stay unchanged.
- **Optional classic style:** In **Layout → Terminzeilen → Datumsdarstellung**, choose *Ohne Rahmen · vertikale Trennlinie* (default) or *Datumsfeld mit Rahmen (bisher)*. YAML: `agenda_date_style: separator` or `boxed`.
- **Compact theme mode:** Replace the three big Auto/Light/Dark buttons with a native dropdown in **Design → Darstellungsmodus**. The Home Assistant-driven automatic mode and independently configured transparency, colors, borders and shadows keep their existing behavior.
- **Compatible release:** All existing calendar and waste configuration keys remain valid; no migration is required. The installed version stays in the editor header on every tab.

## New in alpha.17 — Heating Topology Card appearance behavior

The visual editor is now organized into **five tabs**: Calendars, Waste, Content, Layout and Design. Calendar and waste categories as well as detailed options are collapsible to avoid long configuration forms. The installed version number stays visible at the top of **every editor tab**.

**Three independent appearance modes:**

- **Auto** (default): Tracks `hass.themes.darkMode` just like Heating Topology Card, selecting matching text, accent and line colors without changing opacity, borders, or shadows.
- **Light:** Selects Heating Topology light color tokens while leaving the user-selected background and outer shadow unchanged.
- **Dark:** Selects Heating Topology dark color tokens while leaving the user-selected background and outer shadow unchanged.

**Surfaces:** Choose *Automatic*, *Frosted glass*, *Solid*, *Transparent* or *Custom background*. Automatic always uses `background_color` + `background_opacity` independently of the color mode; glass or solid panels are **only** used when explicitly selected. Subtiles also independently support transparent, subtle and theme surfaces. Advanced users can override main text, metadata text, accent and divider colors.

**More visual controls:** The layout tab exposes numeric settings for header/agenda/timeline/waste typography, card padding, section and row spacing, tile radii, waste minimum tile width and existing image scale. All values are clamped to documented safe ranges. Reset buttons affect only the related theme or layout settings, never calendar selections or waste rules.

Full instructions: [Visual editor](docs/EDITOR.md) · [German configuration and defaults](docs/CONFIGURATION_DE.md) · [German update guide](INSTALLATION_DE.md)

```yaml
# Optional; the graphical editor can configure all of this.
theme_mode: auto                 # auto | light | dark
theme_surface: auto              # auto | glass | solid | transparent | custom
surface_style: transparent      # transparent | subtle | theme
```

## What is included?

- **Balanced agenda typography:** The default keeps 52px rows, with 49px-wide borderless date areas and a thin vertical separator by default, 14px regular-weight, slightly muted tabular dates, 11px weekdays, readable 15px titles and 12.5px detail text. Choose Compact (44px), Balanced (52px, default) or Comfortable (60px) from the graphical editor.
- **Agenda:** Combine any number of `calendar.*` entities; sort upcoming entries chronologically; show all-day and timed events, birthdays and holiday icons, and a real today/no-events status. Right-hand colored event strips are **off by default** and can be re-enabled in the visual editor without losing the colored event icons.
- **Waste collection:** Recognize configurable event-title patterns in any selected calendar; display the next pickup of each waste category in chronological order with relative countdown and date. The time after which today's pickup disappears is configurable.
- **Original artwork:** Six freshly generated coordinated waste images with genuine-alpha transparent PNG files: bio, residual, paper, yellow bin, yellow bag and glass. Each shows a suitable pictogram on the front and is optimized for themed dashboards. The images are embedded in the build, so no additional resource setup is required.
- **Custom images:** Choose a built-in illustration, use a `/local/` or HTTP(S) image URL, **or upload a PNG/JPEG/WebP in the editor**. Uploaded files are resized to fit 512 pixels and stored as a WebP data URL in the Lovelace card config. MDI icons are available as fallbacks or an intentional icon-only mode.
- **Timeline:** Configurable 14-day lookahead and independent target for simultaneously visible **square** day tiles (8 by default). **When scrolling arrows are enabled and needed, two fixed 30px side gutters take the place of one day**: seven full day squares fit at a typical 450px card width. The arrows never overlap or obscure a day; the empty gutter remains reserved when the corresponding directional arrow is hidden. When all dates fit, the gutters disappear and the full-width strip returns. With arrows disabled, eight days fit as before. Tiles do not shrink below 44px on narrow devices; typography retains the restrained 16px regular-weight date figures. More than two icons collapse to one icon plus count. Transparent navigation buttons have restrained borders/shadows; they gently fade and shift into view only for reachable directions, with reduced-motion support. Native touch swipe, mouse drag, keyboard focus and click-to-filter remain supported. Selecting a later day updates the agenda without rebuilding the timeline, so the scroll position remains fixed; unchanged background refreshes also keep it intact.
- **Visual editor:** Five organized tabs, collapsible calendars/waste types and advanced setting groups. Configure event rules, artwork, full light/dark appearance, typography, layout and colors without YAML.
- **Home Assistant themes:** Auto tracks `hass.themes.darkMode` and selects Heating Topology-style light/dark colors. The Room-style transparent outer card, frame and shadow remain independent. Glass, opaque, transparent and custom surfaces are optional, and agenda/waste/timeline panels can be independently colored at 0–100% opacity.
- **Individually configurable borders:** All waste tiles have an understated neutral gray outline by default, with no special blue frame for the next pickup. Select neutral, theme-accent, custom-color or borderless mode; adjust the waste border thickness and radius without changing the overall card.
- **Appearance parity with Room Temp & Humidity Card v1.5.4:** Same configurable background and border RGB colors, independent opacities, border width, corner radius, and exact `0 0 5px black` shadow. The *default actual border width is 0 px*; the shadow creates the subtle visible perimeter. The visual editor always displays its own version, even if the card footer is disabled.
- **Standalone:** No dependency on Mushroom, Trash Card, Card Mod, or a separate HA integration.

> **Upgrade note:** Saved values are preserved. `timeline_visible_days: 8` is the eight-day **full-width target**, which yields seven full squares while automatic navigation gutters are in use. A previously saved value of `9` yields eight squares when arrows are needed. No YAML migration is necessary.

### Timeline arrow configuration (alpha.15)

The visual editor defaults to automatic arrows. No YAML changes are needed when upgrading from alpha.14:

```yaml
timeline_days: 14
timeline_visible_days: 8
timeline_show_arrows: true
```

Arrows occupy dedicated 30px side gutters *inside the card*, never overlaying calendar days. With default `timeline_visible_days: 8`, seven complete days fit while arrows are needed. The buttons have **fully transparent backgrounds** in light and dark themes, gentle inset highlights/shadows and a soft 240–260ms opacity/movement transition. Only the reachable direction's button is shown; the opposite gutter stays reserved so the days do not jump sideways. When no overflow exists, both gutters disappear and the full width becomes available again. Set `timeline_show_arrows: false` to restore the previous full-width day count while retaining touch swipe and mouse drag. Selecting a later day never recreates the timeline DOM or resets its scroll offset.

## Installation — custom HACS repository

1. Create/publish the GitHub repository `goto-one/ha-calendar-hub-card` with the files in this ZIP.
2. Push a release tag, such as `v0.1.0-beta.1`; the GitHub Actions workflow runs tests, builds the distributable and publishes **`ha-calendar-hub-card.js`** as a release asset.
3. In Home Assistant, open **HACS → Custom repositories** (the menu is usually at the upper right).
4. Add `https://github.com/goto-one/ha-calendar-hub-card`, category **Dashboard**.
5. Find **HA Calendar Hub Card**, install and reload your browser (or reload Home Assistant resources if prompted).
6. Add a new card in your Home Assistant dashboard and select **HA Calendar Hub Card**. Configure it through the visual editor.

This repository is intended for installation as a **custom** HACS repository; official HACS default-catalog inclusion is not planned.

> If publishing a fresh repository, push it to GitHub before attempting installation through HACS. Existing custom HACS installations can update normally after the new GitHub release is published.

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
| Timeline search/display range | 14 days |
| Day squares shown at once (target) | 8, adaptive with minimum 44px square size |
| Agenda row density | Balanced (52px), alternatives compact / comfortable |
| Waste pickup search | 60 days |
| Waste display | Nearest pickup per category, maximum 6 categories |
| Hide today's waste pickup | 10:00 local time |
| Refresh interval | 60 seconds |
| Built-in waste images | 6 transparent graphics |
| Theme mode | Auto / native theme (fixed Light and Dark available) |
| Inner event/waste/day surfaces | Fully transparent (changeable in visual editor) |
| Right-hand agenda event color bars | Hidden (`show_event_accents: false`), optionally shown via editor |
| Timeline scrolling | Native touch swipe and desktop mouse drag, scrollbar hidden |

### Optional layout refinements (alpha.12)

Existing Lovelace YAML can remain unchanged. Two previously introduced controls are available:

```yaml
agenda_density: balanced      # compact | balanced | comfortable
timeline_visible_days: 8       # full-width target: 7 days while arrows are required
timeline_days: 14              # total days in the swipeable timeline
```

This controls the **full-width target** for day squares, not the number of loaded days. With arrow navigation active and additional days available, one of these day slots is reserved for the two side arrow gutters (8 → 7 by default). At narrow widths the minimum 44px touch target takes priority, and remaining days are swipeable.

## Visual editor

The editor has four panels:

**Calendar:** Add any Home Assistant entity from the `calendar` domain, choose label and icon/color, and optionally exclude its entries from specific areas. Waste matching uses event titles and does not require a separate waste calendar.

**Waste:** Define labels, comma-separated title patterns, choose built-in imagery, upload a private image or use an image URL, select a fallback MDI icon and color. The yellow bag has its own illustration; it is disabled by default to avoid duplicate generic yellow-container matches.

**Display:** Enable/disable agenda, waste and timeline individually. Choose the agenda row density, and configure both the **total day range** and the **target number of days shown side-by-side** (default 8). Control optional vertical event-color bars via **Anzeige → Terminliste**, edit/hide headings, select waste tile details, date ranges and entry limits, the pickup cut-off, refresh and waste inclusion.

**Design:** Set transparent / subtly tinted / theme tile surfaces, image size (40–200%), independently configured waste tile border mode/width/radius, and the **exact Room Temp & Humidity Card v1.5.4 appearance model** for the outer card: background and frame colors, independent opacities, border width, radius, and an optional `0 0 5px black` shadow. The default inner surfaces remain fully transparent.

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

Styles are maintained in `src/styles/card.css` and `src/styles/editor.css`, and are embedded automatically in the single distributable JavaScript at build time. `src/core.js` contains pure calendar/configuration functions; `src/card.js` and `src/editor.js` contain the card and the graphical editor. The build remains dependency-free. The release version is read from `package.json`. The visual editor always displays the installed version, independently of the card footer.

Run `npm run check` to syntax-check the sources, build the release JS and execute the 40 regression tests. See `CONTRIBUTING.md` for the coding conventions and maintenance checklist.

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
- `tests/`: 40 regression tests
- `CONTRIBUTING.md` and `.editorconfig`: code-style conventions and formatting settings
- `.github/workflows/release.yml`: build/test and tagged GitHub Release automation
- `demo/index.html`: offline sample preview

## Exact Room Temp & Humidity Card frame behavior (alpha.7)

The implementation is based on the actual JavaScript of `goto-one/ha-room-temp-humidity-card` **v1.5.4**, not a visual estimate. The two cards use the same physical CSS rules for the `ha-card` element:

```css
background: var(--hub-background, transparent);
box-shadow: var(--hub-shadow, 0 0 5px black);
border: var(--hub-border-width, 0px) solid var(--hub-border-color, transparent);
border-radius: var(--hub-radius, 12px);
```

The equivalent native Home Assistant properties `--ha-card-border-width`, `--ha-card-border-color`, and `--ha-card-border-radius` are forwarded as well. In the Room reference, the corresponding variables are prefixed `--klima-` instead of `--hub-`.

The new appearance keys and Room reference defaults are:

```yaml
background_color: '#000000'
background_opacity: 0
border_color: '#ffffff'
border_opacity: 100
border_width: 0
border_radius: 12
show_shadow: true
```

The visual editor exposes all seven options in **Design → Hintergrund & Außenrahmen**. The editor header always shows the current built version (`v0.1.0-alpha.15`); the existing `show_version` option only affects the optional card footer.

**Migration:** Calendar entities, waste rules, imagery and layout options are unchanged. Existing `radius` values are retained as a fallback for the new `border_radius`; if `border_radius` is explicitly set, it takes precedence. The old guessed `card_border_mode`, `card_border_color`, `card_border_width`, and `card_shadow_mode` options are deprecated/ignored in favor of the exact Room model. If the old `card_shadow_mode` was `none`, it is mapped to `show_shadow: false` unless a new explicit `show_shadow` value is present. Remove old border options and save the desired appearance once in the editor.

The reference source and Calendar Hub card were both executed in the **same offline Chromium session**. With matching appearance settings, the calculated background color, border width, border color, border style, border radius and box shadow were all **identical**. This verifies CSS equivalence, not the appearance inside every possible live Home Assistant theme.

Unchanged Shadow DOM content is still reused to minimize unexpected dashboard jumps, and the touch-friendly timeline remains enabled.

## Known limitations

- Home Assistant runtime and exact version compatibility still require validation on a real installation. Calendar interfaces can differ across releases.
- No dedicated built-in HA media browser integration yet. Editor upload and URL/image paths are implemented.
- Event classification is pattern-based; complex semantic categories, event editing and notification automations are out of scope.
- The six revised images are generated specifically for the project and exported from an original RGBA source, not cut out from opaque third-party photos. Review on other device themes is still welcome.

## License

MIT for repository source and original bundled graphics. This project is independent and is not affiliated with or endorsed by Home Assistant or any waste collection operator.

## Alpha.8 event accent control

To hide or show the colored vertical bars at the far right of each event row, use **Visual editor → Anzeige → Terminliste → Farbige Balken rechts neben Terminen anzeigen**. The corresponding optional YAML setting is:

```yaml
show_event_accents: false # default: clean event rows, icons still colored
```

Switch to `true` to restore the previous Alpha.7 appearance. This does **not** affect the colors of the event icons, the event classification, the trash bin illustrations, the timeline or the Room-Card-compatible outer shadow. Existing alpha.7 YAML configurations need no changes.
