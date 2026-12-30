from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'demo/index.html').read_text(encoding='utf-8')
js=(root/'dist/ha-calendar-hub-card.js').read_text(encoding='utf-8')
html=html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>'+js+'</script>')
with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
  page=browser.new_page(viewport={'width':1180,'height':900},device_scale_factor=1)
  errors=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.set_content(html,wait_until='load')
  page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.event-line')?.length > 0")
  card=page.locator('#card'); editor=page.locator('#editor')
  assert card.locator('.event-line').count()>0
  assert card.locator('.event-accent').count()==0
  assert card.locator('.event-symbol').count()>0
  editor.locator('button[data-tab="display"]').click()
  toggle=editor.locator('input[data-path="show_event_accents"]')
  assert toggle.count()==1 and not toggle.is_checked()
  assert editor.locator('[data-version]').inner_text()=='v0.1.0-alpha.8'
  toggle.check()
  page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.event-accent')?.length > 0")
  assert card.locator('.event-accent').count()==card.locator('.event-line').count()
  assert card.locator('.event-symbol').count()==card.locator('.event-line').count()
  toggle=editor.locator('input[data-path="show_event_accents"]')
  toggle.uncheck()
  page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.event-accent')?.length === 0")
  for tab in ['calendars','waste','display','design']:
    editor.locator(f'button[data-tab="{tab}"]').click()
    assert editor.locator('[data-version]').inner_text()=='v0.1.0-alpha.8'
  editor.locator('button[data-tab="display"]').click()
  # same confirmed alpha.7 frame properties: 0px border, 12px corners, exact shadow.
  style=card.evaluate('''el=>{const x=getComputedStyle(el.shadowRoot.querySelector('ha-card'));return {border:x.borderTopWidth,radius:x.borderRadius,shadow:x.boxShadow,background:x.backgroundColor}}''')
  assert style['border']=='0px',style
  assert style['radius']=='12px',style
  assert style['background']=='rgba(0, 0, 0, 0)',style
  assert '0px 0px 5px' in style['shadow'],style
  # Show the fixture in a purple themed card, matching user's preferred dashboard.
  page.evaluate('''() => {
    document.body.style.background='radial-gradient(circle at 90% 15%,rgba(113,28,139,.75),transparent 55%),radial-gradient(circle at 10% 70%,rgba(13,49,126,.66),transparent 52%),#130b3a';
    const card=document.querySelector('#card');
    card.setConfig({...card._config,show_agenda_title:false,show_waste_title:false,show_timeline_title:false,waste_show_label:false,waste_show_date:false,waste_image_scale:80});
  }''')
  page.wait_for_timeout(200)
  (root/'design').mkdir(exist_ok=True)
  card.screenshot(path=str(root/'design/alpha8-agenda-without-bars.png'))
  page.screenshot(path=str(root/'design/alpha8-editor-preview.png'),full_page=True)
  # Verify optional enabled mode on the exact same card and capture it.
  card.evaluate('el=>el.setConfig({...el._config,show_event_accents:true})')
  assert card.locator('.event-accent').count()>0
  card.screenshot(path=str(root/'design/alpha8-agenda-with-bars.png'))
  assert not errors,errors
  print('desktop:', {'events':card.locator('.event-line').count(),'toggle':'on/off','version':'v0.1.0-alpha.8','frame':style,'page_errors':errors})
  # Touch scroll is a regression check.
  mobile=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True)
  mp=mobile.new_page()
  mp.set_content(html,wait_until='load')
  mc=mp.locator('#card'); mt=mc.locator('.timeline')
  mp.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length>5")
  mt.scroll_into_view_if_needed(); rect=mt.bounding_box()
  x=round(rect['x']+min(290,rect['width']*.8)); y=round(rect['y']+rect['height']*.5)
  cdp=mobile.new_cdp_session(mp)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
  for i in range(1,11):
    cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x-23*i,'y':y}]})
    mp.wait_for_timeout(15)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  mp.wait_for_timeout(250)
  scroll=mc.evaluate('el=>({scrollLeft:el.shadowRoot.querySelector(".timeline").scrollLeft,selected:el._selectedDate})')
  assert scroll['scrollLeft']>40 and scroll['selected']=='',scroll
  print('touch:',scroll)
  browser.close()
