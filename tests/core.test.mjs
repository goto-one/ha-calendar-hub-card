import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(path.join(root, 'src', 'core.js'), 'utf8');
const ctx = { console, Date, Intl, JSON, Set, String, Number };
vm.createContext(ctx);
vm.runInContext(`const WASTE_IMAGES={bio:'data:image/png;base64,xxx'};${src}\nglobalThis.api={normalizeConfig,parseHAEventDate,normalizeEvent,localDateKey,matchesEventDay,splitPatterns,classifyEvent,nextWasteEvents,getAgendaEvents,formatDaysUntil,safeImgUrl,fetchCalendarEvents};`, ctx);
const A = ctx.api;
const config = A.normalizeConfig({ calendars: [{ entity: 'calendar.waste' }] });
const date = s => new Date(`${s}T12:00:00`);
test('config default supports 6 supplied waste types and no yaml-only mandatory fields', () => {
  assert.equal(config.waste_types.length, 6);
  assert.equal(config.timeline_days, 14);
  assert.equal(config.calendars[0].enabled, true);
  assert.equal(config.surface_style, 'transparent');
  assert.equal(config.waste_image_scale, 100);
  assert.equal(config.show_agenda_title, true);
  assert.equal(config.waste_show_label, true);
  assert.equal(config.show_version, false);
  assert.equal(config.show_event_accents, false);
  assert.equal(config.waste_border_mode, 'subtle');
  assert.equal(config.waste_border_width, 1);
  assert.equal(config.waste_border_radius, 13);
  assert.equal(A.normalizeConfig({ surface_style: 'theme' }).surface_style, 'theme');
});
test('all-day date is interpreted in local timezone, and end date is exclusive', () => {
  const e = A.normalizeEvent({ summary: 'Neujahr', start: '2027-01-01', end: '2027-01-02' }, 'calendar.deutschland_by');
  assert.equal(A.localDateKey(e.start), '2027-01-01');
  assert.equal(A.matchesEventDay(e, date('2027-01-01')), true);
  assert.equal(A.matchesEventDay(e, date('2027-01-02')), false);
});
test('specific yellow sack keyword wins over generic yellow bin', () => {
  const types = config.waste_types.map(x => ({ ...x, enabled: true }));
  const cal = { entity: 'calendar.waste', scan_waste: true };
  const e = A.normalizeEvent({ summary: 'Gelber Sack', start: '2027-01-03', end: '2027-01-04' }, cal.entity);
  assert.equal(A.classifyEvent(e, cal, types).wasteType.id, 'yellow-bag');
});
test('waste entries are chronological, one pickup per type, and expire after cutoff', () => {
  const now = new Date('2027-01-01T11:00:00');
  const cal = { entity: 'calendar.waste' };
  const ev = [
    ['bio', '2027-01-01'], ['rest', '2027-01-03'], ['bio', '2027-01-02'], ['bio', '2027-01-05']
  ].map(([type, day]) => ({ ...A.normalizeEvent({ summary: type, start: day, end: A.localDateKey(new Date(date(day).getTime() + 86400000)) }, cal.entity), kind: 'waste', wasteType: config.waste_types.find(x => x.id === type) }));
  const rows = A.nextWasteEvents(ev, config, now);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].wasteType.id, 'bio');
  assert.equal(A.localDateKey(rows[0].start), '2027-01-02');
  assert.equal(rows[1].wasteType.id, 'rest');
});
test('local images and safe image uploads allowed, script URLs refused', () => {
  assert.equal(A.safeImgUrl('/local/waste/tonne.png'), '/local/waste/tonne.png');
  assert.equal(A.safeImgUrl('javascript:alert(1)'), '');
});
test('callWS fetch combines calendars while keeping error isolation', async () => {
  const hass = {    
states: { 'calendar.waste': { last_updated: '2027' }, 'calendar.other': { last_updated: '2027' } }, callWS: async req => {
      if (req.entity_id === 'calendar.other') throw new Error('test connection');
      return [{ summary: 'Biomüll', start: '2027-01-02', end: '2027-01-03' }];
    }  
};
  const conf = A.normalizeConfig({ calendars: [{ entity: 'calendar.waste' }, { entity: 'calendar.other' }] });
  const r = await A.fetchCalendarEvents(hass, conf, date('2027-01-01'), date('2027-01-09'));
  assert.equal(r.events.length, 1);
  assert.equal(r.errors.length, 1);
  assert.equal(r.events[0].kind, 'waste');
});

