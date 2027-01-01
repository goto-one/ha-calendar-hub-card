/* HA Calendar Hub - Lovelace card renderer. No third-party runtime dependencies. */
class HaCalendarHubCard extends HTMLElement {
  static getStubConfig(hass) {
    const entities = Object.keys(hass?.states || {}).filter(x => x.startsWith('calendar.'));
    return { type: 'custom:ha-calendar-hub-card', calendars: entities.slice(0, 5).map(x => ({ entity: x, enabled: true, agenda: true, timeline: true, scan_waste: true })), };
  }
  static getConfigElement() { return document.createElement('ha-calendar-hub-card-editor'); }
  constructor() {
    super(); this.attachShadow({ mode: 'open' }); this._config = normalizeConfig({});
    this._hass = null; this._events = []; this._errors = []; this._lastLoad = 0;
    this._loading = false; this._queued = false; this._selectedDate = ''; this._timer = null;
    this._eventSource = ''; this._lastCalendarState = '';
    this._hasLoaded = false; this._lastRenderedHtml = ''; this._renderWrites = 0;
    this._dragInfo = null; this._suppressClicksUntil = 0;
    this._timelineScrollLeft = 0;
    this._timelineResizeObserver = null;
    this._lastThemeSignature = '';
    this.shadowRoot.addEventListener('click', event => {
      const target = event.target.closest('button[data-day]');
      // A swipe must not select a day, but it should never disable the new
      // navigation controls or the agenda's 'show all' button.
      if (target && Date.now() < this._suppressClicksUntil) {
        event.preventDefault(); event.stopPropagation(); return;
      }
      if (target) this._selectDay(target.dataset.day);
      if (event.target.closest('button[data-reset]')) this._selectDay('');
    }, true);
  }
  setConfig(config) {
    if (!config || typeof config !== 'object') throw new Error('Invalid Calendar Hub configuration');
    const oldKey = this._eventSource;
    this._config = normalizeConfig(config);
    this._eventSource = JSON.stringify({ cal: this._config.calendars, types: this._config.waste_types, range: Math.max(this._config.agenda_days, this._config.timeline_days, this._config.waste_days) });
    if (oldKey && oldKey !== this._eventSource) { this._lastLoad = 0; if (this._loading) this._queued = true; }
    this._selectedDate = ''; this._startTimer(); this._render(); this._requestEvents();
  }
  set hass(value) {
    if (!value) return;
    const previousLocale = localeFromHass(this._hass);
    const previousThemeSignature = this._lastThemeSignature;
    this._hass = value;
    this._lastThemeSignature = themeSignature(value);
    const relevant = this._config.calendars
      .filter(x => x.enabled !== false)
      .map(x => `${x.entity}:${value.states?.[x.entity]?.last_updated || ''}`)
      .join('|');
    const calendarChanged = relevant !== this._lastCalendarState;
    this._lastCalendarState = relevant;

    // Calendar state updates can happen at irregular times. Never invalidate
    // the previous results or rebuild the DOM just because HA supplied a new
    // hass object. Refresh the data while keeping existing content visible.
    if (previousLocale !== localeFromHass(value) || previousThemeSignature !== this._lastThemeSignature) this._render();
    const stale = Date.now() - this._lastLoad > 20_000;
    this._requestEvents(calendarChanged && stale);
  }
  get hass() { return this._hass; }
  connectedCallback() { this._startTimer(); this._render(); this._requestEvents(); }
  disconnectedCallback() {
    if (this._timer) clearInterval(this._timer);
    this._timer = null;
    this._timelineResizeObserver?.disconnect();
    this._timelineResizeObserver = null;
  }
  getCardSize() { return (this._config.show_agenda ? Math.min(this._config.max_events, 5) + 2 : 0) + (this._config.show_waste ? 4 : 0) + (this._config.show_timeline ? 3 : 0) + 1; }
  _startTimer() {
    if (!this.isConnected) return;
    if (this._timer) clearInterval(this._timer);
    const seconds = this._config.refresh_seconds || 60;
    this._timer = setInterval(() => { this._render(); this._requestEvents(true); }, seconds * 1000);
  }
  async _requestEvents(force = false) {
    if (!this._hass || !this._config.calendars.some(x => x.enabled !== false)) return;
    if (this._loading) { if (force) this._queued = true; return; }
    if (!force && Date.now() - this._lastLoad < this._config.refresh_seconds * 1000) return;
    this._loading = true;
    if (!this._hasLoaded) this._render();
    const marker = this._eventSource;
    try {
      const now = new Date(), start = midnight(now);
      const days = Math.max(this._config.agenda_days, this._config.timeline_days, this._config.waste_days);
      const result = await fetchCalendarEvents(this._hass, this._config, start, addDays(start, days + 1));
      if (marker === this._eventSource) {
        this._events = result.events;
        this._errors = result.errors;
        this._lastLoad = Date.now();
        this._hasLoaded = true;
      }
    } catch (error) {
      if (marker === this._eventSource) {
        this._errors = [String(error?.message || error)];
        this._lastLoad = Date.now();
        this._hasLoaded = true;
      }
    } finally {
      this._loading = false;
      this._render();
      if (this._queued) { this._queued = false; this._requestEvents(true); }
    }
  }
  _eventLine(event, now, locale) {
    const date = event.start < now && event.end > now ? now : event.start;
    const weekday = new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(date).replace('.', '');
    const when = event.allDay ? (locale.startsWith('de') ? 'Ganztägig' : 'All day') : new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' }).format(event.start);
    const icon = getCalendarIcon(event), color = getCalendarColor(event);
    const accent = this._config.show_event_accents
      ? '<span class="event-accent" aria-hidden="true"></span>'
      : '';
    return `<div class="event-line" style="--event-color:${color}"><div class="event-date"><div class="weekday">${esc(weekday)}</div><div class="number">${esc(new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit' }).format(date))}</div></div><div class="event-symbol"><ha-icon icon="${esc(icon)}"></ha-icon></div><div class="event-body"><div class="event-name">${esc(event.title)}</div><div class="event-meta">${esc(when)}${event.location ? ' · ' + esc(event.location) : ''}</div></div>${accent}</div>`;
  }
  _renderAgenda(now, locale) {
    if (!this._config.show_agenda) return '';
    const selected = this._selectedDate;
    const allAgenda = getAgendaEvents(this._events, this._config, now, selected);
    const todayHas = this._events.some(e => e.calendar?.agenda !== false && (e.kind !== 'waste' || this._config.waste_show_in_agenda) && matchesEventDay(e, now));
    const statusMsg = todayHas ? (locale.startsWith('de') ? 'Heute stehen Termine an' : 'Events scheduled for today') : (locale.startsWith('de') ? 'Heute stehen keine Termine an' : 'No events scheduled today');
    const statusIcon = todayHas ? 'mdi:calendar-clock' : 'mdi:calendar-check-outline';
    const status = this._config.show_today_status && (this._hasLoaded || !this._loading) ? `<div class="status ${todayHas ? 'has-today' : ''}"><ha-icon icon="${statusIcon}"></ha-icon><div><b>${statusMsg}</b><span class="muted hint">${esc(new Intl.DateTimeFormat(locale, { weekday: 'long', day: '2-digit', month: 'long' }).format(now))}</span></div></div>` : '';
    const automaticTitle = selected ? (locale.startsWith('de') ? 'Termine am ausgewählten Tag' : 'Selected day') : (locale.startsWith('de') ? 'Anstehende Termine' : 'Upcoming events');
    const titleText = String(this._config.agenda_title || '').trim() || automaticTitle;
    const title = this._config.show_agenda_title ? `<strong class="section-title"><ha-icon icon="mdi:calendar-text-outline"></ha-icon>${esc(titleText)}</strong>` : '';
    // The reset action must remain accessible even if all section headings are hidden.
    const reset = selected ? '<button type="button" data-reset style="border:0;background:transparent;color:var(--primary-color,#61a8eb);font-size:11px;cursor:pointer">' + (locale.startsWith('de') ? 'Alle anzeigen' : 'Show all') + '</button>' : '';
    const section = title || reset ? `<div class="section-head">${title}${reset}</div>` : '';
    const entries = allAgenda.length ? allAgenda.map(e => this._eventLine(e, now, locale)).join('') : `<div class="empty">${selected ? (locale.startsWith('de') ? 'An diesem Tag stehen keine Termine an.' : 'No events on this day.') : (locale.startsWith('de') ? 'Keine anstehenden Termine im gewählten Zeitraum.' : 'No upcoming events in the selected range.')}</div>`;
    return `${status}${section}<div class="agenda">${entries}</div>`;
  }
  _wasteTile(event, now, locale) {
    const type = event.wasteType;
    const image = resolveWasteImage(type);
    const fallback = getBuiltinFallback(type);
    const icon = esc(type.icon || 'mdi:trash-can-outline');
    const picture = image ? `<img alt="${esc(type.label)}" src="${esc(image)}" data-fallback="${esc(image === fallback ? '' : fallback)}" data-icon="${esc(type.icon || 'mdi:trash-can-outline')}" loading="lazy">` : `<ha-icon icon="${icon}"></ha-icon>`;
    const dayText = new Intl.DateTimeFormat(locale, { weekday: 'short', day: '2-digit', month: '2-digit' }).format(event.start);
    const conf = this._config;
    const imageHtml = conf.waste_show_image ? `<div class="waste-pic">${picture}</div>` : '';
    const nameHtml = conf.waste_show_label ? `<div class="waste-name">${esc(type.label || event.title)}</div>` : '';
    const countdownHtml = conf.waste_show_countdown ? `<div class="waste-when">${esc(formatDaysUntil(event.start, now, locale))}</div>` : '';
    const dateHtml = conf.waste_show_date ? `<div class="waste-date">${esc(dayText)}</div>` : '';
    const details = [type.label || event.title, formatDaysUntil(event.start, now, locale), dayText].join(', ');
    const onlyImage = conf.waste_show_image && !conf.waste_show_label && !conf.waste_show_countdown && !conf.waste_show_date;
    return `<div class="waste-tile ${onlyImage ? 'only-image' : ''}" role="group" aria-label="${esc(details)}" style="--waste-color:${safeColor(type.color)}">${imageHtml}${nameHtml}${countdownHtml}${dateHtml}</div>`;
  }
  _renderWaste(now, locale) {
    if (!this._config.show_waste) return '';
    const rows = nextWasteEvents(this._events, this._config, now);
    const title = String(this._config.waste_title || '').trim() || (locale.startsWith('de') ? 'Müllabfuhr' : 'Waste collection');
    const heading = this._config.show_waste_title ? `<div class="section-head"><strong class="section-title"><ha-icon icon="mdi:recycle"></ha-icon>${esc(title)}</strong></div>` : '';
    return `<div class="divider"></div>${heading}${rows.length ? `<div class="waste-row">${rows.map(event => this._wasteTile(event, now, locale)).join('')}</div>` : `<div class="empty">${locale.startsWith('de') ? 'Keine Abholung im Suchzeitraum gefunden.' : 'No pickup found within the search range.'}</div>`}`;
  }
  // Selecting a date must never recreate the horizontal scroller: replacing a
  // focused button or a scroll-snap container can move the strip back to day 1.
  // Only refresh the agenda and selected-state styling in place.
  _selectDay(key) {
    this._selectedDate = this._selectedDate === key ? '' : key;
    const agendaContainer = this.shadowRoot.querySelector('.agenda-content');
    const dayButtons = this.shadowRoot.querySelectorAll('button[data-day]');
    if (!dayButtons.length) { this._render(); return; }
    const now = new Date();
    const locale = localeFromHass(this._hass);
    if (agendaContainer) {
      agendaContainer.innerHTML = this._renderAgenda(now, locale);
    }
    for (const button of dayButtons) {
      const selected = this._selectedDate === button.dataset.day;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    }
    // Keep the HTML cache in sync even though only the agenda/day selection was
    // updated. An unrelated refresh must not rebuild the scroller unnecessarily.
    this._lastRenderedHtml = this._buildHtml(now, locale);
  }
  _renderTimeline(now, locale) {
    if (!this._config.show_timeline) return '';
    const start = midnight(now);
    const days = Array.from({ length: this._config.timeline_days }, (_, i) => addDays(start, i));
    const items = days.map(day => {
      const key = localDateKey(day), isToday = key === localDateKey(now);
      const events = this._events.filter(e => e.calendar?.timeline !== false && matchesEventDay(e, day));
      const distinct = []; const seen = new Set();
      for (const ev of events) { const ic = getCalendarIcon(ev) + getCalendarColor(ev); if (!seen.has(ic)) { seen.add(ic); distinct.push(ev); } }
      // Small day cells must not become crowded when several calendars have
      // events on the same day. One icon + count is more legible than 3 icons.
      const visibleIcons = distinct.length > 2 ? distinct.slice(0, 1) : distinct;
      const icons = visibleIcons.map(e => `<ha-icon icon="${esc(getCalendarIcon(e))}" style="--day-icon-color:${getCalendarColor(e)}" title="${esc(e.title)}"></ha-icon>`).join('');
      const extra = distinct.length > 2 ? `<span class="extra">+${distinct.length - 1}</span>` : '';
      const label = new Intl.DateTimeFormat(locale, { weekday: 'short', day: '2-digit', month: 'long' }).format(day);
      const tooltip = [label, ...events.map(e => e.title)].join(' — ');
      return `<button type="button" class="day ${isToday ? 'today' : ''} ${this._selectedDate === key ? 'selected' : ''}" data-day="${key}" aria-pressed="${this._selectedDate === key}" aria-label="${esc(label)}, ${events.length} ${locale.startsWith('de') ? 'Termine' : 'events'}" title="${esc(tooltip)}"><span class="day-week">${esc(new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(day).replace('.', ''))}</span><span class="day-num">${esc(new Intl.DateTimeFormat(locale, { day: '2-digit' }).format(day))}</span><span class="day-icons">${icons || '<span class="extra">–</span>'}${extra}</span></button>`;
    });
    const title = String(this._config.timeline_title || '').trim() || (locale.startsWith('de') ? 'Kalenderübersicht' : 'Calendar timeline');
    const heading = this._config.show_timeline_title ? `<div class="section-head timeline-head"><strong class="section-title"><ha-icon icon="mdi:calendar-range"></ha-icon>${esc(title)}</strong></div>` : '';
    const arrows = this._config.timeline_show_arrows !== false;
    const previousLabel = locale.startsWith('de') ? 'Frühere Tage anzeigen' : 'Show earlier days';
    const nextLabel = locale.startsWith('de') ? 'Weitere Tage anzeigen' : 'Show later days';
    // Navigation has its own side gutters. Hidden direction buttons keep their
    // slots so the visible days never shift sideways as arrows appear/disappear.
    // Without overflow (or with arrows disabled), the scroller uses full width.
    const leftNav = arrows ? `<div class="timeline-nav-slot timeline-nav-prev"><button type="button" class="timeline-arrow timeline-arrow-left" data-timeline-nav="-1" aria-label="${previousLabel}" title="${previousLabel}" aria-hidden="true" disabled tabindex="-1"><ha-icon icon="mdi:chevron-left"></ha-icon></button></div>` : '';
    const rightNav = arrows ? `<div class="timeline-nav-slot timeline-nav-next"><button type="button" class="timeline-arrow timeline-arrow-right" data-timeline-nav="1" aria-label="${nextLabel}" title="${nextLabel}" aria-hidden="true" disabled tabindex="-1"><ha-icon icon="mdi:chevron-right"></ha-icon></button></div>` : '';
    const initialOverflow = arrows && days.length > this._config.timeline_visible_days;
    return `<div class="divider"></div>${heading}<div class="timeline-wrap${arrows ? ' with-navigation' : ''}${initialOverflow ? ' has-overflow' : ''}">${leftNav}<div class="timeline" tabindex="0" role="region" aria-label="${locale.startsWith('de') ? 'Kalendertage horizontal wischen oder mit der Maus ziehen' : 'Swipe calendar days or drag with the mouse'}">${items.join('')}</div>${rightNav}</div>`;
  }
  _updateTimelineNavigation(recalculateLayout = false) {
    const timeline = this.shadowRoot.querySelector('.timeline');
    if (!timeline) return;
    const wrap = timeline.closest('.timeline-wrap');
    if (recalculateLayout && wrap?.classList.contains('with-navigation')) {
      // Measure at full width first. This also releases arrow gutters again
      // when a resized dashboard becomes wide enough to show every day.
      // ResizeObserver watches the outer card, not the inner scroller, to avoid
      // reacting to the width change caused by the navigation gutters.
      const previousOffset = timeline.scrollLeft;
      wrap.classList.remove('has-overflow');
      const contentOverflows = timeline.scrollWidth > timeline.clientWidth + 2;
      wrap.classList.toggle('has-overflow', contentOverflows);
      timeline.scrollLeft = previousOffset;
    }
    const remaining = timeline.scrollWidth - timeline.clientWidth;
    const canScroll = remaining > 2;
    const previous = wrap?.querySelector('.timeline-arrow-left');
    const next = wrap?.querySelector('.timeline-arrow-right');
    // Keep each button in its fixed gutter and animate opacity/position instead
    // of using display:none. Repeated scroll events do not restart transitions.
    const updateArrow = (button, visible) => {
      if (!button) return;
      if (!visible && this.shadowRoot.activeElement === button) {
        timeline.focus({ preventScroll: true });
      }
      button.classList.toggle('is-visible', visible);
      button.disabled = !visible;
      button.setAttribute('aria-hidden', String(!visible));
      button.tabIndex = visible ? 0 : -1;
    };
    updateArrow(previous, canScroll && timeline.scrollLeft > 2);
    updateArrow(next, canScroll && timeline.scrollLeft < remaining - 2);
  }
  _wireTimelineGestures() {
    const timeline = this.shadowRoot.querySelector('.timeline');
    if (!timeline) return;
    timeline.addEventListener('scroll', () => {
      this._timelineScrollLeft = timeline.scrollLeft;
      this._updateTimelineNavigation();
    }, { passive: true });
    // Resizing dashboard columns can create or remove overflow even if the
    // event data never changes. Keep arrows accurate without re-rendering.
    if (typeof ResizeObserver !== 'undefined') {
      this._timelineResizeObserver = new ResizeObserver(() => this._updateTimelineNavigation(true));
      this._timelineResizeObserver.observe(this.shadowRoot.querySelector('ha-card') || timeline);
    }
    for (const button of this.shadowRoot.querySelectorAll('[data-timeline-nav]')) {
      button.addEventListener('click', () => {
        const direction = Number(button.dataset.timelineNav);
        const firstDay = timeline.querySelector('.day');
        const step = firstDay ? firstDay.getBoundingClientRect().width + 4 : 52;
        // Move roughly half a screen, keeping familiar days in view.
        const visible = Math.max(1, Math.floor(timeline.clientWidth / step));
        timeline.scrollBy({ left: direction * step * Math.max(1, Math.floor(visible / 2)), behavior: 'smooth' });
      });
    }
    this._updateTimelineNavigation(true);
    timeline.addEventListener('pointerdown', event => {
      if (event.pointerType === 'touch' || event.button !== 0) return; // Let native touch swipe work.
      this._dragInfo = { pointerId: event.pointerId, startX: event.clientX, initial: timeline.scrollLeft, moved: false };
    });
    timeline.addEventListener('pointermove', event => {
      const drag = this._dragInfo;
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.startX;
      if (!drag.moved && Math.abs(dx) < 6) return; // A tap must still select the day.
      if (!drag.moved) {
        drag.moved = true;
        timeline.classList.add('dragging');
        try { timeline.setPointerCapture(event.pointerId); } catch (_) { }
      }
      timeline.scrollLeft = drag.initial - dx;
      event.preventDefault();
    });
    const finish = (event) => {
      const drag = this._dragInfo;
      if (!drag || drag.pointerId !== event.pointerId) return;
      if (drag.moved) this._suppressClicksUntil = Date.now() + 350;
      this._dragInfo = null;
      timeline.classList.remove('dragging');
      try { if (timeline.hasPointerCapture(event.pointerId)) timeline.releasePointerCapture(event.pointerId); } catch (_) { }
    };
    timeline.addEventListener('pointerup', finish);
    timeline.addEventListener('pointercancel', finish);
    // Never let a finger swipe accidentally activate the day below it.
    let touchX = null;
    timeline.addEventListener('touchstart', e => { touchX = e.touches[0]?.clientX ?? null; }, { passive: true });
    timeline.addEventListener('touchmove', e => {
      if (touchX !== null && e.touches[0] && Math.abs(e.touches[0].clientX - touchX) > 10)
        this._suppressClicksUntil = Date.now() + 350;
    }, { passive: true });
    timeline.addEventListener('touchend', () => { touchX = null; }, { passive: true });
  }
  _wireImageFallbacks() {
    for (const img of this.shadowRoot.querySelectorAll('.waste-pic img')) {
      img.addEventListener('error', () => {
        const fallback = img.dataset.fallback;
        if (fallback && img.src !== fallback) { img.dataset.fallback = ''; img.src = fallback; return; }
        const icon = document.createElement('ha-icon'); icon.setAttribute('icon', img.dataset.icon || 'mdi:trash-can-outline'); img.replaceWith(icon);
      }, { once: false });
    }
  }
  _buildHtml(now, locale) {
    const c = this._config;
    const calendarSelected = c.calendars.some(x => x.enabled !== false);
    const waitMsg = !calendarSelected ? (locale.startsWith('de') ? 'Bitte im grafischen Editor einen Kalender hinzufügen.' : 'Please add a calendar in the visual editor.') : this._loading && !this._hasLoaded ? (locale.startsWith('de') ? 'Lade Kalenderereignisse …' : 'Loading calendar events …') : '';
    // 100% preserves alpha.2 sizes, including custom legacy image_size values.
    const effectiveImageSize = Math.round(c.image_size * c.waste_image_scale / 100);
    // Neutral borders are the default, including for the nearest pickup.
    // Accent and custom colors are explicit opt-in choices in the editor.
    const wasteBorderColor = c.waste_border_mode === 'accent'
      ? 'var(--primary-color,#61b3ff)'
      : c.waste_border_mode === 'custom'
        ? safeColor(c.waste_border_color, '#858b96')
        : 'rgba(150,160,175,.28)';
    const wasteBorderWidth = c.waste_border_mode === 'none' ? 0 : c.waste_border_width;
    // Identical color/opacity model and shadow geometry to the Room Temp &
    // Humidity Card v1.5.4. The shadow is the normal visual perimeter;
    // the actual border is optional and is 0px in that card's defaults.
    const appearance = resolveCardAppearance(c, this._hass);
    const backgroundColor = appearance.background;
    const borderColor = rgba(c.border_color, c.border_opacity);
    const cardShadow = appearance.shadow;
    // Palette variables match Heating Topology's explicit light/dark shells.
    // Independent surfaces and outer frame retain their own opacity settings.
    const themeVariables = appearance.fullPalette ? [
      `--hub-text:${appearance.text}`,
      `--hub-muted:${appearance.muted}`,
      `--hub-accent:${appearance.accent}`,
      `--hub-divider-color:${appearance.divider}`,
      `--hub-panel-strong:${appearance.palette.strong}`,
      `--hub-panel-subtle:${appearance.palette.subtle}`,
      `--hub-theme-tile:${appearance.palette.themeTile}`,
      `--hub-theme-inner:${appearance.palette.themeInner}`,
      `--hub-subtle-tile:${appearance.palette.subtleTile}`,
      `--hub-subtle-inner:${appearance.palette.subtleInner}`,
      `--hub-palette-status-bg:${appearance.palette.successBackground}`,
      `--hub-palette-status-border:${appearance.palette.successBorder}`,
      `--hub-palette-success:${appearance.palette.success}`,
    ].join(';') + ';' : '';
    const sectionSurfaceVariables = ['agenda', 'waste', 'timeline'].map(section => {
      if (!c[`${section}_background_custom`]) return '';
      const color = c[`${section}_background_color`] || appearance.palette.panel;
      return `--hub-${section}-fill:${rgba(color, c[`${section}_background_opacity`])};`;
    }).join('');
    const sizes = [
      ['--hub-padding-top', c.card_padding, 'px'],
      ['--hub-padding-x', Math.max(6, c.card_padding - 1), 'px'],
      ['--hub-padding-bottom', Math.max(6, c.card_padding - 1), 'px'],
      ['--hub-section-spacing', c.section_spacing, 'px'],
      ['--hub-agenda-gap', c.agenda_gap, 'px'],
      ['--hub-header-size', c.header_font_size, 'px'],
      ['--hub-section-font-size', c.section_font_size, 'px'],
      ['--hub-event-title-size', c.event_title_size, 'px'],
      ['--hub-event-meta-size', c.event_meta_size, 'px'],
      ['--hub-agenda-date-size', c.agenda_date_size, 'px'],
      ['--hub-day-number-size', c.timeline_number_size, 'px'],
      ['--hub-day-weekday-size', c.timeline_weekday_size, 'px'],
      ['--hub-day-icon-size', c.timeline_icon_size, 'px'],
      ['--hub-waste-title-size', c.waste_title_size, 'px'],
      ['--hub-waste-countdown-size', c.waste_countdown_size, 'px'],
      ['--hub-waste-date-size', c.waste_date_size, 'px'],
      ['--hub-event-radius', c.event_radius, 'px'],
      ['--hub-day-radius', c.day_radius, 'px'],
      ['--hub-status-radius', c.status_radius, 'px'],
      ['--hub-waste-width', c.waste_tile_min_width, 'px'],
    ].map(([name,value,unit]) => `${name}:${value}${unit}`).join(';');
    const header = c.show_title && String(c.title || '').trim() ? `<div class="header"><h2>${esc(c.title)}</h2></div>` : '';
    const version = c.show_version ? `<div class="footer">HA Calendar Hub · ${VERSION}</div>` : '';
    // When arrows are needed, reserve one day slot for the navigation gutters.
    // Without arrows the previous eight-day width remains unchanged.
    const visibleDays = c.timeline_visible_days;
    const slotSpacing = (visibleDays - 1) * 4;
    const navigationDays = Math.max(1, visibleDays - 1);
    const navigationSpacing = (navigationDays - 1) * 4;
    return `<style>${CARD_CSS}</style><ha-card class="${esc(c.background)} hub-${appearance.preset} ${appearance.forced ? '' : 'hub-auto'} ${c.use_custom_colors ? 'hub-custom-colors' : ''} tiles-${esc(c.surface_style)} agenda-${esc(c.agenda_density)} agenda-date-${esc(c.agenda_date_style)} ${c.compact ? 'compact' : ''}" style="${themeVariables}${sectionSurfaceVariables}${sizes};--hub-background:${backgroundColor};--hub-border-color:${borderColor};--hub-border-width:${c.border_width}px;--hub-radius:${c.border_radius}px;--hub-shadow:${cardShadow};--img-size:${effectiveImageSize}px;--hub-day-slot:calc((100% - ${slotSpacing}px) / ${visibleDays});--hub-day-slot-nav:calc((100% - ${navigationSpacing}px) / ${navigationDays});--hub-waste-border-color:${wasteBorderColor};--hub-waste-border-width:${wasteBorderWidth}px;--hub-waste-border-radius:${c.waste_border_radius}px">${header}${waitMsg ? `<div class="load">${esc(waitMsg)}</div>` : ''}${c.show_agenda ? `<div class="agenda-content">${this._renderAgenda(now, locale)}</div>` : ''}${this._renderWaste(now, locale)}${this._renderTimeline(now, locale)}${this._errors.length ? `<div class="warning"><ha-icon icon="mdi:alert-outline"></ha-icon> ${esc(this._errors.length)} ${esc(locale.startsWith('de') ? 'Kalender konnten nicht geladen werden' : 'calendars could not be loaded')}. <span title="${esc(this._errors.join('\n'))}">${esc(this._errors[0])}</span></div>` : ''}${version}</ha-card>`;
  }
  _render() {
    if (!this.shadowRoot) return;
    const html = this._buildHtml(new Date(), localeFromHass(this._hass));
    // Rendering must not jump the horizontal strips back to day one.
    const oldTimeline = this.shadowRoot.querySelector('.timeline');
    const timelineOffset = oldTimeline ? oldTimeline.scrollLeft : this._timelineScrollLeft;
    const wasteOffset = this.shadowRoot.querySelector('.waste-row')?.scrollLeft || 0;
    // Home Assistant passes new hass objects frequently. A complete Shadow DOM
    // replacement on every refresh destroys scroll anchors, focus, loaded image
    // nodes and can make the entire dashboard appear to jump. Reuse unchanged DOM.
    if (html === this._lastRenderedHtml) return;
    this._lastRenderedHtml = html;
    this._timelineResizeObserver?.disconnect();
    this._timelineResizeObserver = null;
    this.shadowRoot.innerHTML = html;
    this._renderWrites++;
    const timeline = this.shadowRoot.querySelector('.timeline');
    if (timeline) {
      timeline.scrollLeft = timelineOffset;
      this._timelineScrollLeft = timeline.scrollLeft;
    }
    const waste = this.shadowRoot.querySelector('.waste-row');
    if (waste) waste.scrollLeft = wasteOffset;
    this._wireImageFallbacks();
    this._wireTimelineGestures();
    // A fresh Shadow DOM can report its final scroll dimensions one animation
    // frame later. Restore the saved offset again if layout changed.
    if (timeline && typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => {
        if (timeline !== this.shadowRoot.querySelector('.timeline')) return;
        if (Math.abs(timeline.scrollLeft - timelineOffset) > 2) timeline.scrollLeft = timelineOffset;
        this._updateTimelineNavigation();
      });
    }
  }
}
