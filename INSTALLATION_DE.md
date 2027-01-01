# HA Calendar Hub Card - Deutsche Anleitung

Die **HA Calendar Hub Card** zeigt Kalendertermine, Müllabholungen und eine wischbare Tagesleiste in Home Assistant. Sie bietet einen grafischen Editor, zehn europäische Sprachen und einen unabhängigen Hell-/Dunkelmodus.

**Anleitungen:** [English](README.md) | Deutsch (hier)

| Dunkel | Hell |
| :---: | :---: |
| ![Dunkle Karte](design/appearance-dark.png) | ![Helle Karte](design/appearance-light.png) |

*Die Screenshots enthalten Beispieldaten.*

## Installation

1. In Home Assistant **HACS** öffnen. Unter **Benutzerdefinierte Repositories** `https://github.com/goto-one/ha-calendar-hub-card` als Typ **Dashboard** hinzufügen.
2. **HA Calendar Hub Card** über dieses benutzerdefinierte Repository installieren. Falls erforderlich, das Dashboard neu laden.
3. Im Dashboard-Editor über **Karte hinzufügen** die **HA Calendar Hub Card** auswählen.
4. Im grafischen Editor die benötigten `calendar.*`-Entitäten hinzufügen und die gewünschten Bereiche einschalten.

Die Card ist **nicht im offiziellen HACS-Standardkatalog**. Alternativ lässt sich die Release-Datei `ha-calendar-hub-card.js` manuell als JavaScript-Dashboard-Ressource einbinden. Alle sechs transparenten Tonnenbilder und Styles sind bereits enthalten.

## Vier Anzeigebereiche

Unter **Inhalte** sind diese Bereiche unabhängig ein-/ausschaltbar:

| Bereich | Funktion |
| --- | --- |
| Heutiger Terminstatus | Zeigt, ob heute berücksichtigte Ereignisse anstehen. Unabhängig von der Terminliste. |
| Terminliste | Chronologische Liste anstehender Termine mit einstellbarem Zeitraum und maximaler Zeilenzahl. |
| Müllabfuhr | Nächste Abholungen als Tonnenkacheln mit optionalem Bild, Name, Countdown und Datum. |
| Tagesleiste | Quadratische Tagesfelder mit Icons, automatisch an die Breite angepasst. Wischen, Mausziehen oder Pfeile verwenden. Beim Anklicken eines späteren Tages bleibt die Scrollposition erhalten. |

### Kalender einrichten

Unter **Kalender** beliebige `calendar.*`-Entitäten eintragen. Pro Kalender stehen **Aktiv**, **Terminliste**, **Tagesleiste**, **Müll erkennen** sowie optional Anzeigename, Icon und Farbe zur Verfügung. Die Card liest bestehende Home-Assistant-Termine; sie ändert weder Kalenderdaten noch übersetzt sie externe Termintitel.

### Müllabholungen erkennen

Unter **Müll** die Abfallarten (Bio, Rest, Papier, Gelbe Tonne, Gelber Sack, Glas) aktivieren oder eigene anlegen. Pro Abfallart werden **kommagetrennte Suchbegriffe** hinterlegt, die im **Kalender-Termintitel** vorkommen müssen, etwa `bio,biotonne,biomüll`. Groß-/Kleinschreibung und Akzente spielen keine Rolle. Bei mehreren Treffern gewinnt der **längste Suchbegriff** (`gelber sack` vor `gelb`).

Im Kalender mit den Abholterminen **Müll erkennen** aktivieren. Die Müllkacheln sind von der Terminliste unabhängig. Wenn Abholungen **auch in der vertikalen Liste** stehen sollen, unter **Inhalte -> Mülltermine in Terminliste anzeigen** einschalten. Standard ist **aus**. Beim betreffenden Kalender muss zudem **Terminliste** aktiv sein. Die eingeblendeten Abholungen zählen bei der **maximalen Terminanzahl** und beim Feld **Heute stehen Termine an** mit.

In den Tonnenkacheln lassen sich **Bild, Beschriftung, Countdown und Datum** einzeln anzeigen. Die Bildgröße ist in Prozent einstellbar. Vorhandene transparente Bilder, eigene `/local/...`-Bildpfade oder Icons sind möglich. Der Editor kann PNG/JPG/WebP-Dateien hochladen (max. 8 MB Quelldatei), verkleinert sie auf maximal 512 Pixel und speichert sie als komprimiertes WebP in der Kartenkonfiguration. Das vergrößert gegebenenfalls die YAML-Konfiguration.

