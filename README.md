# HA Calendar Hub Card

A configurable Home Assistant dashboard card for **events, waste pickup dates and a swipeable day timeline**. Includes a graphical editor, 10 European languages and independent light/dark styling.

**Guides:** English (here) | [Deutsch](INSTALLATION_DE.md)

| Dark appearance | Light appearance |
| :---: | :---: |
| ![Dark card](design/appearance-dark.png) | ![Light card](design/appearance-light.png) |

*Screenshots show demonstration events.*

## Install

1. Open **HACS** in Home Assistant. Under **Custom repositories**, add `https://github.com/goto-one/ha-calendar-hub-card` with type **Dashboard**.
2. Install **HA Calendar Hub Card** through that custom repository; reload your dashboard if requested.
3. Edit your dashboard and add the **HA Calendar Hub Card** using the visual card picker.
4. Open its visual editor, add your `calendar.*` entities and select the sections you want.

The card is **not in the default HACS catalog**. For manual installation, add the release file `ha-calendar-hub-card.js` as a JavaScript dashboard resource. All six transparent bin pictures and all CSS are already embedded in this file.

## Four sections

The **Content** editor tab lets you show/hide each area independently.

| Section | What it shows |
| --- | --- |
| Today's status | Whether any allowed event is scheduled today. Independent of the agenda. |
| Agenda | Upcoming calendar appointments, sorted chronologically, with a configurable look-ahead window and maximum row count. |
| Waste collection | Upcoming pickups as illustrated bin tiles, with optional picture, name, countdown and date. |
| Day timeline | Automatically fitted square day tiles with event icons. Swipe, mouse-drag or use the arrows; selecting a later day does not reset scroll position. |

### Calendars

Under **Calendars**, add one or more `calendar.*` entities. Per entity you can set **Enabled**, **Agenda**, **Timeline** and **Detect waste**, plus an optional display name, icon and color. The card reads existing Home Assistant events; it does not modify calendars or automatically translate event titles.

### Waste collection and keyword matching

Under **Waste**, enable the relevant types (organic, residual, paper, yellow bin, yellow bag and glass), or create another type. Add comma-separated keywords that occur in the **calendar event title**, for example `bio,biotonne,organic`. Matching ignores case and diacritics. When several types match, the **longest keyword** wins (for example `gelber sack` takes priority over `gelb`).

Turn on **Detect waste** for the calendar providing the pickups. The illustrated waste tiles are independent of the agenda. To **also show waste pickups in the vertical list**, enable **Content -> Show waste pickups in the event list**. It is off by default. With this enabled, pickups count toward **Maximum events** and today's status; the calendar must also have **Agenda** enabled.

Each bin tile can independently display its **picture, label, countdown and pickup date**. Choose an included transparent image, supply a `/local/...` image URL, use an icon, or upload your own PNG/JPG/WebP in the editor (source file up to 8 MB, resized to at most 512 px and stored as compressed WebP). Embedded custom pictures increase the Lovelace configuration size.

**Hide today's pickup after** affects the separate *waste tiles*, not the original calendar event or the optional agenda entry.

### Timeline and appearance

The visible number of day tiles is **calculated from the available width**. It is deliberately not configurable; the overall preview period remains configurable. No more cropped or undersized tiles.

Under **Design**, choose **Auto / Light / Dark**, separately from background opacity, borders and inner surfaces. Auto follows Home Assistant's dark mode. Choose **Language: Auto** to follow Home Assistant, or set one of **German, English, French, Spanish, Italian, Dutch, Portuguese, Polish, Czech, Swedish**. Unsupported languages fall back to English. Custom labels, events and waste keywords are not translated.

The installed version stays visible in all four editor tabs. Advanced settings expose optional color and per-section background choices; the default UI remains compact.

## Example YAML (optional)

The visual editor is recommended. Replace `calendar.my_waste` with your own entity:

```yaml
type: custom:ha-calendar-hub-card
title: Calendar and waste
language: auto
calendars:
  - entity: calendar.my_waste
    name: My waste calendar
    enabled: true
    agenda: true
    timeline: true
    scan_waste: true
show_today_status: true
show_agenda: true
show_waste: true
waste_show_in_agenda: true
show_timeline: true
agenda_days: 30
max_events: 8
waste_days: 60
background_opacity: 0
theme_mode: auto
```

The built-in waste types and images are available **without specifying `waste_types:`**. Configure them in the **Waste** editor tab.

## Troubleshooting

| Problem | Check |
| --- | --- |
| Agenda empty | Verify the entity exists, has future events, is enabled, and has **Agenda** turned on. Increase the agenda range if needed. |
| Bins show but waste is missing from agenda | Enable **Show waste pickups in the event list** and verify **Agenda** plus **Detect waste** on the source calendar. |
| Pickup not recognized | Match keywords to the **event title**, activate its type and check the look-ahead range. |
| Too few rows | Increase **Maximum events**; waste pickups share the limit when enabled. |
| Old version still displayed | Update the custom HACS repository, reload your dashboard and check the editor version label. |
| Custom image missing | Check PNG/JPG/WebP support, file size and any `/local/` URL. Try a bundled picture or icon fallback. |

## Development

Node.js 20+; no runtime dependencies. Sources are split into `src/core.js`, `src/card.js`, `src/editor.js`, `src/theme.js`, `src/i18n.js` and `src/styles/`. The build embeds all CSS and original bin PNGs into **one HACS JavaScript file**.

```bash
npm run check
```

This syntax-checks sources, builds the distributable JS and runs regression tests. Optional offline Chromium checks: `python3 tools/qa-browser.py`, `python3 tools/qa-i18n-browser.py`, `python3 tools/qa-waste-agenda-browser.py` (Playwright/Chromium required). See [CONTRIBUTING.md](CONTRIBUTING.md) and [QA_REPORT.md](QA_REPORT.md).

[Project repository](https://github.com/goto-one/ha-calendar-hub-card) - independent MIT-licensed community project. Bin artwork was created for this project.
