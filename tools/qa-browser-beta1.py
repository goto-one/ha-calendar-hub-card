"""Offline Chromium QA for beta.1: date separator, dropdown and regressions."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = (root / 'demo/index.html').read_text(encoding='utf-8')
js = (root / 'dist/ha-calendar-hub-card.js').read_text(encoding='utf-8')
html = html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>' + js + '</script>')
(root / 'design').mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page = browser.new_page(viewport={'width': 1190,'height':1000}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(html,wait_until='load')
    page.evaluate("document.querySelector('.grid').style.gridTemplateColumns='470px 1fr'")
    page.add_style_tag(content='''
      body {background:linear-gradient(120deg,#140a34,#47173f 90%)}
      :root {--primary-text-color:#f2effa;--secondary-text-color:#bcaacb;--primary-color:#a88dda;--divider-color:#897c92}
    ''')
    page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.event-date')?.length > 0")
    card, editor = page.locator('#card'), page.locator('#editor')
    card.evaluate('''el=>el.setConfig({...el._config,theme_mode:'dark',theme_surface:'auto',
      background:'transparent',background_color:'#000000',background_opacity:0,
      show_shadow:true,border_width:0,border_radius:14,show_agenda_title:false,
      show_waste_title:false,show_timeline_title:false,waste_show_label:false,
      waste_show_date:false,waste_image_scale:115,timeline_visible_days:8})''')

    def date_metrics():
        return card.evaluate('''el=>{const sh=el.shadowRoot, n=sh.querySelector('.event-date');
          const s=getComputedStyle(n),p=getComputedStyle(n,'::after');return {
          cls:sh.querySelector('ha-card').className,
          border:s.borderTopWidth,background:s.backgroundColor,
          pseudoHeight:p.height,pseudoWidth:p.width,pseudoDisplay:p.display,
          rowHeight:sh.querySelector('.event-line').getBoundingClientRect().height,
          shadow:getComputedStyle(sh.querySelector('ha-card')).boxShadow}}
        ''')

    page.wait_for_timeout(120)
    separator = date_metrics()
    print('Separator:',separator)
    assert 'agenda-date-separator' in separator['cls']
    assert separator['border'] == '0px'
    assert separator['background'] == 'rgba(0, 0, 0, 0)'
    assert separator['pseudoWidth'] == '1px'
    assert separator['pseudoHeight'] == '28px'
    assert separator['rowHeight'] >= 52
    assert separator['shadow'] == 'rgb(0, 0, 0) 0px 0px 5px 0px'
    card.screenshot(path=str(root / 'design/beta1-agenda-separator.png'))

    card.evaluate('el=>el.setConfig({...el._config,agenda_date_style:"boxed"})')
    page.wait_for_timeout(60)
    boxed = date_metrics()
    print('Boxed:',boxed)
    assert 'agenda-date-boxed' in boxed['cls']
    assert boxed['border'] == '1px'
    assert boxed['pseudoDisplay'] == 'none'
    assert boxed['rowHeight'] == separator['rowHeight']
    card.screenshot(path=str(root / 'design/beta1-agenda-boxed-option.png'))
    card.evaluate('el=>el.setConfig({...el._config,agenda_date_style:"separator"})')

    # Confirm the real HTML select, not large buttons, controls the live card.
    editor.locator('button[data-tab="design"]').click()
    assert editor.locator('[data-version]').inner_text() == 'v0.1.0-beta.1'
    select = editor.locator('select[data-path="theme_mode"]')
    assert select.count() == 1
    assert editor.locator('button[data-theme]').count() == 0
    assert select.locator('option').count() == 3
    select.select_option('light')
    assert card.evaluate('el=>el._config.theme_mode') == 'light'
    assert 'hub-light' in card.evaluate("el=>el.shadowRoot.querySelector('ha-card').className")
    select = editor.locator('select[data-path="theme_mode"]')
    select.select_option('dark')
    assert card.evaluate('el=>el._config.theme_mode') == 'dark'
    assert 'hub-dark' in card.evaluate("el=>el.shadowRoot.querySelector('ha-card').className")
    editor.screenshot(path=str(root / 'design/beta1-editor-theme-dropdown.png'))
    editor.locator('select[data-path="theme_mode"]').select_option('auto')
    assert card.evaluate('el=>el._config.theme_mode') == 'auto'
    assert card.evaluate("el=>getComputedStyle(el.shadowRoot.querySelector('ha-card')).backgroundColor") == 'rgba(0, 0, 0, 0)'

    editor.locator('button[data-tab="layout"]').click()
    group = editor.locator('details[data-group="layout-agenda"]')
    if group.get_attribute('open') is None:
        group.locator('summary').click()
    chooser = editor.locator('select[data-path="agenda_date_style"]')
    assert chooser.count() == 1
    chooser.select_option('boxed')
    assert card.evaluate('el=>el._config.agenda_date_style') == 'boxed'
    chooser = editor.locator('select[data-path="agenda_date_style"]')
    chooser.select_option('separator')
    assert card.evaluate('el=>el._config.agenda_date_style') == 'separator'
    assert editor.locator('[data-version]').inner_text() == 'v0.1.0-beta.1'
    editor.screenshot(path=str(root / 'design/beta1-editor-agenda-layout.png'))

    # Timeline scrolling and selection must not replace the scroll container.
    card.evaluate("el=>{let t=el.shadowRoot.querySelector('.timeline');t.scrollLeft=t.scrollWidth;el._qaScroller=t}")
    page.wait_for_timeout(150)
    before = card.evaluate('el=>el._qaScroller.scrollLeft')
    assert before > 0
    card.locator('[data-day]').nth(10).click()
    page.wait_for_timeout(80)
    after = card.evaluate("el=>({scroll:el.shadowRoot.querySelector('.timeline').scrollLeft,same:el.shadowRoot.querySelector('.timeline')===el._qaScroller})")
    assert after['same'] and abs(after['scroll']-before)<4,(before,after)

    # Compact and comfortable date fields use the same separator convention.
    for density in ('compact','comfortable'):
        card.evaluate('(el,d)=>el.setConfig({...el._config,agenda_density:d})',density)
        stats = date_metrics()
        assert stats['border']=='0px' and stats['pseudoDisplay']!='none',(density,stats)

    # Mobile: no full-page horizontal overflow.
    mobile = browser.new_page(viewport={'width':390,'height':920},is_mobile=True,has_touch=True)
    mobile.on('pageerror',lambda e: errors.append('mobile: '+str(e)))
    mobile.set_content(html,wait_until='load')
    mobile.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length==14")
    assert mobile.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3')
    mobile.locator('#card').screenshot(path=str(root / 'design/beta1-mobile.png'))
    assert not errors,errors
    print('Beta 1 Chromium QA passed: separator, legacy date style, dropdown, theme palette, scroll stability, mobile')
    browser.close()
