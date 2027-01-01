import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const registry = new Map();
const customElements = { get: key=>registry.get(key), define: (key, cls)=>registry.set(key, cls) };
class MockHTMLElement {
  attachShadow() {
    this.shadowRoot={ innerHTML:'', addEventListener(){}, querySelector(){return null;},querySelectorAll(){return [];} };
    return this.shadowRoot;
  }
  get isConnected(){return false;}
  dispatchEvent(){}
}
const window={customCards:[]};
const document={createElement(tag){const C=registry.get(tag);return C ? new C() : {setAttribute(){},replaceWith(){}};}};
const ctx={window,customElements,HTMLElement:MockHTMLElement,document,console,Date,Intl,JSON,Set,String,Number,
  clearInterval,setInterval,CustomEvent:class {constructor(type,props){this.type=type;this.detail=props.detail;}}};
vm.createContext(ctx);
vm.runInContext(readFileSync(path.join(root,'ha-calendar-hub-card.js'),'utf8'),ctx);
const C=registry.get('ha-calendar-hub-card');
const E=registry.get('ha-calendar-hub-card-editor');
const {version}=JSON.parse(readFileSync(path.join(root,'package.json'),'utf8'));
const dayKey=offset=>{
  const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
};
const hass={language:'de',themes:{darkMode:true},states:{'calendar.waste':{attributes:{friendly_name:'Müll'},last_updated:new Date().toISOString()}},
  callWS:async()=>[
    {summary:'Biomüll',start:dayKey(4),end:dayKey(5)},
    {summary:'Arzttermin',start:dayKey(3),end:dayKey(4)},
  ]};
async function loaded(config={}){
  const card=new C();card.setConfig({calendars:[{entity:'calendar.waste'}],...config});
  card.hass=hass;await card._requestEvents(true);
  for(let i=0;i<5 && card._loading;i++)await new Promise(resolve=>setTimeout(resolve,1));
  if(!card._hasLoaded)await card._requestEvents(true);
  return card;
}
const editorWith=(config={})=>{const editor=new E();editor.setConfig(config);editor.hass=hass;return editor;};
const tab=(editor,id)=>{editor._tab=id;editor._render();return editor.shadowRoot.innerHTML;};
const click=(editor,action)=>editor._onClick({target:{closest:()=>({dataset:{action}})}});

