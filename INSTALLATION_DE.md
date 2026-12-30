# HA Calendar Hub Card – Update auf v0.1.0-alpha.10

## Was ist neu?

Auf Grundlage des Screenshots vom tatsächlichen Haupt-Dashboard wurden die Schriftgrößen der **Alpha 9** ausgewogen nachjustiert. Die vorherigen Termintexte waren zu klein, die frühere Tagesleiste dagegen zu grob.

- **Terminzeilen – Standard „Ausgewogen“:** Mindesthöhe 52px, Datum links 46 × 46px, Titel 15px und Zusatztext 12,5px. Die Symbole und Zwischenräume sind auf die größere Typografie abgestimmt.
- **Dichtestufen:** „Kompakt“ ungefähr 44px, „Ausgewogen“ 52px (Standard), „Großzügig“ 60px.
- **Horizontale Tagesleiste:** Bei ungefähr 450px Kartenbreite standardmäßig acht vollständige, quadratische Tageskacheln mit etwa 49 × 49px. Datumszahl 18px, Wochentag 11px, Ereignisicons 14px.
- **Kleine Ansichten:** Mindestens 44px breite Touchfelder. In schmalen Tageskacheln reduziert sich nur die Schriftgröße, damit die Zellen quadratisch bleiben.
- **Unverändert:** Die bereits bestätigte Rahmen- und Schattenlogik der Room Temp & Humidity Card, transparente Flächen, Müllbilder, Touch-Wischen, Kalenderlogik und Versionsnummer im Editor.

## Einstellungen in deinem bestehenden Home Assistant

Die bisherige YAML bleibt gültig. **Wichtig:** Wenn in deiner gespeicherten Konfiguration ausdrücklich `timeline_visible_days: 9` steht, bleibt das absichtlich bei neun Tagen. Um die neue Empfehlung zu übernehmen, ändere im grafischen Editor die Option **Anzeige → Zeiträume und Anzahl → Tage gleichzeitig sichtbar** auf **8**. Das gilt auch, wenn der Editor die bisherige 9 beim Speichern automatisch in die YAML geschrieben hat.

Empfohlene Werte:

```yaml
agenda_density: balanced         # compact / balanced / comfortable
timeline_visible_days: 8         # Ziel: acht Tage, 6–14 möglich
timeline_days: 14                # gesamte wischbare Tagesvorschau
```

Die übrige Konfiguration einschließlich `background_color`, `background_opacity`, `border_width`, `border_radius` und `show_shadow` **nicht ändern**.

## GitHub und HACS aktualisieren

1. Das vollständige **Alpha-10-Repository-ZIP** entpacken und den Inhalt in dein bestehendes GitHub-Repository kopieren. Die vorhandenen `.git`-Daten nicht löschen oder überschreiben.
2. In GitHub Desktop mit der Summary und Description aus `RELEASE_NOTES.md` committen und nach `main` pushen.
3. Git Bash im Repository-Ordner öffnen:

```bash
git tag -a v0.1.0-alpha.10 -m "HA Calendar Hub Card alpha.10"
git push origin v0.1.0-alpha.10
```

4. Den erfolgreichen GitHub-Actions-Workflow und das Release-Asset `ha-calendar-hub-card.js` prüfen.
5. Über das bestehende benutzerdefinierte HACS-Dashboard-Repository aktualisieren. Gegebenenfalls die Browser-/Frontend-Ressourcen neu laden.
6. Den grafischen Editor öffnen und die Versionsnummer **v0.1.0-alpha.10** kontrollieren. Diese muss auf jedem Editor-Tab sichtbar sein.
7. Optional `timeline_visible_days: 8` auswählen und die neue Darstellung neben deinen anderen Karten prüfen.

## Tests

- `npm run check`: **30/30** automatisierte Tests, Syntaxprüfung und Bundle-Build erfolgreich.
- Offline-Chromium (450px breite Karte): **8 komplette Tage mit je 49 × 49px**, ausgeglichene Terminzeilen mit 52px Höhe; drei Dichtestufen messbar 44 / 52 / 60px.
- 390px Touch-Viewport: Tagesfelder mindestens 44px, horizontaler Fingerwisch erfolgreich, keine versehentliche Tagesauswahl und kein horizontales Dokument-Overflow.
- Die Room-Card-Rahmeneinstellungen bleiben unverändert: 0px Border und `0 0 5px black` als Standard-Schatten.
- Der Praxistest der **Alpha 10** in deiner echten Home-Assistant-Installation steht noch aus.
