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
  title: '📅 Termine', language: 'auto',
  show_title: true,
  agenda_title: '', waste_title: '', timeline_title: '',
  show_agenda_title: true, show_waste_title: true, show_timeline_title: true,
  calendars: [], waste_types: WASTE_PRESETS,
  show_today_status: true, show_agenda: true, waste_show_in_agenda: false,
  show_waste: true, show_timeline: true,
  agenda_days: 14, max_events: 5, timeline_days: 14,
  waste_days: 60, max_waste: 6, waste_next_per_type: true,
  hide_today_waste_after: '10:00',
  waste_show_image: true, waste_show_label: true,
  waste_show_countdown: true, waste_show_date: true,
  waste_image_scale: 100,
  // Room Temp & Humidity Card frame: transparent fill, 0px border, 5px shadow.
  background_color: '#000000', background_opacity: 0,
  border_color: '#ffffff', border_opacity: 100,
  border_width: 0, border_radius: 12, show_shadow: true,
  // Heating Topology: color palette and outer/inner transparency are independent.
  theme_mode: 'auto', surface_style: 'transparent', use_custom_colors: false,
  theme_text_color: '#e0e6eb', theme_secondary_color: '#a6b0bb',
  theme_accent_color: '#629bce', theme_divider_color: '#8fa3c0',
  agenda_background_custom: false, agenda_background_color: '', agenda_background_opacity: 0,
  waste_background_custom: false, waste_background_color: '', waste_background_opacity: 0,
  timeline_background_custom: false, timeline_background_color: '', timeline_background_opacity: 0,
};
function copy(value) { return JSON.parse(JSON.stringify(value)); }
function hex6(value, fallback) {
  const color = safeColor(value, fallback);
  return color.length === 4 ? '#' + color.slice(1).split('').map(digit => digit + digit).join('') : color;
}

