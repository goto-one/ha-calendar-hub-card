# HA Calendar Hub Card — Konfiguration (Alpha 17)

Alle Optionen sind im **grafischen Editor** erreichbar. YAML ist nicht erforderlich.

## Editor-Navigation

| Reiter | Einstellungen |
| --- | --- |
| **Kalender** | Hinzufügen/Entfernen von `calendar.*`-Entitäten; Anzeigename, Icon, Kalenderfarbe, Anzeigen in Agenda/Timeline, Müll-Erkennung |
| **Müll** | Abfallarten und Suchmuster, mitgelieferte transparente Bilder, eigenes Bild per Datei oder URL, Fallback-Icon, Farben |
| **Inhalte** | Sichtbare Bereiche, Überschriften, Balken rechts, einzelne Angaben in Müllkacheln, Vorschauzeiträume und Aktualisierungen |
| **Layout** | Sichtbare Tage und Pfeile; Terminzeilen, Schriftgrößen, Bildgrößen, Mindestbreiten, Abstände und Eckenradien |
| **Design** | Auto/Hell/Dunkel, Hintergrundflächen, Farben, Deckkraft, Außenrahmen, Schatten, Müllrahmen |

Die Bereiche werden auf- und zugeklappt. Damit sind die vielen optionalen Werte nicht ständig im Weg. Die Versionsnummer steht in der Kopfzeile des Editors und lässt sich nicht ausblenden. Die optionale Version in der *fertigen Karte* wird separat unter „Inhalte“ gesteuert.

## Hell-/Dunkelmodus – wie bei Heating Topology Card

```yaml
theme_mode: auto           # auto | light | dark
theme_surface: auto        # auto | glass | solid | transparent | custom
background_color: '#000000'
background_opacity: 0      # 0–100 %, unabhängig von theme_mode
surface_style: transparent
```

- **Auto:** erkennt die HA-Einstellung über `hass.themes.darkMode`; die Card wechselt die helle/dunkle Palette bei einer tatsächlichen HA-Theme-Änderung.
- **Hell/Dunkel:** wählen die jeweilige Farbpalette der Heating Topology Card für Haupt- und Zusatztext, Linien, Akzente und Statusfarben. **Sie ändern nie automatisch die Hintergrunddeckkraft.**
- `theme_surface: auto`: nutzt für **alle drei Modi** die bestehenden Werte von `background_color` + `background_opacity`, ohne Glas-Preset.
- `glass`, `solid`, `transparent`, `custom` bleiben als **ausdrücklich** wählbare Hintergrundvarianten vorhanden.
- Das äußere Rahmen-/Schattenmodell folgt wie bisher der Room Temp & Humidity Card; seine Einstellungen bleiben ebenfalls unabhängig vom Modus.

**Eigene Schriftfarben** lassen sich optional aktivieren:

```yaml
use_custom_colors: false
theme_text_color: '#e0e6eb'
theme_secondary_color: '#a6b0bb'
theme_accent_color: '#629bce'
theme_divider_color: '#8fa3c0'
```

Die Aktivierung im Editor übernimmt als Anfangswerte die gerade ausgewählte Palette. Individuelle Kalender- und Müllartenfarben bleiben unverändert.

### Innenflächen unabhängig anpassen

Jeder Bereich übernimmt normalerweise den gemeinsamen `surface_style`. Soll eine Fläche bewusst abweichen, wird ihre **eigene** Gestaltung aktiviert:

```yaml
agenda_background_custom: true
agenda_background_color: '#223344'
agenda_background_opacity: 0      # 0 % = komplett transparent

waste_background_custom: true
waste_background_color: '#223344'
waste_background_opacity: 25

timeline_background_custom: true
timeline_background_color: '#223344'
timeline_background_opacity: 0
```

Leere individuelle Farben verwenden den zum gewählten Modus passenden hellen/dunklen Panel-Farbton. Aktivierte 0 % sind ausdrücklich transparent. Ohne aktivierten Override bleibt die bisherige gemeinsame Kachelgestaltung vollständig erhalten.

### Außenschatten verfeinern

Der bisherige `show_shadow: true`-Standard bleibt mit **`0 0 5px black`** exakt erhalten. Optional kann der Schatten wie in Heating Topology konfiguriert werden:

```yaml
show_shadow: true
shadow_color: '#000000'
shadow_opacity: 100
shadow_blur: 5
shadow_spread: 0
shadow_x: 0
shadow_y: 0
```

