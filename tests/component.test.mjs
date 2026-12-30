import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const registry = new Map();
const customElements = { get: x => registry.get(x), define: (x, cls) => registry.set(x, cls) };
class MockHTMLElement {
  attachShadow() { this.shadowRoot = { innerHTML: '', addEventListener() { }, querySelector() { return null ;}, querySelectorAll() { return [] ;} }; return this.shadowRoot; }
  get isConnected() { return false; }
  dispatchEvent() { }
}
const window = { customCards: [] };
const document = { createElement(tag) { const C = registry.get(tag); return C ? new C() : { setAttribute() { }, replaceWith() { } } ;} };
const ctx = { window, customElements, HTMLElement: MockHTMLElement, document, console, Date, Intl, JSON, Set, String, Number, clearInterval, setInterval, CustomEvent: class { constructor(type, props) { this.type = type; this.detail = props.detail; } } };
vm.createContext(ctx);
vm.runInContext(readFileSync(path.join(root, 'dist', 'ha-calendar-hub-card.js'), 'utf8'), ctx);
const C = registry.get('ha-calendar-hub-card');
const E = registry.get('ha-calendar-hub-card-editor');
const { version: projectVersion } = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
// Relative test dates keep the component tests useful across releases.
const dayKey = (offset) => {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  day.setDate(day.getDate() + offset);
  return [day.getFullYear(), String(day.getMonth() + 1).padStart(2, '0'),
  String(day.getDate()).padStart(2, '0')].join('-');
};
const hass = {  
language: 'de', states: { 'calendar.waste': { attributes: { friendly_name: 'Müll' }, last_updated: new Date().toISOString() } }, callWS: async () => [
    { summary: 'Biomüll', start: dayKey(4), end: dayKey(5) },
    { summary: 'Arzttermin', start: dayKey(3), end: dayKey(4) }
  ]
};
test('card registers and renders complete layout, including embedded PNG', async () => {
  assert.ok(C); assert.ok(E);
  const card = new C();
  card.setConfig({ calendars: [{ entity: 'calendar.waste' }] });
  card.hass = hass;
  await card._requestEvents(true);
  await new Promise(resolve => setTimeout(resolve, 0));
  const html = card.shadowRoot.innerHTML;
  assert.ok(html.includes('Arzttermin'), 'Agenda event must render');
  assert.ok(html.includes('Biomüll'), 'Waste tile must render');
  assert.ok(html.includes('data:image/png;base64,'), 'Transparent bin must be embedded');
  assert.ok(html.includes('data-day='), 'Interactive timeline days must render');
  assert.ok(html.includes('tiles-transparent'), 'Transparent subtiles must be the default');
  assert.ok(/scrollbar-width:\s*none/.test(html), 'Timeline must hide visible scrollbar');
  assert.ok(/touch-action:\s*pan-x pan-y/.test(html), 'Touch panning must be enabled');
  assert.ok(!html.includes('14 Tage · wischbar'), 'Unnecessary timeline hint must not be shown');
  assert.ok(!html.includes('Kalender Hub</span>'), 'Unnecessary header hint must not be shown');
  assert.ok(!html.includes('<div class="footer">'), 'Footer should be hidden by default');
});
test('editor has all four tabs and shows discovered calendar entity', () => {
  const editor = new E();
  editor.setConfig({ calendars: [{ entity: 'calendar.waste', name: 'Müll' }] });
  editor.hass = hass;
  const html = editor.shadowRoot.innerHTML;
  assert.ok(html.includes('Kalender auswählen'));
  assert.ok(html.includes('calendar.waste'));
  assert.ok(html.includes('data-tab="waste"'));
  assert.ok(html.includes('data-tab="display"'));
  assert.ok(html.includes('data-tab="design"'));
  editor._tab = 'design'; editor._render();
  assert.ok(editor.shadowRoot.innerHTML.includes('data-path="surface_style"'));
  assert.ok(editor.shadowRoot.innerHTML.includes('data-path="waste_image_scale"'));
  editor._tab = 'display'; editor._render();
  const display = editor.shadowRoot.innerHTML;
  for (const name of ['show_title', 'show_agenda_title', 'show_waste_title', 'show_timeline_title', 'waste_show_image', 'waste_show_label', 'waste_show_countdown', 'waste_show_date'])
    assert.ok(display.includes(`data-path="${name}"`), `Missing editor control ${name}`);
});

