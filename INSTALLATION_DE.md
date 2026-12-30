# HA Calendar Hub Card – Update auf v0.1.0-alpha.11

## Was ist neu?

**Alpha 11** optimiert die Datumsdarstellung, ohne die Termintexte oder die bestätigte Rahmen-/Schatten-Implementierung zu verändern.

- **Terminliste:** Datumsfeld 49px statt 46px breit und weiterhin 46px hoch. Datumsziffern 14,5px mit Schriftstärke 600 statt 15px/700; Wochentage 11px statt 10px. Weniger gedrängte Datumsangaben.
- **Tagesleiste:** Datumszahlen 17px/600 statt 18px/700; Wochentage 11,5px statt 11px. Die Symbole bleiben unverändert, ebenso die quadratische Kachelform.
- **Zeitachse:** Der Standard bleibt acht gleichzeitig sichtbare Tage und 14 Tage Gesamtausblick. Die Leiste ist weiterhin mit Finger oder Maus horizontal verschiebbar.
- **Bestehende Einstellungen:** Alle Kalender, Müllregeln und Anpassungen aus Alpha 10 bleiben gültig. Die Version steht immer sichtbar im grafischen Editor.

## Empfehlung für dein bestehendes Home Assistant

Die bisherige YAML ist weiterhin gültig. **Falls `timeline_visible_days: 9` ausdrücklich gespeichert wurde, bleibt der Wert erhalten.** Bitte im grafischen Editor unter **Anzeige → Zeiträume und Anzahl → Tage gleichzeitig sichtbar** auf **8** wechseln, um die harmonischere Darstellung mit acht Feldern zu sehen.

Optional in YAML:

```yaml
agenda_density: balanced
timeline_visible_days: 8
timeline_days: 14
```

**Wichtig:** `background_color`, `background_opacity`, `border_width`, `border_radius` und `show_shadow` nicht ändern. Die bestätigte Rahmen-/Schatten-Optik wurde nicht angefasst.

## Update über GitHub und HACS

1. Das vollständige **Alpha-11-Repository-ZIP** entpacken und den Inhalt in das bestehende GitHub-Repository kopieren. Der vorhandene `.git`-Ordner muss erhalten bleiben.
2. In GitHub Desktop die Änderungen mit der mitgelieferten englischen Summary und Description aus `RELEASE_NOTES.md` committen und nach `main` pushen.
3. Git Bash im Repository-Ordner öffnen:

```bash
git tag -a v0.1.0-alpha.11 -m "HA Calendar Hub Card alpha.11"
git push origin v0.1.0-alpha.11
```

4. GitHub Actions und das Release-Asset `ha-calendar-hub-card.js` prüfen.
5. Das Update über das bestehende benutzerdefinierte HACS-Dashboard-Repository installieren und bei Bedarf Dashboard-Ressourcen/Browser neu laden.
6. Den grafischen Editor öffnen: Die Versionsnummer **v0.1.0-alpha.11** muss oben auf jedem Reiter sichtbar sein.
7. Optional `timeline_visible_days: 8` auswählen und die Datumsproportionen im echten Dashboard prüfen.

## Prüfergebnisse

- `npm run check`: **32 von 32** Node-Tests erfolgreich, einschließlich Syntaxkontrolle und Build.
- Offline-Chromium mit einer 450px breiten Karte: acht quadratische Tageskacheln zu 49x49px; Terminzeilen 52px, Datumsfelder 49x46px. Die Datumsziffern passen vollständig.
- Mobil (390px Viewport): mindestens 44px Touchfelder, keine horizontale Dokumentüberbreite, Fingerwischen ohne versehentliche Auswahl.
- Der integrierte Außenschatten entspricht weiterhin exakt der bestätigten Room-Card-Implementierung `0 0 5px black`.
- Der Praxistest der **Alpha 11** in deiner tatsächlichen Home-Assistant-Installation steht noch aus.
