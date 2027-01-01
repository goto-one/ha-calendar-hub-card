# HA Calendar Hub Card – Anleitung

## Installation

1. Home Assistant → **HACS → Benutzerdefinierte Repositories** öffnen.
2. `https://github.com/goto-one/ha-calendar-hub-card` als **Dashboard** hinzufügen.
3. **HA Calendar Hub Card** installieren und gegebenenfalls das Dashboard neu laden.
4. Dashboard bearbeiten → **Karte hinzufügen** → **HA Calendar Hub Card** auswählen.

Keine zusätzliche Integration und keine YAML-Einrichtung erforderlich. Die Card wird über ein **benutzerdefiniertes HACS-Repository** installiert.

## Vorschau

| Dunkel | Hell |
| :---: | :---: |
| ![Dunkle Kalenderkarte](design/beta2-dark.png) | ![Helle Kalenderkarte](design/beta2-light.png) |

*Beispielansichten mit Demo-Terminen.* **Automatisch** übernimmt den Hell-/Dunkelmodus von Home Assistant; der Hintergrund bleibt unabhängig davon einstellbar.

## Vier Reiter im Editor

1. **Kalender:** Gewünschte `calendar.*`-Entitäten hinzufügen. Für Abfuhrtermine „Müll erkennen“ beim entsprechenden Kalender aktivieren.
2. **Müll:** Abfallarten auswählen, Suchbegriffe hinterlegen und die mitgelieferten Tonnenbilder, eigene Bilder oder Icons verwenden.
3. **Inhalte:** Das Feld **Heute stehen Termine an / keine Termine an** unter **Sichtbare Bereiche** separat ein- oder ausschalten. Auch die Terminliste, Müllabfuhr und Tagesleiste sind unabhängig schaltbar. Überschriften, Zeiträume, Müllinformationen und Bildgröße einstellen.
4. **Design:** Automatisch/Hell/Dunkel wählen sowie Hintergrundtransparenz, Innenflächen, Außenrahmen und Schatten einstellen.

**Erweiterte Einstellungen** sind für eigene Textfarben, individuelle Innenflächen und den äußeren Kartenrahmen verfügbar. Die Versionsnummer steht immer oben im Editor.

## Bedienung

- Die Tagesleiste zeigt automatisch so viele **vollständige Tage**, wie in die Karte passen. Weitere Tage sind per Pfeil, Maus oder Wischbewegung erreichbar.
- Ein Klick auf einen Tag filtert die Terminliste. Die horizontale Position bleibt erhalten.
- Müllkacheln können Bild, Name, Countdown und Datum unabhängig voneinander anzeigen.

## Update

Die neue Version in HACS installieren und das Dashboard neu laden. Die Anzeige des heutigen Terminstatus ist standardmäßig eingeschaltet und lässt sich unter **Inhalte → Sichtbare Bereiche** deaktivieren.

**Manuelle Installation:** `ha-calendar-hub-card.js` als Dashboard-Ressource einbinden und die Karte mit `type: custom:ha-calendar-hub-card` hinzufügen.
