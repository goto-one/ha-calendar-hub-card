"""Chromium QA: responsive timeline geometry, legacy config and stable scrolling."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = (root / 'demo/index.html').read_text(encoding='utf-8')
js = (root / 'dist/ha-calendar-hub-card.js').read_text(encoding='utf-8')
html = html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>' + js + '</script>')
(root / 'design').mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page = browser.new_page(viewport={'width': 1536,'height':1000}, device_scale_factor=1)
    errors=[]
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(html,wait_until='load')
    page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day').length===14")
    card=page.locator('#card')
    editor=page.locator('#editor')
    page.evaluate("document.querySelector('.grid').style.display='block'")
    editor.locator('button[data-tab="layout"]').click()
    assert editor.locator('input[data-path="timeline_days"]').count()==1
    assert editor.locator('input[data-path="timeline_visible_days"]').count()==0
    assert editor.locator('[data-version]').inner_text()=='v0.2.0'
    assert editor.evaluate('el=>el.shadowRoot.innerHTML.includes("Sichtbare Tage werden automatisch")')
    card.evaluate("el=>el.setConfig({...el._config, timeline_days:14, timeline_visible_days:99, timeline_show_arrows:true})")
    assert card.evaluate("el=>el._config.timeline_visible_days===undefined")

    records=[]
    for days in (3,7,14,60):
        card.evaluate('(el,n)=>el.setConfig({...el._config,timeline_days:n})',days)
        for width in (280,320,360,390,450,470,540,750,1000):
            card.evaluate('(el,w)=>el.style.width=`${w}px`',width)
            page.wait_for_timeout(70)
            m=card.evaluate('''el=>{
              const wrap=el.shadowRoot.querySelector('.timeline-wrap');
              const t=el.shadowRoot.querySelector('.timeline');
              t.scrollLeft=0;
              const r=t.getBoundingClientRect();
              const days=Array.from(t.querySelectorAll('.day'));
              const boxes=days.map(x=>x.getBoundingClientRect());
              return {
                wrapWidth:wrap.getBoundingClientRect().width,
                viewport:t.clientWidth,
                tiles:days.length,
                cellWidth:boxes[0].width,cellHeight:boxes[0].height,
                visible:boxes.filter(b=>b.left>=r.left-1&&b.right<=r.right+0.4).length,
                cut:boxes.filter(b=>b.left<r.right-0.4&&b.right>r.right+0.4).length,
                scrollbar:t.scrollWidth-t.clientWidth,
                arrows:wrap.classList.contains('has-overflow'),
                navVisible:wrap.querySelector('.timeline-arrow-right')?.classList.contains('is-visible'),
                actualWidth:r.width, right:boxes[boxes.length-1].right,
              };
            }''')
            if m['cellWidth']<43.9 or m['cellWidth']>60.1:
                raise AssertionError(('tile outside readable range',days,width,m))
            if abs(m['cellWidth']-m['cellHeight'])>1.5:
                raise AssertionError(('not square',days,width,m))
            if m['cut']>0:
                raise AssertionError(('clipped day tile',days,width,m))
            if m['visible']<1 or m['visible']>days:
                raise AssertionError(('wrong tile count',days,width,m))
            if m['arrows'] and not m['navVisible']:
                raise AssertionError(('missing next arrow',days,width,m))
            if days<=m['visible'] and m['arrows']:
                raise AssertionError(('unnecessary navigation gutters',days,width,m))
            records.append((days,width,m['visible'],round(m['cellWidth'],1),m['arrows']))

    # Selecting a day after scrolling must retain the same DOM scroller and offset.
    card.evaluate('(el)=>{el.style.width="450px";el.setConfig({...el._config,timeline_days:60,timeline_show_arrows:true});}')
    page.wait_for_timeout(100)
    card.locator('.timeline').evaluate('(el)=>el.scrollLeft=el.scrollWidth')
    page.wait_for_timeout(120)
    before=card.evaluate('''el=>{el._qaNode=el.shadowRoot.querySelector('.timeline');return el._qaNode.scrollLeft}''')
    assert before>100
    card.locator('[data-day]').last.click()
    page.wait_for_timeout(80)
    after=card.evaluate('''el=>({same:el._qaNode===el.shadowRoot.querySelector('.timeline'),left:el._qaNode.scrollLeft})''')
    assert after['same'] and abs(after['left']-before)<3,(before,after)
    card.evaluate('el=>el.setConfig({...el._config,timeline_days:14,timeline_show_arrows:false})')
    page.wait_for_timeout(80)
    assert card.locator('[data-timeline-nav]').count()==0
    card.evaluate('el=>el.setConfig({...el._config,timeline_show_arrows:true})')
    page.wait_for_timeout(100)
    card.screenshot(path=str(root/'design/timeline-responsive-desktop.png'))
    editor.screenshot(path=str(root/'design/editor-auto-timeline.png'))

    # Mobile must fit day squares, retain native touch swipe and not cause body overflow.
    mobile=browser.new_page(viewport={'width':390,'height':860},is_mobile=True,has_touch=True)
    mobile.on('pageerror',lambda e: errors.append('mobile '+str(e)))
    mobile.set_content(html,wait_until='load')
    mobile.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day').length===14")
    mobile.wait_for_timeout(80)
    assert mobile.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3')
    mb=mobile.locator('#card').evaluate('''el=>{
      const tl=el.shadowRoot.querySelector('.timeline');
      const t=tl.querySelector('.day').getBoundingClientRect();
      return {dayWidth:t.width,dayHeight:t.height, viewport:tl.clientWidth}
    }''')
    assert mb['dayWidth']>=44 and abs(mb['dayWidth']-mb['dayHeight'])<1.5,mb
    mobile.locator('#card').screenshot(path=str(root/'design/timeline-responsive-mobile.png'))
    assert not errors,errors
    print('Chromium v0.2.0 layout QA passed for all 36 size/range combinations')
    print('days, card width, fully visible, square size, nav')
    for r in records:
        print(*r)
    print('day selection preserved scroll, legacy key ignored, no clipped tiles, mobile layout passed')
    browser.close()
