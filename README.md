# HA Calendar Hub Card

A configurable Home Assistant dashboard card for **appointments, waste collection and a swipeable day timeline**. Everything can be set up in the visual editor.

## Light and dark appearance

| Dark | Light |
| :---: | :---: |
| ![Dark calendar card](design/beta2-dark.png) | ![Light calendar card](design/beta2-light.png) |

*Screenshots use sample events.* **Auto** follows Home Assistant's appearance. Light/Dark colors and card transparency are separate settings.

## Installation

1. Open **HACS → Custom repositories**.
2. Add `https://github.com/goto-one/ha-calendar-hub-card` with type **Dashboard**.
3. Install **HA Calendar Hub Card** and reload your dashboard if requested.
4. Add **HA Calendar Hub Card** in the dashboard's visual card picker.

The card is offered as a **custom HACS repository**, not in the default catalog. For manual installation, add `ha-calendar-hub-card.js` from a GitHub Release as a dashboard resource.

## Configure

| Tab | Available settings |
| --- | --- |
| **Kalender** | Add/remove any `calendar.*` entity, configure its label, icon, color and event categories. |
| **Müll** | Enable waste types, enter keywords, choose a bundled image, custom image or fallback icon. |
| **Inhalte** | Visible sections, section titles, date ranges, number of events, waste details and bin image scale. |
| **Design** | Auto/Light/Dark, transparency, inner tile appearance, outer frame and shadow. |

The **advanced** view contains optional custom text colors, outer border settings and individual section backgrounds. No extra layout-mode switches are required. The installed version is always shown in the editor.

The timeline automatically fits as many complete square day tiles as the card width allows. You can scroll or use the arrows to reach later days, then select a day without losing the scroll position.

**Configuration change in v0.3.0:** obsolete switches and pixel-level customization keys are no longer supported. Unknown settings are dropped when the visual editor saves the card. Only the current options shown in the editor are supported.

See the [German installation guide](INSTALLATION_DE.md) for a brief walkthrough.

## Development

Node.js 20+ required. Run `npm run check` to lint, build and run regression tests. An optional Chromium test is available using `python3 tools/qa-browser.py` (Playwright and Chromium required). The standalone JS bundle includes all styles and six transparent waste-bin illustrations.

MIT license. This is an independent community project.
