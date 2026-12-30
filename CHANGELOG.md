# Changelog

## 0.1.0-alpha.3 – 2026-12-30

- Add independent title controls and custom text for main title, agenda, waste area and day timeline in the visual editor.
- Remove redundant "Calendar Hub", "upcoming pickups" and "14 days · swipe" hints from the card; hide the version footer by default with an optional visibility switch.
- Allow waste artwork, label, relative countdown and absolute date to be displayed or hidden separately, including artwork-only tiles.
- Add a visual 40–200% waste-image scaling slider. The 100% setting preserves the existing alpha.2 base pixel size and existing `image_size` values.
- Keep selected-day reset accessible if agenda title is hidden.
- Expand automated regression coverage from 8 to 11 tests, and revalidate live editor controls and mobile swipe in Chromium.

## 0.1.0-alpha.2 – 2026-12-30

- Make event rows, date labels, waste tiles and day squares fully transparent by default; add a visual-editor choice for transparent, subtle and theme surface backgrounds.
- Regenerate six original RGBA bin/bag images with a consistent left-facing orientation and pictograms; eliminate artifacts from old background extraction.
- Add native mobile touch swiping and desktop mouse dragging for the horizontal day timeline; hide scrollbars without losing keyboard accessibility or click-to-select behavior.
- Preserve horizontal timeline and waste-strip positions during data refreshes and selection changes.
- Give the day timeline genuinely square tiles and improve the offline demo's mobile layout.

## 0.1.0-alpha.1 – 2026-12-30

- Initial functional HA Calendar Hub Card alpha with calendar merging, a day timeline, waste collection countdowns and a four-tab visual editor.
- Include transparent artwork, custom image upload, offline demo, test suite and custom HACS release workflow.