test('alpha.2 legacy pixel settings stay intact and new percent is bounded', () => {
  const legacy = A.normalizeConfig({ image_size: 112, calendars: [{ entity: 'calendar.waste' }] });
  assert.equal(legacy.image_size, 112);
  assert.equal(legacy.waste_image_scale, 100);
  assert.equal(A.normalizeConfig({ waste_image_scale: 500 }).waste_image_scale, 200);
  assert.equal(A.normalizeConfig({ waste_image_scale: 10 }).waste_image_scale, 40);
  assert.equal(A.normalizeConfig({ waste_image_scale: 'garbage' }).waste_image_scale, 100);
});


test('border values are normalized and alpha.3 configurations keep neutral defaults', () => {
  const old = A.normalizeConfig({    
calendars: [{ entity: 'calendar.waste' }],
    background: 'transparent', image_size: 90, waste_image_scale: 135  
});
  assert.equal(old.waste_border_mode, 'subtle');
  assert.equal(old.waste_border_color, '#858b96');
  assert.equal(old.waste_border_width, 1);
  assert.equal(old.image_size, 90);
  assert.equal(old.waste_image_scale, 135);
  const invalid = A.normalizeConfig({    
waste_border_mode: 'invalid',
    waste_border_width: 12, waste_border_radius: -8, waste_border_color: 'url(javascript:1)'  
});
  assert.equal(invalid.waste_border_mode, 'subtle');
  assert.equal(invalid.waste_border_width, 5);
  assert.equal(invalid.waste_border_radius, 0);
  assert.equal(invalid.waste_border_color, '#858b96');
});


test('Room Temp & Humidity Card appearance defaults are mirrored exactly', () => {
  const appearance = A.normalizeConfig({ background: 'transparent' });
  assert.equal(appearance.background_color, '#000000');
  assert.equal(appearance.background_opacity, 0);
  assert.equal(appearance.border_color, '#ffffff');
  assert.equal(appearance.border_opacity, 100);
  assert.equal(appearance.border_width, 0);
  assert.equal(appearance.border_radius, 12);
  assert.equal(appearance.show_shadow, true);
});

test('Room style appearance validates opacity, width, radius and color', () => {
  const config = A.normalizeConfig({
    background_color: '#abcdef', background_opacity: 105,
    border_color: '#123456', border_opacity: -7,
    border_width: 13, border_radius: 80, show_shadow: false,
  });
  assert.equal(config.background_color, '#abcdef');
  assert.equal(config.background_opacity, 100);
  assert.equal(config.border_color, '#123456');
  assert.equal(config.border_opacity, 0);
  assert.equal(config.border_width, 8);
  assert.equal(config.border_radius, 40);
  assert.equal(config.show_shadow, false);
  const invalid = A.normalizeConfig({background_color:'url(javascript:1)',border_color:'red; color:blue', background_opacity:'NaN'});
  assert.equal(invalid.background_color, '#000000');
  assert.equal(invalid.border_color, '#ffffff');
  assert.equal(invalid.background_opacity, 0);
  assert.equal(A.normalizeConfig({border_color:'#abc'}).border_color, '#aabbcc');
});

test('old Calendar Hub configurations keep content and migrate radius; old shadows map safely', () => {
  const old = A.normalizeConfig({
    title: '📅 Termine', radius: 14, background: 'transparent',
    card_border_mode: 'custom', card_border_color: '#686273', card_border_width: 1,
    card_shadow_mode: 'soft', calendars: [{entity:'calendar.waste'}],
  });
  assert.equal(old.border_radius, 14);
  assert.equal(old.border_width, 0, 'old nonmatching border modes are not carried into Room appearance');
  assert.equal(old.show_shadow, true);
  assert.equal(old.calendars.length, 1);
  assert.equal(old.title, '📅 Termine');
  assert.equal(Object.hasOwn(old,'card_border_mode'),false);
  assert.equal(A.normalizeConfig({card_shadow_mode:'none'}).show_shadow,false);
  assert.equal(A.normalizeConfig({card_shadow_mode:'none',show_shadow:true}).show_shadow,true);
  assert.equal(A.normalizeConfig({radius:23,border_radius:8}).border_radius,8);
});
