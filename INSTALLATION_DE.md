# HA Calendar Hub Card – Update auf v0.1.0-alpha.14

## Was ist neu?

Die Pfeile der Tagesleiste liegen jetzt **in eigenen 30px breiten Seitenfeldern**, statt Tageskacheln zu überlagern. In einem Dashboard mit ca. 450px Kartenbreite erscheinen mit eingeschalteten Pfeilen **sieben vollständig sichtbare Tage**. Das entspricht einem Tag weniger als bisher, damit die Pfeile links und rechts dauerhaft Platz haben.

- **Leichter 3D-Effekt:** zum Home-Assistant-Theme passende, leicht erhabene Pfeiltasten mit dezentem Verlauf und Schatten. Keine großen oder grellen Buttons.
- **Nur verfügbare Richtungen:** Zu Beginn nur der rechte Pfeil, später bei Bedarf beide; am rechten Ende nur der linke. Die unsichtbare Taste behält ihren Platz, damit die Tage nicht hin- und herspringen.
- **Ohne Pfeile:** Wenn alle Tage hineinpassen oder `timeline_show_arrows: false` gewählt wird, nutzt die Tagesleiste wieder die volle Breite.
- **Stabile Bedienung:** Touch-Wischen, Mausziehen, Pfeilnavigation und die Auswahl späterer Tage behalten ihre Funktion. Die Scrollposition springt nach der Tagesauswahl nicht zurück.
- **Unverändert:** Termintexte und Zahlentypografie aus Alpha 12, Mülltonnenbilder, Kalenderabfrage sowie der bestätigte äußere Rahmen und Schatten aus der Room Temp & Humidity Card.
- **Editor:** Unter **Anzeige → Navigation der Tagesleiste** bleibt der Pfeilschalter vorhanden. `v0.1.0-alpha.14` wird in jedem Editor-Reiter angezeigt.

## YAML

Deine vorhandene YAML kann **unverändert** bleiben. Empfohlen:

```yaml
timeline_days: 14
timeline_visible_days: 8
timeline_show_arrows: true
```

**Hinweis:** `timeline_visible_days: 8` ist weiterhin der volle Zielwert. **Mit eingeblendeten Pfeilplätzen** sind typischerweise sieben Tage gleichzeitig sichtbar. Wer unbedingt acht Tage **mit** Pfeilen zeigen möchte, kann `timeline_visible_days: 9` wählen; die Tagesfelder werden dadurch kleiner. Für acht Tage **ohne** Pfeile `timeline_show_arrows: false` setzen. Bei sehr schmalen Dashboards gilt die 44px-Mindestbreite für die Tagesfelder.

## GitHub / HACS Update

1. Das vollständige Alpha-14-ZIP entpacken und den Inhalt in das **bestehende GitHub-Repository** übernehmen, ohne den `.git`-Ordner zu löschen.
2. In GitHub Desktop mit der englischen Summary und Description aus `RELEASE_NOTES.md` committen und nach `main` pushen.
3. Git Bash im Repository öffnen:

```bash
git tag -a v0.1.0-alpha.14 -m "HA Calendar Hub Card alpha.14"
git push origin v0.1.0-alpha.14
```

4. Im GitHub-Actions-Lauf die Tests und im GitHub-Release das Asset `ha-calendar-hub-card.js` prüfen.
5. In HACS die neue Version des bereits eingerichteten benutzerdefinierten Dashboard-Repositories installieren.
6. Das Dashboard gegebenenfalls neu laden; im grafischen Editor die Version `v0.1.0-alpha.14` kontrollieren.

## Prüfungen

- `npm run check`: Syntaxprüfung, selbstenthaltender Build und **38/38 Node-Tests**.
- `python tools/qa-browser-alpha14.py`: Offline-Chromium-Prüfung mit dem echten Build, einschließlich der sieben sichtbaren Tage, der getrennten Pfeilplätze, der dezenten CSS-Schatten, späterer Tagesauswahl ohne Zurückspringen, Endpositionen und Touch-Wischen.
- Screenshots: `design/alpha14-timeline-first.png`, `design/alpha14-timeline-after-scroll.png`, `design/alpha14-editor.png`, `design/alpha14-mobile.png`.

Die Tests laufen mit Beispieldaten. Der Test in deiner tatsächlichen Home-Assistant-Installation steht noch aus.
