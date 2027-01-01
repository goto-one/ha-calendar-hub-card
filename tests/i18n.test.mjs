import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import vm from 'node:vm';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = { Date, Intl, JSON, Set, String, Number };
vm.createContext(ctx);
vm.runInContext(`const WASTE_IMAGES = {};
${readFileSync(path.join(root, 'src/i18n.js'), 'utf8')}
${readFileSync(path.join(root, 'src/core.js'), 'utf8')}
globalThis.i18n = {
  codes: HUB_LANGUAGE_CODES, names: HUB_LANGUAGE_NAMES, text: HUB_TRANSLATIONS,
  t, localeFromHass, normalizeHubLanguage, localizeWasteLabel, formatDaysUntil, normalizeConfig,
};`, ctx);
const I = ctx.i18n;

const date = value => new Date(`${value}T12:00:00`);

test('ships exactly ten European UI languages with complete translation entries', () => {
  assert.deepEqual(Array.from(I.codes), ['de','en','fr','es','it','nl','pt','pl','cs','sv']);
  for (const [key, translations] of Object.entries(I.text)) {
    assert.equal(translations.length, 10, key);
    for (const [index, translation] of translations.entries())
      assert.ok(typeof translation === 'string' && translation.trim().length > 0, `${key} ${I.codes[index]}`);
  }
  assert.ok(Object.keys(I.text).length > 100);
});

test('auto follows Home Assistant locale including regional variants', () => {
  for (const [from,to] of [['de-DE','de'],['en-GB','en'],['fr-FR','fr'],['pt-BR','pt'],['nl-NL','nl'],['cs-CZ','cs'],['zh-CN','en']])
    assert.equal(I.localeFromHass({language:from}, I.normalizeConfig({language:'auto'})), to);
});

test('explicit language selection overrides Home Assistant without affecting theme', () => {
  const conf = I.normalizeConfig({language:'it',theme_mode:'dark',background_opacity:0});
  assert.equal(I.localeFromHass({language:'de'},conf),'it');
  assert.equal(conf.theme_mode,'dark');
  assert.equal(conf.background_opacity,0);
  assert.equal(I.normalizeConfig({language:'invalid'}).language,'auto');
  assert.equal(I.normalizeConfig({language:'pt'}).language,'pt');
});

test('daily status, agenda, waste captions and editor language names are translated', () => {
  assert.equal(I.t('en','Heute stehen keine Termine an'),'No events scheduled today');
  assert.equal(I.t('fr','Müllabfuhr'),'Collecte des déchets');
  assert.equal(I.t('nl','Ganztägig'),'Hele dag');
  assert.equal(I.t('es','Alle anzeigen'),'Mostrar todos');
  assert.equal(I.t('sv','Farbschema'),'Färgschema');
  assert.equal(I.t('pl','Sprache'),'Język');
  assert.equal(I.t('cs','Termine'),'Události');
  assert.equal(I.t('en','Mülltermine in Terminliste anzeigen'),'Show waste pickups in the event list');
  assert.equal(I.t('fr','Mülltermine in Terminliste anzeigen'),'Afficher les collectes dans la liste des événements');
});

test('waste labels translate only while using unchanged built-in names', () => {
  const preset = I.normalizeConfig({}).waste_types.find(type => type.id === 'bio');
  assert.equal(I.localizeWasteLabel(preset,'fr'),'Biodéchets');
  assert.equal(I.localizeWasteLabel({...preset,label:'Meine Biotonne'},'fr'),'Meine Biotonne');
});

test('countdowns respect language and Czech plural endings', () => {
  const now = date('2027-01-01');
  assert.equal(I.formatDaysUntil(date('2027-01-01'),now,'en'),'Today');
  assert.equal(I.formatDaysUntil(date('2027-01-02'),now,'pl'),'Jutro');
  assert.equal(I.formatDaysUntil(date('2027-01-03'),now,'cs'),'Za 2 dny');
  assert.equal(I.formatDaysUntil(date('2027-01-06'),now,'cs'),'Za 5 dní');
  assert.equal(I.formatDaysUntil(date('2027-01-04'),now,'pt'),'Daqui a 3 dias');
  assert.equal(I.formatDaysUntil(date('2027-01-04'),now,'sv'),'Om 3 dagar');
});
