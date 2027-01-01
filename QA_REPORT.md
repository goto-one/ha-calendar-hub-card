# v0.3.0 - QA

- Automated regression tests: **45/45 passed** (`npm run check`).
- Chromium: four-tab editor, explicit dark/light palette, transparent background, five responsive card widths, scrolling/selection, advanced-mode behavior and JS error check passed.
- Removal of legacy settings is intentional; no compatibility or migrations.
- Live Home Assistant test: pending.

```json
{
  "version": "v0.3.0",
  "tabs": [
    "calendars",
    "waste",
    "display",
    "design"
  ],
  "visible_content_controls": 1,
  "theme_dropdown": 3,
  "theme_light": {
    "className": "hub-light   tiles-transparent",
    "background": "rgba(0, 0, 0, 0)",
    "shadow": "rgb(0, 0, 0) 0px 0px 5px 0px"
  },
  "theme_dark": {
    "className": "hub-dark   tiles-transparent",
    "background": "rgba(0, 0, 0, 0)",
    "shadow": "rgb(0, 0, 0) 0px 0px 5px 0px"
  },
  "responsive_widths": {
    "320": {
      "dayWidth": 52.5,
      "visibleCapacity": 3,
      "hasNav": true,
      "stripWidth": 224,
      "scrollWidth": 789
    },
    "390": {
      "dayWidth": 55.1875,
      "visibleCapacity": 4,
      "hasNav": true,
      "stripWidth": 294,
      "scrollWidth": 827
    },
    "450": {
      "dayWidth": 46.84375,
      "visibleCapacity": 6,
      "hasNav": true,
      "stripWidth": 354,
      "scrollWidth": 710
    },
    "540": {
      "dayWidth": 51.75,
      "visibleCapacity": 7,
      "hasNav": true,
      "stripWidth": 444,
      "scrollWidth": 779
    },
    "750": {
      "dayWidth": 47.703125,
      "visibleCapacity": 13,
      "hasNav": false,
      "stripWidth": 722,
      "scrollWidth": 722
    }
  },
  "date_selection_preserves_scroll": {
    "before": 204,
    "after": 204,
    "selected": "2027-01-11",
    "day": "2027-01-11",
    "sameNode": true
  },
  "advanced_editor": {
    "enabled": true,
    "hasFrameWidth": true,
    "unchanged": true
  },
  "page_errors": []
}
```