**Heutige Abholung ausblenden ab** steuert nur, wann der heutige Termin aus den **Tonnenkacheln** verschwindet. Das originale Kalenderereignis bleibt unverändert.

### Tagesleiste, Design und Sprachen

Die Karte berechnet die Anzahl **gleichzeitig sichtbarer Tage automatisch** aus der Kartenbreite. Einstellbar bleibt nur der gesamte Vorschauzeitraum. So werden kleine oder abgeschnittene Kacheln vermieden.

Unter **Design** wählt man **Auto / Hell / Dunkel** unabhängig von Deckkraft, Rahmen und Innenflächen. Auto folgt dem Home-Assistant-Theme. Unter **Sprache** steht Auto (HA-Sprache) oder Deutsch, Englisch, Französisch, Spanisch, Italienisch, Niederländisch, Portugiesisch, Polnisch, Tschechisch oder Schwedisch zur Auswahl. Andere Sprachen fallen auf Englisch zurück. Eigene Beschriftungen, Kalendertermine und Suchbegriffe werden nicht übersetzt.

Die installierte Versionsnummer bleibt **in allen vier Reitern** sichtbar. Erweiterte Optionen bieten auf Wunsch Textfarben, Akzente und einzelne Hintergrundflächen; die Standardansicht bleibt übersichtlich.

## Optionales YAML-Beispiel

Der grafische Editor ist der einfachste Weg. `calendar.mein_abfallkalender` durch die echte Entität ersetzen:

```yaml
type: custom:ha-calendar-hub-card
title: Termine und Abfall
language: auto
calendars:
  - entity: calendar.mein_abfallkalender
    name: Abfallkalender
    enabled: true
    agenda: true
    timeline: true
    scan_waste: true
show_today_status: true
show_agenda: true
show_waste: true
waste_show_in_agenda: true
show_timeline: true
agenda_days: 30
max_events: 8
waste_days: 60
background_opacity: 0
theme_mode: auto
```

Die integrierten Müllarten und Bilder sind **ohne eigenen `waste_types:`-Block** vorhanden. Sie lassen sich unter **Müll** bearbeiten.

## Fehlerbehebung

| Problem | Prüfen |
| --- | --- |
| Terminliste leer | Existiert die Kalender-Entität, enthält sie zukünftige Termine und ist **Terminliste** aktiviert? Vorschauzeitraum ggf. erhöhen. |
| Tonnen vorhanden, aber Abholungen nicht in Liste | **Mülltermine in Terminliste anzeigen** aktivieren; beim Quellkalender **Terminliste** und **Müll erkennen** prüfen. |
| Abholung nicht erkannt | Stimmen die Suchbegriffe mit dem **Termintitel** überein, ist der Abfalltyp aktiviert und reicht der Zeitraum? |
| Zu wenige Terminzeilen | **Anzahl Termine** erhöhen. Eingeblendete Abholungen zählen mit. |
| Alte Version sichtbar | Benutzerdefiniertes HACS-Repository aktualisieren, Dashboard neu laden, Versionsanzeige im Editor prüfen. |
| Eigenes Bild fehlt | PNG/JPG/WebP, Dateigröße und `/local/`-Pfad prüfen; integriertes Bild oder Ersatz-Icon testen. |

## Entwicklung

Node.js 20+ ohne externe Laufzeit-Abhängigkeiten. Code in `src/core.js`, `src/card.js`, `src/editor.js`, `src/theme.js`, `src/i18n.js` und `src/styles/`. Der Build bettet CSS und sechs originale PNGs in **eine HACS-JavaScript-Datei** ein.

```bash
npm run check
```

Damit werden Syntaxprüfung, Build und automatisierte Tests ausgeführt. Zusätzliche Offline-Chromium-Tests: `python3 tools/qa-browser.py`, `python3 tools/qa-i18n-browser.py`, `python3 tools/qa-waste-agenda-browser.py` (Playwright/Chromium nötig). Siehe [CONTRIBUTING.md](CONTRIBUTING.md) und [QA_REPORT.md](QA_REPORT.md).

[Projekt auf GitHub](https://github.com/goto-one/ha-calendar-hub-card) - unabhängiges Community-Projekt unter MIT-Lizenz. Eigene Tonnenillustrationen inklusive.
