# v0.3.1 - QA

- Automated regression tests: **51/51 passed** (`npm run check`).
- Chromium: independently toggled today status and agenda (all four combinations), editor checkbox, dark/light palette, five responsive card widths, scrolling/selection, advanced editor and no JavaScript errors.
- Live Home Assistant test: pending.

```json
{
  "version": "v0.3.1",
  "tabs": [
    "calendars",
    "waste",
    "display",
    "design"
  ],
  "visible_content_controls": 1,
  "today_checkbox": {
    "exists": true,
    "defaultOn": true,
    "turnsOff": true
  },
  "today_status_cases": [
    {
      "status": true,
      "agenda": true,
      "statusVisible": true,
      "agendaVisible": true,
      "hasWaste": true,
      "hasTimeline": true
    },
    {
      "status": false,
      "agenda": true,
      "statusVisible": false,
      "agendaVisible": true,
      "hasWaste": true,
      "hasTimeline": true
    },
    {
      "status": true,
      "agenda": false,
      "statusVisible": true,
      "agendaVisible": false,
      "hasWaste": true,
      "hasTimeline": true
    },
    {
      "status": false,
      "agenda": false,
      "statusVisible": false,
      "agendaVisible": false,
      "hasWaste": true,
      "hasTimeline": true
    }
  ],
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
