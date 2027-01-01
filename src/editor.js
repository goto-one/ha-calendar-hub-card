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
    super(); this.attachShadow({ mode: 'open' }); this._config = normalizeConfig({}); this._tab = 'calendars'; this._showAdvanced = false; this._hass = null; this._entitySignature = '';
    this._openGroups = new Set(['display-main', 'display-search', 'layout-main', 'design-mode', 'waste-bio', 'calendar-0']);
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
    this.shadowRoot.addEventListener('toggle', e => {
      const details = e.target;
      if (!details?.dataset?.group || !details.isConnected) return;
      if (details.open) this._openGroups.add(details.dataset.group);
      else this._openGroups.delete(details.dataset.group);
    }, true);
  }
  setConfig(config) {
    if (!config) return;
    const normalized = normalizeConfig(config);
    if (JSON.stringify(normalized) === JSON.stringify(this._config)) return;
    const active = this.shadowRoot.activeElement;
    const path = active?.dataset?.path;
    const index = path && typeof active.selectionStart === 'number' ? active.selectionStart : null;
    this._config = normalized; this._render();
    if (path) {
      const replacement = Array.from(this.shadowRoot.querySelectorAll('[data-path]'))
        .find(node => node.dataset.path === path && !node.disabled);
      if (replacement) {
        replacement.focus({ preventScroll: true });
        if (index !== null && typeof replacement.setSelectionRange === 'function') {
          try { replacement.setSelectionRange(index, index); } catch (_) { /* non-text input */ }
        }
      }
    }
  }
  set hass(value) {
    const priorTheme = themeSignature(this._hass);
    this._hass = value;
    const sig = Object.keys(value?.states || {}).filter(x => x.startsWith('calendar.')).sort().join('|');
    if (sig !== this._entitySignature || priorTheme !== themeSignature(value)) {
      this._entitySignature = sig; this._render();
    }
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
    if (el.dataset.path === 'use_custom_colors' && value === true && !this._config.use_custom_colors) {
      // Checkbox input fires before change. Copy the active palette here,
      // before publishing the new config to the host, to avoid a short
      // white-on-white state when enabling custom colors in Light mode.
      const paletteName = this._config.theme_mode === 'auto'
        ? (isHassDark(this._hass) ? 'dark' : 'light') : this._config.theme_mode;
      const palette = HUB_PALETTES[paletteName];
      Object.assign(this._config, {
        theme_text_color: palette.text, theme_secondary_color: palette.muted,
        theme_accent_color: palette.accent,
        theme_divider_color: paletteName === 'light' ? '#64717e' : '#a6b0bb',
      });
    }
    this._setPath(el.dataset.path, value);
    if (rerender) this._render();
  }
  _onClick(event) {
    const button = event.target.closest('button'); if (!button) return;
    if (button.dataset.tab) { this._tab = button.dataset.tab; this._render(); return; }
    if (button.dataset.action === 'toggle-advanced') { this._showAdvanced = !this._showAdvanced; this._render(); return; }
    if (button.dataset.action === 'reset-theme') {
      for (const key of ['theme_mode', 'theme_surface', 'use_custom_colors',
        'background_color', 'background_opacity', 'border_color', 'border_opacity',
        'border_width', 'border_radius', 'show_shadow', 'background', 'surface_style',
        'waste_border_mode', 'waste_border_color', 'waste_border_width', 'waste_border_radius',
        'theme_text_color', 'theme_secondary_color', 'theme_accent_color', 'theme_divider_color',
        'agenda_background_custom', 'agenda_background_color', 'agenda_background_opacity',
        'waste_background_custom', 'waste_background_color', 'waste_background_opacity',
        'timeline_background_custom', 'timeline_background_color', 'timeline_background_opacity',
        'shadow_color', 'shadow_opacity', 'shadow_blur', 'shadow_spread', 'shadow_x', 'shadow_y']) {
        this._config[key] = copy(DEFAULT_CONFIG[key]);
      }
      this._fire(); this._render(); return;
    }
    if (button.dataset.action === 'reset-layout') {
      for (const key of ['card_padding', 'section_spacing', 'agenda_gap', 'agenda_date_style',
        'agenda_density', 'waste_image_scale', 'image_size', 'compact',
        'header_font_size', 'section_font_size', 'event_title_size', 'event_meta_size',
        'agenda_date_size', 'timeline_number_size', 'timeline_weekday_size',
        'timeline_icon_size', 'waste_title_size', 'waste_countdown_size',
        'waste_date_size', 'event_radius', 'day_radius', 'status_radius',
        'waste_tile_min_width']) this._config[key] = copy(DEFAULT_CONFIG[key]);
      this._fire(); this._render(); return;
    }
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
    const rows = this._config.calendars.map((c, i) => this._group(`calendar-${i}`,
      c.name || c.entity, `${c.enabled === false ? 'Deaktiviert · ' : ''}${c.entity}`, `
      <div class="row"><ha-icon icon="${esc(c.icon || 'mdi:calendar-outline')}"></ha-icon>
        <span class="muted">${esc(c.entity)}</span>
        <button class="ghost danger push-right" data-action="delete-calendar" data-index="${i}" title="Kalender entfernen">✕ Entfernen</button></div>
      <div class="cols"><div class="field"><label>Anzeigename</label>
        <input data-path="calendars.${i}.name" value="${esc(c.name || '')}"></div>
        <div class="field"><label>Icon (optional)</label><input placeholder="mdi:calendar"
          data-path="calendars.${i}.icon" value="${esc(c.icon || '')}"></div></div>
      <div class="row"><label class="check"><input type="checkbox" data-path="calendars.${i}.enabled" ${c.enabled !== false ? 'checked' : ''}> Aktiv</label>
        <label class="check"><input type="checkbox" data-path="calendars.${i}.agenda" ${c.agenda !== false ? 'checked' : ''}> Terminliste</label>
        <label class="check"><input type="checkbox" data-path="calendars.${i}.timeline" ${c.timeline !== false ? 'checked' : ''}> Tagesleiste</label>
        <label class="check"><input type="checkbox" data-path="calendars.${i}.scan_waste" ${c.scan_waste !== false ? 'checked' : ''}> Müll erkennen</label></div>
      <div class="row"><span class="muted">Akzentfarbe</span>
        <input type="color" data-path="calendars.${i}.color" value="${esc(safeColor(c.color, '#69a6da'))}"></div>
    `)).join('');
    return `<div class="panel"><div class="intro"><div class="title">Kalender verwalten</div>
    </div>
      ${rows || '<div class="empty">Noch kein Kalender hinzugefügt.</div>'}
      <div class="item"><div class="title">Kalender hinzufügen</div>
        <div class="row"><select data-calendar-picker ${available.length ? '' : 'disabled'}>
          ${available.map(entity => `<option value="${esc(entity)}">${esc(this._hass?.states?.[entity]?.attributes?.friendly_name || entity)} (${esc(entity)})</option>`).join('')}</select>
          <button class="primary" data-action="add-calendar" ${available.length ? '' : 'disabled'}>+ Hinzufügen</button></div>
        </div></div>`;
  }
  _wastePanel() {
    const items = this._config.waste_types.map((w, i) => {
      const value = String(w.image || '');
      const mode = value.startsWith('builtin:') ? 'builtin' : value === '' ? 'icon' : 'custom';
      const selected = value.startsWith('builtin:') ? value.slice(8) : 'bio';
      const source = resolveWasteImage(w); const stored = value.startsWith('data:');
      const body = `<div class="row">${source ? `<img class="wimg" src="${esc(source)}" alt="${esc(w.label)}">` : `<ha-icon class="wico" icon="${esc(w.icon || 'mdi:trash-can-outline')}"></ha-icon>`}
        <label class="check"><input type="checkbox" data-path="waste_types.${i}.enabled" ${w.enabled !== false ? 'checked' : ''}> Aktiv</label>
        <button class="ghost danger push-right" data-action="delete-waste" data-index="${i}" title="Abfallart entfernen">✕ Entfernen</button></div>
        <div class="cols"><div class="field"><label>Bezeichnung</label><input data-path="waste_types.${i}.label" value="${esc(w.label || '')}"></div>
          <div class="field"><label>Suchbegriffe (Komma-getrennt)</label><input data-path="waste_types.${i}.patterns" value="${esc(w.patterns || '')}"></div></div>
        <div class="cols"><div class="field"><label>Bildquelle</label><select data-waste-mode="${i}">
          <option value="builtin" ${mode === 'builtin' ? 'selected' : ''}>Mitgeliefertes Bild</option>
          <option value="custom" ${mode === 'custom' ? 'selected' : ''}>Eigenes Bild</option>
          <option value="icon" ${mode === 'icon' ? 'selected' : ''}>Nur Icon</option></select></div>
          ${mode === 'builtin' ? `<div class="field"><label>Standardgrafik</label><select data-waste-image-preset="${i}">
            ${WASTE_IMAGE_CHOICES.map(([id,text])=>`<option value="${id}" ${id === selected ? 'selected' : ''}>${esc(text)}</option>`).join('')}</select></div>` : ''}</div>
        ${mode === 'custom' ? `<div class="field"><label>Bildpfad in Home Assistant</label>
          <input data-path="waste_types.${i}.image" value="${stored ? '' : esc(value === 'custom:' ? '' : value)}" placeholder="/local/waste/meine-tonne.png"></div>
          <div class="field"><label>Eigenes Bild aus Datei übernehmen</label>
          <input type="file" accept="image/png,image/jpeg,image/webp" data-upload-index="${i}"></div>
          ${stored ? '<div class="upload-note">✓ Benutzerbild gespeichert (komprimiertes WebP in dieser Kartenkonfiguration).</div>' : ''}` : ''}
        <div class="cols"><div class="field"><label>Fallback-Icon</label><input data-path="waste_types.${i}.icon" value="${esc(w.icon || 'mdi:trash-can-outline')}"></div>
          <div class="field"><label>Akzentfarbe</label><input type="color" data-path="waste_types.${i}.color" value="${esc(safeColor(w.color, '#8d96a6'))}"></div></div>`;
      return this._group(`waste-${w.id}`, w.label || 'Abfallart',
        `${w.enabled === false ? 'Deaktiviert · ' : ''}Erkennung: ${w.patterns || 'keine Suchbegriffe'}`, body);
    }).join('');
    return `<div class="panel"><div class="intro"><div class="title">Müllabfuhr verwalten</div>
    </div>
      ${items}
      <button class="primary" data-action="add-waste">+ Abfallart hinzufügen</button>
    </div>`;
  }
  _checkbox(path, label) { const val = path.split('.').reduce((x, p) => x?.[p], this._config); return `<label class="check"><input type="checkbox" data-path="${path}" ${val ? 'checked' : ''}> ${label}</label>`; }
  _num(path, title, min, max, step = 1) { const val = path.split('.').reduce((x, p) => x?.[p], this._config); return `<div class="fieldrow"><label>${title}</label><input type="number" min="${min}" max="${max}" step="${step}" data-path="${path}" value="${esc(val)}"></div>`; }
  _group(id, title, lead, content) {
    const open = this._openGroups.has(id) ? ' open' : '';
    return `<details class="item disclosure" data-group="${esc(id)}"${open}>
      <summary><span class="disclosure-title">${esc(title)}</span><span class="disclosure-lead">${esc(lead)}</span></summary>
      <div class="detail-body">${content}</div></details>`;
  }
  _advanced(content) { return this._showAdvanced ? content : ''; }
  _select(path, label, options) {
    const current = this._config[path];
    return `<div class="field"><label>${esc(label)}</label><select data-path="${path}">${options.map(([id, name]) =>
      `<option value="${esc(id)}" ${current === id ? 'selected' : ''}>${esc(name)}</option>`).join('')}</select></div>`;
  }
  _displayPanel() {
    const c = this._config;
    const heading = (showKey, titleKey, label) => `<div class="heading-setting">
      <div class="row">${this._checkbox(showKey, label)}</div>
      ${c[showKey] ? `<div class="field"><label>Text (leer = Standard)</label><input data-path="${titleKey}" value="${esc(c[titleKey] || '')}" placeholder="${esc(label)}"></div>` : ''}</div>`;
    return `<div class="panel">
      ${this._group('display-main', 'Bereiche anzeigen', 'Termine · Müll · Tagesleiste', `
        <div class="row">${this._checkbox('show_agenda','Terminliste')}${this._checkbox('show_waste','Müllabfuhr')}${this._checkbox('show_timeline','Tagesleiste')}</div>
        <div class="row">${this._checkbox('show_today_status','Heutigen Status anzeigen')}</div>
      `)}
      ${this._group('display-search', 'Anzahl und Zeitraum', 'Termine und Müllabholungen', `
        ${this._num('agenda_days','Termine im Voraus (Tage)',1,90)}
        ${this._num('max_events','Anzahl Termine',1,50)}
        ${this._num('waste_days','Müllabfuhr suchen (Tage)',1,365)}
        <div class="row">${this._checkbox('waste_next_per_type','Nur nächste Abholung je Müllart')}</div>
      `)}
      ${this._group('display-headings', 'Überschriften', 'Namen ändern oder ausblenden', `
        ${heading('show_title','title','Haupttitel')}
        ${heading('show_agenda_title','agenda_title','Anstehende Termine')}
        ${heading('show_waste_title','waste_title','Müllabfuhr')}
        ${heading('show_timeline_title','timeline_title','Kalenderübersicht')}
      `)}
      ${this._group('display-waste', 'Müllkacheln', 'Bild · Name · Countdown · Datum', `
        <div class="row">${this._checkbox('waste_show_image','Bild')}${this._checkbox('waste_show_label','Name')}
          ${this._checkbox('waste_show_countdown','Countdown')}${this._checkbox('waste_show_date','Datum')}</div>
      `)}
      ${this._advanced(this._group('display-extra','Zusätzliche Optionen','Sonderfälle und Aktualisierung', `
        <div class="row">${this._checkbox('waste_show_in_agenda','Mülltermine zusätzlich in der Terminliste')}</div>
        <div class="row">${this._checkbox('show_event_accents','Farbige Balken rechts an Terminen')}</div>
        <div class="row">${this._checkbox('show_version','Version auch auf der Karte anzeigen')}</div>
        ${this._num('max_waste','Maximale Abholungen',1,30)}
        <div class="field"><label>Heutige Abholung ausblenden ab</label><input type="time" data-path="hide_today_waste_after" value="${esc(c.hide_today_waste_after)}"></div>
        ${this._num('refresh_seconds','Aktualisieren alle (Sekunden)',30,3600)}
      `))}
    </div>`;
  }
  _layoutPanel() {
    const c = this._config;
    return `<div class="panel">
      ${this._group('layout-main','Größen und Anordnung','Termine · Tage · Müllbilder', `
        ${this._select('agenda_density','Terminzeilen',[['compact','Kompakt'],['balanced','Ausgewogen'],['comfortable','Großzügig']])}
        ${this._select('agenda_date_style','Datumsdarstellung',[['separator','Trennlinie'],['boxed','Datumsfeld mit Rahmen']])}
        ${this._num('timeline_days','Tage im Zeitstreifen',3,60)}
        <p class="note">Sichtbare Tage werden automatisch an die Kartenbreite angepasst.</p>
        <div class="row">${this._checkbox('timeline_show_arrows','Navigationspfeile')}</div>
        <div class="field"><div class="fieldrow"><label>Mülltonnenbilder</label><strong data-image-percent>${c.waste_image_scale} %</strong></div>
          <input type="range" min="40" max="200" step="5" data-path="waste_image_scale" value="${c.waste_image_scale}" aria-label="Größe der Mülltonnenbilder in Prozent">
          <div class="scale-marks"><span>40 %</span><span>100 %</span><span>200 %</span></div></div>
      `)}
      ${this._advanced(this._group('layout-fonts','Schriftgrößen','Einzelne Texte, Zahlen und Symbole', `
        ${this._num('header_font_size','Hauptüberschrift (px)',14,26)}
        ${this._num('section_font_size','Bereichsüberschrift (px)',11,20)}
        ${this._num('event_title_size','Termintitel (px)',12,19,0.5)}
        ${this._num('event_meta_size','Zusatztext (px)',10,16,0.5)}
        ${this._num('agenda_date_size','Termindatum (px)',12,18,0.5)}
        ${this._num('timeline_number_size','Tageszahl (px)',13,22)}
        ${this._num('timeline_weekday_size','Wochentag (px)',9,15,0.5)}
        ${this._num('timeline_icon_size','Tagesleiste: Symbol (px)',10,20)}
        ${this._num('waste_title_size','Müllart (px)',10,17)}
        ${this._num('waste_countdown_size','Countdown (px)',10,18)}
        ${this._num('waste_date_size','Abholdatum (px)',9,15)}
      `))}
      ${this._advanced(this._group('layout-spacing','Abstände und Ecken','Nur bei individueller Anpassung nötig', `
        ${this._num('card_padding','Karten-Innenabstand (px)',8,24)}
        ${this._num('section_spacing','Bereichsabstände (px)',5,24)}
        ${this._num('agenda_gap','Terminabstand (px)',2,14)}
        ${this._num('event_radius','Ecken der Termine (px)',0,24)}
        ${this._num('day_radius','Ecken der Tagesfelder (px)',0,24)}
        ${this._num('status_radius','Ecken der Statuszeile (px)',0,24)}
        ${this._num('waste_tile_min_width','Müllkacheln Mindestbreite (px)',105,220)}
        ${this._num('image_size','Basisgröße der Müllbilder (px)',36,180)}
        <div class="row">${this._checkbox('compact','Zusätzlicher Kompaktmodus')}</div>
      `))}
      <div class="row end-row"><button type="button" class="ghost" data-action="reset-layout">Layout zurücksetzen</button></div>
    </div>`;
  }
  _designPanel() {
    const c = this._config;
    const themeSelector = this._select('theme_mode', 'Farbschema', [
      ['auto','Automatisch (Home Assistant)'], ['light','Hell'], ['dark','Dunkel'],
    ]);
    const opacity = key => `<div class="field"><div class="fieldrow"><label>Deckkraft</label><strong data-opacity="${key}">${c[key]} %</strong></div>
      <input type="range" min="0" max="100" step="1" data-path="${key}" value="${c[key]}"></div>`;
    return `<div class="panel">
      ${this._group('design-mode','Farben und Hintergrund','Home Assistant · Hell · Dunkel', `
        ${themeSelector}
        ${this._select('theme_surface','Kartenhintergrund',[
          ['auto','Wie bisher / eigene Deckkraft'], ['transparent','Transparent'],
          ['glass','Leicht getönt'], ['solid','Deckend'], ['custom','Eigene Farbe']])}
        ${['auto','custom'].includes(c.theme_surface) ? `<div class="field"><label>Hintergrundfarbe</label>
          <input type="color" data-path="background_color" value="${esc(c.background_color)}"></div>
          ${opacity('background_opacity')}` : ''}
        ${this._select('surface_style','Termin- und Tagesfelder',[
          ['transparent','Transparent'], ['subtle','Leicht getönt'], ['theme','Theme-Fläche']])}
        <div class="row">${this._checkbox('show_shadow','Außenschatten')}</div>
        ${this._num('border_radius','Eckenradius (px)',0,40)}
      `)}
      ${this._advanced(this._group('design-colors','Eigene Schrift- und Akzentfarben','Nur wenn die Standardfarben nicht passen', `
        <div class="row">${this._checkbox('use_custom_colors','Eigene Farben verwenden')}</div>
        ${c.use_custom_colors ? `<div class="cols">
          <div class="field"><label>Haupttext</label><input type="color" data-path="theme_text_color" value="${esc(c.theme_text_color)}"></div>
          <div class="field"><label>Zusatztext</label><input type="color" data-path="theme_secondary_color" value="${esc(c.theme_secondary_color)}"></div>
          <div class="field"><label>Akzent</label><input type="color" data-path="theme_accent_color" value="${esc(c.theme_accent_color)}"></div>
          <div class="field"><label>Linien</label><input type="color" data-path="theme_divider_color" value="${esc(c.theme_divider_color)}"></div>
        </div>` : ''}
      `))}
      ${this._advanced(this._group('design-frame','Außenrahmen','Farbe · Stärke · Transparenz', `
        <div class="field"><label>Rahmenfarbe</label><input type="color" data-path="border_color" value="${esc(c.border_color)}"></div>
        ${opacity('border_opacity')}
        ${this._num('border_width','Rahmenbreite (px)',0,8)}
        ${this._select('background','Zusätzlicher Hintergrundeffekt',[
          ['theme','Keiner'], ['transparent','Transparent'], ['gradient','Dezenter Farbverlauf']])}
      `))}
      ${this._advanced(this._group('design-panels','Bereiche einzeln gestalten','Termine · Müll · Tagesleiste', `
        ${['agenda','waste','timeline'].map(section => {
          const label = {agenda:'Terminliste',waste:'Müllabfuhr',timeline:'Tagesleiste'}[section];
          const customKey = `${section}_background_custom`;
          return `<div class="item"><div class="title">${label}</div>
            <div class="row">${this._checkbox(customKey,'Eigene Fläche verwenden')}</div>
            ${c[customKey] ? `<div class="field"><label>Farbe</label>
              <input type="color" data-path="${section}_background_color" value="${esc(c[`${section}_background_color`] || (isHassDark(this._hass) ? '#202326' : '#e9ebed'))}"></div>
              ${opacity(`${section}_background_opacity`)}` : ''}</div>`;
        }).join('')}
      `))}
      ${this._advanced(this._group('design-waste','Rahmen der Müllkacheln','Neutral · Akzent · ohne · eigene Farbe', `
        ${this._select('waste_border_mode','Rahmenstil',[
          ['subtle','Neutral'],['accent','Akzent'],['custom','Eigene Farbe'],['none','Kein Rahmen']])}
        ${c.waste_border_mode==='custom' ? `<div class="field"><label>Rahmenfarbe</label><input type="color" data-path="waste_border_color" value="${esc(c.waste_border_color)}"></div>` : ''}
        ${c.waste_border_mode==='none' ? '' : this._num('waste_border_width','Rahmenbreite (px)',0,5)}
        ${this._num('waste_border_radius','Eckenradius (px)',0,40)}
      `))}
      ${this._advanced(this._group('design-shadow','Schatten im Detail','Farbe · Unschärfe · Position', `
        <div class="field"><label>Farbe</label><input type="color" data-path="shadow_color" value="${esc(c.shadow_color)}"></div>
        ${opacity('shadow_opacity')}
        ${this._num('shadow_blur','Unschärfe (px)',0,40)}
        ${this._num('shadow_spread','Ausdehnung (px)',-10,20)}
        ${this._num('shadow_x','Horizontaler Versatz (px)',-20,20)}
        ${this._num('shadow_y','Vertikaler Versatz (px)',-20,20)}
      `))}
      <div class="row end-row"><button type="button" class="ghost" data-action="reset-theme">Design zurücksetzen</button></div>
    </div>`;
  }
  _render() {
    if (!this.shadowRoot) return;
    const tabs = [['calendars','Kalender'],['waste','Müll'],['display','Inhalte'],['layout','Layout'],['design','Design']];
    const body = this._tab === 'calendars' ? this._calendarPanel() : this._tab === 'waste' ? this._wastePanel() : this._tab === 'display' ? this._displayPanel() : this._tab === 'layout' ? this._layoutPanel() : this._designPanel();
    this.shadowRoot.innerHTML = `<style>${EDITOR_CSS}</style><div class="wrap">
      <div class="editor-header"><strong>Calendar Hub</strong><span class="editor-version" data-version>v${VERSION}</span></div>
      <div class="editor-tools"><button type="button" class="advanced-toggle" data-action="toggle-advanced" aria-pressed="${this._showAdvanced}">${this._showAdvanced ? 'Erweiterte Einstellungen ausblenden' : 'Erweiterte Einstellungen anzeigen'}</button></div>
      <div class="tabs">${tabs.map(([id,label])=>`<button type="button" class="${this._tab===id?'active':''}" data-tab="${id}">${label}</button>`).join('')}</div>${body}</div>`;
  }
}
