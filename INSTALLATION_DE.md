# HA Calendar Hub Card — v0.1.0-alpha.16

## Neues in Alpha 16

Die bisherige, funktionierende Alpha-15-Darstellung bleibt erhalten, wenn **Design → Auto** und **Hintergrund → Automatisch** gewählt sind. Das bedeutet weiterhin transparente Flächen, deinen bisherigen Kartenrahmen, die Tonnenbilder sowie die sanften, transparenten Pfeile.

Neue Funktionen:

- **Auto / Hell / Dunkel** im Reiter **Design**. Die beiden festen Modi besitzen eigenständige Farbpaletten mit abgestimmtem Text, Zusatztext, Linien, Akzenten, Statusfarben, Flächen und Schatten. Das Theme der übrigen Home-Assistant-Karten wird nicht geändert.
- **Hintergrundvarianten:** Automatisch, halbtransparentes Glas, deckend, transparent, eigene Farbe/Deckkraft. Bei festem Hell/Dunkel-Modus liefert *Automatisch* zunächst ein gut lesbares Glas-Preset. Im Modus Auto gelten die bisherigen Hintergrundwerte.
- **Individuelle Farben:** Haupttext, Zusatztext, Akzent und Linien können unabhängig angepasst werden. Bei erstmaliger Aktivierung beginnen die Farbfelder mit den Farben der aktuell gewählten Palette.
- **Übersichtlicher Editor:** Kalender, Müll, Inhalte, Layout, Design. Die vielen Einstellungen sind aufklappbar gruppiert; Kalender und Abfallarten lassen sich separat öffnen.
- **Größen und Abstände:** Hauptüberschrift, Termintitel, Zusatztexte, Datumszahlen, Wochentage, Tages-Icons, Müllbeschriftungen, Innenabstand, Abschnittsabstand, Terminabstand, Eckenradien und Mindestbreite der Müllkacheln sind einzeln einstellbar. Hierfür können Standardwerte wiederhergestellt werden.
- **Versionsanzeige:** Im grafischen Editor auf jedem Reiter immer sichtbar.

## Update über GitHub Desktop und HACS

1. Das komplette Repository-ZIP `ha-calendar-hub-card-v0.1.0-alpha.16.zip` entpacken.
2. **Nur den Inhalt** in dein bestehendes GitHub-Repository `goto-one/ha-calendar-hub-card` übernehmen. Den vorhandenen `.git`-Ordner auf keinen Fall löschen.
3. GitHub Desktop öffnen, Änderungen mit der englischen Summary und Description aus `RELEASE_NOTES.md` committen und nach `main` pushen.
4. In Git Bash im Repository-Ordner ausführen:

```bash
git tag -a v0.1.0-alpha.16 -m "HA Calendar Hub Card alpha.16"
git push origin v0.1.0-alpha.16
```

5. In GitHub Actions den erfolgreichen Build prüfen; im GitHub-Release muss das Asset `ha-calendar-hub-card.js` vorhanden sein.
6. In Home Assistant das Update der bestehenden benutzerdefinierten HACS-Dashboard-Card installieren.
7. Dashboard neu laden. Im Editor muss **v0.1.0-alpha.16** stehen.

## Einstellungen für dein bisheriges lila Dashboard

Du brauchst deine bisherige YAML **nicht zu verändern**. Folgendes ist das empfohlene Vorgehen:

- **Design → Auto** lassen, damit deine vorhandenen Home-Assistant-Farben verwendet werden.
- **Oberfläche → Automatisch** lassen, damit deine vorhandenen `background_color`-/`background_opacity`-Werte erhalten bleiben.
- **Inhalte, Layout und Müllgrafiken** bleiben beim Update unangetastet.

Wenn du ausprobieren möchtest, wie die neue helle oder dunkle Card aussieht, kannst du im Editor unter **Design → Darstellungsmodus** auf Hell oder Dunkel klicken. Die Änderung ist nur für diese Karte und wird in der Live-Vorschau angezeigt. Du kannst jederzeit wieder Auto wählen.

### Optionale YAML-Beispiele

Helles, leicht transparentes Design:

```yaml
theme_mode: light
theme_surface: glass
surface_style: subtle
```

Dunkles, deckendes Design:

```yaml
theme_mode: dark
theme_surface: solid
surface_style: transparent
```

Herkömmliche HA-Darstellung mit transparentem Hintergrund:

```yaml
theme_mode: auto
theme_surface: auto
background_color: '#000000'
background_opacity: 0
border_color: '#ffffff'
border_opacity: 100
border_width: 0
border_radius: 14
show_shadow: true
```

Hinweis: Im *festen* Hell- oder Dunkelmodus führt `theme_surface: transparent` zu transparenten Hintergründen. Für die Lesbarkeit auf stark kontrastierenden Dashboard-Farben sind `glass` oder `solid` die besseren Ausgangspunkte.

Die übrige YAML mit Kalenderentitäten, Müll-Arten, Laufzeiten und Tagesleiste bleibt dabei bestehen. Eine vollständige Übersicht findest du in `docs/CONFIGURATION_DE.md`.

## Qualitätsprüfung

- `npm run check`: **49/49** Node-Tests erfolgreich, einschließlich Syntaxprüfung und automatischem HACS-Build.
- `python3 tools/qa-browser-alpha16.py`: Erfolgreiche Offline-Chromium-Prüfung mit eigenständiger JS-Datei. Geprüft: Auto/Light/Dark, Kontraste, benutzerdefinierte Farben, Editor-Schalter, Layoutgrößen, dynamischer HA-Theme-Wechsel, stabile Scrollposition und Mobilansicht. Keine JavaScript-Laufzeitfehler.
- Screenshots befinden sich im Ordner `design/` (`alpha16-auto-purple.png`, `alpha16-light.png`, `alpha16-dark.png`, `alpha16-editor-theme.png` usw.).

**Wichtig:** Das ist der geprüfte Offline-Stand. Ein Praxistest der Alpha 16 in deinem Home Assistant steht noch aus.
