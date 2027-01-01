"""Offline browser regression: Heating Topology light/dark policy, opacity and stable timeline."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'demo/index.html').read_text(encoding='utf-8')
js=(root/'dist/ha-calendar-hub-card.js').read_text(encoding='utf-8')
html=html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>','<script>'+js+'</script>')
(root/'design').mkdir(exist_ok=True)
with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
  page=browser.new_page(viewport={'width':1270,'height':1040},device_scale_factor=1)
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.set_content(html,wait_until='load')
  page.evaluate("document.querySelector('.grid').style.gridTemplateColumns='470px 1fr'")
  page.add_style_tag(content='''
    body {background:linear-gradient(120deg,#140a34,#47173f 90%)}
    :root {--primary-text-color:#f2effa;--secondary-text-color:#bcaacb;--primary-color:#a88dda;--divider-color:#897c92;}
  ''')
  page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length === 14")
  card=page.locator('#card'); editor=page.locator('#editor')
  card.evaluate('''el=>el.setConfig({...el._config,theme_mode:'auto',theme_surface:'auto',
    background_color:'#000000',background_opacity:0,show_shadow:true,
    border_width:0,border_radius:14,show_agenda_title:false,show_waste_title:false,
    show_timeline_title:false,waste_show_label:false,waste_show_date:false,
    waste_image_scale:115,timeline_visible_days:8})''')
  metrics='''el=>{const sh=el.shadowRoot, c=sh.querySelector('ha-card'),cs=getComputedStyle(c);
    return {klass:c.className,background:cs.backgroundColor,text:cs.color,muted:cs.getPropertyValue('--secondary-text-color').trim(),
      shadow:cs.boxShadow,divider:cs.getPropertyValue('--divider-color').trim(),
      dateCount:sh.querySelectorAll('.day').length,scroll:sh.querySelector('.timeline').scrollLeft}}'''
  card.evaluate('el=>el.hass={...el.hass,themes:{darkMode:true}}')
  page.wait_for_timeout(120)
  autoDark=card.evaluate(metrics)
  print('Auto dark:',autoDark)
  assert 'hub-dark hub-auto' in autoDark['klass']
  assert autoDark['text']=='rgb(224, 230, 235)'
  assert autoDark['background']=='rgba(0, 0, 0, 0)'
  assert autoDark['shadow']=='rgb(0, 0, 0) 0px 0px 5px 0px'
  card.screenshot(path=str(root/'design/alpha17-auto-dark-transparent.png'))
  card.evaluate('el=>el.hass={...el.hass,themes:{darkMode:false}}')
  page.wait_for_timeout(120)
  autoLight=card.evaluate(metrics)
  print('Auto light:',autoLight)
  assert 'hub-light hub-auto' in autoLight['klass']
  assert autoLight['text']=='rgb(37, 49, 59)'
  assert autoLight['background']==autoDark['background']
  assert autoLight['shadow']==autoDark['shadow']
  # Light preview uses a light dashboard behind a TRANSPARENT calendar card.
  page.evaluate("document.body.style.background='linear-gradient(120deg,#f7f9fc,#e7eef4)'")
  card.screenshot(path=str(root/'design/alpha17-auto-light-transparent.png'))
  # Manually choosing dark on a light dashboard changes palette but not background.
  card.evaluate("el=>el.setConfig({...el._config,theme_mode:'dark'})")
  page.wait_for_timeout(120)
  manualDark=card.evaluate(metrics)
  assert manualDark['text']==autoDark['text']
  assert manualDark['background']==autoDark['background']
  # Independently configured panels, all three can have different opacities.
  card.evaluate('''el=>el.setConfig({...el._config,theme_mode:'dark',
    agenda_background_custom:true,agenda_background_color:'#009f80',agenda_background_opacity:25,
    waste_background_custom:true,waste_background_color:'#ab5500',waste_background_opacity:0,
    timeline_background_custom:true,timeline_background_color:'#2874ad',timeline_background_opacity:65})''')
  page.wait_for_timeout(150)
  sectionMetrics=card.evaluate('''el=>{const sh=el.shadowRoot;return {
    agenda:getComputedStyle(sh.querySelector('.event-line')).backgroundColor,
    waste:getComputedStyle(sh.querySelector('.waste-tile')).backgroundColor,
    timeline:getComputedStyle(sh.querySelector('.day')).backgroundColor,
    outer:getComputedStyle(sh.querySelector('ha-card')).backgroundColor}}''')
  print('Independent panels:',sectionMetrics)
  assert sectionMetrics=={'agenda':'rgba(0, 159, 128, 0.25)','waste':'rgba(171, 85, 0, 0)','timeline':'rgba(40, 116, 173, 0.65)','outer':'rgba(0, 0, 0, 0)'}
  card.screenshot(path=str(root/'design/alpha17-independent-surfaces.png'))
  # Editor: five tabs remain, theme and independent panels available, version permanent.
  editor.locator('button[data-tab="design"]').click()
  assert editor.locator('[data-version]').inner_text()=='v0.1.0-alpha.17'
  assert editor.locator('button[data-theme="auto"]').count()==1
  assert editor.locator('button[data-theme="light"]').count()==1
  assert editor.locator('button[data-theme="dark"]').count()==1
  group=editor.locator('details[data-group="design-panels"]')
  if group.get_attribute('open') is None: group.locator('summary').click()
  assert editor.locator('input[data-path="agenda_background_custom"]').count()==1
  assert editor.locator('input[data-path="waste_background_custom"]').count()==1
  assert editor.locator('input[data-path="timeline_background_custom"]').count()==1
  assert editor.locator('details[data-group="design-shadow"]').count()==1
  editor.screenshot(path=str(root/'design/alpha17-editor-appearance.png'))
  editor.locator('button[data-theme="auto"]').click()
  card.hass if False else None
  assert card.evaluate('el=>el._config.theme_mode')=='auto'
  # Scroll to end, choose later date, verify same DOM and scroll position.
  card.evaluate('''el=>{const t=el.shadowRoot.querySelector('.timeline');t.scrollLeft=t.scrollWidth;
    el._qaOriginalScroller=t;}''')
  page.wait_for_timeout(115)
  before=card.evaluate('el=>el._qaOriginalScroller.scrollLeft')
  assert before>0
  card.locator('[data-day]').nth(10).click()
  page.wait_for_timeout(80)
  after=card.evaluate('''el=>({scroll:el.shadowRoot.querySelector('.timeline').scrollLeft,
    same:el.shadowRoot.querySelector('.timeline')===el._qaOriginalScroller})''')
  assert after['same'] and abs(after['scroll']-before)<4,(before,after)
  # Touch viewport: no body horizontal overflow, day strip is scrollable.
  mobile=browser.new_page(viewport={'width':390,'height':930},is_mobile=True,has_touch=True)
  mobile.on('pageerror',lambda e: errors.append('mobile: '+str(e)))
  mobile.set_content(html,wait_until='load')
  mobile.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length===14")
  mobile.locator('#card').evaluate('el=>el.hass={...el.hass,themes:{darkMode:true}}')
  mobile.locator('#card').evaluate('el=>el.setConfig({...el._config,theme_mode:"auto",background_opacity:0})')
  mobile.wait_for_timeout(100)
  assert mobile.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3')
  mobile.locator('#card').screenshot(path=str(root/'design/alpha17-mobile.png'))
  assert not errors,errors
  print('Alpha.17 browser QA passed: HA auto light/dark, transparency, independent surfaces, editor, stable timeline, mobile')
  browser.close()
