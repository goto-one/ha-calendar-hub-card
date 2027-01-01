# v0.4.2 - Code quality and bilingual documentation

Maintenance release based on **v0.4.1, confirmed by the user in a real Home Assistant installation**. No intentional UI, configuration or calendar behavior changes.

- Precompile waste matching terms per calendar data refresh rather than per event.
- Avoid redundant editor `config-changed` messages when values have not changed.
- Add regression tests for waste category precedence, scan opt-out and editor events.
- Expand the English README and German guide into matching, practical instructions with examples and troubleshooting.
- Keep only current screenshots; QA capture filenames now follow the package version.
- Retain 10 languages, the optional waste-in-agenda setting, the light/dark modes, the transparent bins, the room-card border and the stable touch timeline.

**Validation:** 66 Node.js tests, Chromium desktop/editor/mobile-layout smoke test, waste agenda test and all-language test passed. The *v0.4.2 release itself* has not yet been confirmed in a real Home Assistant installation.
