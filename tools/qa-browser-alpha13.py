"""Alpha.13 focused browser regression for conditional arrows and stable selection.

Uses the actual bundled card and in-repository offline sample calendars, no HA network.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = (root / 'demo/index.html').read_text(encoding='utf-8')
js = (root / 'dist/ha-calendar-hub-card.js').read_text(encoding='utf-8')
html = html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>' + js + '</script>')
(root / 'design').mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    errors = []
    page = browser.new_page(viewport={'width': 1180, 'height': 900}, device_scale_factor=1)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(html, wait_until='load')
    page.evaluate("document.querySelector('.grid').style.gridTemplateColumns='450px 1fr'")
    page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length === 14")
    card = page.locator('#card')
    editor = page.locator('#editor')
    card.evaluate('''el => el.setConfig({...el._config, timeline_days:14, timeline_visible_days:8,
       timeline_show_arrows:true,show_agenda_title:false,show_waste_title:false,
       show_timeline_title:false,waste_show_label:false,waste_show_date:false,
       max_waste:2,background:'transparent',surface_style:'transparent'})''')
    page.wait_for_timeout(160)
    initial = card.evaluate('''el => {
      const sh=el.shadowRoot, s=sh.querySelector('.timeline');
      const day=sh.querySelector('.day').getBoundingClientRect();
      return {offset:s.scrollLeft,width:s.clientWidth,total:s.scrollWidth,
        leftHidden:sh.querySelector('.timeline-arrow-left').hidden,
        rightHidden:sh.querySelector('.timeline-arrow-right').hidden,
        tileWidth:day.width,tileHeight:day.height,
        writes:el._renderWrites};}''')
    print('Initial:', initial)
    assert initial['leftHidden'] and not initial['rightHidden'] and initial['total']>initial['width']
    assert abs(initial['tileWidth']-initial['tileHeight'])<1
    card.screenshot(path=str(root / 'design/alpha13-right-arrow.png'))

    # Arrow click scrolls by roughly half a page and makes the back arrow appear.
    card.locator('[data-timeline-nav="1"]').click()
    page.wait_for_timeout(500)
    after_arrow = card.evaluate('''el=>{
      const sh=el.shadowRoot,s=sh.querySelector('.timeline');
      return {offset:s.scrollLeft,leftHidden:sh.querySelector('.timeline-arrow-left').hidden,
        rightHidden:sh.querySelector('.timeline-arrow-right').hidden};}''')
    print('After arrow:',after_arrow)
    assert after_arrow['offset']>70 and not after_arrow['leftHidden']

    # Select a later date after scrolling: the day-strip DOM, its position and
    # the user's focus remain in place. This reproduces the reported regression.
    before = card.evaluate('''el=>{el._qaTimeline=el.shadowRoot.querySelector('.timeline');
      return {offset:el._qaTimeline.scrollLeft,writes:el._renderWrites};}''')
    card.locator('button[data-day]').nth(10).click()
    page.wait_for_timeout(90)
    selected = card.evaluate('''el => ({offset:el.shadowRoot.querySelector('.timeline').scrollLeft,
      sameNode:el.shadowRoot.querySelector('.timeline')===el._qaTimeline,
      selected:el._selectedDate,selectedAria:el.shadowRoot.querySelector('.day.selected')?.getAttribute('aria-pressed'),
      writes:el._renderWrites,reset:!!el.shadowRoot.querySelector('[data-reset]')})''')
    print('Selected later day:',selected)
    assert selected['selected'] and selected['selectedAria']=='true' and selected['reset']
    assert selected['writes']==before['writes'] and selected['sameNode'], 'Selecting a day must preserve the existing timeline DOM'
    assert abs(selected['offset']-before['offset'])<3, (before, selected)

    # Unchanged periodic updates must not rewrite the scroller or move it.
    card.evaluate('el => el._render()')
    page.wait_for_timeout(100)
    rerender = card.evaluate('''el=>({offset:el.shadowRoot.querySelector('.timeline').scrollLeft,
      selected:el._selectedDate, version:el.shadowRoot.querySelector('.footer')?.textContent})''')
    assert abs(rerender['offset']-selected['offset'])<3,(selected,rerender)
    assert card.evaluate('el=>el._renderWrites')==before['writes'], 'Unchanged update unexpectedly rebuilt the whole card'
    card.screenshot(path=str(root / 'design/alpha13-timeline-arrows.png'))

    # Click reset without changing scroll position.
    card.locator('button[data-reset]').click()
    page.wait_for_timeout(70)
    reset = card.evaluate('''el=>({offset:el.shadowRoot.querySelector('.timeline').scrollLeft,selected:el._selectedDate})''')
    assert reset['selected']=='' and abs(reset['offset']-rerender['offset'])<3,reset

    # Reaching either extreme must hide the arrow that cannot be used.
    card.evaluate('el => { const s=el.shadowRoot.querySelector(".timeline");s.scrollLeft=s.scrollWidth; }')
    page.wait_for_timeout(100)
    at_end = card.evaluate('''el=>({leftHidden:el.shadowRoot.querySelector('.timeline-arrow-left').hidden,
      rightHidden:el.shadowRoot.querySelector('.timeline-arrow-right').hidden})''')
    assert not at_end['leftHidden'] and at_end['rightHidden'],at_end

    # If all events fit, arrows must disappear entirely.
    card.evaluate('el => el.setConfig({...el._config,timeline_days:6,timeline_visible_days:8})')
    page.wait_for_timeout(140)
    no_overflow = card.evaluate('''el=>({leftHidden:el.shadowRoot.querySelector('.timeline-arrow-left').hidden,
      rightHidden:el.shadowRoot.querySelector('.timeline-arrow-right').hidden,
      overflowing:el.shadowRoot.querySelector('.timeline').scrollWidth>el.shadowRoot.querySelector('.timeline').clientWidth+2})''')
    assert not no_overflow['overflowing'] and no_overflow['leftHidden'] and no_overflow['rightHidden'], no_overflow

    # Disabled option removes both overlays, but keeps native scrollbar-free scroll.
    card.evaluate('el => el.setConfig({...el._config,timeline_days:14,timeline_show_arrows:false})')
    page.wait_for_timeout(120)
    assert card.locator('[data-timeline-nav]').count()==0
    assert card.evaluate('el=>getComputedStyle(el.shadowRoot.querySelector(".timeline")).scrollbarWidth')=='none'
    editor.locator('button[data-tab="display"]').click()
    assert editor.locator('input[data-path="timeline_show_arrows"]').count()==1
    assert editor.locator('[data-version]').inner_text()=='v0.1.0-alpha.13'
    editor.screenshot(path=str(root / 'design/alpha13-editor-navigation.png'))
    print('Conditional arrows, later-day selection, reset, no-overflow and editor: PASS')

    # Native touch remains available with arrows enabled.
    mobile = browser.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True)
    mp = mobile.new_page()
    mp.on('pageerror', lambda e: errors.append(str(e)))
    mp.set_content(html, wait_until='load')
    mc = mp.locator('#card')
    mp.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length > 8")
    mc.evaluate('''el=>el.setConfig({...el._config,timeline_show_arrows:true,timeline_days:14,
      timeline_visible_days:8,show_agenda_title:false,show_waste_title:false,
      show_timeline_title:false,max_waste:2})''')
    mp.wait_for_timeout(150)
    mt=mc.locator('.timeline')
    mt.scroll_into_view_if_needed(); rect=mt.bounding_box()
    x=round(rect['x']+min(290,rect['width']*.8));y=round(rect['y']+rect['height']*.5)
    cdp=mobile.new_cdp_session(mp)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    for i in range(1,11):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x-23*i,'y':y}]})
        mp.wait_for_timeout(15)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    mp.wait_for_timeout(300)
    touch=mc.evaluate('''el=>({scrollLeft:el.shadowRoot.querySelector('.timeline').scrollLeft,
      selected:el._selectedDate,prevHidden:el.shadowRoot.querySelector('.timeline-arrow-left').hidden,
      overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})''')
    assert touch['scrollLeft']>40 and touch['selected']=='' and not touch['prevHidden'] and not touch['overflow'],touch
    mc.screenshot(path=str(root / 'design/alpha13-mobile.png'))
    print('Touch:',touch)
    assert not errors,errors
    browser.close()
