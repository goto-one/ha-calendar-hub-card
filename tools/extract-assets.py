"""Extract originally generated waste-bin artwork from the AI concept plate.
Produces real transparent-alpha PNG assets (not a checkerboard background).
Source plate is AI-generated for this project; extraction is approximate.
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image,ImageDraw,ImageFont
SRC=Path(__file__).resolve().parents[1]/'design'/'preview-concept.png'
OUT=Path(__file__).resolve().parents[1]/'assets/waste'
OUT.mkdir(exist_ok=True,parents=True)
plate=np.array(Image.open(SRC).convert('RGB'))
# Original image coordinates (cropped from the concept artwork, excluding captions).
# Portrait 3/4 wheelie bin models and a yellow sack with consistent left-facing orientation.
base_x,base_y=1050,50
regions={
 'bio': (18,3,155,169),
 'rest': (169,3,319,169),
 'paper': (323,3,473,170),
 'yellow-bin': (15,200,155,377),
 'yellow-bag': (173,195,309,375),
 'glass': (324,199,469,373),
}
all_assets=[]
for slug,(x0,y0,x1,y1) in regions.items():
    rgb=plate[base_y+y0:base_y+y1,base_x+x0:base_x+x1].copy()
    h,w=rgb.shape[:2]
    hsv=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV)
    sat=hsv[:,:,1].astype(float)/255
    lum=cv2.cvtColor(rgb,cv2.COLOR_RGB2GRAY)
    # Checkerboard backdrop was near-white/neutral. Bin body and wheels are darker or saturated.
    likely_bg=(sat<0.11) & (lum>205)
    definite_fg=( (sat>0.29)&(lum<242) ) | (lum<128)
    # Silhouette includes outlines and white symbols; preserve interior via hole filling.
    gcmask=np.full((h,w),cv2.GC_PR_FGD,dtype=np.uint8)
    gcmask[likely_bg]=cv2.GC_PR_BGD
    gcmask[definite_fg]=cv2.GC_FGD
    # Force a thin outer band to background; objects are fully inside crop.
    margin=2
    gcmask[:margin,:]=cv2.GC_BGD
    gcmask[-margin:,:]=cv2.GC_BGD
    gcmask[:,:margin]=cv2.GC_BGD
    gcmask[:,-margin:]=cv2.GC_BGD
    try:
        bgmodel=np.zeros((1,65),np.float64)
        fgmodel=np.zeros((1,65),np.float64)
        cv2.grabCut(cv2.cvtColor(rgb,cv2.COLOR_RGB2BGR),gcmask,None,bgmodel,fgmodel,5,cv2.GC_INIT_WITH_MASK)
        mask=np.where((gcmask==cv2.GC_FGD)|(gcmask==cv2.GC_PR_FGD),255,0).astype(np.uint8)
    except cv2.error:
        mask=(~likely_bg).astype(np.uint8)*255
    # Remove disconnected background and keep largest object; holes are white symbols on the can.
    n, labels, stats, cents=cv2.connectedComponentsWithStats(mask,8)
    if n>1:
        main=1+int(np.argmax(stats[1:,cv2.CC_STAT_AREA]))
        mask=np.where(labels==main,255,0).astype(np.uint8)
    # Fill small and large holes inside silhouette, notably white MDI logo.
    contours,_=cv2.findContours(mask,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    filled=np.zeros_like(mask)
    cv2.drawContours(filled,contours,-1,255,thickness=-1)
    # Refine contour edges into soft but narrow antialiasing band.
    mask=cv2.GaussianBlur(filled,(3,3),0.7)
    # Transparent premultiplication correction: remove near-white background tint at edge.
    alpha=mask.astype(float)/255.0
    pix=rgb.astype(float)
    # Decontaminate only semitransparent edge to minimize halo.
    idx=(alpha>0.05)&(alpha<0.98)
    a=np.clip(alpha[idx],0.1,1)[:,None]
    pix[idx]=np.clip((pix[idx]-(1-a)*236)/a,0,255)
    rgba=np.dstack((pix.astype(np.uint8),mask))
    img=Image.fromarray(rgba,'RGBA')
    # Alpha crop, then center in fixed canvas for stable scaling across types.
    a=np.array(img.getchannel('A'))
    yy,xx=np.where(a>30)
    if not len(xx): raise RuntimeError(f'empty silhouette for {slug}')
    bbox=(max(0,int(xx.min())-3),max(0,int(yy.min())-3),min(w,int(xx.max())+4),min(h,int(yy.max())+4))
    img=img.crop(bbox)
    # Center all assets on the same consistent transparent square; no shadows baked in.
    canvas=Image.new('RGBA',(480,480),(0,0,0,0))
    scale=min(390/img.width,424/img.height)
    img=img.resize((round(img.width*scale),round(img.height*scale)),Image.Resampling.LANCZOS)
    cx=(480-img.width)//2
    cy=28+(424-img.height)//2
    canvas.alpha_composite(img,(cx,cy))
    canvas.save(OUT/f'{slug}.png', optimize=True)
    all_assets.append((slug,canvas))
# A QA comparison over three colorful backgrounds; this is not shipped with the card.
qa=Image.new('RGB',(3*750,2*600))
bgs=[(17,25,42),(230,239,243),(65,25,79),(18,77,64),(159,51,58),(248,207,110)]
d=ImageDraw.Draw(qa)
for i,(slug,im) in enumerate(all_assets):
    x=(i%3)*750;y=(i//3)*600
    d.rectangle((x,y,x+750,y+600),fill=bgs[i])
    large=im.resize((480,480),Image.Resampling.LANCZOS)
    qa.paste(large,(x+135,y+42),large)
    d.text((x+275,y+520),slug,fill='white' if sum(bgs[i])<390 else 'black',stroke_width=0)
qa.save(OUT/'asset-transparency-QA.jpg',quality=90)
for slug,img in all_assets:
 print(slug, (OUT/f'{slug}.png').stat().st_size, 'bytes', 'alpha=',img.getchannel('A').getextrema())
