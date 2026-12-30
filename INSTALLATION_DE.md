# Erste Testversion installieren (Deutsch)

**Version:** `v0.1.0-alpha.1`

## 1. GitHub-Repository anlegen

Erstelle auf GitHub ein **öffentliches, leeres** Repository mit dem Namen `ha-calendar-hub-card` unter deinem Account `goto-one`. Keine automatische README oder .gitignore erstellen, da beides im ZIP enthalten ist.

Entpacke das Projekt-ZIP in einen lokalen Ordner. Öffne diesen Ordner mit GitHub Desktop und veröffentliche das Repository. Alternativ nutze Git Bash (siehe `RELEASE_NOTES.md`).

## 2. Erste Version veröffentlichen

1. Alle Dateien committen und nach `main` pushen.
2. In Git Bash ein Release-Tag setzen und pushen:

   ```bash
   git tag -a v0.1.0-alpha.1 -m "First Calendar Hub alpha"
   git push origin v0.1.0-alpha.1
   ```

3. GitHub → **Actions**: Prüfen, ob der Workflow „Validate and publish“ erfolgreich ist.
4. GitHub → **Releases**: Prüfen, ob `ha-calendar-hub-card.js` als Datei bereitsteht.

## 3. In HACS einbinden

1. Home Assistant → HACS → Menü für **Benutzerdefinierte Repositories**.
2. URL `https://github.com/goto-one/ha-calendar-hub-card` hinzufügen.
3. Kategorie **Dashboard** auswählen.
4. HA Calendar Hub Card installieren.
5. Browser neu laden und Dashboard bearbeiten.
6. Karte **HA Calendar Hub Card** hinzufügen.
7. Im grafischen Editor die gewünschten Kalender und Müllabfuhr-Bezeichnungen auswählen.

## 4. Deine bisher verwendeten Kalender

Folgende Entitäten aus der bestehenden Konfiguration können im Editor ausgewählt werden, **sofern sie in deinem Home Assistant vorhanden sind**:

- `calendar.deutschland_by`
- `calendar.geburtstag`
- `calendar.kalender`
- `calendar.zeitumstellung`
- `calendar.waste_collection_schedule_zaw_sr_straubing`

Die Müllabfuhr wird anhand von **Schlüsselwörtern im Ereignistitel** erkannt, z. B. „bio“ und „rest“. Die Tonne wird mit eigenem Bild und Countdown dargestellt.

## 5. Eigene Mülltonnenbilder

Im Editor unter **Müll** pro Abfallart auswählen:

- **Mitgeliefertes Bild** (bereits transparent und in der Card enthalten)
- **Eigenes Bild** → PNG/JPG/WebP über den Editor wählen; das Bild wird komprimiert und in der Dashboard-Konfiguration gespeichert.
- **Nur Icon** → MDI-Fallback

Alternativ kann ein Bildpfad aus `config/www/` wie `/local/meine-biotonne.png` hinterlegt werden. Mitgelieferte Standardbilder erfordern keinen manuellen Upload.

## 6. Ohne Home Assistant vorab ansehen

`demo/index.html` aus dem entpackten ZIP öffnen. Die Beispieltermine sind fiktiv, aber die verwendete Karten- und Editor-Implementierung ist die echte JavaScript-Version.

**Wichtig:** Das ist ein erster Alpha-Stand. Die automatisierten Kernlogik-Tests laufen durch; der praktische Test in deiner HA-Installation steht noch aus. Bitte die alte Karte zunächst behalten, bis dieser Test erfolgreich war.
