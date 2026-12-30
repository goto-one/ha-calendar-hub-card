# HA Calendar Hub Card – Update auf v0.1.0-alpha.5

## Aktualisierung über GitHub und HACS

Die Dateien aus dem Alpha-5-ZIP in das **bestehende** GitHub-Repository kopieren. Den vorhandenen `.git`-Ordner nicht löschen. In GitHub Desktop committen und nach `main` pushen. Anschließend aus dem Repository-Ordner:

```bash
git tag -a v0.1.0-alpha.5 -m "HA Calendar Hub Card alpha.5"
git push origin v0.1.0-alpha.5
```

Unter GitHub → Actions den Workflow `Validate and publish` kontrollieren und das Release-Asset `ha-calendar-hub-card.js` prüfen. HACS erkennt das Release im bereits hinterlegten Custom Dashboard Repository. Danach Home Assistant und Browser-Cache/Ressourcen neu laden.

## Einstellungen

**Bestehende Lovelace-YAML bleibt gültig.** Neu im grafischen Editor unter **Design → Außenrahmen der gesamten Card**:

- Home-Assistant-Theme (Standard, 1 px): farblich passend zu anderen HA-Karten.
- Dezent / grau: neutrale Kontur.
- Eigene Farbe: frei wählbare Rahmenfarbe.
- Kein Außenrahmen.
- Rahmenstärke (0–5 px), sofern aktiviert.

Der Außenrahmen ist unabhängig vom Rahmen der Mülltonnen-Kacheln und bleibt auch beim transparenten Hintergrund sichtbar.

## Unregelmäßiges Springen des Dashboards

Alpha 5 vermeidet den unnötigen Komplettaustausch unveränderter DOM-Inhalte und deaktiviert Scroll-Anchoring für die Card. Dadurch sollen die auffälligen vertikalen Seitensprünge reduziert beziehungsweise verhindert werden. **Dies ist eine technisch begründete Korrektur, aber noch keine Bestätigung in deinem realen Home Assistant.** Wenn es weiter springt, bitte einen kurzen Bildschirmmitschnitt und die Browser-Konsole bei einem Sprung erfassen. Echte Änderungen der Anzahl angezeigter Termine können weiterhin die Kartenhöhe verändern.

## Tests

`npm run check` führt Syntaxprüfung, Build und automatisierte Regressionstests aus. Der Release-Build enthält weiterhin Grafiken und Styles in einer einzelnen JS-Datei.
