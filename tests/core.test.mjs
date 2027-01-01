import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(path.join(root, 'src', 'core.js'), 'utf8');
const themeSrc = readFileSync(path.join(root, 'src', 'theme.js'), 'utf8');
const ctx = { console, Date, Intl, JSON, Set, String, Number };
vm.createContext(ctx);
vm.runInContext(`const WASTE_IMAGES={bio:'data:image/png;base64,xxx'};${src}\n${themeSrc}\nglobalThis.api={normalizeConfig,parseHAEventDate,normalizeEvent,localDateKey,matchesEventDay,splitPatterns,classifyEvent,nextWasteEvents,getAgendaEvents,formatDaysUntil,safeImgUrl,fetchCalendarEvents,isHassDark,themeSignature,resolveCardAppearance,calculateTimelineLayout};`, ctx);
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


test('alpha.16 preserves the existing auto/transparent appearance by default', () => {
  const c = A.normalizeConfig({ background: 'transparent', background_opacity: 0,
    border_width: 0, border_radius: 14, show_shadow: true });
  assert.equal(c.theme_mode, 'auto');
  assert.equal(c.theme_surface, 'auto');
  assert.equal(c.use_custom_colors, false);
  const a = A.resolveCardAppearance(c, { themes: { darkMode: true } });
  assert.equal(a.fullPalette, true, 'Auto must choose a palette as Heating Topology does');
  assert.equal(a.text, '#e0e6eb');
  assert.equal(a.background, 'rgba(0, 0, 0, 0)');
  assert.equal(a.shadow, '0 0 5px black');
});

test('alpha.16 supplies complete high-contrast forced light and dark palettes', () => {
  const light = A.resolveCardAppearance(A.normalizeConfig({theme_mode:'light'}), {themes:{darkMode:true}});
  const dark = A.resolveCardAppearance(A.normalizeConfig({theme_mode:'dark'}), {themes:{darkMode:false}});
  assert.equal(light.background, 'rgba(0, 0, 0, 0)');
  assert.equal(light.text, '#25313b');
  assert.equal(light.accent, '#2874ad');
  assert.equal(dark.background, 'rgba(0, 0, 0, 0)');
  assert.equal(dark.text, '#e0e6eb');
  assert.equal(dark.accent, '#629bce');
  assert.ok(light.fullPalette && dark.fullPalette);
  assert.equal(light.surface, 'custom');
  assert.equal(dark.surface, 'custom');
  assert.equal(light.shadow, dark.shadow, 'Palette changes must not affect the outer shadow');
});

test('alpha.16 auto follows HA darkMode and supports independent surface choices', () => {
  assert.equal(A.isHassDark({themes:{darkMode:true}}),true);
  assert.equal(A.isHassDark({}),false,'No HA dark mode reported: match Heating Topology light fallback');
  assert.equal(A.isHassDark({themes:{darkMode:false}}),false);
  assert.notEqual(A.themeSignature({themes:{darkMode:true}}), A.themeSignature({themes:{darkMode:false}}));
  const custom = A.resolveCardAppearance(A.normalizeConfig({theme_mode:'light', theme_surface:'custom',
    background_color:'#13579b', background_opacity:40}),{});
  assert.equal(custom.background, 'rgba(19, 87, 155, 0.4)');
  assert.equal(A.resolveCardAppearance(A.normalizeConfig({theme_mode:'dark',theme_surface:'transparent'}),{}).background,'transparent');
  assert.equal(A.resolveCardAppearance(A.normalizeConfig({theme_mode:'dark',theme_surface:'solid'}),{}).background,'#171b20');
});

test('alpha.16 validates all new appearance and layout controls', () => {
  const c = A.normalizeConfig({theme_mode:'rainbow',theme_surface:'javascript:alert(1)',
    use_custom_colors:true, theme_text_color:'red;position:absolute',
    theme_accent_color:'#123',event_title_size:900,event_meta_size:0,
    card_padding:-50,timeline_number_size:'not-a-number',day_radius:99,
    waste_tile_min_width:500});
  assert.equal(c.theme_mode,'auto');
  assert.equal(c.theme_surface,'auto');
  assert.equal(c.theme_text_color,'#e0e6eb');
  assert.equal(c.theme_accent_color,'#123');
  assert.equal(c.event_title_size,19);
  assert.equal(c.event_meta_size,10);
  assert.equal(c.card_padding,8);
  assert.equal(c.timeline_number_size,16);
  assert.equal(c.day_radius,24);
  assert.equal(c.waste_tile_min_width,220);
});


