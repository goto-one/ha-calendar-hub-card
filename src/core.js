/* HA Calendar Hub - pure configuration, calendar and event helpers. */
/* VERSION is injected from package.json by tools/build.mjs. */
const WASTE_PRESETS = [
  { id: 'bio', label: 'Biomüll', patterns: 'bio,biotonne,biomüll,organic', image: 'builtin:bio', icon: 'mdi:leaf', color: '#986338', enabled: true },
  { id: 'rest', label: 'Restmüll', patterns: 'rest,restabfall,restmüll', image: 'builtin:rest', icon: 'mdi:delete', color: '#87909b', enabled: true },
  { id: 'paper', label: 'Papier', patterns: 'papier,papiertonne,altpapier,paper', image: 'builtin:paper', icon: 'mdi:file-document-outline', color: '#2196f3', enabled: true },
  { id: 'yellow-bin', label: 'Gelbe Tonne', patterns: 'gelbe tonne,gelb,wertstoff', image: 'builtin:yellow-bin', icon: 'mdi:recycle', color: '#e4b822', enabled: true },
  { id: 'yellow-bag', label: 'Gelber Sack', patterns: 'gelber sack,gelbsack', image: 'builtin:yellow-bag', icon: 'mdi:recycle', color: '#e4b822', enabled: false },
  { id: 'glass', label: 'Glas', patterns: 'altglas,glascontainer,glasabholung', image: 'builtin:glass', icon: 'mdi:bottle-wine-outline', color: '#459b55', enabled: false },
];
const DEFAULT_CONFIG = {
  type: 'custom:ha-calendar-hub-card',
  title: '📅 Termine', show_title: true,
  agenda_title: '', waste_title: '', timeline_title: '',
  show_agenda_title: true, show_waste_title: true, show_timeline_title: true,
  show_version: false,
  // Optional right-hand color stripes on agenda entries. Icons retain their colors.
  show_event_accents: false,
  calendars: [],
  waste_types: WASTE_PRESETS,
  show_agenda: true, show_waste: true, show_timeline: true,
  agenda_days: 14, max_events: 5, timeline_days: 14,
  timeline_show_arrows: true, agenda_density: 'balanced',
  waste_days: 60, max_waste: 6, waste_next_per_type: true,
  waste_show_in_agenda: false, hide_today_waste_after: '10:00',
  waste_show_image: true, waste_show_label: true,
  waste_show_countdown: true, waste_show_date: true,
  waste_image_scale: 100,
  waste_border_mode: 'subtle',
  waste_border_color: '#858b96',
  waste_border_width: 1,
  waste_border_radius: 13,
  // Match goto-one/ha-room-temp-humidity-card v1.5.4 appearance defaults.
  // A transparent fill and a 0 0 5px black shadow are intentionally
  // independent of the actual border (0px by default in the reference card).
  background_color: '#000000',
  background_opacity: 0,
  border_color: '#ffffff',
  border_opacity: 100,
  border_width: 0,
  border_radius: 12,
  show_shadow: true,
  refresh_seconds: 60, compact: false, image_size: 90,
  background: 'theme', surface_style: 'transparent', radius: 16,
  show_today_status: true,
  // Auto inherits Home Assistant's appearance and preserves alpha.15 YAML.
  // Theme selection controls colors, never background opacity (Heating Topology).
  theme_mode: 'auto', theme_surface: 'auto', use_custom_colors: false,
  theme_text_color: '#e0e6eb', theme_secondary_color: '#a6b0bb',
  theme_accent_color: '#629bce', theme_divider_color: '#8fa3c0',
  // Each panel inherits surface_style until its explicit override is enabled.
  agenda_background_custom: false, agenda_background_color: '', agenda_background_opacity: 0,
  waste_background_custom: false, waste_background_color: '', waste_background_opacity: 0,
  timeline_background_custom: false, timeline_background_color: '', timeline_background_opacity: 0,
  // The Room Card default is still an unmodified 0 0 5px black shadow.
  shadow_color: '#000000', shadow_opacity: 100, shadow_blur: 5,
  shadow_spread: 0, shadow_x: 0, shadow_y: 0,
  // Fine-grained layout settings; their defaults preserve alpha.15 exactly.
  card_padding: 15, section_spacing: 11, agenda_gap: 5,
  header_font_size: 19, section_font_size: 14,
  event_title_size: 15, event_meta_size: 12.5,
  agenda_date_size: 14, agenda_date_style: 'separator', timeline_number_size: 16,
  timeline_weekday_size: 11.5, timeline_icon_size: 14,
  waste_title_size: 12, waste_countdown_size: 12, waste_date_size: 10,
  event_radius: 9, day_radius: 8, status_radius: 10,
  waste_tile_min_width: 138,
};
function copy(x) { return JSON.parse(JSON.stringify(x)); }
function normalizeConfig(raw) {
  const c = { ...copy(DEFAULT_CONFIG), ...(raw || {}) };
  c.calendars = Array.isArray(c.calendars) ? c.calendars.filter(x => x && typeof x.entity === 'string').map(x => ({ enabled: true, agenda: true, timeline: true, scan_waste: true, ...x })) : [];
  c.waste_types = Array.isArray(c.waste_types) ? c.waste_types.map(x => ({ enabled: true, ...x })) : copy(WASTE_PRESETS);
  for (const [k, min, max] of [['agenda_days', 1, 90], ['max_events', 1, 50], ['timeline_days', 3, 60], ['waste_days', 1, 365], ['max_waste', 1, 30], ['refresh_seconds', 30, 3600], ['radius', 0, 40], ['image_size', 36, 180], ['waste_image_scale', 40, 200],
  ['waste_border_width', 0, 5], ['waste_border_radius', 0, 40]]) {
    c[k] = Math.min(max, Math.max(min, Number.isFinite(Number(c[k])) ? Number(c[k]) : DEFAULT_CONFIG[k]));
  }
  // All numeric inputs are clamped before they are interpolated into CSS.
  for (const [key, min, max] of [
    ['card_padding', 8, 24], ['section_spacing', 5, 24], ['agenda_gap', 2, 14],
    ['header_font_size', 14, 26], ['section_font_size', 11, 20],
    ['event_title_size', 12, 19], ['event_meta_size', 10, 16],
    ['agenda_date_size', 12, 18], ['timeline_number_size', 13, 22],
    ['timeline_weekday_size', 9, 15], ['timeline_icon_size', 10, 20],
    ['waste_title_size', 10, 17], ['waste_countdown_size', 10, 18],
    ['waste_date_size', 9, 15], ['event_radius', 0, 24],
    ['day_radius', 0, 24], ['status_radius', 0, 24],
    ['waste_tile_min_width', 105, 220],
  ]) {
    c[key] = clamp(Number.isFinite(Number(c[key])) ? Number(c[key]) : DEFAULT_CONFIG[key], min, max);
  }
  c.theme_mode = ['auto', 'light', 'dark'].includes(c.theme_mode) ? c.theme_mode : 'auto';
  c.theme_surface = ['auto', 'glass', 'solid', 'transparent', 'custom'].includes(c.theme_surface)
    ? c.theme_surface : 'auto';
  c.use_custom_colors = c.use_custom_colors === true;
  for (const section of ['agenda', 'waste', 'timeline']) {
    c[`${section}_background_custom`] = c[`${section}_background_custom`] === true;
    const color = c[`${section}_background_color`];
    c[`${section}_background_color`] = typeof color === 'string' &&
      /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color) ?
      (color.length === 4 ? '#' + color.slice(1).split('').map(digit => digit + digit).join('') : color) : '';
    const alpha = Number(c[`${section}_background_opacity`]);
    c[`${section}_background_opacity`] = Number.isFinite(alpha) ? clamp(alpha, 0, 100) : 0;
  }
  for (const [key, min, max] of [
    ['shadow_opacity', 0, 100], ['shadow_blur', 0, 40],
    ['shadow_spread', -10, 20], ['shadow_x', -20, 20], ['shadow_y', -20, 20],
  ]) {
    const value = Number(c[key]);
    c[key] = Number.isFinite(value) ? clamp(value, min, max) : DEFAULT_CONFIG[key];
  }
  c.shadow_color = safeColor(c.shadow_color, DEFAULT_CONFIG.shadow_color);
  for (const key of ['theme_text_color', 'theme_secondary_color', 'theme_accent_color', 'theme_divider_color']) {
    // Explicit, hex-only colors protect the card's inline CSS from injection.
    c[key] = safeColor(c[key], DEFAULT_CONFIG[key]);
  }
  // Obsolete from pre-0.2.0: the number of visible tiles is now measured.
  // Accept older YAML, but never let this stale setting influence layout.
  delete c.timeline_visible_days;
  c.agenda_density = ['compact', 'balanced', 'comfortable'].includes(c.agenda_density)
    ? c.agenda_density : 'balanced';
  c.agenda_date_style = ['separator', 'boxed'].includes(c.agenda_date_style)
    ? c.agenda_date_style : 'separator';
  c.background = ['theme', 'transparent', 'gradient'].includes(c.background) ? c.background : 'theme';
  c.surface_style = ['transparent', 'subtle', 'theme'].includes(c.surface_style) ? c.surface_style : 'transparent';
  c.waste_border_mode = ['subtle', 'accent', 'custom', 'none'].includes(c.waste_border_mode)
    ? c.waste_border_mode : 'subtle';
  c.waste_border_color = safeColor(c.waste_border_color, DEFAULT_CONFIG.waste_border_color);
  // Import the appearance model from Room Temp & Humidity Card (v1.5.4).
  // Ignore the old guessed theme/accent border modes: they did not match the
  // real Room card. Explicit modern keys always take precedence.
  const appearance = (raw && typeof raw === 'object') ? raw : {};
  const color6 = (value, fallback) => {
    const color = String(value ?? '');
    if (/^#[0-9a-f]{6}$/i.test(color)) return color;
    if (/^#[0-9a-f]{3}$/i.test(color)) return '#' + color.slice(1).split('').map(digit => digit + digit).join('');
    return fallback;
  };
  c.background_color = color6(c.background_color, DEFAULT_CONFIG.background_color);
  c.border_color = color6(c.border_color, DEFAULT_CONFIG.border_color);
  c.shadow_color = color6(c.shadow_color, DEFAULT_CONFIG.shadow_color);
  for (const [key, minimum, maximum] of [
    ['background_opacity', 0, 100], ['border_opacity', 0, 100],
    ['border_width', 0, 8], ['border_radius', 0, 40],
  ]) {
    // Existing Calendar Hub configurations used 'radius' until alpha.6.
    const source = key === 'border_radius' && !Object.hasOwn(appearance, key)
      && Object.hasOwn(appearance, 'radius') ? appearance.radius : c[key];
    c[key] = Number.isFinite(Number(source))
      ? Math.round(clamp(Number(source), minimum, maximum))
      : DEFAULT_CONFIG[key];
  }
  c.show_shadow = typeof appearance.show_shadow === 'boolean'
    ? appearance.show_shadow
    : appearance.card_shadow_mode === 'none' ? false : true;
  // Do not write old appearance fields back into the dashboard on the next
  // editor save. Non-appearance settings and calendar assignments stay intact.
  for (const key of ['card_border_mode','card_border_color','card_border_width','card_shadow_mode']) delete c[key];
  return c;
}
const htmlentities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, ch => htmlentities[ch]); }
// Same RGBA conversion as Room Temp & Humidity Card v1.5.4.
function rgba(hexColor, opacity) {
  const channels = [1, 3, 5].map(offset => parseInt(hexColor.slice(offset, offset + 2), 16));
  return `rgba(${channels.join(', ')}, ${opacity / 100})`;
}
function safeColor(value, fallback = '#8b94a5') {
  return /^#[\da-fA-F]{3}(?:[\da-fA-F]{3})?$/.test(String(value || '')) ? value : fallback;
}
function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
// Compute the maximum number of *complete* touch-friendly day cells that fit.
// This replaces the old manually configured visible-day count. Keep the 30px
// navigation gutters only if the total days exceed the full-width capacity.
// Constants mirror the dedicated navigator and day styles in card.css.
const TIMELINE_MIN_DAY_PX = 46;
const TIMELINE_MAX_DAY_PX = 60;
const TIMELINE_GAP_PX = 4;
const TIMELINE_INNER_PADDING_PX = 2;
const TIMELINE_NAV_GUTTERS_PX = 68; // 2 * 30px buttons + 2 * 4px gaps.
function calculateTimelineLayout(containerWidth, totalDays, allowArrows = true) {
  const width = Number(containerWidth);
  if (!Number.isFinite(width) || width <= 0) return null;
  const total = Math.max(1, Math.floor(Number(totalDays) || 1));
  const capacity = viewport => Math.max(1, Math.floor(
    (Math.max(0, viewport - TIMELINE_INNER_PADDING_PX) + TIMELINE_GAP_PX) /
    (TIMELINE_MIN_DAY_PX + TIMELINE_GAP_PX)
  ));
  const needsScroll = total > capacity(width);
  // On extremely narrow cards the gutters would leave less than one viable
  // day cell. In that case keep the swipe strip, without stealing its width.
  const hasNavigation = Boolean(allowArrows) && needsScroll &&
    width >= TIMELINE_NAV_GUTTERS_PX + TIMELINE_MIN_DAY_PX + TIMELINE_INNER_PADDING_PX;
  const viewport = Math.max(0, width - (hasNavigation ? TIMELINE_NAV_GUTTERS_PX : 0));
  const visibleDays = Math.min(total, capacity(viewport));
  // Never stretch a few isolated calendar days into huge squares. Floor to
  // hundredths to avoid cumulative subpixel rounding clipping the last cell.
  const rawWidth = (Math.max(0, viewport - TIMELINE_INNER_PADDING_PX) -
    (visibleDays - 1) * TIMELINE_GAP_PX) / visibleDays;
  const dayWidth = Math.max(44, Math.min(TIMELINE_MAX_DAY_PX,
    Math.floor(rawWidth * 100) / 100));
  return { visibleDays, dayWidth, hasNavigation, needsScroll };
}
function localDateKey(d) {
  const v = new Date(d);
  if (!Number.isFinite(v.getTime())) return '';
  return [v.getFullYear(), String(v.getMonth() + 1).padStart(2, '0'), String(v.getDate()).padStart(2, '0')].join('-');
}
function dateFromKey(key) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(key))) return new Date(NaN);
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 0, 0, 0);
}
function midnight(d) { const result = new Date(d); result.setHours(0, 0, 0, 0); return result; }
function addDays(d, days) { const result = new Date(d); result.setDate(result.getDate() + days); return result; }
function parseHAEventDate(input) {
  if (!input) return null;
  if (typeof input === 'object' && input.dateTime) input = input.dateTime;
  else if (typeof input === 'object' && input.date) input = input.date;
  const allDay = /^\d{4}-\d{2}-\d{2}$/.test(String(input));
  const parsed = allDay ? dateFromKey(String(input)) : new Date(input);
  return Number.isNaN(parsed.getTime()) ? null : { date: parsed, allDay };
}
function normalizeEvent(raw, entity) {
  if (!raw || typeof raw !== 'object') return null;
  const start = parseHAEventDate(raw.start || raw.start_time || raw.start_date);
  if (!start) return null;
  const end = parseHAEventDate(raw.end || raw.end_time || raw.end_date);
  // All-day events end on the following day (exclusive); timed events get a
  // one-minute fallback only when Home Assistant provides no valid end time.
  let endDate;
  if (end && end.date > start.date) endDate = end.date;
  else if (start.allDay) endDate = addDays(start.date, 1);
  else endDate = new Date(start.date.getTime() + 60_000);
  return {
    entity, title: String(raw.summary || raw.title || raw.message || 'Termin'),
    start: start.date, end: endDate, allDay: start.allDay,
    description: String(raw.description || ''), location: String(raw.location || ''),
  };
}
function matchesEventDay(event, date) {
  const begin = midnight(date), end = addDays(begin, 1);
  return event.start < end && event.end > begin;
}
function normText(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
function splitPatterns(s) { return String(s || '').split(/[,;\n]+/).map(x => normText(x.trim())).filter(Boolean); }
function classifyEvent(ev, calendar, wasteTypes) {
  if (calendar && calendar.scan_waste !== false) {
    const title = normText(ev.title);
    // Longest match first so "gelber sack" wins over generic "gelb".
    const candidates = [];
    for (const w of wasteTypes.filter(x => x.enabled !== false)) {
      for (const pattern of splitPatterns(w.patterns)) if (title.includes(pattern)) candidates.push({ type: w, length: pattern.length });
    }
    candidates.sort((a, b) => b.length - a.length);
    if (candidates.length) return { ...ev, kind: 'waste', wasteType: candidates[0].type, calendar };
  }
  const title = normText(ev.title);
  const entity = normText(calendar?.entity || '');
  let icon = calendar?.icon || 'mdi:calendar-outline';
  let color = safeColor(calendar?.color, '#6fa8dc');
  if (!calendar?.icon) {
    if (/geburtstag|birthday/.test(title + entity)) { icon = 'mdi:cake-variant'; color = '#e68cc2'; }
    else if (/feiertag|deutschland_by|holiday/.test(entity) || /neujahr|weihnacht|pfingst|karfreitag|ostern|himmelfahrt|fronleichnam|einheit|allerheiligen|könige/.test(title)) { icon = 'mdi:star-outline'; color = '#edbc47'; }
    else if (/zeitumstellung|sommerzeit|winterzeit/.test(title + entity)) { icon = 'mdi:clock-outline'; color = '#8f95ab'; }
  }
  return { ...ev, kind: 'event', icon, color, calendar };
}
async function fetchCalendarEvents(hass, config, start, end) {
  const calendars = config.calendars.filter(c => c.enabled !== false && hass.states?.[c.entity]);
  if (!calendars.length) return { events: [], errors: [] };
  const startIso = start.toISOString(), endIso = end.toISOString();
  const responses = await Promise.all(calendars.map(async cal => {
    try {
      let rows;
      try {
        if (typeof hass.callWS !== 'function') throw new Error('callWS unavailable');
        rows = await hass.callWS({ type: 'calendar/event/list', entity_id: cal.entity, start_time: startIso, end_time: endIso });
        if (!Array.isArray(rows)) throw new Error('calendar/event/list did not return an array');
      } catch (wsError) {
        if (typeof hass.callService !== 'function') throw wsError;
        // Home Assistant supports response data for calendar.get_events; use the supported frontend callService returnResponse parameter.
        const response = await hass.callService('calendar', 'get_events', { start_date_time: startIso, end_date_time: endIso }, { entity_id: cal.entity }, false, true);
        rows = response?.[cal.entity]?.events || response?.response?.[cal.entity]?.events || response?.events;
        if (!Array.isArray(rows)) throw wsError;
      }
      return { events: rows.map(ev => normalizeEvent(ev, cal.entity)).filter(Boolean).map(ev => classifyEvent(ev, cal, config.waste_types)), errors: [] };
    } catch (err) {
      return { events: [], errors: [`${cal.name || cal.entity}: ${err?.message || String(err)}`] };
    }
  }));
  const errors = responses.flatMap(x => x.errors);
  const events = responses.flatMap(x => x.events).filter(e => e.end > start && e.start < end)
    .sort((a, b) => a.start - b.start || a.title.localeCompare(b.title));
  // Avoid repeated identical entries from identical integrations; keep separate calendars otherwise.
  const seen = new Set();
  return {
    events: events.filter(e => {
      const k = `${e.entity}|${e.title}|${e.start.toISOString()}|${e.end.toISOString()}`;
      if (seen.has(k)) return false; seen.add(k); return true;
    }), errors
  };
}
function nextWasteEvents(events, config, now) {
  const today = midnight(now);
  const [hh, mm] = String(config.hide_today_waste_after || '10:00').split(':').map(Number);
  const cutoff = new Date(today); cutoff.setHours(clamp(hh || 0, 0, 23), clamp(mm || 0, 0, 59), 0, 0);
  const rows = events.filter(e => e.kind === 'waste' && e.wasteType.enabled !== false && e.end > today)
    .filter(e => e.start >= addDays(today, 1) || now < cutoff)
    .sort((a, b) => a.start - b.start || a.title.localeCompare(b.title));
  const seen = new Set(), out = [];
  for (const e of rows) {
    const id = e.wasteType.id;
    const key = config.waste_next_per_type ? id : `${id}|${localDateKey(e.start)}`;
    if (seen.has(key)) continue;
    seen.add(key); out.push(e);
    if (out.length >= config.max_waste) break;
  }
  return out;
}
function getAgendaEvents(events, config, now, selectedKey = '') {
  const anchor = selectedKey ? dateFromKey(selectedKey) : midnight(now);
  const limit = selectedKey ? addDays(anchor, 1) : addDays(anchor, config.agenda_days);
  return events.filter(e => e.calendar?.agenda !== false && (e.kind !== 'waste' || config.waste_show_in_agenda))
    .filter(e => e.end > anchor && e.start < limit && (!selectedKey || matchesEventDay(e, anchor)))
    .slice(0, config.max_events);
}
function formatDaysUntil(date, now, locale = 'de') {
  const days = Math.round((midnight(date) - midnight(now)) / 86400000);
  if (locale.startsWith('de')) return days <= 0 ? 'Heute' : days === 1 ? 'Morgen' : `In ${days} Tagen`;
  return days <= 0 ? 'Today' : days === 1 ? 'Tomorrow' : `In ${days} days`;
}
function safeImgUrl(path) {
  const s = String(path || '').trim();
  return /^(\/(?!\/)[^\s]*|https?:\/\/[^\s]+|data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+)$/i.test(s) ? s : '';
}
function resolveBuiltinImg(image) {
  const slug = String(image || '').replace(/^builtin:/, '');
  return Object.prototype.hasOwnProperty.call(WASTE_IMAGES, slug) ? WASTE_IMAGES[slug] : '';
}
function resolveWasteImage(type) {
  const s = String(type.image || '');
  return s.startsWith('builtin:') ? resolveBuiltinImg(s) : safeImgUrl(s);
}
function getBuiltinFallback(type) { return resolveBuiltinImg(`builtin:${type.id}`); }
function getCalendarIcon(ev) {
  return ev.kind === 'waste' ? (ev.wasteType.icon || 'mdi:trash-can-outline') : (ev.icon || 'mdi:calendar');
}
function getCalendarColor(ev) { return safeColor(ev.kind === 'waste' ? ev.wasteType.color : ev.color, '#8e98a5'); }
function localeFromHass(hass) { return (hass?.language || 'de').toLowerCase(); }
