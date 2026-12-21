"""Check native pixels and compose review-only images without resampling game panels."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
from collections import Counter
import hashlib,json,sys
P=Path(__file__).resolve().parents[1]
R=Path(sys.argv[1])
A=P/'previews'; A.mkdir(exist_ok=True)
specs={
'hollow-heart':(48,80),'tree-hollow':(32,48),'tree-split':(32,48),'tree-fungal-shelf':(32,48),
'hollow-log':(32,16),'rotten-stump':(16,16),'fungus-cluster':(16,16),
'leaf-litter':(32,32),'exposed-root':(32,32),'dark-pooled-water':(32,32)}
props=set(list(specs)[:7])
data={}
for n,sz in specs.items():
 p=P/('props' if n in props else 'decals')/(n+'.png')
 i=Image.open(p)
 assert i.mode=='RGBA' and i.size==sz
 colors=i.getcolors(100000); assert colors
 assert set(rgba[3] for count,rgba in colors)=={0,255}
 assert all(rgba==(0,0,0,0) for count,rgba in colors if rgba[3]==0)
 if n in props:
  assert i.getbbox()[3]==sz[1] and any(i.getpixel((x,sz[1]-1))[3] for x in range(sz[0]//2-4,sz[0]//2+4)),n
 data[str(p.relative_to(P))]={'size':sz,'alpha':[0,255],'opaquePaletteColors':len(colors)-1,'bbox':i.getbbox(),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
bg=(35,40,36); ink=(238,231,206); sub=(179,193,166); tile=(76,100,75)
font=ImageFont.load_default(size=14); big=ImageFont.load_default(size=20)
sheet=Image.new('RGB',(1000,580),bg);d=ImageDraw.Draw(sheet)
d.text((12,12),'ROTTEN WOODS - original native sprites',font=big,fill=ink)
d.text((12,39),'2-3x nearest-neighbor study | 1x inset | flat green for silhouette review',font=font,fill=sub)
for k,(n,sz) in enumerate(specs.items()):
 col=k%5; row=k//5; x=col*200+4;y=row*252+68
 d.rectangle((x,y,x+191,y+225),fill=tile)
 i=Image.open(P/('props' if n in props else 'decals')/(n+'.png'))
 # Landmark alone uses 2x in order to fit the cell.
 scale=2 if n=='hollow-heart' else 3
 up=i.resize((sz[0]*scale,sz[1]*scale),Image.Resampling.NEAREST)
 sheet.paste(up,(x+(192-up.width)//2,y+173-up.height),up)
 sheet.paste(i,(x+4,y+221-i.height),i)
 d.text((x+63,y+187),f'{sz[0]}x{sz[1]} | {scale}x',font=font,fill=ink)
 d.text((x+4,y+228),n,font=font,fill=ink)
sheet.save(A/'rotten-woods-assets.png',optimize=True)
meta=json.loads((R/'mockup-metadata.json').read_text())
assert meta['collidersUnchanged'] and meta['propCount']==296
labels={'south-fringe':'Southern fringe - healthy','logging-camp':'Logging camp - spoiled timber','heart-approach':'Hollow Heart - outbound approach','heart-return':'Hollow Heart - shrine return','spring-refuge':'Spring refuge - healthy','east-freight':'East freight - deep decay'}
def comparison(keys,file):
 w=384*2+14*3;h=40+len(keys)*250
 sheet=Image.new('RGB',(w,h),bg);d=ImageDraw.Draw(sheet)
 d.text((14,10),'BEFORE  |  AFTER - 384x216 each, native scale',font=big,fill=ink)
 for row,k in enumerate(keys):
  y=40+row*250;d.text((14,y),labels[k],font=font,fill=sub)
  for col,v in enumerate(('before','after')):
   im=Image.open(R/f'{v}-{k}.png')
   assert im.size==(384,216)
   sheet.paste(im,(14+398*col,y+21))
 sheet.save(A/file,optimize=True)
comparison(['south-fringe','logging-camp'],'01-fringe-camp.png')
comparison(['heart-approach','heart-return'],'02-hollow-heart.png')
comparison(['spring-refuge','east-freight'],'03-refuge-freight.png')
plan=json.loads((P/'placement-plan.json').read_text())
out={'auditCommit':plan['auditCommit'],'pngs':data,'artOnlyOverrides':len(plan['replaceArtOnly']),'nonblockingDecals':len(plan['groundDecals']),'mockupMetadata':meta,'collisionFingerprint':plan['colliderFingerprint']}
(P/'validation.json').write_text(json.dumps(out,indent=2)+'\n')
print('Checked',len(data),'PNGs and all twelve native-scale mockups.')
