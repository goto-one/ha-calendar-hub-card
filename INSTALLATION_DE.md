# HA Calendar Hub Card – Update auf v0.1.0-alpha.9

## Was ist neu?

Die Version konzentriert sich ausschließlich auf die **Proportionen und die Lesbarkeit** der Terminliste und der horizontalen Tagesübersicht.

- **Kompaktere Terminzeilen**: weniger Innenabstand, kleinere Datumsfelder und ruhigere Icons. Standardhöhe rund 46 statt bisher 53 Pixel.
- **Drei Dichtestufen** im grafischen Editor unter **Anzeige → Terminliste → Höhe und Abstände der Terminzeilen**: Kompakt (ca. 40px), Ausgewogen (ca. 46px), Großzügig (ca. 56px).
- **Mehr Kalendertage nebeneinander**: Die bisherigen festen 72px-Kacheln sind jetzt responsive quadratische Felder. Bei etwa 470px Kartenbreite sind standardmäßig **9 statt ungefähr 6 Tage** vollständig sichtbar.
- **Einstellbare Tagesanzahl**: unter **Anzeige → Zeiträume und Anzahl → Tage gleichzeitig sichtbar (Zielwert)**, Werte 6–14. Auf schmalen Dashboards wird die minimale Touchgröße 44px bevorzugt; die anderen Tage bleiben wischbar.
- **Mehrere Ereignisse am Tag**: zwei Symbole oder bei größerer Anzahl ein Symbol und eine zusätzliche Zählmarkierung. Über dem Tagesfeld bleiben die Titel als Tooltip verfügbar.

**Deine bestehende YAML muss nicht geändert werden.** Die neuen Standardwerte greifen automatisch, solange nicht ausdrücklich andere Werte gesetzt werden.

Optional:

```yaml
agenda_density: balanced        # compact / balanced / comfortable
timeline_visible_days: 9       # Zielwert nebeneinander (6–14)
timeline_days: 14              # gesamter wischbarer Zeitraum
```

## Bewusst unverändert

- Die in deinem echten Home Assistant bestätigte **Außenrahmen- und Schattenlogik aus Alpha 7** bleibt exakt erhalten, einschließlich der 0px-Rahmenbreite und `0 0 5px black` Schatten als Standard.
- Die **aktuelle Versionsnummer bleibt auf jedem Tab im grafischen Editor dauerhaft sichtbar**.
- Mülltonnenbilder, Kalenderabfrage, Mustererkennung, Auswahl von Tagen, Transparenz und benutzerdefinierte Bilder bleiben bestehen.

## GitHub und HACS aktualisieren

1. Das vollständige **Alpha-9-Repository-ZIP** entpacken und den Inhalt in dein bestehendes GitHub-Repository kopieren. Die bestehenden `.git`-Daten nicht überschreiben oder löschen.
2. In GitHub Desktop die Änderungen committen (Summary und Description stehen in `RELEASE_NOTES.md`) und auf `main` pushen.
3. Anschließend Git Bash im Repository-Ordner öffnen:

```bash
git tag -a v0.1.0-alpha.9 -m "HA Calendar Hub Card alpha.9"
git push origin v0.1.0-alpha.9
```

4. Den GitHub-Actions-Workflow und das Release-Asset `ha-calendar-hub-card.js` prüfen. Erst ein erfolgreicher Tag-Workflow erstellt das GitHub-Release für HACS.
5. Das Update über das benutzerdefinierte HACS-Dashboard-Repository installieren und Home Assistant bzw. das Dashboard neu laden. Falls die Anzeige noch wie Alpha 8 aussieht, Browsercache kontrollieren.
6. Den grafischen Editor öffnen und die Versionsnummer **v0.1.0-alpha.9** prüfen.

## Tests

- `npm run check`: **28/28 Tests erfolgreich**, inklusive Syntaxkontrolle und Build.
- Offline-Chromium: 470px breite Card → 9 vollständige quadratische Tage, rund 46px hohe Terminzeilen; alle Editor-Dichtestufen und sichtbarere Tagesanzahl reagieren sofort.
- Mobilansicht (390px Viewport): Tagesquadrate bleiben mindestens 44px breit, kein horizontales Dokument-Overflow, simuliertes Fingerwischen funktioniert ohne versehentliche Tagesauswahl.
- Raumkarten-Rahmen und Schatten unverändert: 0px echter Rahmen, 12px Radius, `0 0 5px black`.
- Ein praktischer Test der neuen Alpha 9 in deinem Home Assistant steht noch aus.
