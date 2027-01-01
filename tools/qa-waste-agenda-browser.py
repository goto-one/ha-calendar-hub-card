"""Exercise the waste-in-agenda editor checkbox in a real browser.
Run with python3 tools/qa-waste-agenda-browser.py (Playwright + Chromium).
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json

root = Path(__file__).resolve().parents[1]
release = json.loads((root / 'package.json').read_text('utf-8'))['version']
html = (root / 'demo/index.html').read_text('utf-8').replace(
    '<script src="../dist/ha-calendar-hub-card.js"></script>',
    '<script>' + (root / 'dist/ha-calendar-hub-card.js').read_text('utf-8') + '</script>',
)
errors = []
report = {}
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox', '--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width': 1440, 'height': 980}, device_scale_factor=1)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(html, wait_until='load')
    page.wait_for_function("document.querySelector('#card')?._hasLoaded === true", timeout=15000)
    page.locator('#editor').evaluate("e=>e.shadowRoot.querySelector('[data-tab=display]').click()")
    page.wait_for_timeout(120)

    def state():
        return page.locator('#card').evaluate('''card=>({
          version:card._config.language,
          included:card._config.waste_show_in_agenda,
          agenda:[...card.shadowRoot.querySelectorAll('.agenda-content .event-name')].map(e=>e.textContent),
          wasteTiles:card.shadowRoot.querySelectorAll('.waste-row .waste-tile').length,
          timeline:!!card.shadowRoot.querySelector('.timeline'),
          shadow:card.shadowRoot.querySelector('ha-card')?.style.getPropertyValue('--hub-shadow'),
          borderRadius:card.shadowRoot.querySelector('ha-card')?.style.getPropertyValue('--hub-radius'),
        })''')

    off = state()
    assert off['included'] is False, off
    assert 'Biomüll' not in off['agenda'] and 'Restmüll' not in off['agenda'], off
    assert off['wasteTiles'] > 0 and off['timeline'], off
    report['default_off'] = off

    check = page.locator('#editor').evaluate('''editor=>{
      const checkbox=editor.shadowRoot.querySelector('[data-path=waste_show_in_agenda]');
      if(!checkbox) throw Error('missing editor checkbox');
      const before=checkbox.checked;
      checkbox.click();
      return {defaultOff:!before,editorEnabled:editor._config.waste_show_in_agenda};
    }''')
    assert check['defaultOff'] and check['editorEnabled'], check
    page.wait_for_timeout(180)
    on = state()
    assert on['included'] is True and 'Biomüll' in on['agenda'], on
    assert on['wasteTiles'] == off['wasteTiles'], (off,on)
    assert on['shadow'] == off['shadow'] and on['borderRadius'] == off['borderRadius'], (off,on)
    report['enabled'] = on
    page.locator('#card').screenshot(path=str(root / 'design' / f'v{release}-waste-agenda.png'))
    page.locator('.editorbox').screenshot(path=str(root / 'design' / f'v{release}-editor-option.png'))

    # Selecting a day in the future updates agenda but leaves scroll position alone.
    selection = page.locator('#card').evaluate('''card=>{
      const strip=card.shadowRoot.querySelector('.timeline');
      strip.scrollLeft=150;
      const before=strip.scrollLeft;
      const day=strip.querySelectorAll('[data-day]')[8];
      day.click();
      return {before,after:strip.scrollLeft,retained:strip===card.shadowRoot.querySelector('.timeline')};
    }''')
    assert selection['retained'] and abs(selection['after']-selection['before']) <= 1, selection
    report['selection'] = selection

    # The today-status must include waste appointments only with the opt-in flag.
    today = page.locator('#card').evaluate('''card=>{
      const originalEvents=card._events;
      const now=new Date(),start=new Date(now),end=new Date(now);
      start.setHours(0,0,0,0);end.setHours(24,0,0,0);
      const bio=card._config.waste_types.find(t=>t.id==='bio');
      card._events=[{title:'Biomüll',start,end,allDay:true,kind:'waste',
        calendar:{agenda:true},wasteType:bio}];
      card._config.waste_show_in_agenda=false;
      const off=card._renderTodayStatus(now,'de');
      card._config.waste_show_in_agenda=true;
      const on=card._renderTodayStatus(now,'de');
      card._events=originalEvents;
      return {off:off.includes('Heute stehen keine Termine an'),on:on.includes('Heute stehen Termine an')};
    }''')
    assert today['on'] and today['off'],today
    report['today_status']=today

    # All ten language options have nonempty translations of the new checkbox.
    translations={}
    for lang in ['de','en','fr','es','it','nl','pt','pl','cs','sv']:
        text = page.locator('#editor').evaluate('''(editor,lang)=>{
          editor.setConfig({...editor._config,language:lang});
          editor._tab='display';editor._render();
          return editor.shadowRoot.querySelector('[data-path=waste_show_in_agenda]').closest('label').textContent.trim();
        }''',lang)
        assert text and (lang=='de' or text!='Mülltermine in Terminliste anzeigen'), (lang,text)
        translations[lang]=text
    assert translations['en']=='Show waste pickups in the event list',translations
    report['translations']=translations

    page.locator('#editor').evaluate('''editor=>{
      editor.setConfig({...editor._config,language:'de'});
      editor._tab='display';editor._render();
      editor.shadowRoot.querySelector('[data-path=waste_show_in_agenda]').click();
    }''')
    page.wait_for_timeout(180)
    reset = state()
    assert reset['included'] is False and 'Biomüll' not in reset['agenda'], reset
    assert reset['wasteTiles'] == off['wasteTiles'], reset
    report['disabled_again'] = reset
    assert not errors,errors
    browser.close()

print(json.dumps(report,ensure_ascii=False,indent=2))
