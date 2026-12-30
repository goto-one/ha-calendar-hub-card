# HA Calendar Hub Card – Installation und Update

**Version:** `v0.1.0-alpha.2`

## 1. Wenn du Alpha 1 schon auf GitHub hast

**Kein neues Repository erstellen.** Die Dateien aus dem vollständigen ZIP in dein bestehendes lokales Repository `ha-calendar-hub-card` übernehmen. Den versteckten Ordner `.git` nicht löschen oder überschreiben.

Danach in GitHub Desktop die Änderungen prüfen, mit den vorbereiteten englischen Texten aus `RELEASE_NOTES.md` committen und nach `main` pushen. In Git Bash anschließend aus dem Repository-Ordner:

```bash
git tag -a v0.1.0-alpha.2 -m "Calendar Hub Card alpha.2"
git push origin v0.1.0-alpha.2
```

Auf GitHub unter **Actions** den Workflow „Validate and publish“ prüfen. Im fertigen Release soll `ha-calendar-hub-card.js` enthalten sein. HACS erkennt das Update eines bereits eingerichteten benutzerdefinierten Repositories normalerweise über das neue GitHub-Release.

Wenn die neue Version in HA noch nicht angezeigt wird: HACS aktualisieren, Browser vollständig neu laden und bei Bedarf den Browser-Cache für die Dashboard-Ressource leeren. Versionshinweis unten rechts in der Karte: `0.1.0-alpha.2`.

## 2. Wenn du GitHub noch nicht eingerichtet hast

Ein leeres öffentliches Repository `goto-one/ha-calendar-hub-card` erstellen und die Dateien aus dem ZIP hochladen. GitHub-Desktop-/Git-Bash-Befehle für eine Neuanlage stehen in `RELEASE_NOTES.md`.

Anschließend HACS → Benutzerdefinierte Repositories → `https://github.com/goto-one/ha-calendar-hub-card` → Kategorie **Dashboard** hinzufügen, die Karte installieren und im Dashboard auswählen.

## 3. Bereits angelegte Kalender bleiben erhalten

Die bisherige Lovelace-Konfiguration ist kompatibel. Kalender, Suchbegriffe, bestehende Benutzerbilder und die ausgewählten Abfallarten bleiben übernommen.

Vorhandene Beispiel-Entitäten:

- `calendar.deutschland_by`
- `calendar.geburtstag`
- `calendar.kalender`
- `calendar.zeitumstellung`
- `calendar.waste_collection_schedule_zaw_sr_straubing`
- `calendar.f1_race_season_calendar`

Es ist keine neue YAML-Eigenschaft erforderlich.

## 4. Neu im grafischen Editor

Unter **Design** befindet sich jetzt die Option **„Transparenz der Termin- und Tageskacheln“**:

- **Vollständig transparent** (Standard): Termin-, Müll- und Tageskacheln haben keinen festen Hintergrund. Grenzen und farbige Markierungen bleiben erkennbar.
- **Leicht getönt (transparent)**: sehr dezenter, teiltransparenter Hintergrund.
- **Theme-Hintergrund**: klassische Hintergrundfarbe des HA-Themes.

`background: transparent` für die gesamte Karte kann unverändert bleiben. Die Unterkacheln verwenden ihren eigenen einstellbaren Stil.

## 5. Neue Mülltonnenbilder

Alle sechs Standardmotive (Bio, Rest, Papier, Gelbe Tonne, Gelber Sack, Glas) wurden ersetzt. Sie haben echtes Alpha, eine gleichmäßige linksgerichtete Perspektive und passend aufgebrachte Symbole. Sie sind automatisch in der JS-Datei enthalten; du brauchst keine Assets manuell kopieren.

Eigene Bilder funktionieren unverändert weiter. Im Editor pro Abfallart auswählen: mitgeliefertes Bild, eigenständiger Upload beziehungsweise `/local/...`-Bildpfad oder nur MDI-Icon.

## 6. Wischbare Tagesleiste

- Am Handy/Tablet horizontal mit dem Finger wischen.
- Am Desktop bei gedrückter linker Maustaste nach links oder rechts ziehen.
- Ein einfacher Klick auf einen Tag filtert weiter die obere Terminliste.
- Es wird kein horizontaler Scrollbalken angezeigt.
- Die aktuelle Position bleibt beim erneuten Rendern der Karte erhalten.

## 7. Offline testen und Rückmeldung geben

`demo/index.html` kann im Browser aus dem entpackten ZIP geöffnet werden. Termine und Abholdaten dort sind Demonstrationsdaten. Die Bildgrafiken und die Kartenkomponenten sind identisch zum Release-Build.

Vor dem Update die bisherige Karte nicht löschen. Alpha.2 wurde automatisiert und im lokalen Browser getestet, aber noch nicht in deiner eigenen Home-Assistant-Installation bestätigt.
