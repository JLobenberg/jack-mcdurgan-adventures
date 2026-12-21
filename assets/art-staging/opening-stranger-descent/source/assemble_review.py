"""Assemble non-runtime contact/sequence previews from authored and rendered PNGs."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
pack=Path(__file__).resolve().parents[1];p=pack/'previews';root=pack.parent
def txt(d,xy,s,c='#f2dfb7'):d.text(xy,s,fill=c,font=ImageFont.load_default())
def composite(bg,a,xy):bg.alpha_composite(a.convert('RGBA'),xy)
def scale(a,w,h):return a.resize((w,h),Image.Resampling.NEAREST)
sheet=Image.new('RGBA',(800,330),'#1c252b');d=ImageDraw.Draw(sheet)
txt(d,(12,8),'OPENING POLISH / NATIVE PIXEL ART / 4x nearest-neighbor')
s=Image.open(pack/'sprites/opening-stranger.png')
por=Image.open(pack/'portraits/stranger.png');fall=Image.open(pack/'sprites/jack-fall.png')
for i,name in enumerate(['ARRIVAL / REST','OFFER / EXTENDED PALM']):
 x=12+i*178;txt(d,(x,36),name);a=s.crop((40*i,0,40*i+40,40));composite(sheet,scale(a,160,160),(x,56));composite(sheet,a,(x+63,220))
txt(d,(374,36),'OPTIONAL 32px PORTRAIT')
composite(sheet,scale(por,128,128),(390,65))
fr=Image.open(root/'refs/portrait-frame.png').convert('RGBA');fr.alpha_composite(por,(5,5));composite(sheet,fr,(414,214))
txt(d,(556,36),'JACK / NATIVE FALL CELLS')
for i in range(3):
 a=fall.crop((i*32,0,(i+1)*32,32));composite(sheet,scale(a,96,96),(562+(i%2)*109,62+(i//2)*107))
 txt(d,(564+(i%2)*109,159+(i//2)*107),['flail','tuck','curl'][i])
txt(d,(12,274),'40 x 40 cells | 2.5x in existing pub camera | foot (20,40)')
txt(d,(12,290),'32 x 32 fall cells | center anchor (16,16); separate canonical mug')
txt(d,(12,306),'No face, eyes, insignia, or second pint. Optional portrait frame unchanged.')
sheet.save(p/'art-contact.png')
cmp=Image.new('RGBA',(792,270),'#1c252b');d=ImageDraw.Draw(cmp)
txt(d,(8,8),'CURRENT SOURCE RENDER');txt(d,(400,8),'NEW STRANGER / SAME CAMERA AND CUE')
composite(cmp,Image.open(p/'before-offer.png'),(8,30));composite(cmp,Image.open(p/'after-offer.png'),(400,30))
txt(d,(8,250),'Both 384 x 216; only stranger geometry differs.')
cmp.save(p/'pub-comparison.png')
story=Image.new('RGBA',(792,774),'#1c252b');d=ImageDraw.Draw(story)
txt(d,(8,6),'THE LAST ROUND / OPENING DROP / 3.4s proposed source-line clock')
for i,(n,caption) in enumerate([('reflection','0.74s | amber reflection expands on wood'),('floor-split','1.27s | floor breaks; room leans and dims'),('shaft-entry','1.55s | Jack plunges past stone arches'),('tumble','2.18s | tuck and turn; foreground moves faster'),('recede','2.83s | silhouette recedes; tankard stays attached'),('black-match','3.40s | cut to unchanged wild_wake black/fade')]):
 x=8+(i%2)*392;y=28+(i//2)*245;txt(d,(x,y),caption);composite(story,Image.open(p/('beat-'+n+'.png')),(x,y+19))
story.save(p/'drop-storyboard.png')
paths=sorted((root/'gif-frames').glob('*.png'))[::2]
ims=[Image.open(i).convert('RGB') for i in paths]
atlas=Image.new('RGB',(384,216*len(ims)))
for k,a in enumerate(ims):atlas.paste(a,(0,k*216))
pal=atlas.quantize(colors=64,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.NONE)
ims=[a.quantize(palette=pal,dither=Image.Dither.NONE) for a in ims]
# One pass, no automatic repeating; end frame holds for 100ms. Native stills are unquantized.
ims[0].save(p/'drop-preview.gif',save_all=True,append_images=ims[1:],duration=[200]*17+[100],optimize=True,disposal=1)
