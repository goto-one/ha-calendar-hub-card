import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import vm from 'node:vm';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const registry=new Map();
const customElements={get:x=>registry.get(x),define:(x,cls)=>registry.set(x,cls)};
class MockHTMLElement {
  attachShadow(){this.shadowRoot={innerHTML:'',addEventListener(){},querySelector(){return null},querySelectorAll(){return []}};return this.shadowRoot;}
  get isConnected(){return false;}
  dispatchEvent(){}
}
const window={customCards:[]};
const document={createElement(tag){const C=registry.get(tag);return C?new C():{setAttribute(){},replaceWith(){}}}};
const ctx={window,customElements,HTMLElement:MockHTMLElement,document,console,Date,Intl,JSON,Set,String,Number,clearInterval,setInterval,CustomEvent:class {constructor(type,props){this.type=type;this.detail=props.detail;}}};
vm.createContext(ctx);
vm.runInContext(readFileSync(path.join(root,'dist','ha-calendar-hub-card.js'),'utf8'),ctx);
const C=registry.get('ha-calendar-hub-card');
const E=registry.get('ha-calendar-hub-card-editor');
const hass={language:'de',states:{'calendar.waste':{attributes:{friendly_name:'Müll'},last_updated:'2027'}},callWS:async()=>[
 {summary:'Biomüll',start:'2027-01-03',end:'2027-01-04'},
 {summary:'Arzttermin',start:'2027-01-02',end:'2027-01-03'}
]};
test('card registers and renders complete layout, including embedded PNG',async()=>{
  assert.ok(C); assert.ok(E);
  const card=new C();
  card.setConfig({calendars:[{entity:'calendar.waste'}]});
  card.hass=hass;
  await card._requestEvents(true);
  await new Promise(resolve=>setTimeout(resolve,0));
  const html=card.shadowRoot.innerHTML;
  assert.ok(html.includes('Arzttermin'), 'Agenda event must render');
  assert.ok(html.includes('Biomüll'), 'Waste tile must render');
  assert.ok(html.includes('data:image/png;base64,'), 'Transparent bin must be embedded');
  assert.ok(html.includes('data-day='), 'Interactive timeline days must render');
  assert.ok(html.includes('tiles-transparent'), 'Transparent subtiles must be the default');
  assert.ok(html.includes('scrollbar-width:none'), 'Timeline must hide visible scrollbar');
  assert.ok(html.includes('touch-action:pan-x pan-y'), 'Touch panning must be enabled');
  assert.ok(!html.includes('14 Tage · wischbar'), 'Unnecessary timeline hint must not be shown');
  assert.ok(!html.includes('Kalender Hub</span>'), 'Unnecessary header hint must not be shown');
  assert.ok(!html.includes('<div class="footer">'), 'Footer should be hidden by default');
});
test('editor has all four tabs and shows discovered calendar entity',()=>{
  const editor=new E();
  editor.setConfig({calendars:[{entity:'calendar.waste',name:'Müll'}]});
  editor.hass=hass;
  const html=editor.shadowRoot.innerHTML;
  assert.ok(html.includes('Kalender auswählen'));
  assert.ok(html.includes('calendar.waste'));
  assert.ok(html.includes('data-tab="waste"'));
  assert.ok(html.includes('data-tab="display"'));
  assert.ok(html.includes('data-tab="design"'));
  editor._tab='design';editor._render();
  assert.ok(editor.shadowRoot.innerHTML.includes('data-path="surface_style"'));
  assert.ok(editor.shadowRoot.innerHTML.includes('data-path="waste_image_scale"'));
  editor._tab='display';editor._render();
  const display=editor.shadowRoot.innerHTML;
  for(const name of ['show_title','show_agenda_title','show_waste_title','show_timeline_title','waste_show_image','waste_show_label','waste_show_countdown','waste_show_date'])
    assert.ok(display.includes(`data-path="${name}"`), `Missing editor control ${name}`); 
});

test('custom heading labels, hidden captions and percentage scaling render correctly',async()=>{
  const card=new C();
  card.setConfig({
    calendars:[{entity:'calendar.waste'}],title:'Meine Termine',
    agenda_title:'Nächste',waste_title:'Abholung',timeline_title:'Diese Woche',
    waste_show_label:false,waste_show_countdown:false,waste_show_date:false,
    waste_image_scale:150,image_size:90,show_version:true,
  });
  card.hass=hass;
  await card._requestEvents(true);
  await new Promise(resolve=>setTimeout(resolve,10));
  const html=card.shadowRoot.innerHTML;
  for(const heading of ['Meine Termine','Nächste','Abholung','Diese Woche'])assert.ok(html.includes(heading));
  assert.ok(html.includes('--img-size:135px'), '150% of original 90px');
  assert.ok(html.includes('class="waste-tile first only-image"'), `Actual: ${html.match(/<div class="waste-tile[^>]*>/g)?.join(' | ')||'none'}; load=${card._lastLoad} events=${card._events.length}`);
  assert.ok(!html.includes('<div class="waste-name">'));
  assert.ok(!html.includes('<div class="waste-when">'));
  assert.ok(!html.includes('<div class="waste-date">'));
  assert.ok(html.includes('HA Calendar Hub · 0.1.0-alpha.3'));
});
test('headings can all be disabled without losing selected-day reset control',async()=>{
  const card=new C();
  card.setConfig({calendars:[{entity:'calendar.waste'}],
    show_title:false,show_agenda_title:false,show_waste_title:false,show_timeline_title:false,
    show_version:false,waste_show_image:true,waste_show_countdown:false,waste_show_date:false,
  });
  card.hass=hass;
  await card._requestEvents(true);
  let html=card.shadowRoot.innerHTML;
  assert.ok(!html.includes('<div class="header">'));
  assert.ok(!html.includes('<strong class="section-title">'));
  assert.ok(!html.includes('<div class="footer">'));
  card._selectedDate='2027-01-03';card._render();
  html=card.shadowRoot.innerHTML;
  assert.ok(html.includes('data-reset'),'Selected day must still be resettable');
});
