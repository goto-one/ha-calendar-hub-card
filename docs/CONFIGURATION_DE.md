# HA Calendar Hub Card — Konfiguration (Alpha 16)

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

## Hell-/Dunkelmodus

```yaml
theme_mode: auto          # auto | light | dark
theme_surface: auto       # auto | glass | solid | transparent | custom
surface_style: transparent  # transparent | subtle | theme
```

- `auto`: verwendet die Home-Assistant-Theme-Farben und respektiert bestehende Einstellungen (`background_color` + `background_opacity`).
- `light`: eigene helle Palette für Schrift, Linien, Akzent, Status, Oberfläche und Schatten.
- `dark`: eigene dunkle Palette für dieselben Elemente.
- `theme_surface: auto`: bei `theme_mode: auto` bleiben bisherige Hintergrundfarbe/-Deckkraft erhalten. Bei festem `light` oder `dark` wird ein gut lesbares, leicht transparentes Glas-Preset verwendet.
- `glass`: leicht transparente helle/dunkle Fläche, `solid`: deckende Fläche, `transparent`: komplett transparent, `custom`: eigene Hintergrundfarbe und Deckkraft.

**Individuelle Farben** (optional):

```yaml
use_custom_colors: false  # im Editor aktivieren
theme_text_color: '#edf2fb'
theme_secondary_color: '#b0bfd5'
theme_accent_color: '#83baff'
theme_divider_color: '#8fa3c0'
```

Beim Aktivieren im grafischen Editor werden die Eingabefelder zunächst mit der aktuell gewählten hellen oder dunklen Palette vorbelegt. Wenn du eigene Farben verwendest, gelten sie für beide festen Modi, bis du sie wieder änderst oder zurücksetzt.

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

## Außenrahmen und Schatten (identisch zum Room-Card-Modell in Auto)

```yaml
background_color: '#000000'
background_opacity: 0
border_color: '#ffffff'
border_opacity: 100
border_width: 0
border_radius: 14
show_shadow: true
```

Bei `theme_mode: auto` erhältst du weiterhin den bekannten Room-Card-Schatten `0 0 5px black` und eine unabhängige Rahmenstärke (Standard: 0px). Die expliziten Licht-/Dunkelmodi haben eigene, farblich abgestimmte Schatten. Die komplette Karte bleibt read-only; Kalenderereignisse werden nicht bearbeitet.
