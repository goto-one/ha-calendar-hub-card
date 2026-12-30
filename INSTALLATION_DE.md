# HA Calendar Hub Card – Update auf v0.1.0-alpha.3

## 1. Bestehendes GitHub-Repository aktualisieren

Wenn Alpha 2 bereits bei GitHub liegt, **kein neues Repository anlegen**. Das Alpha-3-ZIP entpacken und den gesamten Projektinhalt in dein lokales Repository `ha-calendar-hub-card` kopieren. Der versteckte Ordner `.git` muss erhalten bleiben.

In GitHub Desktop mit der vorbereiteten englischen Summary und Description aus `RELEASE_NOTES.md` committen und nach `main` pushen. Anschließend aus dem Repository-Ordner in Git Bash:

```bash
git tag -a v0.1.0-alpha.3 -m "HA Calendar Hub Card alpha.3"
git push origin v0.1.0-alpha.3
```

Unter GitHub → Actions den Workflow „Validate and publish“ prüfen. Im neuen GitHub-Release muss die Datei `ha-calendar-hub-card.js` vorhanden sein. HACS erkennt anschließend normalerweise das Update des bereits hinzugefügten **benutzerdefinierten** Dashboard-Repositories. Falls es noch nicht angezeigt wird: HACS aktualisieren und Dashboard/Browser vollständig neu laden.

Alternativ enthalten `RELEASE_NOTES.md` vollständige Git-Bash-Schritte einschließlich Commit und Push.

## 2. Bestehende Lovelace-Konfiguration

**Keine YAML-Änderungen nötig.** Deine Kalender, Suchbegriffe, Müllarten, selbst hochgeladenen Bilder und bisherigen Größenwerte bleiben bestehen. Die neue Prozent-Skalierung verwendet standardmäßig **100 %** und verändert damit die alte Bildgröße nicht. Auch `background: transparent` und die transparente Darstellung der einzelnen Terminzeilen bleiben erhalten.

## 3. Neue Optionen im grafischen Editor

Unter **Anzeige → Überschriften**:

- Haupttitel ein-/ausblenden und dessen Text ändern.
- Überschrift der Terminliste ein-/ausblenden oder umbenennen.
- Überschrift der Müllabfuhr ein-/ausblenden oder umbenennen.
- Überschrift der horizontalen Tagesleiste ein-/ausblenden oder umbenennen.

Ein leeres **eigenes** Feld bei den drei Bereichsüberschriften verwendet automatisch den Standardtitel. Zum vollständigen Ausblenden den jeweiligen Haken entfernen. Ein leerer Haupttitel blendet auch die Hauptüberschrift aus.

Unter **Anzeige → Inhalte der Müllabfuhr-Kacheln**:

- **Tonnenbild** anzeigen oder ausblenden.
- **Name / Text** anzeigen oder ausblenden.
- **Countdown (in Tagen)** anzeigen oder ausblenden.
- **Datum** anzeigen oder ausblenden.

Damit sind z. B. „nur Bild“, „Bild + Name“, „Bild + Countdown“ oder „Bild + Name + Countdown + Datum“ möglich.

Unter **Design → Größe der Mülltonnenbilder** gibt es den Regler **40–200 %**, Standard 100 %. Der Regler aktualisiert die Vorschau unmittelbar. Die Bildproportionen bleiben erhalten und die Darstellung wird innerhalb der Kachel begrenzt. Die bisherige Bildgröße in Pixeln (`image_size`) bleibt als Basiswert für die Kompatibilität bestehen.

Die Texte „Kalender Hub“, „Nächste Abholungen“ und „14 Tage · wischbar“ erscheinen nicht mehr. Die Versionszeile unten ist standardmäßig weg und kann unter **Design → Versionszeile anzeigen** aktiviert werden.

## 4. Offline testen

Nach dem Entpacken `demo/index.html` in Firefox oder Chrome öffnen. Die Demo enthält Beispieltermine und denselben Editor wie die Custom-Card. Sie braucht keine Home-Assistant-Verbindung.

Die fertige HACS-Datei liegt als `ha-calendar-hub-card.js` im Projektordner. Die Standardbilder werden automatisch darin mitgeliefert; sie müssen nicht separat nach HA kopiert werden.

## 5. Prüfstatus

11/11 automatisierte Tests erfolgreich. Browserprüfung: Editor-Schalter, Titel, Prozent-Regler und mobile Touch-Tagesleiste funktionieren mit Beispieldaten. **Die Alpha 3 wurde noch nicht in deiner tatsächlichen Home-Assistant-Installation getestet.** Bewahre deshalb die bisher funktionierende Alpha 2 bis zur Prüfung auf.
