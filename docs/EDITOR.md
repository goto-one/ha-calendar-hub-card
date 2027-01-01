# Visual editor — beta.1

The Lovelace editor is grouped into five tabs: **Calendars**, **Waste**, **Content**, **Layout**, and **Design** (the current editor labels are in German). Long sections and individual calendar/waste entries can be expanded only when needed. The installed version is always visible in the editor header.

- **Calendars:** Add any `calendar.*` entity, set its name/icon/color, choose agenda/timeline/waste matching.
- **Waste:** Configure names, event title keywords, original transparent PNG artwork, uploaded pictures, URLs, and fallback MDI icons.
- **Content:** Select visible areas and labels, date windows, pickup counts and refresh behavior.
- **Layout:** Adjust the density of agenda rows, day/weekday typography, icon sizes, waste bin size, spacing and border radii. Set **Datumsdarstellung** to *Ohne Rahmen · vertikale Trennlinie* (default) or *Datumsfeld mit Rahmen (bisher)*.
- **Design:** Choose Auto/Light/Dark using a compact dropdown, following Heating Topology Card. Auto follows `hass.themes.darkMode`; Light/Dark only change palette, not transparency. Independent agenda/waste/timeline surfaces have an opt-in color/opacity editor. Optional text/accent colors and detailed shadow controls are also available. Original Room-style outer-border defaults remain unchanged.

For exact keys and validation ranges see [`CONFIGURATION_DE.md`](CONFIGURATION_DE.md). No YAML edits are required after upgrading from alpha.15. Auto mode follows the actual Home Assistant color mode, with the original transparent background and border/shadow settings preserved. The theme no longer adds a glass background automatically.

## First beta additions

`agenda_date_style: separator` is the new default, without the nested date border. `boxed` preserves the old appearance. The appearance selector uses a single ordinary `<select>` control instead of wide mode buttons. Neither change requires editing YAML; existing calendars and waste rules remain intact.
