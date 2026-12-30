import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const src=readFileSync(path.join(root,'src','core.js'),'utf8');
const ctx={ console,Date, Intl, JSON, Set, String, Number };
vm.createContext(ctx);
vm.runInContext(`const WASTE_IMAGES={bio:'data:image/png;base64,xxx'};${src}\nglobalThis.api={normalizeConfig,parseHAEventDate,normalizeEvent,localDateKey,matchesEventDay,splitPatterns,classifyEvent,nextWasteEvents,getAgendaEvents,formatDaysUntil,safeImgUrl,fetchCalendarEvents};`,ctx);
const A=ctx.api;
const config=A.normalizeConfig({calendars:[{entity:'calendar.waste'}]});
const date=s=>new Date(`${s}T12:00:00`);
test('config default supports 6 supplied waste types and no yaml-only mandatory fields',()=>{
  assert.equal(config.waste_types.length,6);
  assert.equal(config.timeline_days,14);
  assert.equal(config.calendars[0].enabled,true);
  assert.equal(config.surface_style,'transparent');
  assert.equal(A.normalizeConfig({surface_style:'theme'}).surface_style,'theme');
});
test('all-day date is interpreted in local timezone, and end date is exclusive',()=>{
  const e=A.normalizeEvent({summary:'Neujahr',start:'2027-01-01',end:'2027-01-02'},'calendar.deutschland_by');
  assert.equal(A.localDateKey(e.start),'2027-01-01');
  assert.equal(A.matchesEventDay(e,date('2027-01-01')),true);
  assert.equal(A.matchesEventDay(e,date('2027-01-02')),false);
});
test('specific yellow sack keyword wins over generic yellow bin',()=>{
  const types=config.waste_types.map(x=>({...x,enabled:true}));
  const cal={entity:'calendar.waste',scan_waste:true};
  const e=A.normalizeEvent({summary:'Gelber Sack',start:'2027-01-03',end:'2027-01-04'},cal.entity);
  assert.equal(A.classifyEvent(e,cal,types).wasteType.id,'yellow-bag');
});
test('waste entries are chronological, one pickup per type, and expire after cutoff',()=>{
  const now=new Date('2027-01-01T11:00:00');
  const cal={entity:'calendar.waste'};
  const ev=[
    ['bio','2027-01-01'], ['rest','2027-01-03'], ['bio','2027-01-02'],['bio','2027-01-05']
  ].map(([type,day])=>({...A.normalizeEvent({summary:type,start:day,end:A.localDateKey(new Date(date(day).getTime()+86400000))},cal.entity),kind:'waste',wasteType:config.waste_types.find(x=>x.id===type)}));
  const rows=A.nextWasteEvents(ev,config,now);
  assert.equal(rows.length,2);
  assert.equal(rows[0].wasteType.id,'bio');
  assert.equal(A.localDateKey(rows[0].start),'2027-01-02');
  assert.equal(rows[1].wasteType.id,'rest');
});
test('local images and safe image uploads allowed, script URLs refused',()=>{
  assert.equal(A.safeImgUrl('/local/waste/tonne.png'),'/local/waste/tonne.png');
  assert.equal(A.safeImgUrl('javascript:alert(1)'),'');
});
test('callWS fetch combines calendars while keeping error isolation',async()=>{
  const hass={states:{'calendar.waste':{last_updated:'2027'},'calendar.other':{last_updated:'2027'}},callWS:async req=>{
    if(req.entity_id==='calendar.other')throw new Error('test connection');
    return [{summary:'Biomüll',start:'2027-01-02',end:'2027-01-03'}];
  }};
  const conf=A.normalizeConfig({calendars:[{entity:'calendar.waste'},{entity:'calendar.other'}]});
  const r=await A.fetchCalendarEvents(hass,conf,date('2027-01-01'),date('2027-01-09'));
  assert.equal(r.events.length,1);
  assert.equal(r.errors.length,1);
  assert.equal(r.events[0].kind,'waste');
});
