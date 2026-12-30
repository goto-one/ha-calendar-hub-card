from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'demo/index.html').read_text(encoding='utf-8')
js=(root/'dist/ha-calendar-hub-card.js').read_text(encoding='utf-8')
html=html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>'+js+'</script>')
with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-gpu'])
  page=browser.new_page(viewport={'width':1360,'height':1080},device_scale_factor=1)
  errs=[]; page.on('pageerror',lambda e: errs.append(str(e)))
  page.set_content(html,wait_until='load')
  card=page.locator('ha-calendar-hub-card')
  editor=page.locator('ha-calendar-hub-card-editor')
  card.locator('.waste-pic img').first.wait_for()
  page.wait_for_timeout(300)
  assert not card.locator('.footer').count(),'Version hint should be absent by default'
  assert not card.locator('.header .hint').count(),'Header help text should be absent'
  assert not card.locator('.timeline-head .hint').count(),'Timeline help text should be absent'
  assert not card.locator('.waste-row').inner_text().count('Nächste Abholungen')
  assert card.locator('.waste-tile').count()>=2
  editor.locator('button[data-tab="display"]').click()
  editor.locator('input[data-path="waste_show_date"]').uncheck()
  assert not card.locator('.waste-date').count(),'Date switch should hide waste date'
  editor.locator('input[data-path="waste_show_label"]').uncheck()
  assert not card.locator('.waste-name').count(),'Label switch should hide label'
  editor.locator('input[data-path="waste_show_countdown"]').uncheck()
  assert not card.locator('.waste-when').count(),'Countdown switch should hide countdown'
  assert card.locator('.waste-pic img').count()>0,'Images should be preserved'
  editor.locator('input[data-path="show_agenda_title"]').uncheck()
  editor.locator('input[data-path="show_waste_title"]').uncheck()
  editor.locator('input[data-path="show_timeline_title"]').uncheck()
  assert not card.locator('.section-title').count(),'All section titles are hideable'
  # Ensure hidden-section reset still exists after selecting a day.
  card.locator('.day').nth(1).click()
  assert card.locator('button[data-reset]').count()==1
  card.locator('button[data-reset]').click()
  # Restore labels and set a custom heading from the editor.
  editor.locator('input[data-path="waste_show_label"]').check()
  editor.locator('input[data-path="waste_show_countdown"]').check()
  editor.locator('input[data-path="show_waste_title"]').check()
  editor.locator('input[data-path="waste_title"]').fill('Müllkalender')
  editor.locator('input[data-path="waste_title"]').press('Tab')
  assert 'Müllkalender' in card.locator('.section-title').all_text_contents()[0]
  editor.locator('button[data-tab="design"]').click()
  ranger=editor.locator('input[data-path="waste_image_scale"]')
  ranger.evaluate('''el=>{el.value='150';el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));}''')
  page.wait_for_timeout(150)
  actual=card.evaluate('''el=>({scale:el._config.waste_image_scale,base:el._config.image_size,size:getComputedStyle(el.shadowRoot.querySelector('ha-card')).getPropertyValue('--img-size').trim(),w:el.getBoundingClientRect().width})''')
  assert actual['scale']==150,actual
  assert actual['size']==f"{int(actual['base']*1.5+0.5)}px",actual
  assert '150 %' in editor.locator('[data-image-percent]').inner_text()
  assert card.locator('.waste-pic img').first.evaluate('el=>el.complete && el.naturalWidth>0')
  # Every waste tile uses the same neutral border by default.
  default_borders=card.evaluate("el => [...el.shadowRoot.querySelectorAll('.waste-tile')].map(e=>({color:getComputedStyle(e).borderTopColor,width:getComputedStyle(e).borderTopWidth}))")
  assert len(default_borders)>=2,default_borders
  assert len({str(x) for x in default_borders})==1,default_borders
  assert default_borders[0]['width']=='1px',default_borders
  assert not card.locator('.waste-tile.first').count()
  # Borderless and custom modes must update the card instantly.
  editor.locator('select[data-path="waste_border_mode"]').select_option('none')
  assert card.locator('.waste-tile').first.evaluate('el=>getComputedStyle(el).borderTopWidth')=='0px'
  editor.locator('select[data-path="waste_border_mode"]').select_option('custom')
  editor.locator('input[data-path="waste_border_color"]').fill('#ba92ef')
  editor.locator('input[data-path="waste_border_color"]').dispatch_event('change')
  editor.locator('input[data-path="waste_border_width"]').fill('3')
  editor.locator('input[data-path="waste_border_width"]').dispatch_event('change')
  assert card.locator('.waste-tile').first.evaluate('el=>getComputedStyle(el).borderTopWidth')=='3px'
  assert card.locator('.waste-tile').first.evaluate('el=>getComputedStyle(el).borderTopColor')=='rgb(186, 146, 239)'
  editor.locator('select[data-path="waste_border_mode"]').select_option('subtle')
  editor.locator('input[data-path="waste_border_width"]').fill('1')
  editor.locator('input[data-path="waste_border_width"]').dispatch_event('change')
  assert card.locator('.waste-tile').first.evaluate('el=>getComputedStyle(el).borderTopWidth')=='1px'
  page.screenshot(path=str(root/'design/demo-editor-alpha4.png'),full_page=True)
  # Screenshot from actual card on an unusual colorful dashboard background.
  page.evaluate('''() => {
    const card=document.querySelector('#card');
    const conf=structuredClone(card._config);
    Object.assign(conf,{background:'transparent',surface_style:'transparent',max_waste:3,max_events:4,show_agenda_title:true,show_timeline_title:true,waste_show_label:true,waste_show_countdown:true,waste_show_date:false,waste_image_scale:135,waste_title:'Müllabfuhr'});
    card.setConfig(conf);
    document.body.style.background='radial-gradient(circle at 90% 15%,rgba(113,28,139,.75),transparent 55%),radial-gradient(circle at 10% 70%,rgba(13,49,126,.66),transparent 52%),#130b3a';
    document.querySelector('.top').style.display='none';
    document.querySelector('.editorbox').style.display='none';
    document.querySelector('.grid').style.display='block';
    document.querySelector('.grid').style.width='520px';
    document.querySelector('.grid').style.maxWidth='100%';
    document.querySelector('.wrap').style.maxWidth='520px';
    document.querySelector('ha-calendar-hub-card').style.width='100%';
  }''')
  page.wait_for_timeout(180)
  card.screenshot(path=str(root/'design/demo-purple-alpha4.png'))
  assert not errs, errs
  print('desktop',actual,'errors',errs)
  ctx=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,has_touch=True)
  mp=ctx.new_page(); merr=[]; mp.on('pageerror',lambda e: merr.append(str(e)))
  mp.set_content(html,wait_until='load')
  mc=mp.locator('ha-calendar-hub-card'); mt=mc.locator('.timeline');
  mc.locator('.waste-pic img').first.wait_for()
  mp.screenshot(path=str(root/'design/demo-mobile-alpha4.png'),full_page=True)
  mt.scroll_into_view_if_needed();box=mt.bounding_box()
  x=round(box['x']+min(290,box['width']*.8));y=round(box['y']+box['height']*.5)
  cdp=ctx.new_cdp_session(mp)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
  for i in range(1,11):
    cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x-23*i,'y':y}]})
    mp.wait_for_timeout(16)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  mp.wait_for_timeout(450)
  swipe=mc.evaluate('el=>({scrollLeft:el.shadowRoot.querySelector(".timeline").scrollLeft,selected:el._selectedDate})')
  assert swipe['scrollLeft']>40,swipe
  assert swipe['selected']=='',swipe
  assert not merr,merr
  print('mobile swipe',swipe,'mobile errors',merr)
  browser.close()
