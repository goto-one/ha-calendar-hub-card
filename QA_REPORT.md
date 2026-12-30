# QA Report – v0.1.0-alpha.7

## Automated tests

`npm run check` – **23/23 Node tests passed**, JavaScript syntax checking and production build successful.

## Direct comparison with the Room Card reference

Source: exact JavaScript `ha-room-temp-humidity-card` v1.5.4, retrieved from the user's saved project artifacts and executed locally. Browser: headless Chromium.

The Room Card and HA Calendar Hub Card were instantiated in **the same Chromium document**. With identical appearance configuration (`#123456` background at 35%, `#aabbcc` border at 70%, width 2px, radius 18px, shadow on), the following computed styles were equal:

- backgroundColor: `rgba(18, 52, 86, 0.35)`
- borderTopWidth: `2px`
- borderTopColor: `rgba(170, 187, 204, 0.7)`
- borderTopStyle: `solid`
- borderRadius: `18px`
- boxShadow: `rgb(0, 0, 0) 0px 0px 5px 0px`

The default appearance also rendered with border width `0px`, shadow `0 0 5px black`, transparent background and radius `12px`, identical to the Room Card defaults.

## Editor and interaction

- The version header displayed `v0.1.0-alpha.7` on all four editor tabs even with `show_version: false`.
- Border opacity slider changed the configuration and preview; manual border width changes applied; shadow toggled between the exact reference shadow and `none`.
- Waste bin graphics loaded; the timeline retained native touch swiping and did not activate a day while swiping.
- No JavaScript page errors in the browser test.

Screenshots: `design/alpha7-room-parity-editor.png`, `design/alpha7-card-purple.png`.

## Still to verify

The user's precise Home Assistant theme/DOM composition was not available in the offline test. The next acceptance step is to compare the new Calendar Hub with the Room Temp & Humidity Card in the actual dashboard.