test('custom heading labels, hidden captions and percentage scaling render correctly', async () => {
  const card = new C();
  card.setConfig({
    calendars: [{ entity: 'calendar.waste' }], title: 'Meine Termine',
    agenda_title: 'Nächste', waste_title: 'Abholung', timeline_title: 'Diese Woche',
    waste_show_label: false, waste_show_countdown: false, waste_show_date: false,
    waste_image_scale: 150, image_size: 90, show_version: true,
  });
  card.hass = hass;
  await card._requestEvents(true);
  await new Promise(resolve => setTimeout(resolve, 10));
  const html = card.shadowRoot.innerHTML;
  for (const heading of ['Meine Termine', 'Nächste', 'Abholung', 'Diese Woche']) assert.ok(html.includes(heading));
  assert.ok(html.includes('--img-size:135px'), '150% of original 90px');
  assert.ok(html.includes('class="waste-tile only-image"'), `Actual: ${html.match(/<div class="waste-tile[^>]*>/g)?.join(' | ') || 'none'}; load=${card._lastLoad} events=${card._events.length}`);
  assert.ok(!html.includes('<div class="waste-name">'));
  assert.ok(!html.includes('<div class="waste-when">'));
  assert.ok(!html.includes('<div class="waste-date">'));
  assert.ok(html.includes(`HA Calendar Hub · ${projectVersion}`));
});
test('headings can all be disabled without losing selected-day reset control', async () => {
  const card = new C();
  card.setConfig({    
calendars: [{ entity: 'calendar.waste' }],
    show_title: false, show_agenda_title: false, show_waste_title: false, show_timeline_title: false,
    show_version: false, waste_show_image: true, waste_show_countdown: false, waste_show_date: false,
  });
  card.hass = hass;
  await card._requestEvents(true);
  let html = card.shadowRoot.innerHTML;
  assert.ok(!html.includes('<div class="header">'));
  assert.ok(!html.includes('<strong class="section-title">'));
  assert.ok(!html.includes('<div class="footer">'));
  card._selectedDate = dayKey(4); card._render();
  html = card.shadowRoot.innerHTML;
  assert.ok(html.includes('data-reset'), 'Selected day must still be resettable');
});


test('all waste tiles have neutral borders by default with no first-tile accent', async () => {
  const card = new C();
  card.setConfig({ calendars: [{ entity: 'calendar.waste' }] });
  card.hass = hass;
  await card._requestEvents(true);
  await new Promise(resolve => setTimeout(resolve, 20));
  const html = card.shadowRoot.innerHTML;
  assert.ok(html.includes('--hub-waste-border-color:rgba(150,160,175,.28)'));
  assert.ok(html.includes('--hub-waste-border-width:1px'));
  assert.ok(html.includes('--hub-waste-border-radius:13px'));
  assert.ok(html.includes('class="waste-tile '), 'Waste tile must exist');
  assert.ok(!html.includes('class="waste-tile first'), 'The first waste tile must not receive a special accent class');
  assert.ok(!html.includes('.waste-tile.first'), 'The old blue border CSS must be removed');
});

test('custom, accent, and borderless waste settings render safely', () => {
  const card = new C();
  card.setConfig({
    waste_border_mode: 'custom', waste_border_color: '#aabbcc',
    waste_border_width: 3, waste_border_radius: 24
  });
  assert.ok(card.shadowRoot.innerHTML.includes('--hub-waste-border-color:#aabbcc'));
  assert.ok(card.shadowRoot.innerHTML.includes('--hub-waste-border-width:3px'));
  assert.ok(card.shadowRoot.innerHTML.includes('--hub-waste-border-radius:24px'));
  card.setConfig({ waste_border_mode: 'accent' });
  assert.ok(card.shadowRoot.innerHTML.includes('--hub-waste-border-color:var(--primary-color,#61b3ff)'));
  card.setConfig({ waste_border_mode: 'none' });
  assert.ok(card.shadowRoot.innerHTML.includes('--hub-waste-border-width:0px'));
  card.setConfig({ waste_border_mode: 'custom', waste_border_color: 'red; color:black' });
  assert.ok(!card.shadowRoot.innerHTML.includes('red; color:black'), 'Invalid color must never reach inline CSS');
  assert.ok(card.shadowRoot.innerHTML.includes('--hub-waste-border-color:#858b96'));
});