test('registers the HACS custom card and editor exactly once',()=>{
  assert.ok(C);assert.ok(E);
  assert.ok(window.customCards.some(card=>card.type==='ha-calendar-hub-card'));
});
test('build embeds all waste images in the one-file dashboard resource',async()=>{
  const card=await loaded();const html=card.shadowRoot.innerHTML;
  assert.ok(html.includes('Arzttermin'));
  assert.ok(html.includes('Biomüll'));
  assert.ok(html.includes('data:image/png;base64,'));
  assert.ok(html.includes('data-day='));
});
test('four editor tabs replace the old Layout tab',()=>{
  const editor=editorWith();
  const html=editor.shadowRoot.innerHTML;
  for(const key of ['calendars','waste','display','design'])
    assert.ok(html.includes(`data-tab="${key}"`));
  assert.ok(!html.includes('data-tab="layout"'));
});
test('editor permanently displays the package version in every tab',()=>{
  const editor=editorWith();
  for(const name of ['calendars','waste','display','design'])
    assert.ok(tab(editor,name).includes(`v${version}`),name);
});
test('visual editor only exposes meaningful display, count and bin options',()=>{
  const html=tab(editorWith(),'display');
  for(const key of ['show_title','show_today_status','show_agenda','waste_show_in_agenda','show_waste','show_timeline','agenda_days',
    'max_events','timeline_days','waste_days','max_waste','waste_image_scale',
    'waste_show_image','waste_show_label','waste_show_countdown','waste_show_date'])
    assert.ok(html.includes(`data-path="${key}"`),key);
});
test('obsolete toggle variants are absent from all editor tabs',()=>{
  const editor=editorWith();editor._showAdvanced=true;
  const html=['calendars','waste','display','design'].map(key=>tab(editor,key)).join('\n');
  for(const key of ['agenda_date_style','agenda_density','compact','show_version',
    'show_event_accents','timeline_show_arrows','timeline_visible_days',
    'waste_border_mode','theme_surface','shadow_blur','shadow_spread','shadow_x','shadow_y',
    'image_size','card_padding','refresh_seconds'])
    assert.ok(!html.includes(`data-path="${key}"`),key);
});
test('old YAML fields disappear immediately from editor configuration',()=>{
  const editor=editorWith({calendars:[{entity:'calendar.waste'}],
    agenda_date_style:'boxed',compact:true,show_version:true,timeline_show_arrows:false,
    title:'Meine Termine'});
  assert.equal(Object.hasOwn(editor._config,'agenda_date_style'),false);
  assert.equal(Object.hasOwn(editor._config,'compact'),false);
  assert.equal(Object.hasOwn(editor._config,'show_version'),false);
  assert.equal(Object.hasOwn(editor._config,'timeline_show_arrows'),false);
  assert.equal(editor._config.title,'Meine Termine');
  assert.equal(editor._config.calendars.length,1);
});
test('agenda uses a subtle separator without the old framed date variant',async()=>{
  const html=(await loaded()).shadowRoot.innerHTML;
  assert.match(html,/\.event-date::after\s*\{/);
  assert.match(html,/height:\s*28px/);
  assert.doesNotMatch(html,/\.agenda-date-boxed/);
  assert.doesNotMatch(html,/agenda-compact/);
});
test('agenda keeps balanced 52px rows and quiet regular-weight date figures',async()=>{
  const html=(await loaded()).shadowRoot.innerHTML;
  assert.match(html,/\.event-line\s*\{[^}]*min-height:\s*52px/s);
  assert.match(html,/\.event-date \.number\s*\{[^}]*font-weight:\s*400/s);
  assert.match(html,/\.day \.day-num\s*\{[^}]*font-weight:\s*400/s);
});
test('right event color stripes cannot be re-enabled by obsolete YAML',async()=>{
  const html=(await loaded({show_event_accents:true})).shadowRoot.innerHTML;
  assert.ok(html.includes('mdi:calendar'));
  assert.doesNotMatch(html,/class="event-accent"/);
  assert.doesNotMatch(html,/\.event-accent\s*\{/);
});
test('timeline arrows are automatic and fixed without a user switch',async()=>{
  const html=(await loaded({timeline_show_arrows:false})).shadowRoot.innerHTML;
  assert.match(html,/timeline-wrap with-navigation/);
  assert.match(html,/data-timeline-nav="-1"/);
  assert.match(html,/data-timeline-nav="1"/);
  assert.match(html,/\.timeline-arrow\s*\{/);
});
test('scroll indicators are transparent, animated and reduced-motion safe',async()=>{
  const html=(await loaded()).shadowRoot.innerHTML;
  assert.match(html,/\.timeline-arrow\s*\{[^}]*background:\s*transparent/s);
  assert.match(html,/opacity 240ms/);
  assert.match(html,/prefers-reduced-motion:\s*reduce/);
});
test('touch swipe and hidden scrollbar remain supported',async()=>{
  const html=(await loaded()).shadowRoot.innerHTML;
  assert.match(html,/scrollbar-width:\s*none/);
  assert.match(html,/touch-action:\s*pan-x pan-y/);
  assert.match(html,/scroll-snap-type:\s*x proximity/);
});
test('date selection refreshes agenda without rebuilding the timeline',()=>{
  const card=new C();card.setConfig({calendars:[{entity:'calendar.waste'}]});
  card.hass=hass;const agenda={innerHTML:''};
  const days=[{dataset:{day:dayKey(0)},classList:{toggle(){}},setAttribute(){}},
    {dataset:{day:dayKey(8)},classList:{toggle(){}},setAttribute(){}}];
  card.shadowRoot.querySelector=selector=>selector==='.agenda-content'?agenda:null;
  card.shadowRoot.querySelectorAll=selector=>selector==='button[data-day]'?days:[];
  const before=card._renderWrites;
  card._selectDay(dayKey(8));
  assert.equal(card._selectedDate,dayKey(8));
  assert.match(agenda.innerHTML,/An diesem Tag stehen keine Termine an/);
  assert.equal(card._renderWrites,before);
});
test('card does not recreate unchanged Shadow DOM after repeated render',async()=>{
  const card=await loaded();const before=card._renderWrites;
  card._render();card._render();
  assert.equal(card._renderWrites,before);
});
test('user headings and waste display toggles remain supported',async()=>{
  const html=(await loaded({title:'Meine Termine',agenda_title:'Nächste',waste_title:'Abholung',
    timeline_title:'Die Woche',waste_show_label:false,waste_show_date:false})).shadowRoot.innerHTML;
  for(const heading of ['Meine Termine','Nächste','Abholung','Die Woche'])assert.ok(html.includes(heading));
  assert.ok(!html.includes('<div class="waste-name">'));
  assert.ok(!html.includes('<div class="waste-date">'));
});
test('image percent slider controls rendered image size without redundant base-size control',async()=>{
  const html=(await loaded({waste_image_scale:150,image_size:250})).shadowRoot.innerHTML;
  assert.match(html,/--img-size:135px/);
  assert.doesNotMatch(tab(editorWith(),'display'),/data-path="image_size"/);
});
test('waste bins keep simple neutral gray borders without alternative modes',async()=>{
  const html=(await loaded({waste_border_mode:'none'})).shadowRoot.innerHTML;
  assert.match(html,/\.waste-tile\s*\{[^}]*border:\s*var\(--hub-waste-border-width,1px\) solid/s);
  assert.ok(!html.includes('waste-border-color:var(--primary-color'));
  assert.doesNotMatch(tab(editorWith(),'design'),/data-path="waste_border_mode"/);
});
test('independent dark and light palettes do not overwrite background transparency',async()=>{
  const dark=(await loaded({theme_mode:'dark',background_opacity:0})).shadowRoot.innerHTML;
  const light=(await loaded({theme_mode:'light',background_opacity:0})).shadowRoot.innerHTML;
  assert.ok(dark.includes('hub-dark'));
  assert.ok(light.includes('hub-light'));
  assert.match(dark,/--hub-background:rgba\(0, 0, 0, 0\)/);
  assert.match(light,/--hub-background:rgba\(0, 0, 0, 0\)/);
});
test('the exact Room-Card shadow and geometry remain the default',async()=>{
  const html=(await loaded()).shadowRoot.innerHTML;
  assert.match(html,/--hub-shadow:0 0 5px black/);
  assert.match(html,/--hub-border-width:0px/);
  assert.match(html,/--hub-radius:12px/);
});
test('theme selection stays a compact dropdown',()=>{
  const html=tab(editorWith(),'design');
  assert.match(html,/<select data-path="theme_mode">/);
  assert.match(html,/Automatisch \(Home Assistant\)/);
  assert.match(html,/>Hell</);
  assert.match(html,/>Dunkel</);
});
test('advanced editor contains real color, frame and section options',()=>{
  const editor=editorWith();editor._showAdvanced=true;
  const html=tab(editor,'design');
  for(const key of ['use_custom_colors','border_color','border_width',
    'agenda_background_custom','waste_background_custom','timeline_background_custom'])
    assert.ok(html.includes(`data-path="${key}"`),key);
});
test('advanced-mode button changes editor view only, not YAML',()=>{
  const editor=editorWith({title:'Personal'});tab(editor,'design');
  const before=JSON.stringify(editor._config);
  click(editor,'toggle-advanced');
  assert.equal(editor._showAdvanced,true);
  assert.equal(JSON.stringify(editor._config),before);
  click(editor,'toggle-advanced');
  assert.equal(editor._showAdvanced,false);
});
test('design reset restores only appearance and retains calendar/waste rules',()=>{
  const editor=editorWith({calendars:[{entity:'calendar.waste'}],title:'Personal',
    theme_mode:'light',background_opacity:77,border_width:4,
    waste_types:[{id:'bio',label:'Bio',patterns:'bio',image:'builtin:bio'}]});
  click(editor,'reset-theme');
  assert.equal(editor._config.theme_mode,'auto');
  assert.equal(editor._config.background_opacity,0);
  assert.equal(editor._config.border_width,0);
  assert.equal(editor._config.calendars.length,1);
  assert.equal(editor._config.waste_types[0].patterns,'bio');
  assert.equal(editor._config.title,'Personal');
});
test('custom palette initialization uses active light colors',()=>{
  const editor=editorWith({theme_mode:'light'});
  editor._updateField({dataset:{path:'use_custom_colors'},type:'checkbox',checked:true},false);
  assert.equal(editor._config.theme_text_color,'#25313b');
  assert.equal(editor._config.use_custom_colors,true);
});

test('waste pickups appear in agenda only with the opt-in enabled',async()=>{
  const standard=await loaded({show_waste:true});
  const inclusive=await loaded({show_waste:true,waste_show_in_agenda:true});
  const onlyAgenda=html=>html.split('<div class="agenda-content">')[1]?.split('<div class="divider">')[0] || '';
  assert.doesNotMatch(onlyAgenda(standard.shadowRoot.innerHTML),/Biomüll/);
  assert.match(onlyAgenda(inclusive.shadowRoot.innerHTML),/Biomüll/);
  assert.match(onlyAgenda(inclusive.shadowRoot.innerHTML),/mdi:leaf/);
  assert.match(onlyAgenda(inclusive.shadowRoot.innerHTML),/Arzttermin/);
  assert.match(standard.shadowRoot.innerHTML,/class="waste-row"/);
  assert.match(inclusive.shadowRoot.innerHTML,/class="waste-row"/);
});
test('waste pickups in agenda are independent from the separate waste tile section',async()=>{
  const card=await loaded({waste_show_in_agenda:true,show_waste:false});
  const html=card.shadowRoot.innerHTML;
  assert.match(html,/class="agenda-content"/);
  assert.match(html,/Biomüll/);
  assert.doesNotMatch(html,/class="waste-row"/);
});
test('editor offers localized waste-in-agenda checkbox and persists its state',()=>{
  const editor=editorWith({language:'de'});
  assert.match(tab(editor,'display'),/Mülltermine in Terminliste anzeigen/);
  assert.doesNotMatch(tab(editor,'display'),/data-path="waste_show_in_agenda"[^>]*checked/);
  editor._setPath('waste_show_in_agenda',true);
  assert.equal(editor._config.waste_show_in_agenda,true);
  assert.match(tab(editor,'display'),/data-path="waste_show_in_agenda"[^>]*checked/);
  // Full translated text-node rendering is covered in Chromium and i18n tests.
  editor._config.language='en';
  assert.match(tab(editor,'display'),/data-path="waste_show_in_agenda"[^>]*checked/);
});
test('today-status counts todays waste collection only when enabled in agenda',()=>{
  const card=new C();card.setConfig({calendars:[{entity:'calendar.waste'}]});
  card._hasLoaded=true;
  const now=new Date('2027-01-01T10:00:00');
  card._events=[{kind:'waste',title:'Biomüll',allDay:true,calendar:{agenda:true},
    wasteType:{id:'bio',label:'Biomüll',image:'builtin:bio',icon:'mdi:leaf',color:'#986338',enabled:true},
    start:new Date('2027-01-01T00:00:00'),end:new Date('2027-01-02T00:00:00')}];
  assert.match(card._renderTodayStatus(now,'de'),/Heute stehen keine Termine an/);
  card.setConfig({calendars:[{entity:'calendar.waste'}],waste_show_in_agenda:true});
  assert.match(card._renderTodayStatus(now,'de'),/Heute stehen Termine an/);
});
test('today status can be hidden without hiding the upcoming event list',async()=>{
  const card=await loaded({show_today_status:false,show_agenda:true});
  const html=card.shadowRoot.innerHTML;
  assert.doesNotMatch(html,/class="status(?: |")/);
  assert.doesNotMatch(html,/Heute stehen keine Termine an/);
  assert.match(html,/Arzttermin/);
  assert.match(html,/class="agenda-content"/);
});
test('today status can be shown independently while the event list is hidden',async()=>{
  const card=await loaded({show_today_status:true,show_agenda:false});
  const html=card.shadowRoot.innerHTML;
  assert.match(html,/Heute stehen keine Termine an/);
  assert.doesNotMatch(html,/class="agenda-content"/);
  assert.match(html,/class="waste-row"/);
  assert.match(html,/class="timeline-wrap/);
});
test('turning off both today status and agenda leaves waste and timeline intact',async()=>{
  const card=await loaded({show_today_status:false,show_agenda:false});
  const html=card.shadowRoot.innerHTML;
  assert.doesNotMatch(html,/class="status(?: |")/);
  assert.doesNotMatch(html,/class="agenda-content"/);
  assert.match(html,/class="waste-row"/);
  assert.match(html,/class="timeline-wrap/);
});
test('today status field is visible and editable in contents tab',()=>{
  const editor=editorWith();
  const html=tab(editor,'display');
  assert.match(html,/Sichtbare Bereiche/);
  assert.match(html,/data-path="show_today_status"[^>]*checked/);
  editor._setPath('show_today_status',false);
  assert.equal(editor._config.show_today_status,false);
  assert.doesNotMatch(tab(editor,'display'),/data-path="show_today_status"[^>]*checked/);
});
test('today status reflects todays calendar events, not the selected timeline day',()=>{
  const card=new C();card.setConfig({calendars:[{entity:'calendar.waste'}]});
  card._hasLoaded=true;
  const now=new Date('2027-01-01T10:00:00');
  card._selectedDate='2027-01-06';
  card._events=[{kind:'event',calendar:{agenda:true},start:new Date('2027-01-01T09:00:00'),end:new Date('2027-01-01T11:00:00')}];
  assert.match(card._renderTodayStatus(now,'de'),/Heute stehen Termine an/);
  card._events[0].kind='waste';
  assert.match(card._renderTodayStatus(now,'de'),/Heute stehen keine Termine an/);
});


test('editor emits config-changed only when a field value actually changes', () => {
  const editor = editorWith({show_today_status:true});
  let changes = 0;
  editor.dispatchEvent = event => {
    assert.equal(event.type, 'config-changed');
    changes++;
  };
  editor._setPath('show_today_status', true);
  assert.equal(changes, 0);
  editor._setPath('show_today_status', false);
  editor._setPath('show_today_status', false);
  assert.equal(changes, 1);
  editor._setPath('title', 'Own events');
  editor._setPath('title', 'Own events');
  assert.equal(changes, 2);
});
