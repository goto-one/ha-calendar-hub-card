# v0.1.0-alpha.7 – Match the Room Temp & Humidity Card appearance

## GitHub Desktop Summary

Match Room Card frame styling and always show editor version

## GitHub Desktop Description

- Port the exact background, border, corner radius and shadow model from Room Temp & Humidity Card v1.5.4.
- Use the original reference shadow (`0 0 5px black`) and 0-pixel default border instead of approximating Home Assistant theme colors.
- Expose background and border colors, independent opacity controls, border width, corner radius and shadow toggle in the visual editor.
- Keep the installed version permanently visible in the editor header on every tab, even when the optional on-card version footer is disabled.
- Migrate previous radius and shadow options while preserving calendar and waste configuration.
- Preserve transparent appointment tiles, waste-bin images and swipeable calendar timeline.
- Verify exact computed-style parity with the genuine Room Temp & Humidity Card v1.5.4 in Chromium.
- Pass all 23 automated regression tests and offline browser checks.
- Update documentation, screenshots and German installation guide.

## Git Bash – tag and push after publishing main

```bash
git tag -a v0.1.0-alpha.7 -m "HA Calendar Hub Card alpha.7"
git push origin v0.1.0-alpha.7
```

The actual user's Home Assistant dashboard remains the final visual acceptance test.