Im grafischen Editor sind dafür eigene Felder vorhanden; Kalender und Müllabfuhr werden beim Zurücksetzen des Designs nicht verändert.

## Datumsdarstellung in der Terminliste (neu in beta.1)

```yaml
agenda_date_style: separator   # separator | boxed
```

Im grafischen Editor unter **Layout → Terminzeilen → Datumsdarstellung**:

- `separator` (Standard): Datum und Wochentag ohne eigenen Kasten; kurze vertikale Trennlinie zum Ereignis.
- `boxed`: Originaldarstellung mit einem gerahmten Datumsfeld, wie vor der Beta.

Diese Einstellung ändert weder Zeilenhöhe noch Schriftgröße oder die farbigen Ereignisicons. Der **Theme-Modus** befindet sich kompakt als Dropdown unter **Design → Darstellungsmodus**; `auto` folgt weiterhin `hass.themes.darkMode`.

## Abmessungen und Typografie

| Einstellung | Standard | Werte | Wirkung |
| --- | ---: | --- | --- |
| `card_padding` | 15 | 8–24 | Innenabstand der Karte (px) |
| `section_spacing` | 11 | 5–24 | Abstand über/unter Trennlinien (px) |
| `agenda_gap` | 5 | 2–14 | Abstand der Terminzeilen (px) |
| `header_font_size` | 19 | 14–26 | Hauptüberschrift (px) |
| `section_font_size` | 14 | 11–20 | Bereichsüberschriften (px) |
| `event_title_size` | 15 | 12–19 | Termintitel (px) |
| `event_meta_size` | 12,5 | 10–16 | Zusatztext (px) |
| `agenda_date_size` | 14 | 12–18 | Datumszahl links (px) |
| `timeline_number_size` | 16 | 13–22 | Tageszahl unten (px) |
| `timeline_weekday_size` | 11,5 | 9–15 | Wochentagskürzel unten (px) |
| `timeline_icon_size` | 14 | 10–20 | Ereignissymbole in Tagesfeldern (px) |
| `waste_title_size` | 12 | 10–17 | Abfallart (px) |
| `waste_countdown_size` | 12 | 10–18 | „In X Tagen“ (px) |
| `waste_date_size` | 10 | 9–15 | Abholdatum (px) |
| `event_radius` | 9 | 0–24 | Eckenradius Terminzeilen (px) |
| `day_radius` | 8 | 0–24 | Eckenradius Tagesfelder (px) |
| `status_radius` | 10 | 0–24 | Eckenradius Heute-Status (px) |
| `waste_tile_min_width` | 138 | 105–220 | Mindestbreite Müllkachel (px) |

Die drei vorhandenen `agenda_density`-Varianten (compact/balanced/comfortable) ändern zusätzlich die allgemeine Zeilenhöhe. Für schmale Geräte gelten angepasste Schriftgrößen und Mindest-Touchflächen. Mit „Größen und Abstände zurücksetzen“ im Editor werden nur die neuen Layoutgrößen zurückgesetzt; Kalender/Müllregeln bleiben erhalten.

## Bereits vorhandene Anzeigewerte

```yaml
show_agenda: true
show_waste: true
show_timeline: true
show_today_status: true
agenda_days: 14
max_events: 5
timeline_days: 14
timeline_visible_days: 8
timeline_show_arrows: true
waste_days: 60
max_waste: 6
waste_next_per_type: true
hide_today_waste_after: '10:00'
refresh_seconds: 60
agenda_density: balanced
waste_image_scale: 100
image_size: 90
show_event_accents: false
```

Die Sichtbarkeit des Tagesstreifens richtet sich nach der verfügbaren Kartenbreite. Mit aktiven Pfeilen werden bei üblicher Spaltenbreite sieben statt acht Tageskacheln nebeneinander angezeigt. Ein Klick auf später liegende Tage verändert die Scrollposition nicht. Eigene Kalenderfarben bleiben von den Theme-Paletten unabhängig.

## Außenrahmen und Schatten (wie Room Temp & Humidity Card in allen Modi)

```yaml
background_color: '#000000'
background_opacity: 0
border_color: '#ffffff'
border_opacity: 100
border_width: 0
border_radius: 14
show_shadow: true
```

In **allen** Farbmodi erhältst du bei den Standardwerten den bekannten Room-Card-Schatten `0 0 5px black` und eine unabhängige Rahmenstärke (Standard: 0px). Nur bei expliziter Anpassung gelten andere Schattenfarben oder -geometrien. Die komplette Karte bleibt read-only; Kalenderereignisse werden nicht bearbeitet.
