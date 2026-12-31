# Visual editor — alpha.16

The Lovelace editor is grouped into five tabs: **Calendars**, **Waste**, **Content**, **Layout**, and **Design** (the current editor labels are in German). Long sections and individual calendar/waste entries can be expanded only when needed. The installed version is always visible in the editor header.

- **Calendars:** Add any `calendar.*` entity, set its name/icon/color, choose agenda/timeline/waste matching.
- **Waste:** Configure names, event title keywords, original transparent PNG artwork, uploaded pictures, URLs, and fallback MDI icons.
- **Content:** Select visible areas and labels, date windows, pickup counts and refresh behavior.
- **Layout:** Adjust the density of agenda rows, day/weekday typography, icon sizes, waste bin size, spacing and border radii.
- **Design:** Select Auto/Light/Dark and the surface transparency style. Optional custom text, secondary, accent and divider colors complement the full light/dark palette. Legacy Room-style border and shadow options are preserved.

For exact keys and validation ranges see [`CONFIGURATION_DE.md`](CONFIGURATION_DE.md). No YAML edits are required after upgrading from alpha.15. Auto mode intentionally preserves the prior default appearance and should be the first choice on custom transparent dashboards.
