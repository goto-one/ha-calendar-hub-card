# QA Report – v0.1.0-alpha.5

- `npm run check`: **18/18 automated Node tests passed**, syntax checks passed, self-contained JavaScript built.
- New tests check fallback/default/card outer border, custom/no-border modes and unchanged-render DOM reuse.
- The root card container opts out of browser scroll anchoring; `hass` state updates no longer automatically trigger a full DOM rebuild.
- A live Chromium smoke test was attempted, but the sandbox blocked both local file and local HTTP pages (`ERR_BLOCKED_BY_ADMINISTRATOR`). **No browser smoke-test success is claimed for this release.**
- Home Assistant runtime test and confirmation of the vertical scroll-jump fix are still outstanding.
- Existing YAML settings and alpha.4 waste tile border options remain valid.
