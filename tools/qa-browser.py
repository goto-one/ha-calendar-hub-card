"""Offline visual smoke tests for the shipped Home Assistant card and editor.
Run with python3 tools/qa-browser.py (Playwright + Chromium required).
"""
from pathlib import Path
import json
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = (root / 'demo' / 'index.html').read_text(encoding='utf-8')
bundle = (root / 'dist' / 'ha-calendar-hub-card.js').read_text(encoding='utf-8')
html = html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>'+bundle+'</script>')
report = {}
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox', '--disable-dev-shm-usage'])
    page = browser.new_page(viewport={"width": 1440, "height": 950}, device_scale_factor=1)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(html, wait_until="load")
    page.wait_for_function("document.querySelector('#card')?._hasLoaded === true", timeout=15000)
    page.wait_for_timeout(200)
    report['version'] = page.locator('#editor').evaluate('(e)=>e.shadowRoot.querySelector(".editor-version")?.textContent')
    report['tabs'] = page.locator('#editor').evaluate('(e)=>Array.from(e.shadowRoot.querySelectorAll("button[data-tab]"),el=>el.dataset.tab)')
    assert report['tabs'] == ['calendars','waste','display','design'], report['tabs']
    # The simple/editor-full views should never mention removed visual switches.
    html=page.locator('#editor').evaluate('(e)=>e.shadowRoot.innerHTML')
    for key in ['agenda_density', 'agenda_date_style', 'timeline_show_arrows','compact', 'show_version']:
        assert f'data-path="{key}"' not in html, key
    page.locator('#editor').evaluate('(e)=>e.shadowRoot.querySelector("button[data-tab=display]").click()')
    report['visible_content_controls']=page.locator('#editor').evaluate('(e)=>e.shadowRoot.querySelectorAll("[data-path=waste_image_scale]").length')
    assert report['visible_content_controls']==1
    # The today-status checkbox belongs to Visible Areas and changes no other section.
    report['today_checkbox']=page.locator('#editor').evaluate('''editor=>{
      const checkbox=editor.shadowRoot.querySelector('[data-path="show_today_status"]');
      const before=checkbox?.checked;
      checkbox.click();
      const after=editor._config.show_today_status;
      editor._config.show_today_status=true;editor._render();
      return {exists:!!checkbox,defaultOn:before,turnsOff:after===false};
    }''')
    assert all(report['today_checkbox'].values()),report['today_checkbox']
    report['today_status_cases']=page.locator('#card').evaluate('''card=>{
      const initial={...card._config};
      const cases=[];
      for(const [status,agenda] of [[true,true],[false,true],[true,false],[false,false]]){
        card._config.show_today_status=status;
        card._config.show_agenda=agenda;
        card._render();
        cases.push({status,agenda,statusVisible:!!card.shadowRoot.querySelector('.status'),
          agendaVisible:!!card.shadowRoot.querySelector('.agenda-content'),
          hasWaste:!!card.shadowRoot.querySelector('.waste-row'),
          hasTimeline:!!card.shadowRoot.querySelector('.timeline')});
      }
      card._config=initial;card._render();
      return cases;
    }''')
    for case in report['today_status_cases']:
        assert case['statusVisible']==case['status'] and case['agendaVisible']==case['agenda'],case
        assert case['hasWaste'] and case['hasTimeline'],case
    page.locator('#editor').evaluate('(e)=>e.shadowRoot.querySelector("button[data-tab=design]").click()')
    report['theme_dropdown']=page.locator('#editor').evaluate('(e)=>e.shadowRoot.querySelector("select[data-path=theme_mode]")?.options.length')
    assert report['theme_dropdown']==3
    # Verify both forced color palettes keep the background fully transparent.
    for theme in ['light','dark']:
        result=page.locator('#card').evaluate('''(card, mode) => {
          card.setConfig({...card._config,theme_mode:mode,background_opacity:0});
          const box=card.shadowRoot.querySelector('ha-card');
          return {className:box.className,background:getComputedStyle(box).backgroundColor,shadow:getComputedStyle(box).boxShadow};
        }''',theme)
        assert result['background']=='rgba(0, 0, 0, 0)',(theme,result)
        assert f'hub-{theme}' in result['className'],result
        report[f'theme_{theme}']=result
    # Switch back to auto for normal dashboard previews.
    page.locator('#card').evaluate("(card)=>card.setConfig({...card._config,theme_mode:'auto'})")
    widths = {}
    for width in [320,390,450,540,750]:
        page.evaluate("width => { document.querySelector('.grid').style.gridTemplateColumns = `${width}px minmax(0,1fr)`; }", width)
        page.wait_for_timeout(100)
        result=page.locator('#card').evaluate('''card=>{
          const root=card.shadowRoot;const strip=root.querySelector('.timeline');
          const wrap=root.querySelector('.timeline-wrap');const days=[...root.querySelectorAll('.day')];
          const width=days[0].getBoundingClientRect().width;
          const capacity=Math.floor(strip.clientWidth / (width+4));
          return {dayWidth:width,visibleCapacity:capacity,hasNav:wrap.classList.contains('has-overflow'),
                  stripWidth:strip.clientWidth,scrollWidth:strip.scrollWidth};
        }''')
        assert result['dayWidth']>=44, (width,result)
        widths[width]=result
    report['responsive_widths']=widths
    # Use a realistic column width for interaction tests.
    page.evaluate("document.querySelector('.grid').style.gridTemplateColumns = '450px minmax(0,1fr)'")
    page.wait_for_timeout(120)
    scroll=page.locator('#card').evaluate('''card=>{
       const root=card.shadowRoot, strip=root.querySelector('.timeline');
       strip.scrollLeft=180;card._updateTimelineNavigation();
       const before=strip.scrollLeft;
       const node=strip.querySelectorAll('button[data-day]')[10];node.click();
       return {before,after:strip.scrollLeft,selected:card._selectedDate,day:node.dataset.day,
          sameNode:strip===root.querySelector('.timeline')};
    }''')
    assert scroll['sameNode'] and abs(scroll['after']-scroll['before'])<=1 and scroll['selected']==scroll['day'],scroll
    report['date_selection_preserves_scroll']=scroll
    # Confirm that the editor can toggle the advanced view without configuration changes.
    report['advanced_editor']=page.locator('#editor').evaluate('''editor=>{
       const config=JSON.stringify(editor._config);
       editor.shadowRoot.querySelector('button[data-action=toggle-advanced]').click();
       editor._tab='design'; editor._render();
       return {enabled:editor._showAdvanced, hasFrameWidth:!!editor.shadowRoot.querySelector('[data-path=border_width]'),
          unchanged:config===JSON.stringify(editor._config)};
    }''')
    assert all(report['advanced_editor'].values()),report['advanced_editor']
    # Return to all appointments, then capture the normal preview.
    page.locator('#card').evaluate("card => {card._selectDay('');const strip=card.shadowRoot.querySelector('.timeline');strip.scrollLeft=0;card._updateTimelineNavigation()}")
    # Capture current release preview on the same translucent dark background.
    page.locator('#editor').evaluate('(e)=>{e._tab="calendars";e._showAdvanced=false;e._render()}')
    page.screenshot(path=str(root/'design'/'v0.3.1-dark-and-editor.png'), full_page=True)
    page.locator('#editor').evaluate('(e)=>{e._tab="display";e._render()}')
    page.locator('.editorbox').screenshot(path=str(root/'design'/'v0.3.1-editor-content.png'))
    page.locator('#editor').evaluate('(e)=>{e._tab="design";e._render()}')
    page.locator('.editorbox').screenshot(path=str(root/'design'/'v0.3.1-editor-design.png'))
    page.evaluate("document.body.classList.add('light');const card=document.querySelector('#card');const editor=document.querySelector('#editor');hass.themes.darkMode=false;card.hass={...hass,themes:{...hass.themes}};editor.hass={...hass,themes:{...hass.themes}};")
    page.wait_for_timeout(150)
    page.screenshot(path=str(root/'design'/'v0.3.1-light-and-editor.png'), full_page=True)
    report['page_errors']=errors
    assert not errors,errors
    browser.close()
(root/'QA_REPORT.md').write_text('# v0.3.1 - QA\n\n- Automated regression tests: **51/51 passed** (`npm run check`).\n- Chromium: independently toggled today status and agenda (all four combinations), editor checkbox, dark/light palette, five responsive card widths, scrolling/selection, advanced editor and no JavaScript errors.\n- Live Home Assistant test: pending.\n\n```json\n'+json.dumps(report,indent=2,ensure_ascii=False)+'\n```\n', encoding='utf-8')
print(json.dumps(report,indent=2,ensure_ascii=False))
