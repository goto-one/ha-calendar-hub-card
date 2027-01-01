# HA Calendar Hub Card — Update auf v0.1.0-alpha.17

## Was wurde korrigiert?

Die Alpha 16 setzte bei manuell gewähltem Hell oder Dunkel standardmäßig einen getönten Glas-Hintergrund. Das entspricht **nicht** der vom Nutzer gewünschten Heating-Topology-Card-Logik.

Alpha 17 übernimmt die Darstellung nach dem tatsächlichen Quellcode der **Heating Topology Card v0.7.3**:

- **Auto** folgt `hass.themes.darkMode` und wechselt damit zwischen den beiden Farbpaletten.
- **Hell** und **Dunkel** setzen nur die Farbpalette (Texte, Akzent, Status, Linien), nicht die Deckkraft.
- Kartenhintergrund, Rahmen und Schatten bleiben unabhängig eingestellt. Bestehende transparente Karten bleiben beim Farbwechsel transparent.
- In **Design → Innenflächen getrennt gestalten** können Terminliste, Müllbereich und Tagesleiste einzeln mit eigener Farbe und 0–100 % Deckkraft überschrieben werden.
- **Außenschatten** ist jetzt ebenfalls detaillierter einstellbar. Ohne Änderung gelten weiterhin die ursprünglichen `0 0 5px black`.
- Bestehende Kalender, Müllregeln, Bilder, Tagesleiste, Animationen und Schriftgrößen bleiben erhalten.

## Empfohlene Einstellungen für das lila Dashboard

Die bisherige YAML kann **unverändert** bleiben. Bei Verwendung der neuen Theme-Auswahl genügen:

```yaml
theme_mode: auto             # auto | light | dark
theme_surface: auto          # nutzt background_color/background_opacity
background_color: '#000000'
background_opacity: 0        # vollständig transparent, auch in Light/Dark
surface_style: transparent   # die inneren Felder bleiben transparent
border_width: 0
border_radius: 14
show_shadow: true
```

Wichtig: Ein bewusst gespeichertes `theme_surface: glass` oder `theme_surface: solid` bleibt als **explizite** Entscheidung erhalten. Für den vollständig transparenten Topology-Stil ist `theme_surface: auto` oder `transparent` richtig. Das lässt sich ohne YAML im Editor ändern.

## Installation / Update über GitHub und HACS

1. Das vollständige ZIP `ha-calendar-hub-card-v0.1.0-alpha.17.zip` entpacken.
2. Den Inhalt in dein **bestehendes** lokales GitHub-Repository `goto-one/ha-calendar-hub-card` übernehmen. Den `.git`-Ordner nicht löschen.
3. GitHub Desktop: mit der englischen Summary und Description aus `RELEASE_NOTES.md` committen und nach `main` pushen.
4. In Git Bash im Repository-Ordner:

```bash
git tag -a v0.1.0-alpha.17 -m "HA Calendar Hub Card alpha.17"
git push origin v0.1.0-alpha.17
```

5. In GitHub Actions den Build und das Release-Asset `ha-calendar-hub-card.js` prüfen.
6. Das neue Release im benutzerdefinierten HACS-Dashboard-Repository aktualisieren. Gegebenenfalls Browser-/Dashboardressourcen neu laden.
7. Im grafischen Editor muss in **allen fünf Reitern** dauerhaft `v0.1.0-alpha.17` sichtbar sein.

## Verifikation

- `npm run check`: **55 / 55** automatisierte Tests bestanden, JavaScript-Syntax und Einzeldatei-HACS-Build erfolgreich.
- `python3 tools/qa-browser-alpha17.py`: Chromium-Prüfung mit Selbstenthaltener JS-Datei. Geprüft: Live-Hell-/Dunkelwechsel bei Auto, Hintergrundtransparenz in jedem Modus, unabhängige Innenflächen, Schatten, Editor, Scrollposition und Mobilansicht.
- Die Prüfbilder liegen unter `design/alpha17-*.png`.
- Die **tatsächliche Home-Assistant-Installation** wurde noch nicht getestet; Live-Bestätigung steht aus.
