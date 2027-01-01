# HA Calendar Hub Card – Anleitung

## Installation

1. Home Assistant öffnen und **HACS → Benutzerdefinierte Repositories** aufrufen.
2. `https://github.com/goto-one/ha-calendar-hub-card` als **Dashboard**-Repository hinzufügen.
3. **HA Calendar Hub Card** installieren und gegebenenfalls das Dashboard neu laden.
4. Dashboard bearbeiten → **Karte hinzufügen** → **HA Calendar Hub Card** auswählen.

Die Card benötigt keine zusätzliche Integration und wird nicht über den offiziellen HACS-Standardkatalog verteilt.

## Hell- und Dunkelansicht

| Dunkel | Hell |
| :---: | :---: |
| ![Dunkelmodus](design/beta2-dark.png) | ![Hellmodus](design/beta2-light.png) |

*Beispielansichten der Card mit Demo-Terminen.* Unter **Design** zwischen **Automatisch**, **Hell** und **Dunkel** wählen. Automatisch folgt Home Assistant; die Transparenz wird separat eingestellt.

## Einrichten im grafischen Editor

1. **Kalender:** Gewünschte `calendar.*`-Entitäten hinzufügen. Für Mülltermine die Erkennung beim passenden Kalender aktivieren.
2. **Müll:** Abfallarten einschalten, passende Suchbegriffe eintragen und ein mitgeliefertes Tonnenbild, eigenes Bild oder Icon auswählen.
3. **Inhalte:** Terminliste, Müllabfuhr und Tagesleiste nach Bedarf ein-/ausblenden. Anzahl, Zeiträume und Überschriften auswählen.
4. **Layout:** Terminzeilen, Datumsdarstellung, gesamten Zeitraum der Tagesleiste und Bildgröße in Prozent einstellen.
5. **Design:** **Automatisch**, **Hell** oder **Dunkel** wählen. Transparenz, Eckenradius und Schatten sind unabhängig vom Farbmodus.

**Weniger ist mehr:** Die häufig benötigten Optionen sind direkt sichtbar. Mit **„Erweiterte Einstellungen anzeigen“** werden zusätzliche Farben, Schriftgrößen, Rahmen- und Schattenwerte eingeblendet. Das verändert die gespeicherte Konfiguration nicht. Die Versionsnummer steht immer oben im Editor.

## Bedienung

- Die Card zeigt automatisch so viele **vollständige, lesbare Tageskacheln**, wie in die verfügbare Breite passen. Weitere Tage per Finger, Maus oder Pfeiltasten erreichen.
- Ein Tag kann angetippt werden, um seine Termine anzuzeigen. Die Leiste springt dabei nicht zurück.
- Mülltonnen zeigen abhängig von deinen Einstellungen Bilder, Namen, Tage bis zur Abholung und/oder das Datum.
- Die Kalender- und Müll-Einstellungen werden mit der normalen Dashboard-Konfiguration gespeichert.

## Aktualisieren

In HACS die neue Version installieren und das Dashboard neu laden. Falls noch eine alte Versionsnummer erscheint, die Dashboard-Ressourcen beziehungsweise den Browser-Cache aktualisieren. Die bisherige YAML kann unverändert verwendet werden. Der frühere Schlüssel `timeline_visible_days` wird ignoriert und beim nächsten Speichern im Editor entfernt; `timeline_days` legt weiterhin den Gesamtzeitraum fest.

**Manuelle Installation:** `ha-calendar-hub-card.js` aus einem GitHub-Release als Dashboard-Ressource einbinden und die Karte mit `type: custom:ha-calendar-hub-card` hinzufügen.

## Bei Problemen

- **Keine Termine:** Kalender-Entität und ihre Ereignisse in Home Assistant prüfen.
- **Keine Müllabholungen:** Suchbegriffe, ausgewählten Kalender und Suchzeitraum kontrollieren.
- **Alte Ansicht:** Versionsnummer im Editor prüfen und HACS-/Browser-Ressourcen aktualisieren.
