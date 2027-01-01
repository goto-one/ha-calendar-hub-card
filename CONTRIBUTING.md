# Development conventions

These rules apply to the Home Assistant Calendar Hub Card source and releases.

1. **Small modules and clear responsibilities.** `core.js` holds pure configuration/event helpers, `card.js` renders the card, `editor.js` owns the visual editor, `theme.js` owns appearance, and `i18n.js` owns translations. Keep CSS in `src/styles/`.
2. **Readable English code.** Prefer clear identifiers, focused helper functions and short comments explaining non-obvious decisions; keep 2-space indentation and LF endings as specified in `.editorconfig`.
3. **No runtime dependencies.** `npm run build` embeds styles and six original PNG illustrations into the one distributed `ha-calendar-hub-card.js`; keep `dist/` and the root JS identical.
4. **Avoid redundant work.** Normalize/compile repeated inputs once per calendar fetch, do not emit duplicate editor changes for identical values, and do not recreate unchanged Shadow DOM.
5. **Protect user data.** Normalize configuration, escape HTML/attribute values, validate colors and user-selected image URLs, and avoid sending calendar events to external services.
6. **Preserve the proven UI contracts.** Auto theme follows `hass.themes.darkMode` without changing opacity; retain Room Temp & Humidity Card frame/shadow behavior. Keep the swipeable timeline scroll position stable and its arrows adaptive.
7. **Simple editor over option proliferation.** Add only genuinely useful controls. Previously removed YAML fields are intentionally not migrated. The installed version must always appear in every editor tab.
8. **Ten languages and two documentation languages.** Maintain all existing UI translations when adding text; update `README.md` (English) and `INSTALLATION_DE.md` (German) together when behavior changes.
9. **Test and release deliberately.** Use `npm run check` plus Chromium smoke tests where available. Always compare maintenance work against the last real-HA-confirmed baseline, and do not claim new releases have been live-tested until they have.
