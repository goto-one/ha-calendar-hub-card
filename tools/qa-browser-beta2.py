"""Offline visual-editor regression QA for v0.1.0-beta.2."""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = (root / 'demo/index.html').read_text(encoding='utf-8')
js = (root / 'dist/ha-calendar-hub-card.js').read_text(encoding='utf-8')
html = html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>' + js + '</script>')
(root / 'design').mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page = browser.new_page(viewport={'width': 1190, 'height': 1040}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(html, wait_until='load')
    card = page.locator('#card')
    editor = page.locator('#editor')
    page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.event-date')?.length > 0")
    card.evaluate('''el=>el.setConfig({...el._config, theme_mode:'dark',theme_surface:'auto',
       background_color:'#000000',background_opacity:0,show_agenda_title:true,show_waste_title:true,
       show_timeline_title:true,border_radius:14})''')
    editor.locator('button[data-tab="design"]').click()
    assert editor.locator('[data-version]').inner_text() == 'v0.1.0-beta.2'
    assert editor.locator('select[data-path="theme_mode"]').count() == 1
    assert editor.locator('input[data-path="shadow_x"]').count() == 0
    assert editor.locator('input[data-path="border_radius"]').count() == 1
    editor.screenshot(path=str(root / 'design/beta2-editor-simple.png'))
    assert editor.locator('button[data-action="toggle-advanced"]').get_attribute('aria-pressed') == 'false'
    initial = editor.evaluate('el=>JSON.stringify(el._config)')
    editor.locator('button[data-action="toggle-advanced"]').click()
    assert editor.evaluate('el=>JSON.stringify(el._config)') == initial
    assert editor.locator('input[data-path="shadow_x"]').count() == 1
    assert editor.locator('select[data-path="waste_border_mode"]').count() == 1
    editor.screenshot(path=str(root / 'design/beta2-editor-advanced.png'))
    editor.locator('button[data-action="toggle-advanced"]').click()
    assert editor.locator('input[data-path="shadow_x"]').count() == 0
    assert editor.evaluate('el=>JSON.stringify(el._config)') == initial

    editor.locator('select[data-path="theme_mode"]').select_option('dark')
    card.screenshot(path=str(root / 'design/beta2-dark.png'))
    editor.locator('select[data-path="theme_mode"]').select_option('light')
    # The demo host must also use the light backdrop, not only the card palette.
    page.evaluate("document.body.classList.add('light')")
    card.screenshot(path=str(root / 'design/beta2-light.png'))
    assert card.evaluate('el=>getComputedStyle(el.shadowRoot.querySelector("ha-card")).backgroundColor') == 'rgba(0, 0, 0, 0)'
    editor.locator('select[data-path="theme_mode"]').select_option('auto')
    editor.locator('button[data-tab="layout"]').click()
    assert editor.locator('input[data-path="waste_image_scale"]').count() == 1
    assert editor.locator('input[data-path="event_meta_size"]').count() == 0
    editor.locator('button[data-action="toggle-advanced"]').click()
    assert editor.locator('input[data-path="event_meta_size"]').count() == 1
    editor.locator('button[data-tab="display"]').click()
    assert editor.locator('input[data-path="show_event_accents"]').count() == 1
    editor.locator('button[data-tab="calendars"]').click()
    assert editor.locator('button[data-action="add-calendar"]').count() == 1

    timeline = card.locator('.timeline')
    timeline.evaluate('el=>el.scrollLeft=el.scrollWidth')
    page.wait_for_timeout(200)
    start = timeline.evaluate('el=>el.scrollLeft')
    assert start > 10
    before_node = card.evaluate('el=>{el._qaTimeline=el.shadowRoot.querySelector(".timeline");return el._qaTimeline.scrollLeft}')
    card.locator('[data-day]').nth(10).click()
    page.wait_for_timeout(50)
    state = card.evaluate('''el=>({same:el._qaTimeline===el.shadowRoot.querySelector('.timeline'),
                  position:el.shadowRoot.querySelector('.timeline').scrollLeft})''')
    assert state['same'] and abs(state['position']-before_node)<4,(before_node,state)

    mobile = browser.new_page(viewport={'width':390,'height':920},is_mobile=True,has_touch=True)
    mobile.on('pageerror',lambda e: errors.append('mobile: '+str(e)))
    mobile.set_content(html,wait_until='load')
    mobile.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length==14")
    assert mobile.evaluate('document.documentElement.scrollWidth <= window.innerWidth+3')
    mobile.locator('#card').screenshot(path=str(root/'design/beta2-mobile.png'))
    assert not errors,errors
    print('Beta 2 Chromium QA passed: simple/advanced editor, theme, backward-compatible config, timeline, mobile')
    browser.close()
