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
    this._openGroups = new Set(['display-main', 'layout-timeline', 'layout-agenda', 'design-mode', 'waste-bio', 'calendar-0']);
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
    if (button.dataset.theme) {
      this._config.theme_mode = button.dataset.theme;
      this._fire(); this._render(); return;
    }
    if (button.dataset.action === 'reset-theme') {
      for (const key of ['theme_mode', 'theme_surface', 'use_custom_colors',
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
      for (const key of ['card_padding', 'section_spacing', 'agenda_gap',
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
      <div class="hint">Beliebige HA-Kalender auswählen. Einträge zum Bearbeiten aufklappen.</div></div>
      ${rows || '<div class="empty">Noch kein Kalender hinzugefügt.</div>'}
      <div class="item"><div class="title">Kalender hinzufügen</div>
        <div class="row"><select data-calendar-picker ${available.length ? '' : 'disabled'}>
          ${available.map(entity => `<option value="${esc(entity)}">${esc(this._hass?.states?.[entity]?.attributes?.friendly_name || entity)} (${esc(entity)})</option>`).join('')}</select>
          <button class="primary" data-action="add-calendar" ${available.length ? '' : 'disabled'}>+ Hinzufügen</button></div>
        <div class="hint">Nur Home-Assistant-Kalender aus calendar.* erscheinen hier.</div></div></div>`;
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
      <div class="hint">Abfallarten einzeln aufklappen, eigene Bilder wählen oder Icons nutzen.</div></div>
      ${items}
      <button class="primary" data-action="add-waste">+ Abfallart hinzufügen</button>
      <div class="hint">Bild-Fallback: Benutzerbild → Standardgrafik → Icon. Hochgeladene Bilder werden auf max. 512 px verkleinert und direkt in der Dashboard-Konfiguration gespeichert.</div></div>`;
  }
  _checkbox(path, label) { const val = path.split('.').reduce((x, p) => x?.[p], this._config); return `<label class="check"><input type="checkbox" data-path="${path}" ${val ? 'checked' : ''}> ${label}</label>`; }
  _num(path, title, min, max, step = 1) { const val = path.split('.').reduce((x, p) => x?.[p], this._config); return `<div class="fieldrow"><label>${title}</label><input type="number" min="${min}" max="${max}" step="${step}" data-path="${path}" value="${esc(val)}"></div>`; }
  _group(id, title, lead, content) {
    const open = this._openGroups.has(id) ? ' open' : '';
    return `<details class="item disclosure" data-group="${esc(id)}"${open}>
      <summary><span class="disclosure-title">${esc(title)}</span><span class="disclosure-lead">${esc(lead)}</span></summary>
      <div class="detail-body">${content}</div></details>`;
  }
  _select(path, label, options) {
    const current = this._config[path];
    return `<div class="field"><label>${esc(label)}</label><select data-path="${path}">${options.map(([id, name]) =>
      `<option value="${esc(id)}" ${current === id ? 'selected' : ''}>${esc(name)}</option>`).join('')}</select></div>`;
  }
  _displayPanel() {
    const c = this._config;
    const heading = (switchPath, inputPath, defaultLabel) => `<div class="heading-setting">
      <div class="row">${this._checkbox(switchPath, `Titel anzeigen: ${defaultLabel}`)}</div>
      <div class="field"><label>Eigene Überschrift (leer = Standard)</label>
        <input data-path="${inputPath}" value="${esc(c[inputPath] || '')}" placeholder="${esc(defaultLabel)}"
        ${!c[switchPath] ? 'disabled' : ''}></div></div>`;
    return `<div class="panel"><div class="intro"><div class="title">Inhalte und Beschriftungen</div>
      <div class="hint">Was soll in deiner Karte erscheinen? Alle Änderungen werden in der Vorschau sichtbar.</div></div>
      ${this._group('display-main', 'Sichtbare Bereiche', 'Terminliste · Müllabfuhr · Tagesleiste', `
        <div class="row">${this._checkbox('show_agenda', 'Terminliste')}${this._checkbox('show_waste', 'Müllabfuhr')}${this._checkbox('show_timeline', 'Tagesleiste')}</div>
        <div class="row">${this._checkbox('show_today_status', 'Heutigen Status anzeigen')}${this._checkbox('waste_show_in_agenda', 'Müll auch in Terminliste')}</div>
        <div class="row">${this._checkbox('show_event_accents', 'Farbige Balken rechts neben Terminen')}</div>
      `)}
      ${this._group('display-headings', 'Überschriften', 'Individuelle Titel – oder ganz ohne Titel', `
        <div class="heading-setting"><div class="row">${this._checkbox('show_title', 'Haupttitel anzeigen')}</div>
          <div class="field"><label>Haupttitel</label><input data-path="title" value="${esc(c.title || '')}" placeholder="📅 Termine" ${!c.show_title ? 'disabled' : ''}></div></div>
        ${heading('show_agenda_title', 'agenda_title', 'Anstehende Termine')}
        ${heading('show_waste_title', 'waste_title', 'Müllabfuhr')}
        ${heading('show_timeline_title', 'timeline_title', 'Kalenderübersicht')}
      `)}
      ${this._group('display-waste', 'Inhalte der Müllkacheln', 'Bild · Name · Countdown · Datum', `
        <div class="row">${this._checkbox('waste_show_image', 'Tonnenbild')}${this._checkbox('waste_show_label', 'Name / Text')}
          ${this._checkbox('waste_show_countdown', 'Countdown')}${this._checkbox('waste_show_date', 'Datum')}</div>
        <div class="hint">Alle vier Angaben sind unabhängig voneinander einstellbar. Auch eine reine Bilddarstellung ist möglich.</div>
      `)}
      ${this._group('display-search', 'Zeiträume und Aktualisierung', 'Kalenderabfrage · Terminanzahl · Müllabholung', `
        ${this._num('agenda_days', 'Vorschau Terminliste (Tage)', 1, 90)}
        ${this._num('max_events', 'Maximal angezeigte Termine', 1, 50)}
        ${this._num('waste_days', 'Müllabfuhr-Suchzeitraum (Tage)', 1, 365)}
        ${this._num('max_waste', 'Maximal angezeigte Abholungen', 1, 30)}
        <div class="row">${this._checkbox('waste_next_per_type', 'Nur nächste Abholung je Müllart')}</div>
        <div class="field"><label>Heutige Abholung ausblenden nach</label>
          <input type="time" data-path="hide_today_waste_after" value="${esc(c.hide_today_waste_after)}"></div>
        ${this._num('refresh_seconds', 'Kalender aktualisieren (Sekunden)', 30, 3600)}
      `)}
      ${this._group('display-version', 'Weitere Angaben', 'Optionaler Versionshinweis auf der Karte', `
        <div class="row">${this._checkbox('show_version', 'Versionszeile unten auf der Karte anzeigen')}</div>
        <div class="hint">Die Versionsnummer oben im Editor bleibt unabhängig davon immer sichtbar.</div>
      `)}
    </div>`;
  }
  _layoutPanel() {
    const c = this._config;
    return `<div class="panel"><div class="intro"><div class="title">Proportionen und Abstände</div>
      <div class="hint">Die abgestimmten Alpha-15-Maße sind die Standardwerte. Weitere Details nur bei Bedarf öffnen.</div></div>
      ${this._group('layout-timeline', 'Horizontale Tagesleiste', 'Sichtbare Tage · Pfeile · quadratische Felder', `
        ${this._num('timeline_days', 'Zeitraum insgesamt (Tage)', 3, 60)}
        ${this._num('timeline_visible_days', 'Sichtbare Tagesplätze (Zielwert)', 6, 14)}
        <div class="row">${this._checkbox('timeline_show_arrows', 'Transparente Navigationspfeile')}</div>
        <div class="hint">Bei aktiven Pfeilen wird ein Tagesplatz für die beiden seitlichen Navigationstasten reserviert. Fingerwischen und Mausziehen bleiben möglich.</div>
        ${this._num('timeline_number_size', 'Tageszahl (px)', 13, 22)}
        ${this._num('timeline_weekday_size', 'Wochentag (px)', 9, 15, 0.5)}
        ${this._num('timeline_icon_size', 'Ereignissymbol (px)', 10, 20)}
        ${this._num('day_radius', 'Eckenradius der Tagesfelder (px)', 0, 24)}
      `)}
      ${this._group('layout-agenda', 'Terminzeilen', 'Textgrößen · Datumsfeld · Dichte', `
        ${this._select('agenda_density', 'Zeilenhöhe / Grundlayout', [
          ['compact','Kompakt'], ['balanced','Ausgewogen (Standard)'], ['comfortable','Großzügig']])}
        ${this._num('event_title_size', 'Termintitel (px)', 12, 19, 0.5)}
        ${this._num('event_meta_size', 'Zusatzzeile (px)', 10, 16, 0.5)}
        ${this._num('agenda_date_size', 'Datumszahl (px)', 12, 18, 0.5)}
        ${this._num('event_radius', 'Eckenradius Terminzeilen (px)', 0, 24)}
        ${this._num('agenda_gap', 'Abstand zwischen Terminen (px)', 2, 14)}
      `)}
      ${this._group('layout-waste', 'Müllkacheln', 'Bildgröße · Kachelbreite · Beschriftungen', `
        <div class="field"><div class="fieldrow"><label>Größe der Mülltonnenbilder</label><strong data-image-percent>${c.waste_image_scale} %</strong></div>
          <input type="range" min="40" max="200" step="5" data-path="waste_image_scale" value="${c.waste_image_scale}" aria-label="Größe der Mülltonnenbilder in Prozent">
          <div class="scale-marks"><span>40 %</span><span>100 %</span><span>200 %</span></div></div>
        ${this._num('image_size', 'Grundgröße bei 100 % (px)', 36, 180)}
        ${this._num('waste_tile_min_width', 'Minimale Kachelbreite (px)', 105, 220)}
        ${this._num('waste_title_size', 'Name der Abfallart (px)', 10, 17)}
        ${this._num('waste_countdown_size', 'Countdown (px)', 10, 18)}
        ${this._num('waste_date_size', 'Abholdatum (px)', 9, 15)}
      `)}
      ${this._group('layout-general', 'Gesamtkarten-Layout', 'Innenabstand · Haupttitel · Trennlinien', `
        ${this._num('card_padding', 'Innenabstand der Karte (px)', 8, 24)}
        ${this._num('section_spacing', 'Abstand an Trennlinien (px)', 5, 24)}
        ${this._num('header_font_size', 'Hauptüberschrift (px)', 14, 26)}
        ${this._num('section_font_size', 'Bereichsüberschriften (px)', 11, 20)}
        ${this._num('status_radius', 'Eckenradius Heute-Status (px)', 0, 24)}
        <div class="row">${this._checkbox('compact', 'Zusätzlicher Kompaktmodus')}</div>
      `)}
      <div class="row end-row"><button type="button" class="ghost" data-action="reset-layout">Größen und Abstände zurücksetzen</button></div>
    </div>`;
  }
  _designPanel() {
    const c = this._config;
    const themeButton = (id, icon, name, subtitle) => `<button type="button" class="theme-choice ${c.theme_mode === id ? 'active' : ''}"
      data-theme="${id}" aria-pressed="${c.theme_mode === id}"><span class="theme-emoji">${icon}</span>
      <strong>${name}</strong><small>${subtitle}</small></button>`;
    const themeSelector = `<div class="theme-choices">
      ${themeButton('auto','◐','Auto','Folgt HA-Modus')}
      ${themeButton('light','☀','Hell','Helle Palette')}
      ${themeButton('dark','☾','Dunkel','Dunkle Palette')}
    </div>`;
    return `<div class="panel"><div class="intro"><div class="title">Farben und Theme</div>
      <div class="hint">Hell-/Dunkelfarben wie bei Heating Topology: Farbmodus und Deckkraft bleiben getrennt.</div></div>
      ${this._group('design-mode', 'Darstellungsmodus', 'Auto · Hell · Dunkel', `
        ${themeSelector}
        <div class="hint"><strong>Auto</strong> folgt dem aktuellen Home-Assistant-Hell-/Dunkelmodus. <strong>Hell/Dunkel</strong> erzwingen nur die Farbpalette; Transparenz und Rahmen bleiben unabhängig.</div>
        ${this._select('theme_surface', 'Hintergrund / Oberfläche', [
          ['auto','Wie eingestellte Hintergrundfarbe / Deckkraft'],
          ['glass','Leicht transparentes Glas'], ['solid','Deckender Kartenhintergrund'],
          ['transparent','Vollständig transparent'], ['custom','Eigene Farbe und Deckkraft']])}
        <div class="theme-swatch" aria-label="Vorschau der Farbpaletten"><div class="swatch-light"><strong>Hell</strong><span>Text · Linien · Akzent</span><i></i></div>
        <div class="swatch-dark"><strong>Dunkel</strong><span>Text · Linien · Akzent</span><i></i></div></div>
        <div class="hint">Keine automatische Deckfläche: 0 % Deckkraft bleibt auch in Hell/Dunkel vollständig transparent. Glas/Deckend sind ausdrücklich wählbare Alternativen.</div>
      `)}
      ${this._group('design-colors', 'Individuelle Akzent- und Textfarben', 'Optional – Standardpaletten bleiben als Ausgangspunkt', `
        <div class="row">${this._checkbox('use_custom_colors','Eigene Schrift-, Akzent- und Linienfarben verwenden')}</div>
        ${c.use_custom_colors ? `<div class="cols">
          <div class="field"><label>Haupttext</label><input type="color" data-path="theme_text_color" value="${esc(c.theme_text_color)}"></div>
          <div class="field"><label>Zusatztext</label><input type="color" data-path="theme_secondary_color" value="${esc(c.theme_secondary_color)}"></div>
          <div class="field"><label>Akzentfarbe</label><input type="color" data-path="theme_accent_color" value="${esc(c.theme_accent_color)}"></div>
          <div class="field"><label>Trennlinien / Rahmen</label><input type="color" data-path="theme_divider_color" value="${esc(c.theme_divider_color)}"></div>
        </div><div class="hint">Die individuellen Farben übersteuern die gewählte Palette. Einzelne Kalender behalten ihre Ereignisfarben.</div>` :
          '<div class="hint">Die Standardfarben werden automatisch nach Theme gewählt.</div>'}
      `)}
      ${this._group('design-surfaces', 'Unterkacheln und Hintergründe', 'Transparenz · Deckkraft · Kartenrahmen', `
        ${this._select('surface_style','Hintergrund der Termin- und Tagesfelder', [
          ['transparent','Vollständig transparent'], ['subtle','Leicht getönt (transparent)'],
          ['theme','Theme-Fläche']])}
        <div class="hint">Der äußere Kartenrahmen verwendet weiterhin dieselbe CSS-Geometrie wie die Room Temp & Humidity Card.</div>
        <div class="cols"><div class="field"><label>Eigene Hintergrundfarbe</label>
          <input type="color" data-path="background_color" value="${esc(c.background_color)}"></div>
          <div class="field"><label>Außenrahmen-Farbe</label>
          <input type="color" data-path="border_color" value="${esc(c.border_color)}"></div></div>
        <div class="field"><div class="fieldrow"><label>Deckkraft eigene Hintergrundfarbe</label><strong data-opacity="background_opacity">${c.background_opacity} %</strong></div>
          <input type="range" min="0" max="100" step="1" data-path="background_opacity" value="${c.background_opacity}"></div>
        <div class="field"><div class="fieldrow"><label>Deckkraft Außenrahmen</label><strong data-opacity="border_opacity">${c.border_opacity} %</strong></div>
          <input type="range" min="0" max="100" step="1" data-path="border_opacity" value="${c.border_opacity}"></div>
        ${this._num('border_width','Außenrahmen-Breite (px; 0 = nur Schatten)',0,8)}
        ${this._num('border_radius','Eckenradius der gesamten Card (px)',0,40)}
        <div class="row">${this._checkbox('show_shadow','Außenschatten anzeigen')}</div>
        ${this._select('background','Zusätzlicher Hintergrundeffekt', [
          ['theme','Kein zusätzlicher Effekt'], ['transparent','Transparent'], ['gradient','Dezenter Farbverlauf']])}
        <div class="hint">Die Außenkarte behält dieselben Hintergrund- und Rahmenwerte in allen drei Modi. Nur die automatisch vorgeschlagenen Farben richten sich nach Hell/Dunkel.</div>
      `)}
      ${this._group('design-panels', 'Innenflächen getrennt gestalten', 'Terminliste · Müllabfuhr · Tagesleiste', `
        <div class="hint">Wie bei Heating Topology: Jede Fläche kann unabhängig transparent oder farbig sein. Ohne eigene Einstellung gilt der gemeinsame Kachelstil.</div>
        ${['agenda','waste','timeline'].map(section => {
          const label = { agenda:'Terminliste', waste:'Müllabfuhr', timeline:'Tagesleiste' }[section];
          const customKey = `${section}_background_custom`;
          return `<div class="item"><div class="title">${label}</div><div class="row">
              ${this._checkbox(customKey,'Eigene Hintergrundfarbe und Deckkraft')}
            </div>${c[customKey] ? `<div class="cols"><div class="field"><label>Flächenfarbe</label>
                <input type="color" data-path="${section}_background_color" value="${esc(c[`${section}_background_color`] || (isHassDark(this._hass) ? '#202326' : '#e9ebed'))}"></div></div>
              <div class="field"><div class="fieldrow"><label>Deckkraft</label><strong data-opacity="${section}_background_opacity">${c[`${section}_background_opacity`]} %</strong></div>
                <input type="range" min="0" max="100" step="1" data-path="${section}_background_opacity" value="${c[`${section}_background_opacity`]}"></div>` : ''}</div>`;
        }).join('')}
      `)}
      ${this._group('design-shadow', 'Außenschatten wie bei Heating Topology', 'Farbe · Deckkraft · Unschärfe · Position', `
        <div class="hint">Die bisherigen Standardwerte entsprechen weiterhin 0 0 5px schwarz.</div>
        <div class="field"><label>Schattenfarbe</label><input type="color" data-path="shadow_color" value="${esc(c.shadow_color)}"></div>
        <div class="field"><div class="fieldrow"><label>Schattendeckkraft</label><strong data-opacity="shadow_opacity">${c.shadow_opacity} %</strong></div>
          <input type="range" min="0" max="100" step="1" data-path="shadow_opacity" value="${c.shadow_opacity}"></div>
        ${this._num('shadow_blur','Unschärfe (px)',0,40)}
        ${this._num('shadow_spread','Ausdehnung (px)',-10,20)}
        ${this._num('shadow_x','X-Position (px)',-20,20)}
        ${this._num('shadow_y','Y-Position (px)',-20,20)}
      `)}
      ${this._group('design-waste', 'Rahmen der Müllkacheln', 'Neutrales Grau · HA-Akzent · eigene Farbe · ohne', `
        ${this._select('waste_border_mode','Rahmenstil Müllabfuhr',[['subtle','Neutral / grau'],
          ['accent','HA-/Theme-Akzent'], ['custom','Eigene Farbe'], ['none','Kein Rahmen']])}
        ${c.waste_border_mode === 'custom' ? `<div class="field"><label>Rahmenfarbe</label>
          <input type="color" data-path="waste_border_color" value="${esc(c.waste_border_color)}"></div>` : ''}
        ${c.waste_border_mode === 'none' ? '' : this._num('waste_border_width','Rahmenstärke (px)',0,5)}
        ${this._num('waste_border_radius','Eckenradius Müllkacheln (px)',0,40)}
      `)}
      <div class="row end-row"><button type="button" class="ghost" data-action="reset-theme">Theme-Einstellungen zurücksetzen</button></div>
      <div class="note">Die Versionsnummer im Editor ist immer sichtbar. Der Versionshinweis auf der Dashboard-Karte kann im Reiter „Inhalte“ ein-/ausgeschaltet werden.</div>
    </div>`;
  }
  _render() {
    if (!this.shadowRoot) return;
    const tabs = [['calendars', '📅 Kalender'], ['waste', '♻ Müll'], ['display', '▦ Inhalte'], ['layout', '▤ Layout'], ['design', '⚙ Design']];
    const body = this._tab === 'calendars' ? this._calendarPanel() : this._tab === 'waste' ? this._wastePanel() : this._tab === 'display' ? this._displayPanel() : this._tab === 'layout' ? this._layoutPanel() : this._designPanel();
    this.shadowRoot.innerHTML = `<style>${EDITOR_CSS}</style><div class="wrap"><div class="editor-header"><strong>HA Calendar Hub Card</strong><span class="editor-version" data-version>v${VERSION}</span></div><div class="tabs">${tabs.map(([id, title]) => `<button type="button" class="${this._tab === id ? 'active' : ''}" data-tab="${id}">${title}</button>`).join('')}</div>${body}</div>`;
  }
}