// Configuration uses only supported keys. Unknown/obsolete settings are
// discarded, not migrated. The editor saves the canonical configuration.
function normalizeConfig(raw) {
  const source = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const c = copy(DEFAULT_CONFIG);
  for (const key of Object.keys(DEFAULT_CONFIG)) {
    if (key !== 'calendars' && key !== 'waste_types' && key !== 'type' &&
      Object.hasOwn(source, key)) c[key] = source[key];
  }
  c.title = String(c.title ?? '');
  c.language = c.language === 'auto' || !c.language ? 'auto' :
    HUB_LANGUAGE_CODES.includes(String(c.language).toLowerCase()) ? String(c.language).toLowerCase() : 'auto';
  for (const key of ['agenda_title', 'waste_title', 'timeline_title'])
    c[key] = String(c[key] ?? '');
  for (const key of [
    'show_title', 'show_agenda_title', 'show_waste_title', 'show_timeline_title',
    'show_today_status', 'show_agenda', 'waste_show_in_agenda',
    'show_waste', 'show_timeline', 'waste_next_per_type',
    'waste_show_image', 'waste_show_label', 'waste_show_countdown',
    'waste_show_date', 'show_shadow', 'use_custom_colors',
    'agenda_background_custom', 'waste_background_custom', 'timeline_background_custom',
  ]) c[key] = c[key] === true;
  c.calendars = Array.isArray(source.calendars)
    ? source.calendars.filter(x => x && typeof x.entity === 'string' && x.entity.startsWith('calendar.'))
      .map(x => ({
        entity: x.entity, name: String(x.name || ''), icon: String(x.icon || ''),
        color: safeColor(x.color, '#69a6da'),
        enabled: x.enabled !== false, agenda: x.agenda !== false,
        timeline: x.timeline !== false, scan_waste: x.scan_waste !== false,
      }))
    : [];
  c.waste_types = Array.isArray(source.waste_types)
    ? source.waste_types.filter(x => x && typeof x.id === 'string').map(x => ({
        id: x.id, label: String(x.label || ''), patterns: String(x.patterns || ''),
        image: String(x.image || ''), icon: String(x.icon || 'mdi:trash-can-outline'),
        color: safeColor(x.color, '#87909b'), enabled: x.enabled !== false,
      })) : copy(WASTE_PRESETS);
  for (const [key, min, max] of [
    ['agenda_days', 1, 90], ['max_events', 1, 50], ['timeline_days', 3, 60],
    ['waste_days', 1, 365], ['max_waste', 1, 30],
    ['waste_image_scale', 40, 200],
    ['background_opacity', 0, 100], ['border_opacity', 0, 100],
    ['border_width', 0, 8], ['border_radius', 0, 40],
    ...['agenda', 'waste', 'timeline'].map(section => [`${section}_background_opacity`, 0, 100]),
  ]) {
    const value = Number(c[key]);
    c[key] = Number.isFinite(value) ? clamp(value, min, max) : DEFAULT_CONFIG[key];
  }
  c.background_color = hex6(c.background_color, DEFAULT_CONFIG.background_color);
  c.border_color = hex6(c.border_color, DEFAULT_CONFIG.border_color);
  c.theme_mode = ['auto', 'light', 'dark'].includes(c.theme_mode) ? c.theme_mode : 'auto';
  c.surface_style = ['transparent', 'subtle', 'theme'].includes(c.surface_style)
    ? c.surface_style : 'transparent';
  for (const key of ['theme_text_color', 'theme_secondary_color', 'theme_accent_color', 'theme_divider_color'])
    c[key] = hex6(c[key], DEFAULT_CONFIG[key]);
  for (const section of ['agenda', 'waste', 'timeline']) {
    const key = `${section}_background_color`;
    c[key] = c[key] ? hex6(c[key], '') : '';
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(c.hide_today_waste_after)))
    c.hide_today_waste_after = DEFAULT_CONFIG.hide_today_waste_after;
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
function calculateTimelineLayout(containerWidth, totalDays) {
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
  const hasNavigation = needsScroll &&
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

// Compile the user-defined keywords once per calendar refresh, not once per
// event. Prefer the longest match (e.g. "gelber sack" before "gelb"); when
// lengths are equal, preserve the order of the configured waste types.
function compileWasteMatchers(wasteTypes) {
  const matchers = [];
  for (const type of wasteTypes) {
    if (type.enabled === false) continue;
    for (const pattern of splitPatterns(type.patterns)) {
      matchers.push({ type, pattern });
    }
  }
  matchers.sort((a, b) => b.pattern.length - a.pattern.length);
  return matchers;
}

function classifyEvent(ev, calendar, wasteTypes, compiledMatchers = null) {
  if (calendar && calendar.scan_waste !== false) {
    const title = normText(ev.title);
    const matchers = compiledMatchers || compileWasteMatchers(wasteTypes);
    const match = matchers.find(({ pattern }) => title.includes(pattern));
    if (match) return { ...ev, kind: 'waste', wasteType: match.type, calendar };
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
  const wasteMatchers = compileWasteMatchers(config.waste_types);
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
      const events = rows.map(ev => normalizeEvent(ev, cal.entity))
        .filter(Boolean)
        .map(ev => classifyEvent(ev, cal, config.waste_types, wasteMatchers));
      return { events, errors: [] };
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
// The agenda and today-status use the same event visibility policy.
// Waste recognition and the separate waste tiles are not affected by this flag.
function canShowInAgenda(event, config) {
  return event.calendar?.agenda !== false &&
    (event.kind !== 'waste' || config.waste_show_in_agenda === true);
}
function getAgendaEvents(events, config, now, selectedKey = '') {
  const anchor = selectedKey ? dateFromKey(selectedKey) : midnight(now);
  const limit = selectedKey ? addDays(anchor, 1) : addDays(anchor, config.agenda_days);
  return events.filter(e => canShowInAgenda(e, config) &&
    e.end > anchor && e.start < limit && (!selectedKey || matchesEventDay(e, anchor)))
    .slice(0, config.max_events);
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

