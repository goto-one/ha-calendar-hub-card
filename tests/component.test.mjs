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
test('editor provides five organized tabs and discovered calendar entities', () => {
  const editor = new E();
  editor.setConfig({ calendars: [{ entity: 'calendar.waste', name: 'Müll' }] });
  editor.hass = hass;
  const html = editor.shadowRoot.innerHTML;
  assert.ok(html.includes('Kalender verwalten'));
  assert.ok(html.includes('calendar.waste'));
  assert.ok(html.includes('data-tab="waste"'));
  assert.ok(html.includes('data-tab="display"'));
  assert.ok(html.includes('data-tab="design"'));
  assert.ok(html.includes('data-tab="layout"'));
  editor._tab = 'design'; editor._render();
  assert.ok(editor.shadowRoot.innerHTML.includes('data-path="surface_style"'));
  editor._tab = 'layout'; editor._render();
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
  editor._showAdvanced = true; editor._tab = 'design';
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


test('Room Temp & Humidity CSS is reproduced for the outer card', () => {
  const card = new C();
  card.setConfig({ background: 'transparent' });
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /--hub-background:rgba\(0, 0, 0, 0\)/);
  assert.match(html, /--hub-border-color:rgba\(255, 255, 255, 1\)/);
  assert.match(html, /--hub-border-width:0px/);
  assert.match(html, /--hub-radius:12px/);
  assert.match(html, /--hub-shadow:0 0 5px black/);
  assert.match(html, /box-shadow:\s*var\(--hub-shadow,0 0 5px black\)/);
  assert.match(html, /--ha-card-border-width:\s*var\(--hub-border-width,0px\)/);
  assert.match(html, /--ha-card-border-color:\s*var\(--hub-border-color,transparent\)/);
  assert.match(html, /--ha-card-border-radius:\s*var\(--hub-radius,12px\)/);
  assert.doesNotMatch(html, /color-mix\(in srgb, var\(--ha-card-border-color/);
});

test('Room appearance sliders independently control outer background, border and shadow', () => {
  const card = new C();
  card.setConfig({ background:'transparent', background_color:'#123456',background_opacity:50,
    border_color:'#abcdef',border_opacity:25,border_width:2,border_radius:25,show_shadow:false });
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /--hub-background:rgba\(18, 52, 86, 0\.5\)/);
  assert.match(html, /--hub-border-color:rgba\(171, 205, 239, 0\.25\)/);
  assert.match(html, /--hub-border-width:2px/);
  assert.match(html, /--hub-radius:25px/);
  assert.match(html, /--hub-shadow:none/);
});

test('editor has an always-visible version header on every tab regardless of card footer', () => {
  const editor = new E();
  editor.setConfig({show_version:false});
  for (const tab of ['calendars','waste','display','design']) {
    editor._tab = tab; editor._render();
    assert.match(editor.shadowRoot.innerHTML, /class="editor-header"/);
    assert.match(editor.shadowRoot.innerHTML, new RegExp(`data-version>v${projectVersion.replace(/\\./g, "\\\\.")}`));
  }
  editor._showAdvanced = true; editor._tab = 'design'; editor._render();
  for(const field of ['background_color','background_opacity','border_color','border_opacity','border_width','border_radius','show_shadow'])
    assert.ok(editor.shadowRoot.innerHTML.includes(`data-path="${field}"`),field);
  assert.doesNotMatch(editor.shadowRoot.innerHTML,/data-path="card_border_mode"/);
  const card = new C(); card.setConfig({show_version:false});
  assert.doesNotMatch(card.shadowRoot.innerHTML, /<div class="footer">/);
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

test('previous YAML retains timeline and calendar logic with migrated border radius', () => {
  const card = new C();
  card.setConfig({ background: 'transparent', radius: 14,
    card_border_mode:'custom',card_border_color:'#686273',card_border_width:1,card_shadow_mode:'soft' });
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /--hub-radius:14px/);
  assert.match(html, /--hub-border-width:0px/);
  assert.match(html, /--hub-shadow:0 0 5px black/);
  assert.match(html, /touch-action:\s*pan-x pan-y/);
  card.setConfig({show_shadow:false});
  assert.match(card.shadowRoot.innerHTML, /--hub-shadow:none/);
});


test('alpha.8 hides right-hand event color bars by default, keeping colored icons', async () => {
  const card = new C();
  card.setConfig({ calendars: [{ entity: 'calendar.waste' }] });
  card.hass = hass;
  await card._requestEvents(true);
  await new Promise(resolve => setTimeout(resolve, 25));
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /Arzttermin/);
  assert.doesNotMatch(html, /<span class="event-accent"/);
  assert.match(html, /class="event-symbol"/);
  assert.match(html, /--event-color:/);
  assert.match(html, /class="waste-tile/);
  assert.match(html, /--hub-shadow:0 0 5px black/);
});

test('alpha.8 optionally enables bars and preserves older configurations', async () => {
  const card = new C();
  card.setConfig({ calendars: [{ entity: 'calendar.waste' }], show_event_accents: true });
  card.hass = hass;
  await card._requestEvents(true);
  await new Promise(resolve => setTimeout(resolve, 25));
  const enabledHtml = card.shadowRoot.innerHTML;
  assert.match(enabledHtml, /<span class="event-accent" aria-hidden="true"><\/span>/);
  assert.match(enabledHtml, /class="event-symbol"/);
  card.setConfig({ calendars: [{ entity: 'calendar.waste' }], show_event_accents: false });
  assert.doesNotMatch(card.shadowRoot.innerHTML, /<span class="event-accent"/);
  assert.match(card.shadowRoot.innerHTML, /--hub-radius:12px/);
});

test('alpha.8 graphical editor controls event accent visibility and always shows version', () => {
  const editor = new E();
  editor.setConfig({ show_version: false });
  editor._showAdvanced = true; editor._tab = 'display'; editor._render();
  assert.match(editor.shadowRoot.innerHTML, /data-path="show_event_accents"/);
  assert.match(editor.shadowRoot.innerHTML, new RegExp(`data-version>v${projectVersion.replace(/\\./g, "\\\\.")}`));
  assert.match(editor.shadowRoot.innerHTML, /Farbige Balken rechts an Terminen/);
  assert.match(editor.shadowRoot.innerHTML, /data-path="show_event_accents" (?!checked)/);
  editor.setConfig({show_event_accents:true, show_version:false});
  assert.match(editor.shadowRoot.innerHTML, /data-path="show_event_accents" checked/);
  for (const tab of ['calendars', 'waste', 'display', 'layout', 'design']) {
    editor._tab = tab; editor._render();
    assert.match(editor.shadowRoot.innerHTML, new RegExp(`data-version>v${projectVersion.replace(/\\./g, "\\\\.")}`));
  }
});


test('alpha.11 keeps eight balanced day tiles and readable agenda typography by default', async () => {
  const card = new C();
  card.setConfig({ calendars: [{ entity: 'calendar.waste' }], timeline_days: 14 });
  card.hass = hass;
  await card._requestEvents(true);
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /agenda-balanced/);
  assert.match(html, /--hub-day-slot:calc\(\(100% - 28px\) \/ 8\)/);
  assert.match(html, /flex: 0 0 max\(44px, var\(--hub-day-slot,48px\)\)/);
  assert.match(html, /min-height: 52px/);
  assert.match(html, /class="timeline"/);
  assert.equal((html.match(/data-day="\d{4}-\d{2}-\d{2}"/g) || []).length, 14);
});

test('alpha.11 editor controls visual day count and event density independently', () => {
  const editor = new E();
  editor.setConfig({ timeline_days: 28, timeline_visible_days: 12, agenda_density: 'comfortable' });
  editor._tab = 'layout'; editor._render();
  let html = editor.shadowRoot.innerHTML;
  assert.match(html, /data-path="timeline_days" value="28"/);
  assert.match(html, /data-path="timeline_visible_days" value="12"/);
  assert.match(html, /data-path="agenda_density"/);
  assert.match(html, /value="comfortable" selected/);
  assert.match(html, new RegExp(`data-version>v${projectVersion.replace(/\\./g, "\\\\.")}`));
  const card = new C();
  card.setConfig({ agenda_density: 'compact', timeline_visible_days: 14 });
  html = card.shadowRoot.innerHTML;
  assert.match(html, /agenda-compact/);
  assert.match(html, /--hub-day-slot:calc\(\(100% - 52px\) \/ 14\)/);
  card.setConfig({ agenda_density: 'invalid', timeline_visible_days: 99 });
  html = card.shadowRoot.innerHTML;
  assert.match(html, /agenda-balanced/);
  assert.match(html, /--hub-day-slot:calc\(\(100% - 52px\) \/ 14\)/);
  card.setConfig({ timeline_visible_days: -12 });
  assert.match(card.shadowRoot.innerHTML, /--hub-day-slot:calc\(\(100% - 20px\) \/ 6\)/);
});

test('alpha.12 keeps the readable appointment typography and the balanced layout', () => {
  const card = new C();
  card.setConfig({ calendars: [{ entity: 'calendar.waste' }] });
  const html = card.shadowRoot.innerHTML;
  for (const [label, expected] of [
    ['event title', /\.event-name\s*\{[^}]*font-size:\s*var\(--hub-event-title-size,15px\)/],
    ['event details', /\.event-meta\s*\{[^}]*font-size:\s*var\(--hub-event-meta-size,12\.5px\)/],
    ['event date size', /\.event-date\s*\{[^}]*width:\s*49px/],
    ['day number', /\.day \.day-num\s*\{[^}]*font-size:\s*var\(--hub-day-number-size,16px\)/],
    ['weekday', /\.day \.day-week\s*\{[^}]*font-size:\s*var\(--hub-day-weekday-size,11\.5px\)/],
    ['small-tile adjustment', /@container \(max-width:\s*48px\)/],
  ]) assert.match(html, expected, `Missing readable style for ${label}`);
});

test('alpha.11 respects explicitly saved nine-day alpha.9 user settings', () => {
  const card = new C();
  card.setConfig({ timeline_visible_days: 9, agenda_density: 'balanced' });
  assert.match(card.shadowRoot.innerHTML, /--hub-day-slot:calc\(\(100% - 32px\) \/ 9\)/);
  card.setConfig({ timeline_visible_days: 8 });
  assert.match(card.shadowRoot.innerHTML, /--hub-day-slot:calc\(\(100% - 28px\) \/ 8\)/);
  const editor = new E();
  editor.setConfig({});
  editor._tab = 'layout'; editor._render();
  assert.match(editor.shadowRoot.innerHTML, /data-path="timeline_visible_days" value="8"/);
});


test('alpha.12 uses calm regular-weight date figures in both calendar regions', () => {
  const card = new C();
  card.setConfig({ calendars: [{ entity: 'calendar.waste' }] });
  const css = card.shadowRoot.innerHTML;
  assert.match(css, /\.event-date \.weekday\s*\{[^}]*font-size:\s*11px/);
  assert.match(css, /\.event-date \.number\s*\{[^}]*font-size:\s*var\(--hub-agenda-date-size,14px\);\s*font-weight:\s*400;\s*opacity:\s*\.88;\s*font-variant-numeric:\s*tabular-nums lining-nums/);
  assert.match(css, /\.day \.day-num\s*\{[^}]*font-size:\s*var\(--hub-day-number-size,16px\);\s*font-weight:\s*400;\s*opacity:\s*\.88;[^}]*font-variant-numeric:\s*tabular-nums lining-nums/);
  assert.match(css, /@container \(max-width:\s*48px\)[\s\S]*?\.day-num \{ font-size: calc\(var\(--hub-day-number-size,16px\) \* \.9375\); \}/);
  assert.match(css, /\.agenda-compact \.event-date\s*\{[^}]*width:\s*42px/);
  assert.match(css, /\.agenda-comfortable \.event-date\s*\{[^}]*width:\s*53px/);
});

test('alpha.11 preserves appointment typography and the proven outer-frame CSS', () => {
  const card = new C();
  card.setConfig({});
  const css = card.shadowRoot.innerHTML;
  assert.match(css, /\.event-name\s*\{[^}]*font-size:\s*var\(--hub-event-title-size,15px\)/);
  assert.match(css, /\.event-meta\s*\{[^}]*font-size:\s*var\(--hub-event-meta-size,12\.5px\)/);
  assert.match(css, /box-shadow:\s*var\(--hub-shadow,0 0 5px black\)/);
  assert.match(css, /--hub-day-slot:calc\(\(100% - 28px\) \/ 8\)/);
});


test('alpha.12 numeric refinement does not change eight-day layout or frame parity', () => {
  const card = new C();
  card.setConfig({ timeline_visible_days: 8, agenda_density: 'balanced', show_version: false });
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /--hub-day-slot:calc\(\(100% - 28px\) \/ 8\)/);
  assert.match(html, /\.event-line\s*\{[^}]*min-height:\s*52px/);
  assert.match(html, /\.event-name\s*\{[^}]*font-size:\s*var\(--hub-event-title-size,15px\)/);
  assert.match(html, /--hub-shadow:0 0 5px black/);
  assert.match(html, /--hub-border-width:0px/);
});

