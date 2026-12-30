# HA Calendar Hub Card – Update auf v0.1.0-alpha.6

## Was wurde korrigiert?

Bei Alpha 5 wurde im transparenten Modus durch `box-shadow: none` der Schatten **der gesamten Karte** ausgeschaltet. Zudem konnte der Wert `--ha-card-border-color` im verwendeten Home-Assistant-Theme sehr dunkel oder vollständig transparent sein. Dadurch sah die Card fast rahmenlos aus, obwohl `card_border_width: 1` gesetzt war.

**Alpha 6 korrigiert beide Ursachen:** Der Außenrahmen bekommt einen sichtbaren Kontrast und der transparente Hintergrund schaltet den Außenschatten nicht mehr ab. Über **Editor → Design → Außenrahmen der gesamten Card → Außenschatten** stehen die Modi **Dezent / Theme / Ohne Schatten** zur Verfügung.

## Empfohlene YAML-Einstellungen für das lila Dashboard

Die übrige vorhandene Konfiguration nicht ersetzen; nur diese Werte entsprechend setzen bzw. ergänzen:

```yaml
background: transparent
surface_style: transparent
card_border_mode: subtle
card_border_width: 1
card_shadow_mode: soft
radius: 14
```

`radius: 14` sorgt für ähnlich gerundete Ecken wie bei den benachbarten Room-Climate-Cards. Der bisherige Wert `radius: 5` bleibt weiterhin gültig, hat aber deutlich kantigere Ecken. `card_border_mode: theme` funktioniert in Alpha 6 ebenfalls mit verbessertem Kontrast. Es sind keine `card_mod`-Styles nötig.

## Installation/Update per GitHub und HACS

1. Das vollständige Alpha-6-ZIP entpacken und seinen Inhalt in das **bestehende** GitHub-Repository übernehmen, ohne den `.git`-Ordner zu entfernen.
2. In GitHub Desktop die Änderungen mit der mitgelieferten englischen Summary und Description committen und nach `main` pushen.
3. Git Bash im Repository-Ordner öffnen und das neue Release taggen:

```bash
git tag -a v0.1.0-alpha.6 -m "HA Calendar Hub Card alpha.6"
git push origin v0.1.0-alpha.6
```

4. Den GitHub-Workflow `Validate and publish` und das Release-Asset `ha-calendar-hub-card.js` prüfen.
5. Das Update im bestehenden benutzerdefinierten HACS-Dashboard-Repository installieren und Home Assistant bzw. Browserressourcen neu laden.

Für einen manuellen Funktionstest liegt auch die fertig gebaute `ha-calendar-hub-card.js` bei.

## Kompatibilität und Tests

- Vorhandene Kalender, Müllregeln, Prozentgrößen und YAML-Einstellungen bleiben erhalten.
- `npm run check`: 20 von 20 automatisierten Tests erfolgreich; Syntax- und Buildprüfung ebenfalls erfolgreich.
- Die transparente Rahmen-/Schattenkonfiguration wurde in einer echten Offline-Chromium-Ansicht überprüft. Die Datei `design/alpha6-visible-frame-dark.png` zeigt dieses Ergebnis.
- Ein Test innerhalb der tatsächlichen HA-Installation ist noch offen.
