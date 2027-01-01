from pathlib import Path
from playwright.sync_api import sync_playwright
import json
root=Path(__file__).resolve().parents[1]
release=json.loads((root/'package.json').read_text('utf-8'))['version']
html=(root/'demo/index.html').read_text('utf-8').replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>'+ (root/'dist/ha-calendar-hub-card.js').read_text('utf-8')+'</script>')
err=[]; results={}
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1420,'height':1000}, device_scale_factor=1)
    page.on('pageerror',lambda e:err.append(str(e)))
    page.set_content(html,wait_until='load')
    page.wait_for_function("document.querySelector('#card')?._hasLoaded === true",timeout=15000)
    page.wait_for_timeout(300)
    for lang in ['de','en','fr','es','it','nl','pt','pl','cs','sv']:
        page.evaluate('''lang => {
          const card=document.querySelector('#card'), editor=document.querySelector('#editor');
          card.setConfig({...card._config, language:lang,show_title:true,show_agenda_title:true,show_waste_title:true,show_timeline_title:true,waste_show_label:true, waste_show_countdown:true});
          editor.setConfig({...editor._config,language:lang});
          editor.hass=card.hass;
          editor._tab='design'; editor._render();
        }''',lang)
        page.wait_for_timeout(100)
        result=page.evaluate('''() => {
          const c=document.querySelector('#card').shadowRoot;
          const editor=document.querySelector('#editor');
          const e=editor.shadowRoot;
          const translateTabs=()=>Array.from(e.querySelectorAll('button[data-tab]')).map(x=>x.textContent.trim());
          return {header:c.querySelector('.header')?.textContent.trim(),status:c.querySelector('.status b')?.textContent.trim(),
           heading:c.querySelector('.agenda-content .section-title')?.textContent.trim(),
           waste:c.querySelector('.waste-row .waste-name')?.textContent.trim(),
           countdown:c.querySelector('.waste-row .waste-when')?.textContent.trim(),
           days:Array.from(c.querySelectorAll('.day-week')).slice(0,4).map(n=>n.textContent),
           tabs:translateTabs(),languageLabel:e.querySelector('select[data-path=language]')?.parentElement.textContent.trim(),
           languageOptions:e.querySelector('select[data-path=language]')?.options.length,
           statusTitle:e.querySelector('select[data-path=theme_mode]')?.parentElement.textContent.trim(),
           langValue:editor._config.language,
           foreignGerman: e.textContent.includes('Farbschema') || e.textContent.includes('Erweiterte Einstellungen anzeigen')};
        }''')
        results[lang]=result
        if lang in ['en','fr','pl']:
            page.locator('#card').screenshot(path=str(root/'design'/f'v{release}-{lang}.png'))
    # Verify automatic mode follows HA language and manual override is stable.
    page.evaluate('''() => {let card=document.querySelector('#card'); card.setConfig({...card._config,language:'auto'});card.hass={...card.hass,language:'fr-FR'};}''')
    results['auto_fr']=page.locator('#card').evaluate("card=>({status:card.shadowRoot.querySelector('.status b').textContent,lang:card._config.language})")
    page.evaluate('''() => {let card=document.querySelector('#card');card.setConfig({...card._config,language:'en'});card.hass={...card.hass,language:'fr-FR'};}''')
    results['manual_en']=page.locator('#card').evaluate("card=>({status:card.shadowRoot.querySelector('.status b').textContent,lang:card._config.language})")
    browser.close()
print(json.dumps({'results':results,'errors':err},ensure_ascii=False,indent=2))
assert not err,err
for lang,r in results.items():
    if lang in ('auto_fr','manual_en'):continue
    assert r['languageOptions']==11,(lang,r)
    assert len(r['tabs'])==4,(lang,r)
    assert r['header'] and r['status'] and r['countdown'],(lang,r)
    assert r['langValue']==lang
    if lang not in ('de',): assert not r['foreignGerman'],(lang,r)
assert results['auto_fr']['status']==results['fr']['status']
assert results['manual_en']['status']==results['en']['status']
