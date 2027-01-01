import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { console, Date, Intl, JSON, Set, String, Number };
vm.createContext(ctx);
vm.runInContext(`const WASTE_IMAGES = {bio: 'data:image/png;base64,xxx'};\n${readFileSync(path.join(root,'src/i18n.js'),'utf8')}
${readFileSync(path.join(root,'src/core.js'),'utf8')}\n${readFileSync(path.join(root,'src/theme.js'),'utf8')}\nglobalThis.api={normalizeConfig,parseHAEventDate,normalizeEvent,localDateKey,matchesEventDay,splitPatterns,compileWasteMatchers,classifyEvent,nextWasteEvents,getAgendaEvents,formatDaysUntil,safeImgUrl,fetchCalendarEvents,isHassDark,themeSignature,resolveCardAppearance,calculateTimelineLayout,t,localeFromHass,normalizeHubLanguage,localizeWasteLabel};`,ctx);
const A=ctx.api;
const date=s=>new Date(`${s}T12:00:00`);
const norm=raw=>A.normalizeConfig(raw);

test('ships six original waste types and readable responsive calendar defaults',()=>{
  const c=norm({});
  assert.equal(c.waste_types.length,6);
  assert.equal(c.timeline_days,14);
  assert.equal(c.waste_image_scale,100);
  assert.equal(c.theme_mode,'auto');
  assert.equal(c.surface_style,'transparent');
  assert.equal(c.border_width,0);
  assert.equal(c.show_shadow,true);
  assert.equal(c.show_today_status,true);
  assert.equal(c.waste_show_in_agenda,false);
});
test('deliberately drops all removed display variants and obsolete YAML keys',()=>{
  const c=norm({title:'Own title', agenda_date_style:'boxed',agenda_density:'compact',compact:true,
    show_event_accents:true,show_version:true,timeline_show_arrows:false,
    timeline_visible_days:6,image_size:120,radius:36,theme_surface:'solid',
    shadow_blur:22,shadow_x:5,waste_border_mode:'custom',waste_border_width:4,
    card_border_mode:'custom',refresh_seconds:500,
    background:'gradient',event_title_size:20});
  for(const key of ['agenda_date_style','agenda_density','compact','show_event_accents',
    'show_version','timeline_show_arrows','timeline_visible_days','image_size','radius',
    'theme_surface','shadow_blur','shadow_x','waste_border_mode','waste_border_width',
    'card_border_mode','refresh_seconds',
    'background','event_title_size'])
    assert.equal(Object.hasOwn(c,key),false,`${key} should not survive normalization`);
  assert.equal(c.title,'Own title');
});
test('new configs retain explicit useful display choices and the user calendar list',()=>{
  const c=norm({max_events:9, timeline_days:28,waste_image_scale:115,
    show_waste:false,show_waste_date:false,
    calendars:[{entity:'calendar.home',name:'Zuhause',scan_waste:false,color:'#123456'}]});
  assert.equal(c.max_events,9);
  assert.equal(c.timeline_days,28);
  assert.equal(c.waste_image_scale,115);
  assert.equal(c.show_waste,false);
  assert.equal(c.calendars[0].name,'Zuhause');
  assert.equal(c.calendars[0].scan_waste,false);
  assert.equal(c.calendars[0].color,'#123456');
});
test('calendar and waste definitions reject unknown properties and invalid entries',()=>{
  const c=norm({calendars:[{entity:'sensor.invalid'},{entity:'calendar.work',foo:'old'}],
    waste_types:[{id:'bio',label:'Bio',patterns:'bio',image:'builtin:bio',enabled:true,extra:'old'}]});
  assert.equal(c.calendars.length,1);
  assert.equal(Object.hasOwn(c.calendars[0],'foo'),false);
  assert.equal(c.waste_types.length,1);
  assert.equal(Object.hasOwn(c.waste_types[0],'extra'),false);
});
test('numeric values are bounded for actual user options',()=>{
  const c=norm({agenda_days:-1,max_events:500,timeline_days:999,waste_days:500,
    max_waste:0,waste_image_scale:1000,background_opacity:150,border_radius:999,border_width:-2});
  assert.equal(c.agenda_days,1);
  assert.equal(c.max_events,50);
  assert.equal(c.timeline_days,60);
  assert.equal(c.waste_days,365);
  assert.equal(c.max_waste,1);
  assert.equal(c.waste_image_scale,200);
  assert.equal(c.background_opacity,100);
  assert.equal(c.border_radius,40);
  assert.equal(c.border_width,0);
});
test('only valid HH:MM pickup cutoff times are retained',()=>{
  assert.equal(norm({hide_today_waste_after:'09:45'}).hide_today_waste_after,'09:45');
  assert.equal(norm({hide_today_waste_after:'99:50'}).hide_today_waste_after,'10:00');
});
test('color values reject injection and expand three-digit hex to six',()=>{
  const c=norm({background_color:'#abc',border_color:'red; color:blue',
    theme_text_color:'#123',agenda_background_color:'#def'});
  assert.equal(c.background_color,'#aabbcc');
  assert.equal(c.border_color,'#ffffff');
  assert.equal(c.theme_text_color,'#112233');
  assert.equal(c.agenda_background_color,'#ddeeff');
});
test('all-day events use exclusive end dates',()=>{
  const e=A.normalizeEvent({summary:'New Year',start:'2027-01-01',end:'2027-01-02'},'calendar.de');
  assert.equal(A.localDateKey(e.start),'2027-01-01');
  assert.equal(A.matchesEventDay(e,date('2027-01-01')),true);
  assert.equal(A.matchesEventDay(e,date('2027-01-02')),false);
});
test('specific yellow-sack keywords take precedence over generic yellow-bin patterns',()=>{
  const types=norm({}).waste_types.map(x=>({...x,enabled:true}));
  const e=A.normalizeEvent({summary:'Gelber Sack',start:'2027-01-03',end:'2027-01-04'},'calendar.waste');
  assert.equal(A.classifyEvent(e,{entity:'calendar.waste',scan_waste:true},types).wasteType.id,'yellow-bag');
});
test('waste entries are chronological, grouped and expire after cutoff',()=>{
  const now=new Date('2027-01-01T11:00:00');
  const types=norm({}).waste_types;
  const events=[['bio','2027-01-01'],['rest','2027-01-03'],['bio','2027-01-02'],['bio','2027-01-05']]
    .map(([id,day])=>({ ...A.normalizeEvent({summary:id,start:day,end:A.localDateKey(new Date(date(day).getTime()+86400000))},'calendar.waste'),kind:'waste',wasteType:types.find(x=>x.id===id)}));
  const rows=A.nextWasteEvents(events,norm({}),now);
  assert.equal(rows.length,2);
  assert.equal(A.localDateKey(rows[0].start),'2027-01-02');
  assert.equal(rows[1].wasteType.id,'rest');
});
test('waste appointments do not leak into the normal agenda',()=>{
  const now=date('2027-01-01');
  const e=A.normalizeEvent({summary:'Biomüll',start:'2027-01-03',end:'2027-01-04'},'calendar.waste');
  e.kind='waste';e.calendar={agenda:true};
  assert.equal(A.getAgendaEvents([e],norm({}),now,'').length,0);
});
test('waste collection appointments are optional in agenda, chronological and capped',()=>{
  const now=date('2027-01-01');
  const config=norm({agenda_days:30,max_events:2});
  const cal={entity:'calendar.waste',agenda:true,scan_waste:true};
  const raw=[['Biomüll','2027-01-03'],['Arzttermin','2027-01-04'],['Restmüll','2027-01-02']]
    .map(([summary,start])=>A.normalizeEvent({summary,start,end:A.localDateKey(new Date(date(start).getTime()+86400000))},cal.entity));
  const events=raw.map(e=>A.classifyEvent(e,cal,config.waste_types))
    .sort((a,b)=>a.start-b.start);
  assert.deepEqual(Array.from(A.getAgendaEvents(events,config,now).map(x=>x.title)),['Arzttermin']);
  const inclusive=norm({agenda_days:30,max_events:2,waste_show_in_agenda:true});
  assert.deepEqual(Array.from(A.getAgendaEvents(events,inclusive,now).map(x=>x.title)),['Restmüll','Biomüll']);
  assert.equal(A.getAgendaEvents(events,inclusive,now,'2027-01-04')[0].title,'Arzttermin');
  const disabledCalendar=events.map(e=>({...e,calendar:{...e.calendar,agenda:false}}));
  assert.equal(A.getAgendaEvents(disabledCalendar,inclusive,now).length,0);
  assert.equal(A.nextWasteEvents(events,inclusive,now).length,2);
});
test('waste agenda toggle requires a real boolean and survives configuration normalization',()=>{
  assert.equal(norm({waste_show_in_agenda:true}).waste_show_in_agenda,true);
  assert.equal(norm({waste_show_in_agenda:false}).waste_show_in_agenda,false);
  assert.equal(norm({waste_show_in_agenda:'true'}).waste_show_in_agenda,false);
});
test('safe image URLs allow Home Assistant local paths but not scripts',()=>{
  assert.equal(A.safeImgUrl('/local/waste/tonne.png'),'/local/waste/tonne.png');
  assert.equal(A.safeImgUrl('javascript:alert(1)'),'');
});
test('calendar WS calls retain events if another calendar fails',async()=>{
  const hass={states:{'calendar.good':{},'calendar.bad':{}},callWS:async req=>{
    if(req.entity_id==='calendar.bad')throw Error('offline');
    return [{summary:'Biomüll',start:'2027-01-03',end:'2027-01-04'}];
  }};
  const r=await A.fetchCalendarEvents(hass,norm({calendars:[{entity:'calendar.good'},{entity:'calendar.bad'}]}),date('2027-01-01'),date('2027-01-09'));
  assert.equal(r.events.length,1);
  assert.equal(r.errors.length,1);
});
test('automatic theme follows hass.themes.darkMode without changing opacity',()=>{
  const c=norm({background_color:'#123456',background_opacity:0});
  const light=A.resolveCardAppearance(c,{themes:{darkMode:false}});
  const dark=A.resolveCardAppearance(c,{themes:{darkMode:true}});
  assert.equal(light.preset,'light');
  assert.equal(dark.preset,'dark');
  assert.equal(light.background,'rgba(18, 52, 86, 0)');
  assert.equal(dark.background,light.background);
});
test('forced light and dark modes are independent from Home Assistant appearance',()=>{
  assert.equal(A.resolveCardAppearance(norm({theme_mode:'dark'}),{themes:{darkMode:false}}).preset,'dark');
  assert.equal(A.resolveCardAppearance(norm({theme_mode:'light'}),{themes:{darkMode:true}}).preset,'light');
});
test('the familiar Room Card shadow is fixed and only toggles on or off',()=>{
  assert.equal(A.resolveCardAppearance(norm({}),{}).shadow,'0 0 5px black');
  assert.equal(A.resolveCardAppearance(norm({show_shadow:false}),{}).shadow,'none');
  assert.equal(Object.hasOwn(norm({}),'shadow_blur'),false);
});
test('independent section surfaces validate transparency and optional colors',()=>{
  const c=norm({agenda_background_custom:true,agenda_background_color:'#abc',agenda_background_opacity:40,
    waste_background_custom:true,waste_background_color:'invalid',waste_background_opacity:999,
    timeline_background_custom:false,timeline_background_color:'#ff0000',timeline_background_opacity:-9});
  assert.equal(c.agenda_background_color,'#aabbcc');
  assert.equal(c.agenda_background_opacity,40);
  assert.equal(c.waste_background_color,'');
  assert.equal(c.waste_background_opacity,100);
  assert.equal(c.timeline_background_opacity,0);
});
test('timeline fits complete square days across common dashboard widths',()=>{
  for(const [width,total,days] of [[320,14,5],[390,14,6],[450,14,7],[540,14,9],[750,14,14]]) {
    const r=A.calculateTimelineLayout(width,total);
    assert.equal(r.visibleDays,days,`${width}px`);
    assert.ok(r.dayWidth>=44 && r.dayWidth<=60);
    assert.equal(r.hasNavigation,total>days);
  }
});
test('timeline never shrinks day cells for long future periods',()=>{
  for(const width of [260,320,450,700]) {
    const r=A.calculateTimelineLayout(width,60);
    assert.ok(r.dayWidth>=44);
    assert.ok(r.visibleDays<60);
    assert.equal(r.hasNavigation,true);
  }
});
test('timeline drops unnecessary arrow gutters when all days fit',()=>{
  const r=A.calculateTimelineLayout(750,6);
  assert.equal(r.visibleDays,6);
  assert.equal(r.hasNavigation,false);
  assert.equal(r.needsScroll,false);
});