test('alpha.13 timeline navigation arrows are enabled by default, optional, and accessible', () => {
  const card = new C();
  card.setConfig({ timeline_days: 14, timeline_visible_days: 8 });
  const html = card.shadowRoot.innerHTML;
  assert.ok(html.includes('class="timeline-wrap with-navigation has-overflow"'));
  assert.match(html, /class="timeline-nav-slot timeline-nav-prev"/);
  assert.match(html, /class="timeline-nav-slot timeline-nav-next"/);
  assert.ok(html.includes('data-timeline-nav="-1"'));
  assert.ok(html.includes('data-timeline-nav="1"'));
  assert.ok(html.includes('aria-label="Frühere Tage anzeigen"'));
  assert.ok(html.includes('aria-label="Weitere Tage anzeigen"'));
  assert.match(html, /\.timeline-arrow\.is-visible\s*\{/);
  assert.match(html, /visibility:\s*hidden/);
  card.setConfig({ timeline_show_arrows: false });
  assert.ok(!card.shadowRoot.innerHTML.includes('data-timeline-nav='));
  const editor = new E();
  editor.setConfig({ timeline_show_arrows: true });
  editor._tab = 'layout'; editor._render();
  assert.ok(editor.shadowRoot.innerHTML.includes('data-path="timeline_show_arrows"'));
  assert.ok(editor.shadowRoot.innerHTML.includes(`v${projectVersion}`));
});

test('alpha.13 clicking a later day updates agenda without replacing the timeline', () => {
  const card = new C();
  card.setConfig({ calendars: [{ entity: 'calendar.waste' }] });
  const later = dayKey(11);
  const timeline = { scrollLeft: 220 };
  const agenda = { innerHTML: '' };
  const button = {
    dataset: { day: later },
    classes: new Set(),
    attributes: {},
    classList: { toggle(_name, enabled) { button.selected = enabled; } },
    setAttribute(name, value) { this.attributes[name] = value; },
  };
  const previousWrites = card._renderWrites;
  card.shadowRoot.querySelector = selector => selector === '.agenda-content' ? agenda : selector === '.timeline' ? timeline : null;
  card.shadowRoot.querySelectorAll = selector => selector === 'button[data-day]' ? [button] : [];
  card._selectDay(later);
  assert.equal(card._selectedDate, later);
  assert.equal(timeline.scrollLeft, 220, 'Selected-day actions must not move horizontal scroll');
  assert.equal(card._renderWrites, previousWrites, 'The entire Shadow DOM must remain intact');
  assert.equal(button.attributes['aria-pressed'], 'true');
  assert.ok(agenda.innerHTML.includes('Alle anzeigen'), 'Agenda now offers an option to reset the filter');
  card._selectDay(later);
  assert.equal(card._selectedDate, '');
  assert.equal(timeline.scrollLeft, 220);
  assert.equal(button.attributes['aria-pressed'], 'false');
});


test('alpha.14 reserves arrow gutters and one day slot without covering dates', () => {
  const card = new C();
  card.setConfig({timeline_days:14, timeline_visible_days:8, timeline_show_arrows:true});
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /class="timeline-wrap with-navigation has-overflow"/);
  assert.match(html, /--hub-day-slot:calc\(\(100% - 28px\) \/ 8\)/);
  assert.match(html, /--hub-day-slot-nav:calc\(\(100% - 24px\) \/ 7\)/);
  assert.match(html, /grid-template-columns: 30px minmax\(0,1fr\) 30px/);
  assert.match(html, /\.timeline-wrap\.with-navigation\.has-overflow \.day\s*\{/);
  assert.doesNotMatch(html, /\.timeline-arrow\s*\{[^}]*position: absolute/);
  assert.match(html, /inset 0 1px 0 rgba\(255,255,255,\.07\)/);
  // Only 7 visible days after reserving two arrow gutters, but all 14
  // calendar dates remain selectable within the swipeable DOM.
  assert.equal((html.match(/data-day="\d{4}-\d{2}-\d{2}"/g)||[]).length,14);
});

test('alpha.14 supports legacy day counts and full width with arrows disabled', () => {
  const card = new C();
  card.setConfig({timeline_days:14,timeline_visible_days:9,timeline_show_arrows:true});
  assert.match(card.shadowRoot.innerHTML, /--hub-day-slot-nav:calc\(\(100% - 28px\) \/ 8\)/);
  card.setConfig({timeline_days:14,timeline_visible_days:8,timeline_show_arrows:false});
  const withoutArrows = card.shadowRoot.innerHTML;
  assert.match(withoutArrows, /class="timeline-wrap"/);
  assert.doesNotMatch(withoutArrows, /data-timeline-nav=/);
  assert.match(withoutArrows, /--hub-day-slot:calc\(\(100% - 28px\) \/ 8\)/);
  card.setConfig({timeline_days:6,timeline_visible_days:8,timeline_show_arrows:true});
  assert.match(card.shadowRoot.innerHTML, /class="timeline-wrap with-navigation"/);
  assert.doesNotMatch(card.shadowRoot.innerHTML, /class="timeline-wrap with-navigation has-overflow"/);
});

test('alpha.14 documents fixed navigation gutters while retaining editor version', () => {
  const editor = new E();
  editor.setConfig({timeline_show_arrows:true});
  editor._tab = 'layout'; editor._render();
  const html = editor.shadowRoot.innerHTML;
  assert.match(html,/Gleichzeitig sichtbare Tagesplätze/);
  assert.match(html,/Navigationspfeile/);
  assert.match(html,new RegExp(`data-version>v${projectVersion.replace(/\./g,"\\.")}`));
});


test('alpha.15 navigation arrows are transparent and fade rather than being display-hidden', () => {
  const card = new C();
  card.setConfig({ timeline_days: 14, timeline_visible_days: 8, timeline_show_arrows: true });
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /\.timeline-arrow\s*\{[^}]*background:\s*transparent;/);
  assert.match(html, /\.timeline-arrow\s*\{[^}]*opacity:\s*0;/);
  assert.match(html, /\.timeline-arrow\.is-visible\s*\{[^}]*opacity:\s*\.84;/);
  assert.match(html, /transition:[^}]*opacity 240ms ease-out/);
  assert.doesNotMatch(html, /\.timeline-arrow\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(html, /data-timeline-nav="-1"[^>]*aria-hidden="true" disabled tabindex="-1"/);
  assert.match(html, /data-timeline-nav="1"[^>]*aria-hidden="true" disabled tabindex="-1"/);
});