test('editor offers all border styles and custom color control only when needed', () => {
  const editor = new E();
  editor.setConfig({ waste_border_mode: 'custom', waste_border_color: '#4c4d4e' });
  editor._tab = 'design';
  editor._render();
  const html = editor.shadowRoot.innerHTML;
  for (const mode of ['subtle', 'accent', 'custom', 'none']) assert.ok(html.includes(`value="${mode}"`));
  assert.ok(html.includes('data-path="waste_border_color"'));
  assert.ok(html.includes('data-path="waste_border_width"'));
  editor.setConfig({ waste_border_mode: 'none' });
  const noBorder = editor.shadowRoot.innerHTML;
  assert.ok(!noBorder.includes('data-path="waste_border_color"'));
  assert.ok(!noBorder.includes('data-path="waste_border_width"'));
});


test('alpha.6 card has a visible border and shadow even with transparent background', () => {
  const card = new C();
  card.setConfig({ background: 'transparent', card_border_mode: 'theme' });
  assert.match(card.shadowRoot.innerHTML, /--hub-card-border-width:1px/);
  assert.match(card.shadowRoot.innerHTML, /--hub-card-border-color:color-mix\(in srgb, var\(--ha-card-border-color/);
  assert.match(card.shadowRoot.innerHTML, /ha-card\.transparent\s*\{[^}]*background: transparent;[^}]*\}/);
  assert.match(card.shadowRoot.innerHTML, /--hub-card-shadow:0 2px 10px rgba\(0,0,0,\.42\)/);
  assert.match(card.shadowRoot.innerHTML, /box-shadow:\s*var\(--hub-card-shadow/);
  assert.doesNotMatch(card.shadowRoot.innerHTML, /ha-card\.transparent\s*\{[^}]*box-shadow:\s*none/);
  card.setConfig({ background: 'transparent', card_shadow_mode: 'none' });
  assert.match(card.shadowRoot.innerHTML, /--hub-card-shadow:none/);
  card.setConfig({ background: 'transparent', card_shadow_mode: 'theme' });
  assert.match(card.shadowRoot.innerHTML, /--hub-card-shadow:var\(--ha-card-box-shadow/);
  card.setConfig({ background: 'transparent', card_border_mode: 'custom', card_border_color: '#bb99cc', card_border_width: 3 });
  assert.match(card.shadowRoot.innerHTML, /--hub-card-border-color:#bb99cc/);
  assert.match(card.shadowRoot.innerHTML, /--hub-card-border-width:3px/);
  card.setConfig({ card_border_mode: 'none' });
  assert.match(card.shadowRoot.innerHTML, /--hub-card-border-width:0px/);
  const editor = new E();
  editor.setConfig({});
  editor._tab = 'design'; editor._render();
  assert.match(editor.shadowRoot.innerHTML, /data-path="card_border_mode"/);
  assert.match(editor.shadowRoot.innerHTML, /data-path="card_border_width"/);
  assert.match(editor.shadowRoot.innerHTML, /data-path="card_shadow_mode"/);
  assert.match(editor.shadowRoot.innerHTML, /value="soft"/);
});

test('alpha.5 unchanged markup is not rewritten on repeated renders', async () => {
  const card = new C();
  card.setConfig({ calendars: [{ entity: 'calendar.waste' }] });
  card.hass = hass;
  await card._requestEvents(true);
  const rendered = card.shadowRoot.innerHTML;
  const writes = card._renderWrites;
  card._render();
  card._render();
  assert.equal(card.shadowRoot.innerHTML, rendered);
  assert.equal(card._renderWrites, writes, 'Redundant render must not replace Shadow DOM');
  assert.match(rendered, /overflow-anchor:\s*none/);
});

test('alpha.6 old YAML keeps a soft shadow and the new mode can be disabled', () => {
  const card = new C();
  card.setConfig({ background: 'transparent', radius: 5, card_border_mode: 'theme', card_border_width: 1 });
  assert.match(card.shadowRoot.innerHTML, /--hub-radius:5px/);
  assert.match(card.shadowRoot.innerHTML, /--hub-card-shadow:0 2px 10px rgba\(0,0,0,\.42\)/);
  card.setConfig({ background: 'transparent', card_border_mode: 'custom', card_border_color: '#858b96', card_shadow_mode: 'none' });
  assert.match(card.shadowRoot.innerHTML, /--hub-card-border-color:#858b96/);
  assert.match(card.shadowRoot.innerHTML, /--hub-card-shadow:none/);
});
