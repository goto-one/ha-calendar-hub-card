# HA Calendar Hub Card – Update auf v0.1.0-alpha.15

## Was wurde verbessert?

Die Buttons links und rechts von der horizontalen Tagesleiste sind **jetzt vollständig transparent**. Im lila Dashboard liegt keine dunkle, gefüllte Fläche mehr hinter den Pfeilsymbolen.

- **Leichte 3D-Kontur statt gefüllter Fläche:** sehr dezenter Rahmen und feiner Innen-/Außenschatten.
- **Sanftes Ein- und Ausblenden:** 240 ms Transparenzübergang und 260 ms minimale Bewegung. Die Pfeile verschwinden nicht mehr abrupt durch `display: none`.
- **Intelligente Richtungen:** Pfeile erscheinen weiterhin ausschließlich, wenn in diese Richtung noch Tage erreichbar sind.
- **Fest reservierte Plätze:** weiterhin links und rechts 30 px; bei der Standardkonfiguration mit Pfeilen sieben Tagesquadrate nebeneinander, ohne Überdeckung.
- **Bedienung unverändert:** per Pfeilklick, Touch-Wischen und Mausziehen; Auswahl späterer Tage behält die Scrollposition.
- **Bedienbarkeit:** unsichtbare Pfeile sind nicht klickbar und nicht per Tab erreichbar; bei aktivierter Betriebssystemoption „Bewegungen reduzieren“ entfallen die Animationen.
- **Versionsanzeige:** Im grafischen Editor steht auf allen Reitern `v0.1.0-alpha.15` – unabhängig von `show_version`.
- **Unverändert:** Termintexte, Mülltonnenbilder, Kalenderabfrage, der bestätigte Room-Card-Außenrahmen und sämtliche sonstigen YAML-Werte.

## Konfiguration

Du musst deine bisherige YAML **nicht ändern**. Die Navigationsoptionen aus Alpha 14 funktionieren weiterhin:

```yaml
timeline_days: 14
timeline_visible_days: 8
timeline_show_arrows: true
```

Die Tagesleiste zeigt bei deiner typischen Spaltenbreite mit Pfeilen sieben Tage gleichzeitig; mit deaktivierten Pfeilen werden wieder acht Tage angestrebt. Das Verhalten ist bewusst gleich geblieben.

## Update über GitHub und HACS

1. Das vollständige ZIP entpacken und den Inhalt in das **bestehende GitHub-Repository** übernehmen, ohne den `.git`-Ordner zu entfernen.
2. In GitHub Desktop mit der Summary und Description aus `RELEASE_NOTES.md` committen und nach `main` pushen.
3. Git Bash im Repository öffnen:

```bash
git tag -a v0.1.0-alpha.15 -m "HA Calendar Hub Card alpha.15"
git push origin v0.1.0-alpha.15
```

4. Den GitHub-Actions-Lauf und das Release-Asset `ha-calendar-hub-card.js` prüfen.
5. In Home Assistant das Update über dein benutzerdefiniertes HACS-Dashboard-Repository installieren.
6. Das Dashboard neu laden und im grafischen Editor prüfen, ob `v0.1.0-alpha.15` angezeigt wird.

## Prüfungen

- `npm run check`: **40 von 40** automatisierten Tests bestanden; auch Syntaxprüfung und selbstenthaltender Build sind erfolgreich.
- `python3 tools/qa-browser-alpha15.py`: tatsächlicher JavaScript-Build in Chromium getestet. Geprüft: transparente Pfeile in dunklem und hellem Theme, reale Ein- und Ausblendanimation, 30-px-Navigationsplätze, spätere Tagesauswahl ohne Zurückspringen, Endpositionen, Resize, reduzierter Bewegungsmodus und Touch-Wischen auf Mobilgeräten.
- Screenshots: `design/alpha15-timeline-first.png`, `design/alpha15-timeline-after-scroll.png`, `design/alpha15-light.png`, `design/alpha15-mobile.png`, `design/alpha14-vs-alpha15-navigation.png`.

**Hinweis:** Die Offline-Tests ersetzen nicht den abschließenden Test in deiner tatsächlichen Home-Assistant-Installation.
