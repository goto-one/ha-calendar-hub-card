"""Alpha.15: real compiled-bundle Chromium checks for in-flow arrows and stable swipe.

Uses the local offline Home Assistant fixture only; no external network calls.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = (root / 'demo/index.html').read_text(encoding='utf-8')
js = (root / 'dist/ha-calendar-hub-card.js').read_text(encoding='utf-8')
html = html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>' + js + '</script>')
(root / 'design').mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'])
    errors = []
    page = browser.new_page(viewport={'width': 1200, 'height': 1000}, device_scale_factor=1)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(html, wait_until='load')
    page.evaluate("document.querySelector('.grid').style.gridTemplateColumns='450px 1fr'")
    # Match the user's translucent purple dashboard instead of the demo's default gray.
    page.add_style_tag(content='''
      :root { --primary-text-color:#eee9f5; --secondary-text-color:#b6a4c5;
      --card-background-color:#24132f; --divider-color:rgba(197,166,216,.27);
      --primary-color:#a784df; }
      body {background:linear-gradient(125deg,#14093a,#3a1045 60%,#52243f)}
      ha-calendar-hub-card {display:block}
    ''')
    page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length === 14")
    card = page.locator('#card')
    editor = page.locator('#editor')
    card.evaluate('''el => el.setConfig({...el._config, timeline_days:14, timeline_visible_days:8,
      timeline_show_arrows:true,show_agenda_title:false,show_waste_title:false,
      show_timeline_title:false,waste_show_label:false,waste_show_date:false,
      max_waste:2,background:'transparent',surface_style:'transparent'})''')
    page.wait_for_timeout(160)
    metrics = '''el => {
      const sh=el.shadowRoot, s=sh.querySelector('.timeline');
      const wrap=sh.querySelector('.timeline-wrap');
      const lb=sh.querySelector('.timeline-arrow-left');
      const rb=sh.querySelector('.timeline-arrow-right');
      const r=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,width:b.width,height:b.height,right:b.right}};
      return {offset:s.scrollLeft,width:s.clientWidth,total:s.scrollWidth,firstDay:r(sh.querySelector('.day')),
        sevenDaysRight:r(sh.querySelectorAll('.day')[6]).right, eighthDayLeft:r(sh.querySelectorAll('.day')[7]).x,
        gutterLeft:r(sh.querySelector('.timeline-nav-prev')),gutterRight:r(sh.querySelector('.timeline-nav-next')),
        leftArrow:r(lb),rightArrow:r(rb), leftHidden:!lb.classList.contains('is-visible'),rightHidden:!rb.classList.contains('is-visible'),
        hasOverflow:wrap.classList.contains('has-overflow'),grid:getComputedStyle(wrap).gridTemplateColumns,
        shadow:getComputedStyle(sh.querySelector('ha-card')).boxShadow, writes:el._renderWrites};
    }'''
    initial = card.evaluate(metrics)
    print('Initial:', initial)
    assert initial['hasOverflow'] and initial['leftHidden'] and not initial['rightHidden']
    assert abs(initial['firstDay']['width'] - initial['firstDay']['height']) < 1
    assert initial['firstDay']['x'] >= initial['gutterLeft']['right']+2, initial
    assert initial['sevenDaysRight'] <= initial['gutterRight']['x'] - 2, initial
    assert initial['eighthDayLeft'] >= initial['gutterRight']['x'] - 6, initial
    assert initial['gutterLeft']['width'] == 30 and initial['gutterRight']['width'] == 30
    assert '30px ' in initial['grid']
    page.wait_for_timeout(300)
    card.screenshot(path=str(root / 'design/alpha15-timeline-first.png'))

    # In-flow arrow buttons must have a subtle raised appearance, remain
    # within the panel, and never overlay a day or collapse a hidden gutter.
    visuals = card.evaluate('''el=>{
      const sh=el.shadowRoot,b=sh.querySelector('.timeline-arrow-right');
      const cs=getComputedStyle(b);return {pos:cs.position,shadow:cs.boxShadow,background:cs.background,
        border:cs.border,buttonWidth:b.getBoundingClientRect().width,buttonHeight:b.getBoundingClientRect().height};}''')
    print('Transparent button styling:',visuals)
    assert visuals['background'].startswith('rgba(0, 0, 0, 0)'), visuals
    assert visuals['pos'] != 'absolute'
    assert 'inset' in visuals['shadow'] and visuals['buttonHeight'] >= 36

    # Native opacity transition is measurable while a newly available arrow
    # fades in.  Fixed gutters must not change size during this transition.
    card.evaluate('''el => {
      const s=el.shadowRoot.querySelector('.timeline');
      s.scrollLeft=108; el._updateTimelineNavigation();
    }''')
    page.wait_for_timeout(85)
    fade_in = card.evaluate('''el => {
      const b=el.shadowRoot.querySelector('.timeline-arrow-left');
      const c=getComputedStyle(b);
      return {opacity:Number(c.opacity),visible:b.classList.contains('is-visible'),
        background:c.backgroundColor,disabled:b.disabled,aria:b.getAttribute('aria-hidden'),
        duration:c.transitionDuration,transform:c.transform};
    }''')
    assert fade_in['visible'] and not fade_in['disabled'] and fade_in['aria']=='false', fade_in
    assert 0 < fade_in['opacity'] < .84, fade_in
    assert '0.24s' in fade_in['duration'], fade_in
    assert fade_in['background']=='rgba(0, 0, 0, 0)',fade_in
    page.wait_for_timeout(300)
    fade_done = card.evaluate('''el => Number(getComputedStyle(el.shadowRoot.querySelector('.timeline-arrow-left')).opacity)''')
    assert fade_done >= .83,fade_done
    card.evaluate('''el => {
      const s=el.shadowRoot.querySelector('.timeline');
      s.scrollLeft=0; el._updateTimelineNavigation();
    }''')
    page.wait_for_timeout(85)
    fading_out = card.evaluate('''el => {
      const b=el.shadowRoot.querySelector('.timeline-arrow-left');
      const c=getComputedStyle(b);
      return {opacity:Number(c.opacity),visible:b.classList.contains('is-visible'),
        disabled:b.disabled,aria:b.getAttribute('aria-hidden')};
    }''')
    assert not fading_out['visible'] and fading_out['disabled'] and fading_out['aria']=='true', fading_out
    assert 0 < fading_out['opacity'] < .84, fading_out
    page.wait_for_timeout(270)
    faded_out = card.evaluate('''el => {
      const b=el.shadowRoot.querySelector('.timeline-arrow-left');
      return {opacity:Number(getComputedStyle(b).opacity),visibility:getComputedStyle(b).visibility,
        tabindex:b.tabIndex};
    }''')
    assert faded_out == {'opacity':0,'visibility':'hidden','tabindex':-1},faded_out

    # Arrow click scrolls, previous arrow appears, but neither scroller nor
    # side gutters shift layout position.
    originalBounds = card.locator('.timeline').bounding_box()
    card.locator('[data-timeline-nav="1"]').click()
    page.wait_for_timeout(500)
    moved = card.evaluate(metrics)
    newBounds = card.locator('.timeline').bounding_box()
    assert moved['offset']>70 and not moved['leftHidden']
    assert abs(originalBounds['x']-newBounds['x']) < 1
    assert moved['gutterLeft']['width'] == initial['gutterLeft']['width']
    assert moved['gutterRight']['width'] == initial['gutterRight']['width']

    # Move far enough that day 11 is already visible. Playwright would
    # otherwise scroll it into view itself before clicking (not a card bug).
    card.locator('[data-timeline-nav="1"]').click()
    page.wait_for_timeout(470)
    # Selecting a day beyond the initially visible seven must not replace the
    # scroller or jump it back to the start.
    before = card.evaluate('''el=>{el._qaTimeline=el.shadowRoot.querySelector('.timeline');
       return {left:el._qaTimeline.scrollLeft,writes:el._renderWrites};}''')
    card.locator('button[data-day]').nth(10).click()
    page.wait_for_timeout(90)
    selected = card.evaluate('''el=>({left:el.shadowRoot.querySelector('.timeline').scrollLeft,
      sameNode:el.shadowRoot.querySelector('.timeline')===el._qaTimeline,
      selected:el._selectedDate,writes:el._renderWrites,reset:!!el.shadowRoot.querySelector('[data-reset]')})''')
    assert selected['sameNode'] and selected['reset'] and selected['selected']
    assert selected['writes']==before['writes'] and abs(selected['left']-before['left'])<3,(before,selected)
    card.evaluate('el => el._render()')
    page.wait_for_timeout(70)
    assert abs(card.evaluate('el=>el.shadowRoot.querySelector(".timeline").scrollLeft')-selected['left'])<3
    card.screenshot(path=str(root / 'design/alpha15-timeline-after-scroll.png'))

    # End hides forward button but keeps both side slots (no sideways jump).
    card.evaluate('el=>{const t=el.shadowRoot.querySelector(".timeline");t.scrollLeft=t.scrollWidth;}')
    page.wait_for_timeout(120)
    end = card.evaluate(metrics)
    assert not end['leftHidden'] and end['rightHidden'] and end['gutterRight']['width']==30

    # When all six days fit, remove the reserved gutters and both arrows.
    card.evaluate('el=>el.setConfig({...el._config,timeline_days:6,timeline_visible_days:8})')
    page.wait_for_timeout(100)
    no_overflow = card.evaluate('''el=>({grid:getComputedStyle(el.shadowRoot.querySelector('.timeline-wrap')).gridTemplateColumns,
      nav:el.shadowRoot.querySelector('.timeline-wrap').classList.contains('has-overflow'),
      left:!el.shadowRoot.querySelector('.timeline-arrow-left').classList.contains('is-visible'),
      right:!el.shadowRoot.querySelector('.timeline-arrow-right').classList.contains('is-visible'),
      gutter:getComputedStyle(el.shadowRoot.querySelector('.timeline-nav-slot')).display})''')
    assert not no_overflow['nav'] and no_overflow['left'] and no_overflow['right']
    assert no_overflow['gutter']=='none',no_overflow

    # Resize the dashboard column: reserve gutters only while overflow exists.
    page.evaluate("document.querySelector('.grid').style.gridTemplateColumns='260px 1fr'")
    page.wait_for_timeout(190)
    narrow = card.evaluate("el=>({overflow:el.shadowRoot.querySelector('.timeline-wrap').classList.contains('has-overflow'),leftSlot:getComputedStyle(el.shadowRoot.querySelector('.timeline-nav-prev')).display,rightHidden:!el.shadowRoot.querySelector('.timeline-arrow-right').classList.contains('is-visible')})")
    assert narrow['overflow'] and narrow['leftSlot']!='none' and not narrow['rightHidden'],narrow
    page.evaluate("document.querySelector('.grid').style.gridTemplateColumns='450px 1fr'")
    page.wait_for_timeout(190)
    grown = card.evaluate("el=>({overflow:el.shadowRoot.querySelector('.timeline-wrap').classList.contains('has-overflow'),gutter:getComputedStyle(el.shadowRoot.querySelector('.timeline-nav-prev')).display})")
    assert not grown['overflow'] and grown['gutter']=='none',grown

    # Disabling navigation gives the previous full-width eight-day strip.
    card.evaluate('el=>el.setConfig({...el._config,timeline_days:14,timeline_show_arrows:false})')
    page.wait_for_timeout(100)
    assert card.locator('[data-timeline-nav]').count()==0
    assert card.locator('.timeline-nav-slot').count()==0
    assert card.evaluate('el=>getComputedStyle(el.shadowRoot.querySelector(".timeline")).scrollbarWidth')=='none'
    editor.locator('button[data-tab="display"]').click()
    assert editor.locator('input[data-path="timeline_show_arrows"]').count()==1
    assert editor.locator('[data-version]').inner_text()=='v0.1.0-alpha.15'
    editor.screenshot(path=str(root / 'design/alpha15-editor.png'))

    # Light theme does not paint an opaque button either.
    page.add_style_tag(content='''
       :root { --primary-text-color:#27313e; --secondary-text-color:#5b6472;
       --card-background-color:#fff; --divider-color:rgba(80,100,120,.25); }
       body { background:#f4f4f6; }
    ''')
    card.evaluate('el=>el.setConfig({...el._config,timeline_show_arrows:true})')
    page.wait_for_timeout(340)
    light = card.evaluate('''el => getComputedStyle(el.shadowRoot.querySelector('.timeline-arrow-right')).backgroundColor''')
    assert light=='rgba(0, 0, 0, 0)',light
    card.screenshot(path=str(root / 'design/alpha15-light.png'))
    # Reduced motion must not leave the arrows mid-animation.
    page.emulate_media(reduced_motion='reduce')
    reduced = card.evaluate('''el=>{
      const b=el.shadowRoot.querySelector('.timeline-arrow-right');
      return {duration:getComputedStyle(b).transitionDuration,transform:getComputedStyle(b).transform};
    }''')
    assert reduced['duration']=='0s' and reduced['transform']=='none',reduced
    page.emulate_media(reduced_motion='no-preference')

    # Touch test. Must preserve native gestures and avoid dashboard page overflow.
    mobile = browser.new_context(viewport={'width':390,'height':844}, device_scale_factor=1, has_touch=True)
    mp = mobile.new_page();mp.on('pageerror',lambda e: errors.append(str(e)))
    mp.set_content(html,wait_until='load')
    mc=mp.locator('#card')
    mp.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length > 8")
    mc.evaluate('''el=>el.setConfig({...el._config,timeline_show_arrows:true,timeline_days:14,
      timeline_visible_days:8,show_agenda_title:false,show_waste_title:false,
      show_timeline_title:false,max_waste:2})''')
    mp.wait_for_timeout(140)
    t=mc.locator('.timeline');t.scroll_into_view_if_needed();rect=t.bounding_box()
    x=round(rect['x']+min(210,rect['width']*.75));y=round(rect['y']+rect['height']*.5)
    cdp=mobile.new_cdp_session(mp)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    for i in range(1,11):
        cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x-22*i,'y':y}]})
        mp.wait_for_timeout(12)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    mp.wait_for_timeout(320)
    touch=mc.evaluate('''el=>({scrollLeft:el.shadowRoot.querySelector('.timeline').scrollLeft,
      selected:el._selectedDate,prevHidden:!el.shadowRoot.querySelector('.timeline-arrow-left').classList.contains('is-visible'),
      overflow:document.documentElement.scrollWidth>document.documentElement.clientWidth})''')
    assert touch['scrollLeft']>40 and touch['selected']=='' and not touch['prevHidden'] and not touch['overflow'],touch
    mc.screenshot(path=str(root / 'design/alpha15-mobile.png'))
    assert not errors,errors
    print('All alpha.15 Chromium checks PASS. Touch:',touch)
    browser.close()