test('today-status visibility is a dedicated boolean and defaults to on',()=>{
  assert.equal(norm({}).show_today_status,true);
  assert.equal(norm({show_today_status:false}).show_today_status,false);
  assert.equal(norm({show_today_status:true,show_agenda:false}).show_today_status,true);
  assert.equal(norm({show_today_status:'false'}).show_today_status,false);
  assert.equal(norm({show_today_status:1}).show_today_status,false);
});


test('waste keyword compilation retains precedence and disables excluded waste types', () => {
  const types = norm({}).waste_types.map(x => ({ ...x, enabled: true }));
  const matchers = A.compileWasteMatchers(types);
  assert.ok(matchers.length > types.length);
  for (let i = 1; i < matchers.length; i++) {
    assert.ok(matchers[i - 1].pattern.length >= matchers[i].pattern.length);
  }
  const calendar = { entity: 'calendar.waste', scan_waste: true };
  for (const [summary, expected] of [
    ['Gelber Sack', 'yellow-bag'], ['Gelbe Tonne', 'yellow-bin'],
    ['Biomuell (Bio)', 'bio'], ['Restmuell rest', 'rest'],
  ]) {
    const event = A.normalizeEvent({ summary, start: '2027-01-03', end: '2027-01-04' }, calendar.entity);
    const direct = A.classifyEvent(event, calendar, types);
    const compiled = A.classifyEvent(event, calendar, types, matchers);
    assert.equal(direct.kind, compiled.kind);
    assert.equal(direct.wasteType?.id, compiled.wasteType?.id);
    assert.equal(compiled.wasteType?.id, expected);
  }
  const enabled = types.filter(x => x.id !== 'yellow-bag');
  const restricted = A.compileWasteMatchers(enabled);
  const sack = A.normalizeEvent({ summary: 'Gelber Sack', start: '2027-01-03', end: '2027-01-04' }, calendar.entity);
  assert.equal(A.classifyEvent(sack, calendar, enabled, restricted).wasteType.id, 'yellow-bin');
});

test('compiled waste classification respects the per-calendar scan switch', () => {
  const config = norm({});
  const matchers = A.compileWasteMatchers(config.waste_types);
  const event = A.normalizeEvent({ summary: 'Biomuell Bio', start: '2027-01-03', end: '2027-01-04' }, 'calendar.waste');
  const blocked = A.classifyEvent(event, {entity:'calendar.waste',scan_waste:false}, config.waste_types, matchers);
  assert.equal(blocked.kind, 'event');
  const allowed = A.classifyEvent(event, {entity:'calendar.waste',scan_waste:true}, config.waste_types, matchers);
  assert.equal(allowed.kind, 'waste');
});
