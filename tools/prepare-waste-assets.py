"""Reproducibly crop six originally generated RGBA waste assets.

Input is design/waste-source-alpha-v2.png (a purpose-generated 3x2 sprite
sheet with a genuine transparent alpha channel). No external image licenses,
GrabCut segmentation, dependency on a checkerboard, or third-party assets.
Requires Pillow only. Generated assets are committed to assets/waste.
"""
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
source = Image.open(ROOT / 'design' / 'waste-source-alpha-v2.png').convert('RGBA')
assert source.size == (1536, 1024), 'Expected original 3x2 sprite sheet at 1536x1024'
OUT = ROOT / 'assets' / 'waste'
OUT.mkdir(parents=True, exist_ok=True)
NAMES = ['bio', 'rest', 'paper', 'yellow-bin', 'yellow-bag', 'glass']
assets = []
for i, slug in enumerate(NAMES):
    col, row = i % 3, i // 3
    src = source.crop((col*512, row*512, (col+1)*512, (row+1)*512))
    alpha = src.getchannel('A')
    # Erase invisible pixels and very faint outer reflections; no artificial matte.
    alpha = alpha.point(lambda a: 0 if a < 8 else min(255, round((a - 8) * 255 / 247)))
    src.putalpha(alpha)
    box = alpha.point(lambda a: 255 if a >= 8 else 0).getbbox()
    if not box:
        raise ValueError(f'No opaque pixels in asset {slug}')
    img = src.crop(box)
    scale = min(405 / img.width, 430 / img.height)
    im = img.resize((round(img.width*scale), round(img.height*scale)), Image.Resampling.LANCZOS)
    target = Image.new('RGBA', (480, 480), (0, 0, 0, 0))
    target.alpha_composite(im, ((480 - im.width)//2, (480 - im.height)//2))
    assert target.getpixel((0,0))[3] == 0
    target.save(OUT / f'{slug}.png', optimize=True)
    print(slug, (OUT / f'{slug}.png').stat().st_size, 'bytes', target.getchannel('A').getbbox())
    assets.append((slug,target))

# Demonstrate real alpha over hard-to-read theme backgrounds.
qa = Image.new('RGB', (3*500, 2*550))
bgs = [(24,31,53),(240,242,244),(95,40,120),(28,96,81),(146,58,50),(235,196,64)]
for i,(slug,asset) in enumerate(assets):
    x,y = (i%3)*500,(i//3)*550
    bg = Image.new('RGBA',(500,550), bgs[i]+(255,))
    bg.alpha_composite(asset,(10,10))
    thumb=bg.convert('RGB')
    qa.paste(thumb,(x,y))
    draw=ImageDraw.Draw(qa)
    draw.text((x+180,y+500),slug,fill='white' if sum(bgs[i])<390 else 'black')
qa.save(ROOT / 'design' / 'waste-transparency-QA-v2.jpg',quality=90)
