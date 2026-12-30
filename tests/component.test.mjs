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
  assert.ok(html.includes('wischbar'), 'Swipe affordance must replace scrollbar label');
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
});
