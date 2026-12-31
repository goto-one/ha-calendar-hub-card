/* Dependency-free Lovelace configuration editor. Uses calendar entities from hass.states. */
// Uploaded files are stored in the user's Lovelace configuration. Keep them
// reasonably small so the editor remains responsive without a server component.
const CUSTOM_IMAGE_MAX_BYTES = 8 * 1024 * 1024;
const CUSTOM_IMAGE_MAX_DIMENSION = 512;
const CUSTOM_IMAGE_MAX_DATA_URL_LENGTH = 900_000;

const WASTE_IMAGE_CHOICES = [
  ['bio', 'Biomüll (braun)'], ['rest', 'Restmüll (anthrazit)'], ['paper', 'Papier (blau)'], ['yellow-bin', 'Gelbe Tonne'], ['yellow-bag', 'Gelber Sack'], ['glass', 'Glas (grün)']
];
class HaCalendarHubEditor extends HTMLElement {
  constructor() {
    super(); this.attachShadow({ mode: 'open' }); this._config = normalizeConfig({}); this._tab = 'calendars'; this._hass = null; this._entitySignature = '';
    this.shadowRoot.addEventListener('click', e => this._onClick(e));
    this.shadowRoot.addEventListener('input', e => {
      if (e.target.dataset.path) this._updateField(e.target, false);
      if (e.target.dataset.path === 'waste_image_scale') {
        const readout = this.shadowRoot.querySelector('[data-image-percent]');
        if (readout) readout.textContent = `${e.target.value} %`;
      }
      if (['background_opacity', 'border_opacity'].includes(e.target.dataset.path)) {
        const readout = this.shadowRoot.querySelector(`[data-opacity="${e.target.dataset.path}"]`);
        if (readout) readout.textContent = `${e.target.value} %`;
      }
    });
    this.shadowRoot.addEventListener('change', e => this._onChange(e));
  }
  setConfig(config) {
    if (!config) return;
    const normalized = normalizeConfig(config);
    if (JSON.stringify(normalized) === JSON.stringify(this._config)) return;
    this._config = normalized; this._render();
  }
  set hass(value) {
    this._hass = value;
    const sig = Object.keys(value?.states || {}).filter(x => x.startsWith('calendar.')).sort().join('|');
    if (sig !== this._entitySignature) { this._entitySignature = sig; this._render(); }
  }
  get hass() { return this._hass; }
  connectedCallback() { this._render(); }
  _fire() { this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: copy(this._config) }, bubbles: true, composed: true })); }
  _setPath(path, value) {
    const segments = path.split('.'); let target = this._config;
    for (let i = 0; i < segments.length - 1; i++) { target = target[segments[i]]; if (!target) return; }
    target[segments[segments.length - 1]] = value; this._fire();
  }
  _updateField(el, rerender) {
    let value;
    if (el.type === 'checkbox') value = el.checked;
    else if (el.type === 'number' || el.type === 'range') value = Number(el.value);
    else value = el.value;
    this._setPath(el.dataset.path, value);
    if (rerender) this._render();
  }
  _onClick(event) {
    const button = event.target.closest('button'); if (!button) return;
    if (button.dataset.tab) { this._tab = button.dataset.tab; this._render(); return; }
    const action = button.dataset.action;
    if (action === 'add-calendar') {
      const selector = this.shadowRoot.querySelector('[data-calendar-picker]');
      const entity = selector?.value;
      if (!entity) return;
      const name = this._hass?.states?.[entity]?.attributes?.friendly_name || entity;
      if (!this._config.calendars.some(c => c.entity === entity)) this._config.calendars.push({ entity, name, enabled: true, agenda: true, timeline: true, scan_waste: true, icon: '', color: '#69a6da' });
    } else if (action === 'delete-calendar') this._config.calendars.splice(Number(button.dataset.index), 1);
    else if (action === 'add-waste') this._config.waste_types.push({ id: `custom-${Date.now()}`, label: 'Neue Abfallart', patterns: '', image: '', icon: 'mdi:trash-can-outline', color: '#8d96a6', enabled: true });
    else if (action === 'delete-waste') this._config.waste_types.splice(Number(button.dataset.index), 1);
    else return;
    this._fire(); this._render();
  }
  _onChange(event) {
    const el = event.target;
    if (el.dataset.uploadIndex !== undefined) { this._uploadImage(el, Number(el.dataset.uploadIndex)); return; }
    if (el.dataset.wasteMode !== undefined) {
      const i = Number(el.dataset.wasteMode); const w = this._config.waste_types[i]; if (!w) return;
      w.image = el.value === 'builtin' ? `builtin:${Object.hasOwn(WASTE_IMAGES, w.id) ? w.id : 'bio'}` : el.value === 'icon' ? '' : 'custom:';
      this._fire(); this._render(); return;
    }
    if (el.dataset.wasteImagePreset !== undefined) {
      const i = Number(el.dataset.wasteImagePreset); this._config.waste_types[i].image = `builtin:${el.value}`;
      this._fire(); this._render(); return;
    }
    if (el.dataset.path) this._updateField(el, true);
  }
  async _uploadImage(input, index) {
    const file = input.files?.[0];
    const wasteType = this._config.waste_types[index];
    if (!file || !wasteType) return;

    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) {
      alert('Bitte PNG, JPG oder WebP wählen.');
      return;
    }
    if (file.size > CUSTOM_IMAGE_MAX_BYTES) {
      alert('Bild ist größer als 8 MB.');
      return;
    }

    try {
      const blobUrl = URL.createObjectURL(file);
      let image;
      try {
        image = await new Promise((resolve, reject) => {
          const element = new Image();
          element.onload = () => resolve(element);
          element.onerror = () => reject(new Error('Bilddatei konnte nicht geladen werden'));
          element.src = blobUrl;
        });
      } finally {
        URL.revokeObjectURL(blobUrl);
      }

      const ratio = Math.min(1, CUSTOM_IMAGE_MAX_DIMENSION /
        Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas ist nicht verfügbar');
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      const data = canvas.toDataURL('image/webp', 0.88);
      if (!data.startsWith('data:image/')) throw new Error('Bildformat nicht unterstützt');
      if (data.length > CUSTOM_IMAGE_MAX_DATA_URL_LENGTH) {
        throw new Error('Bild überschreitet die maximale Konfigurationsgröße');
      }

      // An entry may have been deleted while the browser was reading a file.
      if (this._config.waste_types[index] !== wasteType) return;
      wasteType.image = data;
      this._fire();
      this._render();
    } catch (error) {
      alert(`Bild konnte nicht übernommen werden: ${error?.message || error}`);
    }
  }
  _calendarPanel() {
    const all = Object.keys(this._hass?.states || {}).filter(x => x.startsWith('calendar.')).sort();
    const available = all.filter(x => !this._config.calendars.some(c => c.entity === x));
    const rows = this._config.calendars.map((c, i) => `
      <div class="item"><div class="itemtop"><ha-icon icon="${esc(c.icon || 'mdi:calendar-outline')}"></ha-icon><strong>${esc(c.name || c.entity)}</strong><button class="ghost danger" data-action="delete-calendar" data-index="${i}" title="Kalender entfernen">✕</button></div>
      <div class="muted">${esc(c.entity)}</div><div class="cols"><div class="field"><label>Anzeigename</label><input data-path="calendars.${i}.name" value="${esc(c.name || '')}"></div><div class="field"><label>Icon (optional)</label><input placeholder="mdi:calendar" data-path="calendars.${i}.icon" value="${esc(c.icon || '')}"></div></div>
      <div class="row"><label class="check"><input type="checkbox" data-path="calendars.${i}.enabled" ${c.enabled !== false ? 'checked' : ''}> Aktiv</label><label class="check"><input type="checkbox" data-path="calendars.${i}.agenda" ${c.agenda !== false ? 'checked' : ''}> Terminliste</label><label class="check"><input type="checkbox" data-path="calendars.${i}.timeline" ${c.timeline !== false ? 'checked' : ''}> Tagesleiste</label><label class="check"><input type="checkbox" data-path="calendars.${i}.scan_waste" ${c.scan_waste !== false ? 'checked' : ''}> Müll erkennen</label></div>
      <div class="row"><span class="muted">Akzentfarbe</span><input type="color" data-path="calendars.${i}.color" value="${esc(safeColor(c.color, '#69a6da'))}"></div></div>`).join('');
    return `<div class="panel"><div class="title">Kalender auswählen</div><div class="hint">Wähle beliebige Kalender-Entitäten. Die Abfallarten werden anhand der Terminbezeichnung erkannt.</div>${rows || '<div class="empty">Noch kein Kalender hinzugefügt.</div>'}
      <div class="item"><div class="row"><select data-calendar-picker ${available.length ? '' : 'disabled'}>${available.map(entity => `<option value="${esc(entity)}">${esc(this._hass?.states?.[entity]?.attributes?.friendly_name || entity)} (${esc(entity)})</option>`).join('')}</select><button class="primary" data-action="add-calendar" ${available.length ? '' : 'disabled'}>+ Hinzufügen</button></div><div class="hint">Erfasst nur Kalender aus Home Assistant (calendar.*).</div></div></div>`;
  }
  _wastePanel() {
    const items = this._config.waste_types.map((w, i) => {
      const value = String(w.image || '');
      const mode = value.startsWith('builtin:') ? 'builtin' : value === '' ? 'icon' : 'custom';
      const selected = value.startsWith('builtin:') ? value.slice(8) : 'bio';
      const source = resolveWasteImage(w); const stored = value.startsWith('data:');
      return `<div class="item"><div class="itemtop">${source ? `<img class="wimg" src="${esc(source)}" alt="${esc(w.label)}">` : `<ha-icon class="wico" icon="${esc(w.icon || 'mdi:trash-can-outline')}"></ha-icon>`}<strong>${esc(w.label || 'Abfallart')}</strong><button class="ghost danger" data-action="delete-waste" data-index="${i}" title="Abfallart entfernen">✕</button></div>
      <div class="row"><label class="check"><input type="checkbox" data-path="waste_types.${i}.enabled" ${w.enabled !== false ? 'checked' : ''}> Aktiv</label></div>
      <div class="cols"><div class="field"><label>Bezeichnung</label><input data-path="waste_types.${i}.label" value="${esc(w.label || '')}"></div><div class="field"><label>Suchbegriffe (Komma-getrennt)</label><input data-path="waste_types.${i}.patterns" value="${esc(w.patterns || '')}"></div></div>
      <div class="cols"><div class="field"><label>Bildquelle</label><select data-waste-mode="${i}"><option value="builtin" ${mode === 'builtin' ? 'selected' : ''}>Mitgeliefertes Bild</option><option value="custom" ${mode === 'custom' ? 'selected' : ''}>Eigenes Bild</option><option value="icon" ${mode === 'icon' ? 'selected' : ''}>Nur Icon</option></select></div>${mode === 'builtin' ? `<div class="field"><label>Standardgrafik</label><select data-waste-image-preset="${i}">${WASTE_IMAGE_CHOICES.map(([id, text]) => `<option value="${id}" ${id === selected ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select></div>` : ''}</div>
      ${mode === 'custom' ? `<div class="field"><label>Bildpfad in Home Assistant (alternativ zum Upload)</label><input data-path="waste_types.${i}.image" value="${stored ? '' : esc(value === 'custom:' ? '' : value)}" placeholder="/local/waste/meine-tonne.png"></div><div class="field"><label>Eigenes Bild direkt in die Card-Konfiguration hochladen</label><input type="file" accept="image/png,image/jpeg,image/webp" data-upload-index="${i}"></div>${stored ? '<div class="upload-note">✓ Benutzerbild gespeichert (als komprimiertes WebP in dieser Kartenkonfiguration).</div>' : ''}` : ''}
      <div class="cols"><div class="field"><label>Fallback-Icon</label><input data-path="waste_types.${i}.icon" value="${esc(w.icon || 'mdi:trash-can-outline')}"></div><div class="field"><label>Akzentfarbe</label><input type="color" data-path="waste_types.${i}.color" value="${esc(safeColor(w.color, '#8d96a6'))}"></div></div></div>`;
    }).join('');
    return `<div class="panel"><div class="title">Müllabfuhr</div><div class="note">Die Suche funktioniert in beliebigen eingebundenen Kalendern über Begriffe im Ereignistitel. Standardbilder gehören bereits zum Karten-Build.</div>${items}<button class="primary" data-action="add-waste">+ Abfallart hinzufügen</button><div class="hint">Bild-Fallback: Benutzerbild → passendes Standardbild → Icon. Hochgeladene Bilder werden auf max. 512 Pixel verkleinert und direkt in der Dashboard-Konfiguration gespeichert.</div></div>`;
  }
  _checkbox(path, label) { const val = path.split('.').reduce((x, p) => x?.[p], this._config); return `<label class="check"><input type="checkbox" data-path="${path}" ${val ? 'checked' : ''}> ${label}</label>`; }
  _num(path, title, min, max) { const val = path.split('.').reduce((x, p) => x?.[p], this._config); return `<div class="fieldrow"><label>${title}</label><input type="number" min="${min}" max="${max}" data-path="${path}" value="${esc(val)}"></div>`; }
  _displayPanel() {
    const c = this._config;
    const heading = (switchPath, inputPath, defaultLabel) => `<div class="heading-setting"><div class="row">${this._checkbox(switchPath, `Titel anzeigen: ${defaultLabel}`)}</div><div class="field"><label>Eigene Überschrift (leer = Standard)</label><input data-path="${inputPath}" value="${esc(c[inputPath] || '')}" placeholder="${esc(defaultLabel)}" ${!c[switchPath] ? 'disabled' : ''}></div></div>`;
    return `<div class="panel">
      <div class="title">Anzeigebereiche</div>
      <div class="item"><div class="row">${this._checkbox('show_agenda', 'Terminliste')}${this._checkbox('show_waste', 'Müllabfuhr')}${this._checkbox('show_timeline', 'Tagesleiste')}</div><div class="row">${this._checkbox('show_today_status', 'Heutigen Status anzeigen')}${this._checkbox('waste_show_in_agenda', 'Müllabfuhr auch in Terminliste')}</div></div>
      <div class="item"><div class="title">Überschriften</div><div class="hint">Jeden Titel separat ändern oder abschalten. Die Texte rechts oben erscheinen nicht mehr.</div>
        <div class="heading-setting"><div class="row">${this._checkbox('show_title', 'Haupttitel anzeigen')}</div><div class="field"><label>Haupttitel</label><input data-path="title" value="${esc(c.title || '')}" placeholder="📅 Termine" ${!c.show_title ? 'disabled' : ''}></div></div>
        ${heading('show_agenda_title', 'agenda_title', 'Anstehende Termine')}
        ${heading('show_waste_title', 'waste_title', 'Müllabfuhr')}
        ${heading('show_timeline_title', 'timeline_title', 'Kalenderübersicht')}
      </div>
      <div class="item"><div class="title">Terminliste</div>
        <div class="field"><label>Höhe und Abstände der Terminzeilen</label>
          <select data-path="agenda_density">
            <option value="compact" ${c.agenda_density === 'compact' ? 'selected' : ''}>Kompakt</option>
            <option value="balanced" ${c.agenda_density === 'balanced' ? 'selected' : ''}>Ausgewogen (Standard)</option>
            <option value="comfortable" ${c.agenda_density === 'comfortable' ? 'selected' : ''}>Großzügig</option>
          </select>
        </div>
        <div class="hint">Die farbigen Icons bleiben erhalten. Die senkrechten Farbbalken rechts sind optional.</div>
        <div class="row">${this._checkbox('show_event_accents', 'Farbige Balken rechts neben Terminen anzeigen')}</div>
      </div>
      <div class="item"><div class="title">Inhalte der Müllabfuhr-Kacheln</div><div class="hint">Bild, Name, Countdown und Datum sind einzeln ein- und ausblendbar. Auch nur ein Bild ist möglich.</div><div class="row">${this._checkbox('waste_show_image', 'Tonnenbild')}${this._checkbox('waste_show_label', 'Name / Text')}${this._checkbox('waste_show_countdown', 'Countdown (in Tagen)')}${this._checkbox('waste_show_date', 'Datum')}</div></div>
      <div class="item"><div class="title">Zeiträume und Anzahl</div>${this._num('agenda_days', 'Vorschau Terminliste (Tage)', 1, 90)}${this._num('max_events', 'Maximale Termine in der Liste', 1, 50)}${this._num('timeline_days', 'Zeitraum der Tagesleiste (Tage)', 3, 60)}${this._num('timeline_visible_days', 'Tage gleichzeitig sichtbar (Zielwert)', 6, 14)}<div class="hint">Standard: 8 Tage ohne Pfeile. Wenn weitere Tage folgen und Pfeile aktiv sind, bleibt links und rechts ein eigener Navigationsplatz frei – normalerweise sind dann 7 Tage gleichzeitig sichtbar. Mindestbreite pro Tag: 44 px.</div>${this._num('waste_days', 'Müllabfuhr-Suchzeitraum (Tage)', 1, 365)}${this._num('max_waste', 'Maximale Müllabholungen', 1, 30)}${this._checkbox('waste_next_per_type', 'Nur nächste Abholung je Abfallart')}</div>
      <div class="item"><div class="title">Navigation der Tagesleiste</div><div class="row">${this._checkbox('timeline_show_arrows', 'Pfeile nur bei weiteren Tagen anzeigen')}</div><div class="hint">Die transparenten Pfeile stehen in eigenen Feldern links und rechts, blenden weich ein und aus und überdecken keine Tage. Sie erscheinen nur bei weiteren Tagen in dieser Richtung. Wischen, Ziehen und stabile Tagesauswahl bleiben erhalten.</div></div>
      <div class="item"><div class="title">Zeitsteuerung</div><div class="field"><label>Heutige Abholung ausblenden nach</label><input type="time" data-path="hide_today_waste_after" value="${esc(c.hide_today_waste_after)}"></div>${this._num('refresh_seconds', 'Aktualisierungsintervall (Sekunden)', 30, 3600)}</div>
    </div>`;
  }
  _designPanel() {
    const c = this._config;
    return `<div class="panel"><div class="title">Darstellung und Theme</div>
      <div class="item"><div class="field"><label>Transparenz der Termin- und Tageskacheln</label><select data-path="surface_style"><option value="transparent" ${c.surface_style === 'transparent' ? 'selected' : ''}>Vollständig transparent</option><option value="subtle" ${c.surface_style === 'subtle' ? 'selected' : ''}>Leicht getönt (transparent)</option><option value="theme" ${c.surface_style === 'theme' ? 'selected' : ''}>Theme-Hintergrund</option></select></div>
      <div class="field"><div class="fieldrow"><label>Größe der Mülltonnenbilder</label><strong data-image-percent>${c.waste_image_scale} %</strong></div><input type="range" min="40" max="200" step="5" data-path="waste_image_scale" value="${c.waste_image_scale}" aria-label="Größe der Mülltonnenbilder in Prozent"><div class="scale-marks"><span>40 %</span><span>100 %</span><span>200 %</span></div><div class="hint">100 % entspricht der bisherigen Bildgröße (Alpha 2). Die Kacheln passen sich an und behalten ihre Proportionen.</div></div>
      <div class="item"><div class="title">Hintergrund &amp; Außenrahmen (wie Room Temp &amp; Humidity Card)</div>
        <div class="hint">Gleiche CSS-Logik wie die Room Temp &amp; Humidity Card v1.5.4: transparenter Hintergrund, Rahmen mit eigener Deckkraft und exakt 0 0 5px schwarzer Schatten. Standard-Rahmenbreite ist 0 px.</div>
        <div class="row"><div class="field"><label>Hintergrundfarbe</label><input type="color" data-path="background_color" value="${esc(c.background_color)}"></div>
        <div class="field"><label>Rahmenfarbe</label><input type="color" data-path="border_color" value="${esc(c.border_color)}"></div></div>
        <div class="field"><div class="fieldrow"><label>Deckkraft Hintergrund</label><strong data-opacity="background_opacity">${c.background_opacity} %</strong></div>
        <input type="range" min="0" max="100" step="1" data-path="background_opacity" value="${c.background_opacity}"></div>
        <div class="field"><div class="fieldrow"><label>Deckkraft Rahmen</label><strong data-opacity="border_opacity">${c.border_opacity} %</strong></div>
        <input type="range" min="0" max="100" step="1" data-path="border_opacity" value="${c.border_opacity}"></div>
        ${this._num('border_width', 'Rahmenbreite (px; 0 = nur Schatten)', 0, 8)}
        ${this._num('border_radius', 'Eckenradius der gesamten Card (px)', 0, 40)}
        ${this._checkbox('show_shadow', 'Schatten anzeigen (0 0 5px schwarz)')}
      </div>
      <div class="item"><div class="title">Rahmen der Müllabfuhr-Kacheln</div>
        <div class="hint">Der erste Abholtermin wird nicht mehr blau hervorgehoben. Standardmäßig verwenden alle Kacheln denselben dezenten grauen Rahmen.</div>
        <div class="field"><label>Rahmenstil</label><select data-path="waste_border_mode">
          <option value="subtle" ${c.waste_border_mode === 'subtle' ? 'selected' : ''}>Neutral / grau (Standard)</option>
          <option value="accent" ${c.waste_border_mode === 'accent' ? 'selected' : ''}>HA-Akzentfarbe</option>
          <option value="custom" ${c.waste_border_mode === 'custom' ? 'selected' : ''}>Eigene Farbe</option>
          <option value="none" ${c.waste_border_mode === 'none' ? 'selected' : ''}>Kein Rahmen</option>
        </select></div>
        ${c.waste_border_mode === 'custom' ? `<div class="field"><label>Rahmenfarbe</label><input type="color" data-path="waste_border_color" value="${esc(safeColor(c.waste_border_color, '#858b96'))}"></div>` : ''}
        ${c.waste_border_mode === 'none' ? '' : `${this._num('waste_border_width', 'Rahmenstärke (px)', 0, 5)}`}
        ${this._num('waste_border_radius', 'Eckenradius Müllkacheln (px)', 0, 40)}
      </div>
      ${this._checkbox('compact', 'Kompakte Darstellung')}${this._checkbox('show_version', 'Versionszeile auf der fertigen Card anzeigen (optional)')}</div>
      <div class="note">Die Tagesleiste lässt sich am Handy wischen und mit der Maus ziehen. Die Versionsnummer im Editor bleibt immer sichtbar; die Versionszeile auf der Karte selbst ist separat optional.</div>
    </div>`;
  }
  _render() {
    if (!this.shadowRoot) return;
    const tabs = [['calendars', '📅 Kalender'], ['waste', '♻ Müll'], ['display', '▦ Anzeige'], ['design', '⚙ Design']];
    const body = this._tab === 'calendars' ? this._calendarPanel() : this._tab === 'waste' ? this._wastePanel() : this._tab === 'display' ? this._displayPanel() : this._designPanel();
    this.shadowRoot.innerHTML = `<style>${EDITOR_CSS}</style><div class="wrap"><div class="editor-header"><strong>HA Calendar Hub Card</strong><span class="editor-version" data-version>v${VERSION}</span></div><div class="tabs">${tabs.map(([id, title]) => `<button type="button" class="${this._tab === id ? 'active' : ''}" data-tab="${id}">${title}</button>`).join('')}</div>${body}</div>`;
  }
}
