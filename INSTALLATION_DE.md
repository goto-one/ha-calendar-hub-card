# HA Calendar Hub Card – Update auf v0.1.0-alpha.8

## Was ist neu?

Die zusätzlichen senkrechten Farbbalken rechts neben den Terminen sind jetzt **standardmäßig ausgeblendet**. Die farbigen Termin-Icons bleiben erhalten.

Im grafischen Editor unter **Anzeige → Terminliste → Farbige Balken rechts neben Terminen anzeigen** kann der Balken jederzeit wieder eingeschaltet werden. Die Vorschau wird sofort aktualisiert.

**Optional in YAML:**

```yaml
show_event_accents: false  # Standard: keine Balken
```

`true` zeigt die bisherigen farbigen Balken wie in Alpha 7. Eine Änderung der bisherigen YAML ist **nicht erforderlich**.

## Unverändert und wichtig

- Der **Außenrahmen und Schatten** entsprechen weiterhin der vom Nutzer getesteten Room Temp & Humidity Card, mit denselben Defaults: `background_opacity: 0`, `border_width: 0`, `border_radius: 12`, `show_shadow: true`. Frühere alpha.5/6 `card_border_*`-Werte werden nicht mehr verwendet.
- Die **Versionsnummer ist in jedem Editor-Reiter dauerhaft sichtbar**, auch wenn `show_version: false` für die fertige Kalenderkarte gesetzt ist.
- Alle Kalender, Mülltonnenbilder, Müllregeln, Countdown-Einstellungen und die per Finger wischbare Tagesleiste bleiben unverändert.

## Installation / Aktualisierung über GitHub und HACS

1. Das vollständige Alpha-8-Repository-ZIP entpacken und alle Projektdateien ins bestehende GitHub-Repository übernehmen. Den vorhandenen `.git`-Ordner **nicht** entfernen.
2. In GitHub Desktop committen und nach `main` pushen. Die fertigen englischen Texte stehen in `RELEASE_NOTES.md`.
3. Git Bash im Repository-Ordner öffnen und den neuen Tag pushen:

```bash
git tag -a v0.1.0-alpha.8 -m "HA Calendar Hub Card alpha.8"
git push origin v0.1.0-alpha.8
```

4. Im GitHub-Reiter **Actions** den Workflow **Validate and publish** kontrollieren und im neuen Release das Asset `ha-calendar-hub-card.js` prüfen.
5. In Home Assistant das Update der benutzerdefinierten HACS-Dashboard-Card installieren. Dashboard neu laden; bei Bedarf Browsercache leeren.
6. Den grafischen Editor öffnen und die Versionsnummer `v0.1.0-alpha.8` kontrollieren.

**Wichtig:** Das ZIP allein veröffentlicht nichts auf GitHub. Das Release wird erst nach deinem Commit, Push und Tag-Push durch den bestehenden Workflow erstellt.

## Qualitätssicherung

- `npm run check`: **26/26 Node-Tests bestanden**, inklusive Syntaxkontrolle und Build.
- Offline-Chromium: Balkenschalter ein/aus, Vorschau, Versionsnummer in allen Editor-Reitern, Room-Card-kompatibler Außenrahmen und Touch-Wischen geprüft; keine JavaScript-Seitenfehler.
- Screenshots: `design/alpha8-agenda-without-bars.png`, `design/alpha8-agenda-with-bars.png`, `design/alpha8-editor-preview.png`.
- Die echte Home-Assistant-Installation muss noch mit v0.1.0-alpha.8 getestet werden.