test('alpha.17 auto follows the actual HA theme and keeps all background and frame settings', () => {
  const c = A.normalizeConfig({theme_mode:'auto', background_color:'#123456', background_opacity:0,
    border_width:2, border_opacity:35, show_shadow:true});
  const dark=A.resolveCardAppearance(c,{themes:{darkMode:true}});
  const light=A.resolveCardAppearance(c,{themes:{darkMode:false}});
  assert.equal(dark.preset,'dark'); assert.equal(light.preset,'light');
  assert.equal(dark.text,'#e0e6eb'); assert.equal(light.text,'#25313b');
  assert.equal(dark.background,light.background);
  assert.equal(dark.background,'rgba(18, 52, 86, 0)');
  assert.equal(dark.shadow,light.shadow);
  assert.equal(dark.shadow,'0 0 5px black');
});

test('alpha.17 independently styled panels validate colors and keep explicit zero percent', () => {
  const config=A.normalizeConfig({agenda_background_custom:true,
    agenda_background_color:'#123456',agenda_background_opacity:0,
    waste_background_custom:true,waste_background_color:'invalid',waste_background_opacity:999,
    timeline_background_custom:false,timeline_background_color:'#abcdef',timeline_background_opacity:-99});
  assert.equal(config.agenda_background_opacity,0);
  assert.equal(config.agenda_background_color,'#123456');
  assert.equal(A.normalizeConfig({agenda_background_color:'#abc'}).agenda_background_color,'#aabbcc');
  assert.equal(A.normalizeConfig({shadow_color:'#def'}).shadow_color,'#ddeeff');
  assert.equal(config.waste_background_color,'');
  assert.equal(config.waste_background_opacity,100);
  assert.equal(config.timeline_background_opacity,0);
});

test('alpha.17 optional shadow geometry is independent of palette', () => {
  const config=A.normalizeConfig({theme_mode:'light',show_shadow:true,
    shadow_color:'#334455',shadow_opacity:30,shadow_blur:14,shadow_x:2,shadow_y:3,shadow_spread:1});
  const light=A.resolveCardAppearance(config,{themes:{darkMode:true}});
  const dark=A.resolveCardAppearance({...config,theme_mode:'dark'},{themes:{darkMode:false}});
  assert.equal(light.shadow,dark.shadow);
  assert.match(light.shadow,/2px 3px 14px 1px rgba\(51, 68, 85, 0.3\)/);
});


test('beta.1 preserves user configurations and validates agenda date style', () => {
  const existing = A.normalizeConfig({agenda_density:'balanced', timeline_visible_days:8});
  assert.equal(existing.agenda_date_style, 'separator');
  assert.equal(A.normalizeConfig({agenda_date_style:'boxed'}).agenda_date_style, 'boxed');
  assert.equal(A.normalizeConfig({agenda_date_style:'<script>'}).agenda_date_style, 'separator');
});


test('v0.2.0 automatically fits whole day tiles at diverse dashboard widths', () => {
  for (const width of [240, 280, 320, 360, 390, 450, 470, 520, 670, 900]) {
    const layout=A.calculateTimelineLayout(width,14,true);
    assert.ok(layout.visibleDays>=1 && layout.visibleDays<=14,`width ${width}`);
    assert.ok(layout.dayWidth>=44 && layout.dayWidth<=60,`size ${width}`);
    const viewport=width-(layout.hasNavigation?68:0);
    const occupied=layout.visibleDays*layout.dayWidth+(layout.visibleDays-1)*4+2;
    assert.ok(occupied<=viewport+0.02,`at ${width}px: ${layout.visibleDays} tiles need ${occupied}px, have ${viewport}px`);
    if (layout.hasNavigation) assert.ok(layout.needsScroll,`navigation must be necessary at ${width}px`);
    if (layout.visibleDays<14) assert.equal(layout.needsScroll,true);
  }
});
test('v0.2.0 never shrinks day cells below touch targets for 60-day strips', () => {
  for (const width of [280,360,450,700]) {
    const layout=A.calculateTimelineLayout(width,60,true);
    assert.ok(layout.dayWidth>=44 && layout.dayWidth<=60);
    assert.equal(layout.hasNavigation,true);
    assert.ok(layout.visibleDays<60);
  }
  assert.equal(A.calculateTimelineLayout(0,14,true),null);
  assert.equal(A.calculateTimelineLayout(NaN,14,true),null);
});
test('v0.2.0 responsive algorithm releases navigation slots if all dates fit', () => {
  const many=A.calculateTimelineLayout(450,14,true);
  const few=A.calculateTimelineLayout(450,5,true);
  assert.equal(many.hasNavigation,true);
  assert.equal(few.hasNavigation,false);
  assert.equal(few.visibleDays,5);
  assert.ok(few.dayWidth<=60);
  assert.equal(A.calculateTimelineLayout(450,14,false).hasNavigation,false);
  assert.equal(A.normalizeConfig({timeline_visible_days:99}).timeline_visible_days,undefined);
});
