# HA Calendar Hub Card – Update auf v0.1.0-alpha.7

## Warum Alpha 7 nötig war

Der bisherige äußere Kalenderrahmen sah trotz mehrerer YAML-Anpassungen **nicht wie die Room Temp & Humidity Card** aus. Die Ursache: Alpha 5/6 simulierte eine mögliche HA-Theme-Kontur mit anderen Farben und einem anderen Schatten. Das entsprach nicht dem tatsächlichen Room-Card-Code.

Für Alpha 7 wurde die originale `ha-room-temp-humidity-card` v1.5.4 aus dem Projekt herangezogen. Dort steht die Rahmenbreite standardmäßig auf **0 px**, während der Schatten **`0 0 5px black`** beträgt. Der visuelle Rahmen entsteht also hauptsächlich durch den Schatten.

Diese Regeln einschließlich der Home-Assistant-Rahmenvariablen sind jetzt in der Kalenderkarte identisch. Wir haben die berechneten CSS-Werte beider echten JavaScript-Cards im selben Chromium-Browser verglichen: Hintergrund, Rahmenbreite/-farbe, Eckenradius und Schatten stimmen bei gleichen Werten überein.

## Versionsnummer im Editor

Die Versionsnummer ist im grafischen Editor rechts oben jetzt **immer** sichtbar, in jedem Reiter. Sie wird direkt aus der `package.json` in den Build übernommen.

`show_version: false` bleibt weiterhin gültig und blendet **nur** die Versionszeile in der sichtbaren Kalenderkarte aus. Es hat **keinen Einfluss auf den Editor**.

## Empfohlene YAML (nur diese Optionen hinzufügen oder ersetzen)

```yaml
# Wie Room Temp & Humidity Card v1.5.4
background_color: '#000000'
background_opacity: 0
border_color: '#ffffff'
border_opacity: 100
border_width: 0
border_radius: 12
show_shadow: true

# Die inneren Kacheln bleiben transparent
surface_style: transparent

# Versionszeile auf der fertigen Karte ist optional
show_version: false
```

Alle Kalender, Müllregeln, Titel, Bildgrößen und Zeiträume behalten ihre bisherigen Einstellungen. **Alte äußere Rahmenparameter** (`card_border_mode`, `card_border_color`, `card_border_width`, `card_shadow_mode`) können aus der YAML entfernt werden. Sie wurden von der Room-Card-kompatiblen Darstellung abgelöst und haben keine Wirkung mehr. Ein bisheriges `radius: 14` wird als Übergangsregel verwendet, falls `border_radius` nicht gesetzt ist.

Die sieben neuen Erscheinungsoptionen können vollständig über **Grafischer Editor → Design → Hintergrund & Außenrahmen** geändert werden. Separate `card-mod`-CSS-Regeln sind nicht nötig.

## GitHub und HACS aktualisieren

1. Das vollständige Alpha-7-ZIP herunterladen, entpacken und den Inhalt in das bestehende GitHub-Repository kopieren (den Ordner `.git` nicht löschen).
2. In GitHub Desktop die unten stehende englische Summary und Description aus `RELEASE_NOTES.md` verwenden, committen und nach `main` pushen.
3. Anschließend in Git Bash:

```bash
git tag -a v0.1.0-alpha.7 -m "HA Calendar Hub Card alpha.7"
git push origin v0.1.0-alpha.7
```

4. Den GitHub-Workflow **Validate and publish** prüfen und im neuen Release das Asset `ha-calendar-hub-card.js` kontrollieren.
5. In Home Assistant das Update im bestehenden benutzerdefinierten HACS-Dashboard-Repository installieren und die Dashboard-Ressourcen aktualisieren (bei Bedarf Browsercache neu laden).

## Qualitätssicherung

- **23/23 automatisierte Node-Tests**; Syntax- und Buildprüfung bestanden.
- **Chromium-Vergleich mit dem originalen Room v1.5.4-Code**: berechnete CSS-Werte bei gleichen Einstellungen vollständig identisch.
- Grafischer Editor: dauerhaft sichtbare Versionsnummer, Bedienbarkeit aller Erscheinungsfelder.
- Horizontale Tagesleiste: Wischen über simulierte Fingerbewegung weiterhin erfolgreich.
- Der Praxistest im tatsächlichen Home-Assistant-Dashboard ist noch offen.
