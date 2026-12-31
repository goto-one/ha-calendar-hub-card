"""Alpha.16 offline Chromium QA: complete light/dark palettes and grouped editor.

Uses the actual single-file HACS JavaScript bundle with fixture HA calendars.
No external network calls. Requires local Chromium + Playwright for this QA script.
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
    page = browser.new_page(viewport={'width': 1290, 'height': 1130}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(html, wait_until='load')
    page.evaluate("document.querySelector('.grid').style.gridTemplateColumns='470px 1fr'")
    page.add_style_tag(content='''
       :root {--primary-text-color:#eee9f5;--secondary-text-color:#b6a4c5;--divider-color:rgba(197,166,216,.27);--primary-color:#a784df;--card-background-color:#211533}
       body { background:linear-gradient(125deg,#14093a,#3a1045 60%,#52243f); }
       ha-calendar-hub-card {display:block}
    ''')
    page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length === 14")
    card = page.locator('#card')
    editor = page.locator('#editor')
    # Reuse the user's presentation: hidden headings, transparent tiles, bins.
    card.evaluate('''el=>el.setConfig({...el._config,show_agenda_title:false,show_waste_title:false,
      show_timeline_title:false,waste_show_label:false,waste_show_date:false,
      waste_image_scale:115, max_waste:2, timeline_visible_days:8,
      border_width:0,border_radius:14,show_shadow:true,
      background:'transparent',surface_style:'transparent'})''')
    page.wait_for_timeout(140)

    js_metrics = '''el=>{
      const sh=el.shadowRoot, c=sh.querySelector('ha-card'), t=sh.querySelector('.timeline');
      const s=getComputedStyle(c), day=getComputedStyle(sh.querySelector('.day'));
      return {className:c.className,background:s.backgroundColor,text:s.color,
        shadow:s.boxShadow,divider:s.getPropertyValue('--divider-color').trim(),
        accent:s.getPropertyValue('--primary-color').trim(),
        titleSize:getComputedStyle(sh.querySelector('.event-name')).fontSize,
        daySize:day.width,offset:t.scrollLeft,
        gutters:sh.querySelector('.timeline-wrap').classList.contains('has-overflow')};
    }'''
    current = card.evaluate(js_metrics)
    print('AUTO legacy:', current)
    assert 'hub-auto' in current['className'],current
    assert '0, 0, 0, 0' in current['background'],current
    assert '0px 0px 5px' in current['shadow'],current
    card.screenshot(path=str(root / 'design/alpha16-auto-purple.png'))

    card.evaluate("el=>el.setConfig({...el._config,theme_mode:'light'})")
    page.wait_for_timeout(160)
    light = card.evaluate(js_metrics)
    print('LIGHT:', light)
    assert 'hub-light' in light['className'],light
    assert '248, 250, 254' in light['background'],light
    assert light['text']=='rgb(34, 48, 71)',light
    assert 'rgba' in light['divider'] and '63, 83, 116' in light['divider'], light
    card.screenshot(path=str(root / 'design/alpha16-light.png'))

    card.evaluate("el=>el.setConfig({...el._config,theme_mode:'dark'})")
    page.wait_for_timeout(150)
    dark = card.evaluate(js_metrics)
    print('DARK:',dark)
    assert 'hub-dark' in dark['className'],dark
    assert '17, 24, 42' in dark['background'],dark
    assert dark['text']=='rgb(237, 242, 251)',dark
    card.screenshot(path=str(root / 'design/alpha16-dark.png'))

    # Independent customization and numeric layout controls really change CSS.
    card.evaluate("el=>el.setConfig({...el._config,theme_mode:'light',use_custom_colors:true,theme_accent_color:'#d22694',theme_text_color:'#28396e',theme_divider_color:'#b65389',card_padding:20,event_title_size:17,timeline_number_size:19,day_radius:13,theme_surface:'solid'})")
    page.wait_for_timeout(110)
    custom = card.evaluate('''el=>{const sh=el.shadowRoot, c=sh.querySelector('ha-card'),s=getComputedStyle(c);return {
      bg:s.backgroundColor,txt:s.color,accent:s.getPropertyValue('--primary-color').trim(),
      pad:s.paddingTop, title:getComputedStyle(sh.querySelector('.event-name')).fontSize,
      dayNum:getComputedStyle(sh.querySelector('.day-num')).fontSize,
      dayRadius:getComputedStyle(sh.querySelector('.day')).borderRadius};}''')
    print('CUSTOM:',custom)
    assert custom['bg']=='rgb(248, 250, 255)',custom
    assert custom['txt']=='rgb(40, 57, 110)',custom
    assert custom['accent']=='#d22694',custom
    assert custom['pad']=='20px',custom
    assert custom['title']=='17px',custom
    assert custom['dayRadius']=='13px',custom
    card.screenshot(path=str(root / 'design/alpha16-custom.png'))

    # Editor controls are client-side and fire the config-changed event.
    editor.locator('button[data-tab="design"]').click()
    assert editor.locator('button[data-theme="auto"]').count()==1
    assert editor.locator('[data-version]').inner_text()=='v0.1.0-alpha.16'
    editor.locator('button[data-theme="light"]').click()
    assert card.evaluate('el=>el._config.theme_mode')=='light'
    assert editor.locator('button[data-theme="light"]').get_attribute('aria-pressed')=='true'
    assert editor.locator('button[data-theme="dark"]').count()==1
    editor.screenshot(path=str(root / 'design/alpha16-editor-theme.png'))
    # Enabling custom colors must initialize from the currently visible light
    # preset, not retain dark defaults (which would break contrast).
    editor.locator('details[data-group="design-colors"] summary').click()
    editor.locator('input[data-path="use_custom_colors"]').check()
    page.wait_for_timeout(95)
    palette_values = editor.evaluate('el=>({text:el._config.theme_text_color,accent:el._config.theme_accent_color,custom:el._config.use_custom_colors})')
    assert palette_values == {'text':'#223047','accent':'#3578c9','custom':True},palette_values
    assert editor.locator('details[data-group="design-colors"]').get_attribute('open') is not None
    editor.locator('button[data-tab="layout"]').click()
    assert editor.locator('[data-version]').inner_text()=='v0.1.0-alpha.16'
    assert editor.locator('[data-group="layout-timeline"] input[data-path="timeline_number_size"]').count()==1
    editor.screenshot(path=str(root / 'design/alpha16-editor-layout.png'))
    editor.locator('button[data-tab="waste"]').click()
    assert editor.locator('details[data-group^="waste-"]').count()==6
    editor.screenshot(path=str(root / 'design/alpha16-editor-waste.png'))
    editor.locator('button[data-tab="calendars"]').click()
    assert editor.locator('details[data-group^="calendar-"]').count()>=5
    editor.locator('button[data-tab="display"]').click()
    assert editor.locator('[data-version]').inner_text()=='v0.1.0-alpha.16'

    # Auto reacts to actual hass theme changes without changing YAML.
    card.evaluate('''el=>{el.setConfig({...el._config,theme_mode:'auto',theme_surface:'glass',use_custom_colors:false});
      el.hass={...el.hass,themes:{darkMode:true}};}''')
    page.wait_for_timeout(80)
    auto_dark = card.evaluate(js_metrics)
    card.evaluate('el=>{el.hass={...el.hass,themes:{darkMode:false}};}')
    page.wait_for_timeout(120)
    auto_light = card.evaluate(js_metrics)
    print('AUTO dynamic bg:',auto_dark['background'],auto_light['background'])
    assert '17, 24, 42' in auto_dark['background']
    assert '248, 250, 254' in auto_light['background']

    # Source alpha.15: arrows, scroll position and day click are unchanged.
    card.evaluate("el=>el.setConfig({...el._config,theme_mode:'dark',theme_surface:'auto'})")
    page.wait_for_timeout(140)
    card.evaluate("el=>el.shadowRoot.querySelector('.timeline').scrollLeft=9999")
    page.wait_for_timeout(110)
    scroll_before = card.evaluate('''el=>{el._qaTimeline=el.shadowRoot.querySelector('.timeline');return el._qaTimeline.scrollLeft;}''')
    assert scroll_before > 100, scroll_before
    card.locator('[data-day]').nth(10).click()
    page.wait_for_timeout(60)
    scroll_after = card.evaluate('''el=>({scroll:el.shadowRoot.querySelector('.timeline').scrollLeft,
      same:el.shadowRoot.querySelector('.timeline')===el._qaTimeline})''')
    assert scroll_after['same'] and abs(scroll_after['scroll']-scroll_before)<4,(scroll_before,scroll_after)

    mobile = browser.new_page(viewport={'width': 390, 'height': 950}, device_scale_factor=1, is_mobile=True, has_touch=True)
    mobile.on('pageerror',lambda e: errors.append('mobile: '+str(e)))
    mobile.set_content(html, wait_until='load')
    mobile.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.day')?.length === 14")
    mobile.locator('#card').evaluate("el=>el.setConfig({...el._config,theme_mode:'light',theme_surface:'auto'})")
    mobile.wait_for_timeout(120)
    width = mobile.evaluate('''()=>({viewport:innerWidth,scroll:document.documentElement.scrollWidth})''')
    assert width['scroll'] <= width['viewport'] + 1,width
    mobile.locator('#card').screenshot(path=str(root / 'design/alpha16-mobile-light.png'))
    assert not errors,errors
    print('Alpha 16 Chromium theme/editor/mobile/scroll checks passed. Browser errors:',errors)
    browser.close()