test('alpha.15 keeps stable navigation gutters and reduced-motion accessibility', () => {
  const card = new C();
  card.setConfig({ timeline_days: 14, timeline_visible_days: 8 });
  const html = card.shadowRoot.innerHTML;
  assert.match(html, /grid-template-columns:\s*30px minmax\(0,1fr\) 30px/);
  assert.match(html, /prefers-reduced-motion:\s*reduce/);
  assert.match(html, /\.timeline-arrow, \.timeline-arrow\.is-visible\s*\{ transition:\s*none;/);
  assert.match(html, /touch-action:\s*pan-x pan-y/);
});


test('alpha.16 editor exposes five organized tabs, responsive layout and theme palettes', () => {
  const editor = new E();
  editor.setConfig({calendars:[{entity:'calendar.waste'}]});
  for (const id of ['calendars','waste','display','layout','design'])
    assert.match(editor.shadowRoot.innerHTML,new RegExp(`data-tab="${id}"`));
  editor._showAdvanced = true; editor._tab='design';editor._render();
  const html=editor.shadowRoot.innerHTML;
  for(const key of ['theme_surface','use_custom_colors'])
    assert.ok(html.includes(key),`Missing ${key} editor setting`);
  assert.match(html,/<select data-path="theme_mode">/);
  for (const id of ['auto','light','dark'])
    assert.match(html, new RegExp(`<option value="${id}"`));
  assert.doesNotMatch(html, /data-theme="/);
  assert.ok(html.includes(`data-version>v${projectVersion}`));
  editor._tab='layout';editor._render();
  for(const key of ['event_title_size','timeline_number_size','card_padding','waste_tile_min_width','agenda_gap'])
    assert.ok(editor.shadowRoot.innerHTML.includes(`data-path="${key}"`),key);
  editor._tab='waste';editor._render();
  assert.match(editor.shadowRoot.innerHTML,/data-group="waste-bio"/);
  assert.match(editor.shadowRoot.innerHTML,/data-group="waste-rest"/);
});

test('alpha.16 fixed modes provide scoped palette variables without changing Room-style frame in auto',()=>{
  const card=new C();
  card.setConfig({background:'transparent',theme_mode:'auto',border_width:0,border_radius:14,show_shadow:true});
  let html=card.shadowRoot.innerHTML;
  assert.match(html,/hub-auto/);
  assert.match(html,/--hub-background:rgba\(0, 0, 0, 0\)/);
  assert.match(html,/--hub-shadow:0 0 5px black/);
  assert.match(html,/hub-light/);
  assert.match(html,/--hub-text:#25313b/); // No hass yet: same light fallback as Topology.
  card.setConfig({theme_mode:'light'});
  html=card.shadowRoot.innerHTML;
  assert.match(html,/hub-light/);
  assert.match(html,/--hub-text:#25313b/);
  assert.match(html,/--hub-background:rgba\(0, 0, 0, 0\)/);
  card.setConfig({theme_mode:'dark'});
  html=card.shadowRoot.innerHTML;
  assert.match(html,/--hub-text:#e0e6eb/);
  assert.match(html,/--hub-palette-status-bg:rgba\(130, 203, 161, \.09\)/);
});

test('alpha.16 sizing controls update CSS without resizing timeline gutters',()=>{
  const card=new C();
  card.setConfig({event_title_size:17,timeline_number_size:19,day_radius:13,
    card_padding:20,waste_tile_min_width:164,timeline_show_arrows:true,timeline_visible_days:8});
  const html=card.shadowRoot.innerHTML;
  for(const [key,value] of [['--hub-event-title-size','17px'],['--hub-day-number-size','19px'],
    ['--hub-day-radius','13px'],['--hub-padding-top','20px'],['--hub-waste-width','164px']])
    assert.ok(html.includes(`${key}:${value}`),key);
  assert.match(html,/grid-template-columns: 30px minmax\(0,1fr\) 30px/);
  assert.match(html,/--hub-day-slot-nav:calc\(\(100% - 24px\) \/ 7\)/);
});

test('alpha.16 theme and layout reset actions preserve calendar and waste configuration',()=>{
  const editor=new E();
  editor.setConfig({theme_mode:'light',card_padding:24,calendars:[{entity:'calendar.waste'}],
    waste_types:[{id:'bio',enabled:true,label:'Eigene Biotonne',patterns:'bio',image:'builtin:bio'}]});
  editor._onClick({target:{closest:()=>({dataset:{action:'reset-theme'}})}});
  assert.equal(editor._config.theme_mode,'auto');
  assert.equal(editor._config.calendars[0].entity,'calendar.waste');
  assert.equal(editor._config.waste_types[0].label,'Eigene Biotonne');
  editor._onClick({target:{closest:()=>({dataset:{action:'reset-layout'}})}});
  assert.equal(editor._config.card_padding,15);
  assert.equal(editor._config.calendars.length,1);
});

test('alpha.16 enabling custom colors starts with active light palette instead of dark text',()=>{
  const editor=new E();
  editor.setConfig({theme_mode:'light',use_custom_colors:false});
  editor._updateField({dataset:{path:'use_custom_colors'},type:'checkbox',checked:true},false);
  assert.equal(editor._config.use_custom_colors,true);
  assert.equal(editor._config.theme_text_color,'#25313b');
  assert.equal(editor._config.theme_accent_color,'#2874ad');
  assert.equal(editor._config.theme_secondary_color,'#5e6d79');
});


test('alpha.17 panels get independent surfaces without changing tile defaults',()=>{
  const card=new C();
  card.setConfig({theme_mode:'dark',surface_style:'transparent',
    agenda_background_custom:true,agenda_background_color:'#987654',agenda_background_opacity:35,
    waste_background_custom:true,waste_background_color:'#445566',waste_background_opacity:0,
    timeline_background_custom:false});
  let html=card.shadowRoot.innerHTML;
  assert.match(html,/--hub-agenda-fill:rgba\(152, 118, 84, 0.35\)/);
  assert.match(html,/--hub-waste-fill:rgba\(68, 85, 102, 0\)/);
  assert.doesNotMatch(html,/--hub-timeline-fill:/);
  assert.match(html,/--hub-background:rgba\(0, 0, 0, 0\)/);
  const css=readFileSync(path.join(root,'src/styles/card.css'),'utf8');
  for(const name of ['agenda','waste','timeline'])
    assert.ok(css.includes(`var(--hub-${name}-fill`),name);
});

test('alpha.17 editor exposes all independent sections and shadow controls',()=>{
  const editor=new E();
  editor.setConfig({theme_mode:'dark',agenda_background_custom:true,
    waste_background_custom:true,timeline_background_custom:true});
  editor._showAdvanced = true; editor._tab='design'; editor._render(); const html=editor.shadowRoot.innerHTML;
  for(const field of ['agenda_background_custom','waste_background_custom','timeline_background_custom',
    'agenda_background_opacity','waste_background_opacity','timeline_background_opacity',
    'shadow_color','shadow_opacity','shadow_blur','shadow_spread','shadow_x','shadow_y'])
    assert.ok(html.includes(`data-path="${field}"`),field);
  assert.ok(html.includes(`data-version>v${projectVersion}`));
});

test('alpha.17 auto mode uses light and dark styling and keeps shadow frame identical',()=>{
  const card=new C(); card.setConfig({theme_mode:'auto',theme_surface:'auto',
    background_opacity:0,border_width:0,border_radius:14,show_shadow:true});
  card.hass={...hass,themes:{darkMode:true}};
  const dark=card.shadowRoot.innerHTML;
  assert.match(dark,/hub-dark hub-auto/); assert.match(dark,/--hub-shadow:0 0 5px black/);
  assert.match(dark,/--hub-background:rgba\(0, 0, 0, 0\)/);
  card.hass={...hass,themes:{darkMode:false}};
  const light=card.shadowRoot.innerHTML;
  assert.match(light,/hub-light hub-auto/); assert.match(light,/--hub-background:rgba\(0, 0, 0, 0\)/);
  assert.match(light,/--hub-shadow:0 0 5px black/);
});


test('beta.1 displays a compact theme dropdown with the selected mode and permanent editor version', () => {
  const editor = new E();
  editor.setConfig({ theme_mode: 'dark', show_version: false });
  editor._tab = 'design'; editor._render();
  const markup = editor.shadowRoot.innerHTML;
  assert.match(markup, /<select data-path="theme_mode">/);
  assert.match(markup, /<option value="dark" selected>Dunkel<\/option>/);
  assert.doesNotMatch(markup, /theme-choice|data-theme="/);
  assert.match(markup, new RegExp(`data-version>v${projectVersion.replace(/\./g, '\\.')}`));
  assert.match(markup, /data-path="theme_surface"/);
});

test('beta.1 renders a subtle date separator by default without a nested date border', () => {
  const card = new C();
  card.setConfig({agenda_density:'balanced', background:'transparent'});
  let html = card.shadowRoot.innerHTML;
  assert.match(html, /agenda-date-separator/);
  assert.match(html, /\.event-date\s*\{[^}]*background:\s*transparent;[^}]*border:\s*0;/);
  assert.match(html, /\.event-date::after\s*\{[^}]*height:\s*28px;/);
  assert.match(html, /\.agenda-date-boxed \.event-date::after\s*\{ display:\s*none;/);
  card.setConfig({agenda_date_style:'boxed'});
  html = card.shadowRoot.innerHTML;
  assert.match(html, /agenda-date-boxed/);
  assert.match(html, /\.agenda-date-boxed \.event-date\s*\{[^}]*border:\s*1px solid/);
  card.setConfig({agenda_date_style:'unknown'});
  assert.match(card.shadowRoot.innerHTML, /agenda-date-separator/);
});

test('beta.1 editor offers both date styles and keeps existing agenda settings', () => {
  const editor = new E();
  editor.setConfig({agenda_date_style:'boxed', agenda_density:'comfortable'});
  editor._tab = 'layout'; editor._render();
  const html = editor.shadowRoot.innerHTML;
  assert.match(html, /<select data-path="agenda_date_style">/);
  assert.match(html, /<option value="boxed" selected>/);
  assert.match(html, /data-path="agenda_density"/);
  assert.ok(html.includes(`data-version>v${projectVersion}`));
});


test('beta.2 keeps essential editor options visible and hides pixel-level controls by default', () => {
  const editor = new E();
  editor.setConfig({theme_mode:'dark',timeline_visible_days:7,waste_image_scale:115,
    shadow_x:8,calendars:[{entity:'calendar.waste'}]});
  for (const tab of ['calendars','waste','display','layout','design']) {
    editor._tab = tab; editor._render();
    assert.match(editor.shadowRoot.innerHTML,/data-action="toggle-advanced"/);
    assert.match(editor.shadowRoot.innerHTML,/aria-pressed="false"/);
    assert.match(editor.shadowRoot.innerHTML,new RegExp(`data-version>v${projectVersion.replace(/\./g,'\\.')}`));
  }
  editor._tab = 'design'; editor._render();
  assert.match(editor.shadowRoot.innerHTML,/data-path="theme_mode"/);
  assert.match(editor.shadowRoot.innerHTML,/data-path="background_opacity"/);
  for (const optional of ['shadow_x','shadow_y','shadow_blur','waste_border_width','theme_text_color'])
    assert.doesNotMatch(editor.shadowRoot.innerHTML,new RegExp(`data-path="${optional}"`));
  editor._tab='layout'; editor._render();
  for(const standard of ['agenda_date_style','agenda_density','timeline_visible_days','waste_image_scale'])
    assert.ok(editor.shadowRoot.innerHTML.includes(`data-path="${standard}"`),standard);
  assert.doesNotMatch(editor.shadowRoot.innerHTML,/data-path="event_meta_size"/);
});

test('beta.2 advanced mode exposes all existing settings without changing saved config', () => {
  const editor = new E();
  editor.setConfig({theme_mode:'light',shadow_x:6,agenda_date_style:'boxed',
    calendars:[{entity:'calendar.waste'}]});
  const before = JSON.stringify(editor._config);
  editor._onClick({target:{closest:()=>({dataset:{action:'toggle-advanced'}})}});
  assert.equal(editor._showAdvanced,true);
  assert.equal(JSON.stringify(editor._config),before,'Switching editor mode must not touch YAML');
  editor._tab='design'; editor._render();
  const html = editor.shadowRoot.innerHTML;
  assert.match(html,/data-path="shadow_x"/);
  assert.match(html,/data-path="agenda_background_custom"/);
  editor._tab='layout'; editor._render();
  assert.match(editor.shadowRoot.innerHTML,/data-path="event_meta_size"/);
  assert.match(editor.shadowRoot.innerHTML,/data-path="card_padding"/);
  editor._onClick({target:{closest:()=>({dataset:{action:'toggle-advanced'}})}});
  assert.equal(editor._showAdvanced,false);
  assert.equal(JSON.stringify(editor._config),before);
});

test('beta.2 reset buttons restore complete appearance and sizing without removing calendars', () => {
  const editor = new E();
  editor.setConfig({border_color:'#223344',border_width:4,background_opacity:70,
    agenda_density:'comfortable',waste_image_scale:155,shadow_x:9,
    calendars:[{entity:'calendar.waste',name:'Meine Termine'}]});
  editor._onClick({target:{closest:()=>({dataset:{action:'reset-theme'}})}});
  assert.equal(editor._config.border_color,'#ffffff');
  assert.equal(editor._config.border_width,0);
  assert.equal(editor._config.background_opacity,0);
  assert.equal(editor._config.shadow_x,0);
  editor._onClick({target:{closest:()=>({dataset:{action:'reset-layout'}})}});
  assert.equal(editor._config.waste_image_scale,100);
  assert.equal(editor._config.agenda_density,'balanced');
  assert.equal(editor._config.calendars[0].name,'Meine Termine');
});
