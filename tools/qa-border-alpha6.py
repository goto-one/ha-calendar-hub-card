"""Offline visual smoke test for transparent card border and shadow (Chromium).

Does not pretend to validate a live Home Assistant dashboard.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = (root / 'demo/index.html').read_text(encoding='utf-8')
js = (root / 'dist/ha-calendar-hub-card.js').read_text(encoding='utf-8')
html = html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>' + js + '</script>')
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width': 1150, 'height': 850}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(html, wait_until='load')
    page.evaluate("document.querySelector('#editor')._tab='design';document.querySelector('#editor')._render();")
    shadow_selector = page.locator('ha-calendar-hub-card-editor').locator('select[data-path="card_shadow_mode"]')
    shadow_selector.select_option('none')
    assert page.evaluate('getComputedStyle(document.querySelector("#card").shadowRoot.querySelector("ha-card")).boxShadow') == 'none'
    shadow_selector.select_option('soft')
    assert page.evaluate('getComputedStyle(document.querySelector("#card").shadowRoot.querySelector("ha-card")).boxShadow') != 'none'
    page.evaluate('''() => {
      document.body.style.background = 'radial-gradient(circle at 90% 15%,#4c174c 0%,transparent 55%),radial-gradient(circle at 10% 70%,#150843 0%,transparent 55%),#170c38';
      document.documentElement.style.setProperty('--ha-card-border-color', 'transparent');
      document.documentElement.style.setProperty('--ha-card-box-shadow', 'none');
      document.querySelector('.top').style.display = 'none';
      document.querySelector('.editorbox').style.display = 'none';
      const grid = document.querySelector('.grid'); grid.style.display='block'; grid.style.maxWidth='540px';
      const card = document.querySelector('#card');
      const config = structuredClone(card._config);
      Object.assign(config, {
        background: 'transparent', surface_style: 'transparent', radius: 14,
        card_border_mode: 'theme', card_border_width: 1, card_shadow_mode: 'soft',
        max_events: 3, max_waste: 2, waste_next_per_type: true,
        show_agenda_title: false, show_waste_title: false, show_timeline_title: false,
        waste_show_label: false, waste_show_date: false, waste_show_countdown: true,
        waste_image_scale: 80
      });
      card.setConfig(config);
    }''')
    page.wait_for_timeout(300)
    result=page.evaluate('''() => {
      const card = document.querySelector('#card');
      const el = card.shadowRoot.querySelector('ha-card');
      const css = getComputedStyle(el);
      const ed = document.querySelector('#editor'); ed._tab='design'; ed._render();
      return {color:css.borderTopColor, width:css.borderTopWidth, background:css.backgroundColor,
        boxShadow:css.boxShadow, radius:css.borderRadius,
        editorShadowControl:ed.shadowRoot.innerHTML.includes('data-path="card_shadow_mode"')};
    }''')
    print('theme, transparent variable:',result)
    assert result['width'] == '1px', result
    assert result['boxShadow'] != 'none', result
    assert result['editorShadowControl'], result
    page.locator('#card').screenshot(path=str(root / 'design/alpha6-visible-frame-dark.png'))
    page.evaluate('''() => {
      const card=document.querySelector('#card'); const config=structuredClone(card._config);
      Object.assign(config, { card_border_mode:'custom', card_border_color:'#858b96',card_border_width:2,card_shadow_mode:'none' });
      card.setConfig(config);
    }''')
    noShadow=page.evaluate('''() => {
      const css=getComputedStyle(document.querySelector('#card').shadowRoot.querySelector('ha-card'));
      return {shadow:css.boxShadow,color:css.borderTopColor,width:css.borderTopWidth};
    }''')
    print('custom no shadow:',noShadow)
    assert noShadow['shadow']=='none', noShadow
    assert noShadow['width']=='2px', noShadow
    assert noShadow['color']=='rgb(133, 139, 150)',noShadow
    page.locator('#card').screenshot(path=str(root / 'design/alpha6-custom-frame-no-shadow.png'))
    assert not errors, errors
    print('browser: PASS')
    browser.close()
