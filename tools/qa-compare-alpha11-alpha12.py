"""Visual A/B regression with unchanged sample data and layout settings."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFont, ImageChops

root = Path(__file__).resolve().parents[1]
old = Path(sys.argv[1]) if len(sys.argv) > 1 else None
if old is None or not old.is_file():
  raise SystemExit('Usage: python tools/qa-compare-alpha11-alpha12.py /path/to/alpha11/ha-calendar-hub-card.js')
new = root / 'dist/ha-calendar-hub-card.js'
html = (root / 'demo/index.html').read_text(encoding='utf-8')
style = '''() => {
  document.querySelector('.grid').style.gridTemplateColumns='450px 1fr';
  document.body.style.background='radial-gradient(circle at 88% 40%,#4c103e 0%, transparent 58%),#120b35';
  const card=document.querySelector('#card');
  card.setConfig({...card._config,show_agenda_title:false,show_waste_title:false,
    show_timeline_title:false,show_version:false,waste_show_label:false,
    waste_show_date:false,waste_image_scale:80,max_waste:2,timeline_days:14,
    timeline_visible_days:8,agenda_density:'balanced',background:'transparent',surface_style:'transparent'});
}'''

with sync_playwright() as p:
  browser = p.chromium.launch(headless=True, executable_path='/usr/bin/chromium', args=['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'])
  screenshots = []
  metrics = []
  for label, script in [('Alpha 11',old),('Alpha 12',new)]:
    page = browser.new_page(viewport={'width': 1200, 'height': 820}, device_scale_factor=1)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(html.replace('<script src="../dist/ha-calendar-hub-card.js"></script>', '<script>'+script.read_text(encoding='utf-8')+'</script>'), wait_until='load')
    page.wait_for_function("document.querySelector('#card')?.shadowRoot?.querySelectorAll('.event-line')?.length > 0")
    page.evaluate(style)
    page.wait_for_timeout(180)
    card = page.locator('#card')
    m = card.evaluate('''el=>{
      const s=el.shadowRoot, a=s.querySelector('.event-date .number'),b=s.querySelector('.day-num'),t=s.querySelector('.event-name');
      return {day:a.textContent,timeline:b.textContent,event:t.textContent,
        numberSize:getComputedStyle(a).fontSize,numberWeight:getComputedStyle(a).fontWeight,numberOpacity:getComputedStyle(a).opacity,
        timelineSize:getComputedStyle(b).fontSize,timelineWeight:getComputedStyle(b).fontWeight,timelineOpacity:getComputedStyle(b).opacity,
        dayWidth:s.querySelector('.day').getBoundingClientRect().width,
        eventHeight:s.querySelector('.event-line').getBoundingClientRect().height};
    }''')
    assert not errors, errors
    name = 'alpha11-comparison-current.png' if label == 'Alpha 11' else 'alpha12-comparison-current.png'
    card.screenshot(path=str(root/'design'/name))
    screenshots.append(root/'design'/name)
    metrics.append(m)
    page.close()
  browser.close()

assert metrics[0]['event'] == metrics[1]['event']
assert metrics[0]['dayWidth'] == metrics[1]['dayWidth']
assert metrics[0]['eventHeight'] == metrics[1]['eventHeight']
assert metrics[0]['numberSize'] == '14.5px' and metrics[1]['numberSize'] == '14px'
assert metrics[0]['numberWeight'] == '600' and metrics[1]['numberWeight'] == '400'
assert metrics[0]['timelineSize'] == '17px' and metrics[1]['timelineSize'] == '16px'
assert metrics[0]['timelineWeight'] == '600' and metrics[1]['timelineWeight'] == '400'

im1, im2 = (Image.open(x).convert('RGB') for x in screenshots)
assert im1.size == im2.size, (im1.size,im2.size)
w,h=im1.size
gap=18
margin=16
head=38
out=Image.new('RGB',(2*w+gap+2*margin,h+head+2*margin),(18,13,39))
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
d=ImageDraw.Draw(out)
d.text((margin+3,margin+4),'Alpha 11  -  vorher',fill=(215,216,232),font=font)
d.text((margin+w+gap+3,margin+4),'Alpha 12  -  schlanker',fill=(215,216,232),font=font)
out.paste(im1,(margin,margin+head))
out.paste(im2,(margin+w+gap,margin+head))
out.save(root/'design/alpha11-vs-alpha12.png', optimize=True)
print('A/B comparison: equal card dimensions and content, numeric typography differs:',metrics)
