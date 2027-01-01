# HA Calendar Hub Card

A configurable Home Assistant dashboard card for **appointments**, **waste collection**, and a **swipeable day timeline**. No YAML is needed for setup.

## Appearance

| Dark mode | Light mode |
| :---: | :---: |
| ![Calendar Hub in dark mode](design/beta2-dark.png) | ![Calendar Hub in light mode](design/beta2-light.png) |

*Screenshots from the offline demo with sample events.* Choose **Auto**, **Light**, or **Dark** under **Design**. Auto follows Home Assistant; background transparency is configured separately.

## Install

1. Open **HACS → Custom repositories** in Home Assistant.
2. Add `https://github.com/goto-one/ha-calendar-hub-card` with type **Dashboard**.
3. Install **HA Calendar Hub Card** and reload your dashboard if requested.
4. Add a new card, search for **HA Calendar Hub Card**, and configure it in the visual editor.

The card is distributed through a **custom HACS repository**, not the default HACS catalog. Manual installation is possible using the release asset `ha-calendar-hub-card.js` as a dashboard resource.

## Configure

| Editor tab | What to set |
| --- | --- |
| **Kalender** | Add any `calendar.*` entity and choose where its events appear. |
| **Müll** | Select waste types, match event titles with keywords, choose built-in bins or your own images. |
| **Inhalte** | Show or hide areas, change titles, set event counts and search ranges. |
| **Layout** | Adjust row density, date style, timeline range, navigation arrows, and bin image scale. |
| **Design** | Choose **Auto / Light / Dark**, transparency, tile appearance, outer shadow and radius. |

Click **„Erweiterte Einstellungen anzeigen“** only when you need separate font sizes, custom per-section colors, border details, or shadow positioning. This switch changes **the editor view only**; it does not change saved YAML. The installed version is always visible in the editor header.

Existing YAML configurations are supported. The old `timeline_visible_days` field is now ignored; the number of visible tiles is automatic. `timeline_days` still sets the total date range.

## First-use tips

- Add your calendar entities first. Enable **Müll erkennen** for calendars containing waste collection events.
- Under **Müll**, set keywords such as `bio`, `rest`, or `papier` and select the corresponding transparent waste-bin artwork.
- The day strip automatically shows as many **complete, readable days** as the card width allows. Swipe, drag or use the arrows to see more. Selecting a day keeps the scroll position.
- Under **Layout**, choose **Trennlinie** for a clean, unboxed date column; **Datumsfeld mit Rahmen** restores the original style.
- Missing event data? Check that the calendar entity is available in Home Assistant and that its upcoming events can be queried.

For German installation instructions see [INSTALLATION_DE.md](INSTALLATION_DE.md).

## Development

Node.js 20+ is required for local builds. `npm run check` verifies syntax, creates the single self-contained JS file, and runs regression tests. `python3 tools/qa-browser-v0.2.0.py` runs optional Chromium UI checks (Playwright and Chromium required). The released JS embeds all six original PNG illustrations and CSS; users install **one** dashboard resource.

License: MIT. This community project is independent from Home Assistant and waste collection operators.
