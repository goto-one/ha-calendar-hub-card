# HA Calendar Hub Card - Update auf v0.1.0-alpha.12

## Was ist neu?

**Alpha 12** nimmt ausschließlich einen gezielten Feinschliff der Datumsziffern vor.

- **Termine links:** 14px statt 14,5px, Schriftstärke 400 statt 600, leicht reduzierte Helligkeit (88 %).
- **Tagesleiste unten:** 16px statt 17px, Schriftstärke 400 statt 600, ebenfalls 88 % Deckkraft.
- Bei besonders schmalen Tageskacheln: 15px statt 15,5px.
- Wochentage, Eventtitel und Zusatztexte, Kachelgrößen, Abstände, acht sichtbare Tage, Mülltonnen und die bestätigte Room-Card-Rahmenlogik bleiben **unverändert**.
- Die Versionsnummer **v0.1.0-alpha.12** ist dauerhaft im grafischen Editor zu sehen, auf jedem Reiter.

## Bestehende Konfiguration

Es ist **keine YAML-Änderung erforderlich**. Vorhandene Kalender, Müllregeln und Designwerte bleiben erhalten.

Wenn `timeline_visible_days: 9` bereits explizit gespeichert ist, bleibt dieser Wert bestehen. Für die abgestimmte Darstellung mit acht Feldern im Editor **Anzeige > Tage gleichzeitig sichtbar = 8** einstellen.

## Update per GitHub und HACS

1. Das komplette Alpha-12-Repository-ZIP entpacken und in dein bestehendes GitHub-Repository übernehmen; `.git` nicht löschen.
2. In GitHub Desktop mit der Summary und Description aus `RELEASE_NOTES.md` committen und nach `main` pushen.
3. Git Bash im Repository-Ordner ausführen:

```bash
git tag -a v0.1.0-alpha.12 -m "HA Calendar Hub Card alpha.12"
git push origin v0.1.0-alpha.12
```

4. Den GitHub-Actions-Lauf und das Release-Asset `ha-calendar-hub-card.js` prüfen.
5. In HACS die neue Version installieren; bei Bedarf Dashboard-Ressourcen/Browser aktualisieren.
6. Im grafischen Editor auf die feste Versionsanzeige **v0.1.0-alpha.12** achten.

## Tests

`npm run check` für Syntax, Build und Node-Tests. Der Offline-Browser-Test läuft mit `python tools/qa-browser-alpha12.py` und erzeugt Screenshots unter `design/`.

Der Browser-Test verwendet Demo-Ereignisse. Die neue Version muss noch in Home Assistant praktisch bestätigt werden.
