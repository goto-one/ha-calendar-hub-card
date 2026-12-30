# HA Calendar Hub Card – Update auf v0.1.0-alpha.4

## 1. GitHub-Repository aktualisieren

Wenn Alpha 3 bereits bei GitHub liegt, **kein neues Repository anlegen**. Das Alpha-4-ZIP entpacken und den gesamten Projektinhalt in dein lokales Repository `ha-calendar-hub-card` kopieren. Der versteckte Ordner `.git` muss erhalten bleiben.

Die vorbereiteten englischen Texte für GitHub Desktop stehen in `RELEASE_NOTES.md`. Committe die Änderungen und pushe sie auf `main`. Anschließend im Repository-Ordner in Git Bash:

```bash
git tag -a v0.1.0-alpha.4 -m "HA Calendar Hub Card alpha.4"
git push origin v0.1.0-alpha.4
```

Unter GitHub → Actions den Workflow „Validate and publish“ prüfen. Im neuen Release muss `ha-calendar-hub-card.js` als Asset vorhanden sein. HACS erkennt anschließend normalerweise das Update des bereits hinzugefügten benutzerdefinierten Dashboard-Repositories. Bei Verzögerungen HACS-Daten aktualisieren und die Dashboard-Ressourcen/den Browser vollständig neu laden.

## 2. Bestehende Lovelace-Karte

**Keine YAML-Änderung erforderlich.** Die Kalender, Müll-Suchbegriffe, Bilder, Titel, Anzeige-Schalter, Transparenzeinstellungen und die Prozent-Bildgröße bleiben erhalten. Neu ist ausschließlich die optionale Rahmenkonfiguration der Müllkacheln. Bei alten Konfigurationen ohne diese Felder gilt automatisch der neutrale Standardrahmen.

## 3. Neue Einstellungen: Editor → Design

Unter **„Rahmen der Müllabfuhr-Kacheln“**:

- **Neutral / grau (Standard):** Alle Tonnenkacheln erhalten denselben unaufdringlichen Rahmen. Keine blaue Hervorhebung der ersten Kachel.
- **HA-Akzentfarbe:** Auf Wunsch farbiger Rahmen in der aktuellen Theme-Akzentfarbe.
- **Eigene Farbe:** Frei wählbare Rahmenfarbe.
- **Kein Rahmen:** Tonnenkacheln ohne sichtbare Kontur.
- **Rahmenstärke:** 0 bis 5 Pixel, sofern ein Rahmen aktiviert ist.
- **Eckenradius der Müllkacheln:** 0 bis 40 Pixel, unabhängig vom Rahmen der gesamten Card.

Die neuen Werte werden im grafischen Editor gespeichert, nicht in einer zusätzlichen Datei.

## 4. Code-Struktur und Test

Die Quell-CSS-Dateien liegen ab dieser Version in `src/styles/`. Sie werden beim Build automatisch in eine einzelne HACS-JS-Datei eingebunden; Home Assistant benötigt daher weiterhin nur die `ha-calendar-hub-card.js` aus dem Release.

Lokal aus dem entpackten Repository:

```bash
npm run check
```

Das führt Syntaxprüfungen, Build und **15 automatisierte Regressionstests** aus. Für eine Offline-Vorschau kann weiterhin `demo/index.html` im Browser geöffnet werden. Der Coding-Style-Leitfaden ist unter `CONTRIBUTING.md` dokumentiert.

**Prüfstatus:** 15/15 Node-Tests erfolgreich, separate Chromium-Browserprüfung (Editor, Rahmenoptionen, Touch, Vorschau) erfolgreich. Die Alpha 4 wurde noch nicht in deiner tatsächlichen Home-Assistant-Installation getestet; die Alpha 3 bleibt bis zum Praxistest die sichere Referenz.
