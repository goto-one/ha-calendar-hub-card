# HA Calendar Hub Card – Update auf v0.1.0-alpha.13

## Was ist neu?

**Alpha 13** erweitert die horizontale Tagesleiste und behebt den Rücksprung bei der Tagesauswahl.

- **Automatische Navigationspfeile:** Rechts erscheint ein dezenter Pfeil, wenn weitere Tage folgen. Nach dem Scrollen erscheint links der Zurück-Pfeil. Am jeweiligen Ende verschwindet der nicht benötigte Pfeil. Wenn alle Tage sichtbar sind, erscheinen keine Pfeile.
- **Keine verlorenen Tagespositionen:** Ein Klick auf einen späteren Tag aktualisiert nur die Terminliste und den ausgewählten Tagesrahmen. Die Tagesleiste wird nicht neu erzeugt und bleibt an genau derselben Position stehen.
- **Weiterhin Touch und Maus:** Wischen mit dem Finger, Ziehen mit der Maus und Anklicken funktionieren wie bisher.
- **Grafischer Editor:** Unter **Anzeige → Navigation der Tagesleiste** lässt sich „Pfeile nur bei weiteren Tagen anzeigen“ jederzeit ein- oder ausschalten. Standardmäßig ist die Funktion aktiviert.
- **Bestehendes Design bleibt:** Schriftgrößen von Alpha 12, acht sichtbare Tage, Mülltonnenbilder, transparenter Hintergrund und die bestätigte Rahmen-/Schattenlogik der Room Temp & Humidity Card werden nicht verändert.
- **Editor-Version:** `v0.1.0-alpha.13` bleibt in jedem Reiter sichtbar, auch bei `show_version: false` auf der eigentlichen Karte.

## YAML

**Deine bisherige YAML bleibt gültig.** Für automatische Pfeile musst du nichts ergänzen. Optional kannst du es ausdrücklich festlegen:

```yaml
timeline_days: 14
timeline_visible_days: 8
timeline_show_arrows: true
```

Setze `timeline_show_arrows: false`, wenn du die Pfeile nicht möchtest. Das Wischen bleibt in jedem Fall möglich.

## GitHub und HACS aktualisieren

1. Das komplette Alpha-13-ZIP entpacken und den Inhalt in dein **bestehendes** GitHub-Repository übernehmen, ohne den `.git`-Ordner zu entfernen.
2. In GitHub Desktop mit der Summary und Description aus `RELEASE_NOTES.md` committen und nach `main` pushen.
3. Git Bash im Repository öffnen:

```bash
git tag -a v0.1.0-alpha.13 -m "HA Calendar Hub Card alpha.13"
git push origin v0.1.0-alpha.13
```

4. Im GitHub-Actions-Lauf die Tests und im Release das Asset `ha-calendar-hub-card.js` prüfen.
5. In HACS die neue Version installieren; bei Bedarf Dashboard-Ressourcen/Browser aktualisieren.
6. Den neuen Editor-Stand `v0.1.0-alpha.13` kontrollieren.

## Tests

- `npm run check`: Syntaxprüfung, selbstenthaltender Build und **35/35 Node-Tests**.
- `python tools/qa-browser-alpha13.py`: Echte Offline-Chromium-Prüfung mit dem fertigen Bundle, einschließlich der Pfeil-Sichtbarkeit an den Enden, Auswahl eines späteren Tages ohne DOM-Ersatz, nachfolgender Aktualisierung, 6-Tage-Ansicht ohne Overflow, Ausschalten der Pfeile im Editor und Touch-Wischen.
- Screenshots: `design/alpha13-right-arrow.png`, `design/alpha13-timeline-arrows.png`, `design/alpha13-editor-navigation.png` und `design/alpha13-mobile.png`.

Der Test mit deinen echten Home-Assistant-Kalendern steht noch aus. Bitte insbesondere einmal ganz nach rechts wischen und einen der späteren Tage antippen.
