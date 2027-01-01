# QA – v0.4.0

- **57/57 Node.js unit/regression tests passed** (`npm run check`).
- **10/10 locales** rendered and inspected in Chromium (`tools/qa-i18n-browser.py`): `de`, `en`, `fr`, `es`, `it`, `nl`, `pt`, `pl`, `cs`, `sv`.
- Verified translated card headings, today status, weekday labels, all-day events, waste type labels, pickup countdowns and visual editor tabs/design dropdown.
- Verified automatic Home Assistant language switching and manual language override.
- Chromium regression script (`tools/qa-browser.py`) passed: calendar loading, independent status/agenda toggles, layout, light/dark transparency, responsive day widths and scroll preservation.
- No Chromium JavaScript errors observed in these checks.
- Built-in waste images remain embedded in the standalone HACS JavaScript bundle.
- Final rendering in the user's own Home Assistant installation remains to be verified.
