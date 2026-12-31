# Development and code conventions

These conventions apply to **HA Calendar Hub Card**, especially when adding features without disrupting the last Home Assistant-tested version.

## Architecture

- `src/core.js`: pure configuration normalization, validation, calendar event processing and reusable helpers. Keep it independent of the DOM.
- `src/theme.js`: full light/dark palettes and theme resolution, independent of HA for explicit modes. Auto must continue to preserve legacy Room-style appearance.
- `src/card.js`: read-only Lovelace card UI, event visualization, gesture handling and per-card lifecycle. The card does not modify HA calendar entities.
- `src/editor.js`: the visual configuration editor, including calendar selection and waste image uploads. A user must not need YAML to configure a feature.
- `src/styles/card.css` and `src/styles/editor.css`: readable stylesheets, kept out of JavaScript source files.
- `src/main.js`: registration of custom elements and the Home Assistant card picker metadata.
- `tools/build.mjs`: deterministic, dependency-free single-file bundling. It embeds both stylesheets and all six transparent waste images in `ha-calendar-hub-card.js`. The version comes from `package.json`.
- `tests/`: Node regression tests. `tools/qa-browser.py` provides optional local Chromium UI smoke tests using sample events; it is **not** a substitute for testing in Home Assistant.

Do not change the established configuration keys without a migration strategy. Old dashboard configurations must keep working. If an option is added, update `DEFAULT_CONFIG`, `normalizeConfig()`, the visual editor, the render path, tests, and documentation together. New appearance modes must not change previously installed Auto/transparent styling.

## JavaScript and CSS style

- Use **2 spaces**, single-quoted JavaScript strings, semicolons, `const` unless reassignment is needed, and `camelCase` for helper functions/variables. Existing HA/Lovelace configuration keys remain in `snake_case` for compatibility.
- Prefer named methods, early returns and short, purpose-specific functions over nested ternaries or very long one-liners.
- Clearly separate state/data logic from view rendering and editor UI. Avoid adding runtime dependencies for a simple card.
- Keep styles in the `.css` source files. Honor the HA theme and continue supporting fully transparent inner surfaces.
- Escape all user/calendar text before inserting it into HTML with `esc()`. Validate colors with `safeColor()` and image paths with `safeImgUrl()` before using them in dynamic CSS or markup.
- Handle unavailable calendars and faulty user images without crashing the entire card. Revoke temporary blob URLs after reading uploaded images.
- Maintain a compact single JS build compatible with HACS custom Dashboard repositories.
- Comment **why** an implementation needs special handling (e.g. all-day end dates, gesture click suppression), not what each obvious statement does.

## Checks before each release

1. Run `npm run check`: syntax checks, build and the complete Node test suite.
2. If the editor, rendering or interaction changed, also run `python3 tools/qa-browser.py` where Python Playwright and Chromium are available; review its screenshots.
3. Test the previous user configuration unchanged, including title visibility, waste icons, transparent surfaces and the 40–200% image control.
4. Review the resulting `ha-calendar-hub-card.js`; it must embed the style and artwork, so the user only needs the release JS.
5. Update README, Changelog, QA report and `RELEASE_NOTES.md`. Publish the tag only when verification passes.

## Release package

Each release should provide: full project ZIP; built JS file; English GitHub Desktop Summary and Description; Git Bash instructions for commit, tag and push. The repository is intended for optional HACS custom installation, not mandatory official catalog listing.
