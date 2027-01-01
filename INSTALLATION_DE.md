# HA Calendar Hub Card — v0.1.0-beta.1

## Erste Beta: Was ist neu?

Die erste Beta basiert auf der funktionierenden Alpha 17. Es werden nur die beiden besprochenen Oberflächenpunkte geändert:

1. **Design → Darstellungsmodus:** Auto, Hell und Dunkel stehen jetzt in einem platzsparenden Dropdown statt in drei großen Buttons. Die Farbpalette und der automatische Wechsel nach `hass.themes.darkMode` funktionieren unverändert wie bei der Heating Topology Card. Hintergrund, Deckkraft, Rahmen und Schatten bleiben davon unabhängig.
2. **Layout → Terminzeilen → Datumsdarstellung:** Standardmäßig gibt es keinen inneren Datumsrahmen mehr. Stattdessen trennt eine kurze, dezente vertikale Linie das Datum vom Ereignis. Wer das alte Design zurückhaben möchte, wählt **Datumsfeld mit Rahmen (bisher)**.

Die Terminzeilen bleiben gleich hoch und behalten die vereinbarten Schriftgrößen. Mülltonnen, Kalender, Touch-Wischen, Pfeile und die stabile Scrollposition bleiben unverändert. **Deine aktuelle YAML muss nicht angepasst werden.**

Optional:

```yaml
theme_mode: auto                 # auto | light | dark
agenda_date_style: separator    # separator | boxed
```

## GitHub und HACS aktualisieren

1. Das komplette Repository-ZIP `ha-calendar-hub-card-v0.1.0-beta.1.zip` entpacken.
2. **Den Inhalt**, nicht einen zusätzlichen Unterordner, in das vorhandene lokale Repository `goto-one/ha-calendar-hub-card` übernehmen. Den vorhandenen `.git`-Ordner nicht löschen.
3. GitHub Desktop: mit englischer Summary und Description aus `RELEASE_NOTES.md` committen und auf `main` pushen.
4. Im Repository-Ordner mit Git Bash:

```bash
git tag -a v0.1.0-beta.1 -m "HA Calendar Hub Card beta.1"
git push origin v0.1.0-beta.1
```

5. In GitHub Actions auf den erfolgreichen Build warten und im GitHub-Release das Asset `ha-calendar-hub-card.js` prüfen.
6. In Home Assistant im benutzerdefinierten HACS-Dashboard-Repository aktualisieren. Bei Bedarf Browser-/Frontend-Ressourcen neu laden.
7. Im grafischen Editor muss in **allen fünf Reitern** `v0.1.0-beta.1` dauerhaft sichtbar sein.

Es ist keine Aufnahme in den offiziellen HACS-Standardkatalog erforderlich.

## Tests

- `npm run check`: **59/59 automatisierte Tests** einschließlich Syntaxprüfung und selbstenthaltendem HACS-Build.
- `python3 tools/qa-browser-beta1.py`: Chromium-Prüfung mit der tatsächlich ausgelieferten JavaScript-Datei. Geprüft: rahmenloses Datum mit Trennlinie, alternativ alter Rahmen, Auto/Hell/Dunkel-Dropdown mit Live-Aktualisierung, Außenrahmen, unveränderte Scrollposition bei späterer Tagesauswahl sowie schmale Mobilansicht.
- Bilder: `design/beta1-before-after.png`, `design/beta1-agenda-separator.png`, `design/beta1-editor-theme-dropdown.png` und `design/beta1-mobile.png`.

**Hinweis:** Diese Beta wurde hier offline geprüft. Der Test in der echten Home-Assistant-Installation steht noch aus.
