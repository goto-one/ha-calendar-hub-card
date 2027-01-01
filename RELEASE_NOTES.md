# Release v0.1.0-beta.2

**GitHub Desktop – Summary**

Simplify visual editor and replace historical documentation with a concise guide

**GitHub Desktop – Description**

- Show commonly used calendar, waste, content, layout, and appearance options by default.
- Add an editor-only toggle for advanced typography, per-section colors, border, and shadow settings.
- Keep all existing YAML configuration keys and graphical capabilities available in advanced mode.
- Preserve independent Auto/Light/Dark palette selection and transparent backgrounds.
- Retain borderless agenda date separators, waste graphics, and stable touch timeline navigation.
- Keep the installed version permanently visible in every editor tab.
- Make layout and design resets restore all relevant values without removing calendars or waste definitions.
- Reduce the README to installation, editor usage, and essential troubleshooting guidance.
- Remove obsolete screenshots, duplicated manuals, and legacy browser QA scripts from the repository.
- Add regression tests for the simplified editor and backward compatibility.

**Publish after committing and pushing `main`:**

```bash
git tag -a v0.1.0-beta.2 -m "HA Calendar Hub Card beta.2"
git push origin v0.1.0-beta.2
```

GitHub Actions runs checks and publishes `ha-calendar-hub-card.js` to the release.
