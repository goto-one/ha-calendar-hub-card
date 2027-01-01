# Changelog

## v0.4.0 – 2027-01-01

- Add 10 European languages and automatic Home Assistant language detection.
- Add a compact manual language dropdown to the Design tab.
- Translate the entire card and graphical editor, including dates, waste countdowns and accessibility labels.
- Keep user calendar data and design settings untouched.

## v0.3.1 - Optional today status

- Add an independent show/hide setting for the top today-status field in **Inhalte > Sichtbare Bereiche**.
- Keep the existing default (status visible) and all card styling unchanged.
- Allow status-only and agenda-only layouts, without affecting waste collection or the timeline.
- Add focused component and editor regression tests.

## v0.3.0 – Simplified configuration (breaking cleanup)

- Replace the five-tab editor with four concise tabs: Calendars, Waste, Content and Design.
- Fix the agenda's subtle date separator and balanced typography as the only layout; remove boxed date and density selectors.
- Keep navigation arrows adaptive, remove their manual switch and the extra compact mode.
- Remove footer-version and right-hand event-bar options; the editor always displays the installed version.
- Remove obsolete per-pixel typography, shadow geometry and decorative border-mode controls.
- Retain useful options for calendars, waste matching, section titles, event ranges, bin image scaling, Auto/Light/Dark, opacity, outer frame and section background colors.
- Drop unsupported YAML keys instead of migrating them. Existing settings need not be preserved by this release.
- Retain responsive square timeline tiles, stable date selection and six bundled transparent waste graphics.
- Replace historical migration checks with focused regression tests and a Chromium smoke suite.

Previous versions: [GitHub Releases](https://github.com/goto-one/ha-calendar-hub-card/releases).
