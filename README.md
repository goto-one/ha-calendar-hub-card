# HA Calendar Hub Card

A configurable Home Assistant dashboard card for **events, waste collection and a swipeable day timeline**, including a visual editor and **10 interface languages**.

## Light and dark appearance

| Dark | Light |
| :---: | :---: |
| ![Dark calendar card](design/beta2-dark.png) | ![Light calendar card](design/beta2-light.png) |

*Screenshots use sample events.* Auto appearance follows Home Assistant. Background opacity, inner surfaces and borders are independent of light/dark mode.

## Installation

1. Open **HACS → Custom repositories**.
2. Add `https://github.com/goto-one/ha-calendar-hub-card` with type **Dashboard**.
3. Install **HA Calendar Hub Card** and reload your dashboard if requested.
4. Add **HA Calendar Hub Card** using the visual card picker.

The card is available through a **custom HACS repository**, not the default catalog. For manual installation, add `ha-calendar-hub-card.js` from the release as a dashboard resource.

## Languages

The card and its visual editor support **German, English, French, Spanish, Italian, Dutch, Portuguese, Polish, Czech and Swedish**.

**Design → Language** defaults to **Automatic** and follows the language selected in Home Assistant. You can override this individually for the card without changing the HA language or appearance.

```yaml
language: auto       # or: de, en, fr, es, it, nl, pt, pl, cs, sv
```

Event titles, calendar display names, custom waste labels and detection keywords remain user-defined; the card does not automatically translate external calendar data. Built-in waste labels, date formats, status text, countdowns and editor controls are localized. Unsupported HA languages fall back to English.

| English | Français |
| :---: | :---: |
| ![English calendar UI](design/v0.4.0-en.png) | ![French calendar UI](design/v0.4.0-fr.png) |

## Configure

| Tab | What you can change |
| --- | --- |
| **Calendars** | Add/remove any `calendar.*` entity, configure its label, icon, color and event categories. |
| **Waste** | Add waste types and detection keywords, choose a bundled image, custom image or fallback icon. |
| **Content** | Show/hide today's status, agenda, waste or timeline; configure titles, ranges, waste details and bin image scale. |
| **Design** | Language, auto/light/dark appearance, transparency, inner tiles, border and shadow. |

Advanced settings offer optional text colors, outer border and per-section backgrounds. The installed version is always shown in the editor.

The timeline automatically fits as many complete square day tiles as the card width allows. Scroll or use the arrows to reach later days, then select a day without losing the scroll position.

See the [German installation guide](INSTALLATION_DE.md) for a brief walkthrough.

## Development

Node.js 20+ required. Run `npm run check` to lint, build and test. Optional Chromium tests: `python3 tools/qa-browser.py` and `python3 tools/qa-i18n-browser.py` (Playwright and Chromium required). Translations live in `src/i18n.js`.

The standalone JavaScript bundle includes all styles and six transparent waste-bin illustrations. MIT license. Independent community project.
