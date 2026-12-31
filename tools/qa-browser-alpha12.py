"""Offline visual regression: agenda density, adaptive timeline, and touch.

Runs on the actual built HACS bundle. Uses the dependency-free local demo only.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = (root / 'demo/index.html').read_text(encoding='utf-8')
js = (root / 'dist/ha-calendar-hub-card.js').read_text(encoding='utf-8')
html = html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>' + js + '</script>')
root.joinpath('design').mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    errors = []
    page = browser.new_page(viewport={'width': 1200, 'height': 850}, device_scale_factor=1)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(html, wait_until='load')
    page.evaluate("document.querySelector('.grid').style.gridTemplateColumns='450px 1fr'")
    page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.event-line')?.length > 0")
    card = page.locator('#card')
    editor = page.locator('#editor')
    page.evaluate('''() => {
      document.body.style.background='radial-gradient(circle at 88% 40%,#4c103e 0%, transparent 58%),#120b35';
      const card = document.querySelector('#card');
      card.setConfig({...card._config, show_agenda_title:false, show_waste_title:false,
        show_timeline_title:false, show_version:false, waste_show_label:false,
        waste_show_date:false, waste_image_scale:80, max_waste:2, timeline_days:14,
        timeline_visible_days:8, agenda_density:'balanced', background:'transparent',surface_style:'transparent'});
    }''')
    page.wait_for_timeout(300)
    metrics = card.evaluate('''el => {
      const sh = el.shadowRoot, line=sh.querySelector('.event-line'), day=sh.querySelector('.day'), strip=sh.querySelector('.timeline');
      const days=[...sh.querySelectorAll('.day')], r=strip.getBoundingClientRect();
      const visible=days.filter(d=>{const x=d.getBoundingClientRect();return x.left>=r.left-1&&x.right<=r.right+1}).length;
      const frame=getComputedStyle(sh.querySelector('ha-card'));
      return {dayWidth:day.getBoundingClientRect().width,dayHeight:day.getBoundingClientRect().height,
        rowHeight:line.getBoundingClientRect().height,visibleDays:visible,totalDays:days.length,
        stripWidth:r.width,cardWidth:el.getBoundingClientRect().width,
        radius:frame.borderRadius,shadow:frame.boxShadow,border:frame.borderTopWidth};
    }''')
    print('Desktop:',metrics)
    assert card.evaluate("el => parseFloat(getComputedStyle(el.shadowRoot.querySelector('.event-name')).fontSize)") == 15
    assert card.evaluate("el => parseFloat(getComputedStyle(el.shadowRoot.querySelector('.event-meta')).fontSize)") == 12.5
    assert card.evaluate("el => parseFloat(getComputedStyle(el.shadowRoot.querySelector('.day-num')).fontSize)") == 16
    dateMetrics = card.evaluate("""el => {
      const root=el.shadowRoot, badge=root.querySelector('.event-date'), number=root.querySelector('.event-date .number'),
        weekday=root.querySelector('.event-date .weekday'), dayNumber=root.querySelector('.day-num'),
        dayWeek=root.querySelector('.day-week'), title=root.querySelector('.event-name');
      const b=badge.getBoundingClientRect(), n=number.getBoundingClientRect();
      return {badgeWidth:b.width, badgeHeight:b.height, numberFont:getComputedStyle(number).fontSize,
        numberWeight:getComputedStyle(number).fontWeight, numberOpacity:getComputedStyle(number).opacity, numberVariant:getComputedStyle(number).fontVariantNumeric,
        weekdayFont:getComputedStyle(weekday).fontSize, timelineNumber:getComputedStyle(dayNumber).fontSize,
        timelineWeight:getComputedStyle(dayNumber).fontWeight, timelineOpacity:getComputedStyle(dayNumber).opacity, timelineWeekday:getComputedStyle(dayWeek).fontSize,
        titleSize:getComputedStyle(title).fontSize, numberFits:n.left>=b.left && n.right<=b.right,
        dayNumberFits:dayNumber.getBoundingClientRect().width <= root.querySelector('.day').getBoundingClientRect().width};
    }""")
    print('Date typography:',dateMetrics)
    assert dateMetrics['badgeWidth'] == 49 and dateMetrics['badgeHeight']==46, dateMetrics
    assert dateMetrics['numberFont']=='14px' and dateMetrics['numberWeight']=='400' and dateMetrics['numberOpacity']=='0.88', dateMetrics
    assert 'tabular-nums' in dateMetrics['numberVariant'], dateMetrics
    assert dateMetrics['weekdayFont']=='11px', dateMetrics
    assert dateMetrics['timelineNumber']=='16px' and dateMetrics['timelineWeight']=='400' and dateMetrics['timelineOpacity']=='0.88', dateMetrics
    assert dateMetrics['timelineWeekday']=='11.5px' and dateMetrics['titleSize']=='15px', dateMetrics
    assert dateMetrics['numberFits'] and dateMetrics['dayNumberFits'], dateMetrics
    assert metrics['visibleDays'] == 8, metrics
    assert 48 <= metrics['dayWidth'] <= 56, metrics
    assert 52 <= metrics['rowHeight'] <= 55, metrics
    assert metrics['totalDays'] == 14, metrics
    assert metrics['radius'] == '12px' and '0px 0px 5px' in metrics['shadow'],metrics
    card.screenshot(path=str(root/'design/alpha12-refined-purple.png'))
    page.evaluate("document.body.classList.add('light'); document.body.style.background='#e8eef5'")
    page.wait_for_timeout(80)
    card.screenshot(path=str(root/'design/alpha12-light.png'))
    page.evaluate("document.body.classList.remove('light'); document.body.style.background='radial-gradient(circle at 88% 40%,#4c103e 0%, transparent 58%),#120b35'")
    editor.locator('button[data-tab="display"]').click()
    assert editor.locator('input[data-path="timeline_visible_days"]').input_value() == '8'
    assert editor.locator('select[data-path="agenda_density"]').input_value() == 'balanced'
    assert editor.locator('[data-version]').inner_text() == 'v0.1.0-alpha.12'
    editor.locator('button[data-tab="design"]').click()
    assert editor.locator('[data-version]').inner_text() == 'v0.1.0-alpha.12'
    editor.locator('button[data-tab="display"]').click()
    editor.locator('select[data-path="agenda_density"]').select_option('compact')
    page.wait_for_timeout(90)
    compact_height = card.evaluate("el=>el.shadowRoot.querySelector('.event-line').getBoundingClientRect().height")
    assert compact_height < metrics['rowHeight'], (compact_height,metrics)
    editor.locator('select[data-path="agenda_density"]').select_option('comfortable')
    page.wait_for_timeout(90)
    comfortable_height = card.evaluate("el=>el.shadowRoot.querySelector('.event-line').getBoundingClientRect().height")
    assert comfortable_height > metrics['rowHeight'], (comfortable_height,metrics)
    editor.locator('input[data-path="timeline_visible_days"]').fill('7')
    editor.locator('input[data-path="timeline_visible_days"]').dispatch_event('change')
    page.wait_for_timeout(180)
    changed_width=card.evaluate("el=>el.shadowRoot.querySelector('.day').getBoundingClientRect().width")
    assert changed_width > metrics['dayWidth'],(changed_width,metrics)
    editor.screenshot(path=str(root/'design/alpha12-editor-settings.png'))
    print('Editor:',{'compactRow':compact_height, 'comfortableRow':comfortable_height, 'dayWidthAt7':changed_width})
    assert not errors,errors
    # Independently test mobile: a real touch gesture keeps selection empty and scrolls.
    mobile = browser.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True)
    mp = mobile.new_page()
    mp.on('pageerror', lambda e: errors.append(str(e)))
    mp.set_content(html, wait_until='load')
    mc = mp.locator('#card')
    mp.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length > 8")
    mc.evaluate('''el=>el.setConfig({...el._config,show_agenda_title:false,show_waste_title:false,
      show_timeline_title:false,waste_show_label:false,waste_show_date:false,
      max_waste:2,timeline_visible_days:8,agenda_density:'balanced'})''')
    mp.wait_for_timeout(150)
    before = mc.evaluate('''el=>{
      const strip=el.shadowRoot.querySelector('.timeline'), days=[...el.shadowRoot.querySelectorAll('.day')],r=strip.getBoundingClientRect();
      return {width:strip.getBoundingClientRect().width,dayWidth:days[0].getBoundingClientRect().width,
      visible:days.filter(d=>{const x=d.getBoundingClientRect();return x.left>=r.left-1&&x.right<=r.right+1}).length,
      pageOverflow:document.documentElement.scrollWidth>document.documentElement.clientWidth};}''')
    assert before['dayWidth']>=44 and before['visible']>=6 and not before['pageOverflow'],before
    assert abs(mc.evaluate("el => { const r=el.shadowRoot.querySelector('.day').getBoundingClientRect();return r.width-r.height; }"))<1
    mt=mc.locator('.timeline')
    mt.scroll_into_view_if_needed(); rect=mt.bounding_box()
    x=round(rect['x']+min(290,rect['width']*.8));y=round(rect['y']+rect['height']*.5)
    cdp=mobile.new_cdp_session(mp)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    for i in range(1,11):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x-23*i,'y':y}]})
        mp.wait_for_timeout(15)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    mp.wait_for_timeout(250)
    touch=mc.evaluate('''el=>({scrollLeft:el.shadowRoot.querySelector('.timeline').scrollLeft,selected:el._selectedDate})''')
    assert touch['scrollLeft']>40 and touch['selected']=='',touch
    mt.evaluate('el=>el.scrollLeft=0')
    mc.screenshot(path=str(root/'design/alpha12-mobile.png'))
    print('Mobile:',before,touch)
    assert not errors,errors
    browser.close()
