# HA Calendar Hub Card – Kurzanleitung

## Installation

1. In Home Assistant **HACS → Benutzerdefinierte Repositories** öffnen.
2. `https://github.com/goto-one/ha-calendar-hub-card` als **Dashboard**-Repository hinzufügen.
3. **HA Calendar Hub Card** installieren und das Dashboard neu laden.
4. Im Dashboard-Editor die **HA Calendar Hub Card** hinzufügen.

Die Karte ist als **benutzerdefiniertes HACS-Repository** verfügbar. Für eine manuelle Installation kann `ha-calendar-hub-card.js` als Dashboard-Ressource eingebunden werden.

## Kalender und Müllabfuhr einrichten

Im grafischen Editor unter **Kalender** beliebige `calendar.*`-Entitäten hinzufügen. Unter **Müll** die Abfallarten, Erkennungsbegriffe, Bilder oder Ersatz-Icons festlegen. Unter **Inhalte** die sichtbaren Bereiche, Zeiträume und die Mülltonnen-Bildgröße auswählen. Die Tagesleiste passt die Anzahl vollständig sichtbarer Tage automatisch an die Kartenbreite an und ist wischbar.

## Zehn Sprachen

Deutsch, Englisch, Französisch, Spanisch, Italienisch, Niederländisch, Portugiesisch, Polnisch, Tschechisch und Schwedisch stehen zur Verfügung.

Unter **Design → Sprache** ist standardmäßig **Automatisch (HA-Sprache)** gewählt. Dann übernimmt die Karte die Sprache von Home Assistant. Alternativ lässt sich eine Sprache pro Karte festlegen:

```yaml
language: auto
# oder de, en, fr, es, it, nl, pt, pl, cs, sv
```

Übersetzt werden die Bedienoberfläche, Wochentage, Datumsformate, Müllbezeichnungen und Countdown-Texte. **Eigene Kalendereinträge, manuell vergebene Namen und Suchbegriffe werden nicht automatisch übersetzt.** Bei einer nicht unterstützten HA-Sprache verwendet die Card Englisch.

## Darstellung

Unter **Design** kann die Card unabhängig von der Sprache im Home-Assistant-Modus, hell oder dunkel dargestellt werden. Hintergrundtransparenz, Innenflächen, Rahmen und Schatten bleiben separat einstellbar. Die Versionsnummer steht dauerhaft im Editor.

| Dunkel | Hell |
| :---: | :---: |
| ![Dunkel](design/beta2-dark.png) | ![Hell](design/beta2-light.png) |

Bei Problemen zuerst in HACS auf die aktuelle Version aktualisieren und anschließend die Dashboard-Seite neu laden.
