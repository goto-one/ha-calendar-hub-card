# QA report - v0.4.2

## Verification scope

- **Live baseline:** v0.4.1 was confirmed working by the user in a real Home Assistant system. The v0.4.2 maintenance package is verified offline; its live deployment is not yet confirmed.
- **Automated regression suite:** **66 / 66 tests passed** via `npm run check` (syntax validation, deterministic dependency-free build, test suite).
- **Waste matching:** Compiled matchers preserve longest-keyword priority, disabled types and per-calendar waste detection; waste-in-agenda remains opt-in.
- **Editor:** Repeated updates of an identical value no longer dispatch duplicate `config-changed` events; optional display settings and current editor version remain available.
- **Chromium full smoke (`tools/qa-browser.py`):** Passed (all 4 editor tabs, transparency in Auto/Light/Dark, content visibility, day widths at 320/390/450/540/750px, later-day selection with unchanged scroll position). **0 JavaScript page errors**.
- **Chromium i18n smoke (`tools/qa-i18n-browser.py`):** Passed (all 10 languages, automatic Home Assistant language, manual override). **0 JavaScript page errors**.
- **Chromium waste-agenda smoke (`tools/qa-waste-agenda-browser.py`):** Passed (opt-in toggle, waste tiles, event list, today's status, day scrolling, translated labels). **0 JavaScript page errors**.
- **Packaging:** Root and `dist/` JavaScript bundles are byte-identical; six original transparent waste PNGs embedded. Bilingual documentation uses valid relative image links.

## Coding guidelines reviewed

- Source separated into small, purpose-specific modules; styles in `src/styles/`.
- No new third-party dependencies and no extra runtime assets.
- Input configuration normalization and escaped/safe HTML rendering retained.
- Home Assistant light/dark palette independent from transparency; outer Room-Card shadow unchanged.
- Stable horizontal timeline DOM / scroll preservation unaffected.
- No unnecessary new editor option or migration compatibility layer.
- Version continuously shown on every editor tab.

**Result:** Maintenance changes only; full project behavior should be checked once more in the real HA dashboard after installing v0.4.2.
