"""Bitter Rivals, original native pixel art. Requires Pillow.
Artwork created directly on the native 24x32 and 32x32 grids.
Run from any directory; writes only this pack's sprites and portraits.
"""
from pathlib import Path
from PIL import Image, ImageDraw
ROOT=Path(__file__).resolve().parents[1]
INK='#30232a'
COLORS={
'mike':dict(ink=INK,skin='#ca9168',lit='#e8b586',sh='#9c6251',deep='#75464b',hair='#55555f',hair2='#8a9294',hair3='#c6c8be',cloth='#3c5265',cloth2='#607e89',cloth3='#91a6a4',dark='#293943',cream='#e4d2a6',gold='#b69050',pants='#494247',boot='#4c3630',boot2='#795648'),
'mark':dict(ink=INK,skin='#d49a6c',lit='#f1c393',sh='#aa6450',deep='#814c46',hair='#663b32',hair2='#a95e36',hair3='#d9944d',cloth='#6c4269',cloth2='#a16d91',cloth3='#ca9ab3',dark='#432e4c',cream='#e3c89a',gold='#dbab58',pants='#3c4e51',boot='#4c3630',boot2='#795648',shirt='#4c7977',shirt2='#82a99a')}
def artist(im, c, dy=0):
 d=ImageDraw.Draw(im)
 def poly(points, color, outline=False):
  d.polygon([(x,y+dy) for x,y in points], fill=c.get(color,color), outline=c['ink'] if outline else None)
 def rect(x,y,w,h,color):
  if w>0 and h>0:d.rectangle((x,y+dy,x+w-1,y+h-1+dy),fill=c.get(color,color))
 def line(points,color):
  d.line([(x,y+dy) for x,y in points],fill=c.get(color,color),width=1)
 return poly,rect,line

def feet(im,c,side,step):
 p,r,l=artist(im,c)
 # Plant one foot on the bottom row throughout the walk cycle. The other lifts.
 if side:
  ranges=[(6,10),(13,17)] if step in (1,3) else [(8,12),(12,16)]
 else:
  ranges=[(5,10),(13,18)] if step in (1,3) else [(6,10),(13,17)]
 for i,(a,b) in enumerate(ranges):
  end=31 if not step or i==(0 if step in (1,2) else 1) else 29
  p([(a,24),(b,24),(b,end-1),(b-1,end),(a,end),(a-1,end-1),(a-1,27)],'pants',True)
  r(a,end-2,b-a,2,'boot');r(a,end-2,2,1,'boot2');r(a,end,b-a,1,'ink')
  if end>29:r(a,26,1,2,'#6f6862' if c is COLORS['mike'] else '#647777')

def make_mike(direction,step):
 c=COLORS['mike']; im=Image.new('RGBA',(24,32));side=direction=='west';back=direction=='north'
 feet(im,c,side,step); dy=-1 if step in (2,4) else 0;p,r,l=artist(im,c,dy)
 if not side:
  # Broad, square shoulders; short formal coat front.
  p([(6,14),(17,14),(21,17),(22,21),(20,25),(18,25),(17,27),(6,27),(5,25),(3,25),(2,22),(3,17)],'cloth',True)
  p([(4,17),(7,16),(8,20),(6,23),(4,22)],'cloth2')
  p([(16,17),(19,17),(21,20),(20,23),(17,22)],'dark')
  p([(6,23),(17,23),(17,26),(6,26)],'dark')
  if back:
   p([(7,15),(10,17),(13,17),(16,15),(17,17),(14,19),(9,19),(6,17)],'cream')
   l([(11,19),(11,24)],'dark');r(8,20,1,3,'cloth2');r(7,24,10,1,'gold')
  else:
   p([(7,15),(12,17),(16,15),(16,18),(12,21),(8,18)],'cream')
   p([(7,16),(9,17),(10,21),(7,19)],'cloth3')
   p([(16,16),(14,17),(13,21),(16,19)],'cloth2')
   r(11,21,2,4,'dark');r(12,21,1,1,'gold');r(12,24,1,1,'gold')
   r(7,23,3,1,'cloth2');r(15,23,2,1,'cloth2')
  # Hands alongside coat. No attached object or prop.
  for x,y in ((3,22+(step==3)),(18,22+(step==1))):
   p([(x,y),(x+2,y),(x+3,y+1),(x+2,y+3),(x,y+3),(x-1,y+2)],'skin',True)
   r(x,y+1,1,1,'lit')
  # Swept silver hair, blocky head and broad moustache in front.
  p([(7,2),(15,2),(18,4),(19,8),(18,12),(16,16),(8,16),(6,14),(5,11),(5,5)],'skin' if not back else 'hair',True)
  if back:
   p([(6,5),(8,3),(15,3),(18,5),(18,10),(16,13),(8,13),(6,11)],'hair2')
   p([(7,5),(9,3),(14,3),(12,5),(8,7)],'hair3')
   l([(15,5),(16,8),(16,11)],'hair')
   r(8,13,8,2,'sh');r(9,13,4,1,'skin')
  else:
   p([(6,5),(8,3),(15,3),(18,5),(18,8),(16,8),(15,6),(9,6),(7,9),(6,9)],'hair2')
   p([(7,5),(9,3),(14,3),(12,5),(9,5),(7,7)],'hair3')
   r(7,7,1,4,'hair');r(17,7,1,4,'hair')
   p([(8,7),(14,7),(16,9),(15,11),(8,11)],'lit')
   r(8,8,3,1,'hair');r(14,8,3,1,'hair')
   r(9,9,1,1,'ink');r(15,9,1,1,'ink')
   r(11,10,2,2,'sh');r(11,10,1,1,'lit')
   p([(8,12),(10,11),(12,12),(14,11),(16,12),(16,14),(14,13),(12,13),(10,14),(8,14)],'hair',True)
   r(9,12,2,1,'hair3');r(14,12,2,1,'hair2')
   r(10,15,5,1,'sh');r(8,14,1,1,'sh')
 else:
  p([(9,14),(16,14),(19,17),(19,23),(17,27),(8,27),(6,24),(6,18)],'cloth',True)
  p([(8,16),(12,16),(14,19),(12,23),(8,22)],'cloth2')
  r(8,23,9,3,'dark');p([(8,15),(11,15),(12,18),(9,19)],'cream')
  r(8,19,1,3,'cloth3');r(8,23,1,1,'gold');r(13,19,4,5,'cloth')
  p([(14,22),(17,22),(18,24),(17,26),(14,26),(13,24)],'skin',True);r(14,23,2,1,'lit')
  p([(9,2),(15,2),(18,4),(19,8),(18,13),(15,16),(8,16),(6,14),(5,12),(3,11),(3,10),(5,9),(5,6),(7,4)],'skin',True)
  p([(6,6),(8,3),(15,3),(18,6),(18,11),(15,12),(15,8),(11,6),(7,7)],'hair2')
  p([(7,5),(9,3),(14,3),(12,5),(8,6)],'hair3')
  r(16,7,2,4,'hair');r(7,7,5,2,'lit');r(6,8,3,1,'hair');r(7,9,1,1,'ink')
  r(4,10,3,1,'lit');r(12,10,2,2,'sh');r(12,10,1,1,'lit')
  p([(5,12),(8,11),(10,12),(9,14),(6,14)],'hair',True);r(6,12,2,1,'hair3')
  r(9,15,5,1,'sh')
 return im

def make_mark(direction,step):
 c=COLORS['mark'];im=Image.new('RGBA',(24,32));side=direction=='west';back=direction=='north'
 feet(im,c,side,step);dy=0 if step in (2,4) else 1;p,r,l=artist(im,c,dy)
 if not side:
  # Narrow waist, rolled sleeves and high-waisted experimental brewer's apron.
  p([(7,14),(16,14),(20,17),(21,21),(18,24),(17,27),(7,27),(6,24),(3,22),(4,17)],'shirt',True)
  p([(5,17),(8,16),(9,20),(6,21),(4,20)],'shirt2')
  p([(16,16),(19,17),(20,20),(17,21)],'dark')
  if back:
   p([(8,17),(9,16),(15,22),(16,17),(17,17),(17,23),(15,25),(8,25),(8,23),(14,23)],'cloth')
   r(8,23,9,1,'cloth3');p([(10,24),(12,25),(14,24),(14,26),(11,26)],'cloth2')
  else:
   p([(8,15),(10,15),(10,18),(14,18),(14,15),(16,15),(16,19),(17,26),(7,26),(8,21)],'cloth',True)
   r(9,16,1,3,'cloth3');r(15,16,1,3,'cloth2')
   p([(10,19),(14,19),(15,22),(9,22)],'cloth2')
   r(10,23,5,1,'cloth3');r(10,24,5,2,'dark')
   r(11,15,2,2,'cream')
  for x,y in [(4,21+(step==3)),(17,21+(step==1))]:
   p([(x,y),(x+2,y),(x+3,y+2),(x+2,y+4),(x,y+4),(x-1,y+2)],'skin',True)
   r(x,y+1,2,1,'lit')
  # Tall, tousled auburn quiff with asymmetric curls. A friendly, open face.
  p([(8,3),(8,1),(11,1),(13,2),(15,0),(17,1),(17,3),(19,4),(19,7),(18,11),(16,15),(9,16),(6,13),(5,10),(5,6),(6,4)],'hair',True)
  if back:
   p([(6,6),(9,3),(12,3),(15,2),(17,4),(18,7),(17,11),(14,13),(8,12),(6,10)],'hair2')
   l([(8,6),(10,4),(12,4),(15,2)],'hair3')
   l([(7,9),(9,8),(11,9)],'hair3');l([(15,5),(16,7),(14,8)],'hair')
   r(9,13,7,2,'skin');r(10,13,3,1,'lit')
  else:
   p([(7,7),(10,6),(15,5),(17,7),(17,10),(18,11),(16,14),(13,15),(9,14),(7,12),(6,10)],'skin',True)
   p([(8,8),(12,7),(16,7),(16,10),(14,11),(8,11)],'lit')
   p([(6,6),(9,3),(12,3),(15,1),(16,2),(15,5),(11,6),(8,8),(6,8)],'hair2')
   l([(8,5),(10,4),(12,4),(15,2)],'hair3');r(7,6,2,1,'hair3')
   l([(8,8),(9,7),(10,8)],'hair');r(14,8,2,1,'hair')
   r(9,9,1,1,'ink');r(15,9,1,1,'ink');r(12,9,1,2,'sh')
   r(11,11,2,1,'lit');r(8,12,2,1,'sh');r(15,11,2,1,'sh')
   p([(10,12),(15,12),(14,14),(11,14)],'deep');r(11,12,4,1,'cream')
 else:
  p([(9,14),(16,14),(18,17),(19,22),(17,27),(8,27),(7,24),(6,18)],'shirt',True)
  p([(8,16),(11,17),(11,21),(8,22)],'shirt2')
  p([(8,16),(10,16),(10,20),(11,22),(11,26),(7,26),(7,21)],'cloth',True)
  r(9,18,1,4,'cloth3');r(9,23,2,1,'cloth2');r(12,23,5,2,'cloth')
  p([(13,19),(16,19),(17,22),(17,25),(14,26),(12,24),(12,21)],'skin',True)
  r(13,20,3,1,'lit');r(14,23,2,1,'sh')
  p([(8,3),(9,1),(12,1),(14,2),(16,0),(18,2),(17,4),(19,6),(18,12),(15,15),(9,16),(6,14),(5,12),(3,11),(3,10),(5,8),(5,6)],'hair',True)
  p([(6,7),(10,6),(13,7),(14,9),(16,10),(14,13),(12,15),(8,14),(6,13),(4,11),(5,10)],'skin',True)
  p([(6,6),(9,3),(12,3),(16,1),(17,2),(15,4),(17,5),(17,9),(15,11),(14,8),(11,6),(7,8)],'hair2')
  l([(8,5),(10,4),(12,4),(15,2)],'hair3');r(15,6,2,2,'hair3')
  r(6,8,3,1,'lit');r(6,9,2,1,'hair');r(7,10,1,1,'ink');r(4,10,2,1,'lit')
  r(10,11,2,1,'sh');r(12,10,2,2,'lit');r(6,12,4,1,'deep');r(6,12,2,1,'cream')
  r(8,14,4,1,'sh')
 return im

def make_sheet(fn):
 sheet=Image.new('RGBA',(120,128))
 for row,dir in enumerate(['south','north','west','east']):
  for col in range(5):
   im=fn('west' if dir=='east' else dir,col)
   if dir=='east':im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
   sheet.paste(im,(24*col,32*row))
 return sheet

def portrait_mike():
 c=COLORS['mike'];im=Image.new('RGBA',(32,32));p,r,l=artist(im,c)
 # Square jaw, silver swept hair, sober blue wool and ivory collar.
 p([(1,31),(1,27),(4,24),(10,21),(22,21),(29,25),(31,31)],'cloth',True)
 p([(3,27),(9,24),(12,28),(9,31),(2,31)],'cloth2')
 p([(12,23),(17,24),(22,22),(23,25),(18,29),(14,26)],'cream',True)
 p([(10,24),(13,26),(14,31),(9,29)],'cloth3');p([(23,24),(26,26),(24,31),(19,31)],'dark')
 r(18,30,2,2,'gold')
 # Ear, brow, cheek, strong nose, moustache.
 p([(9,3),(18,2),(23,4),(26,8),(26,12),(29,15),(29,17),(26,18),(26,22),(23,25),(17,25),(14,23),(10,22),(8,17),(6,15),(6,11),(7,8)],'skin',True)
 p([(8,7),(9,4),(18,3),(22,4),(25,7),(25,10),(22,10),(20,7),(14,8),(10,11),(8,11)],'hair2')
 p([(10,5),(14,3),(20,3),(18,5),(14,6),(11,8),(9,9)],'hair3')
 l([(10,9),(14,7),(18,7),(21,6)],'hair')
 r(8,11,3,5,'hair');p([(7,13),(10,12),(12,14),(11,17),(8,16)],'sh',True);r(8,13,2,2,'lit')
 p([(12,10),(19,9),(23,11),(24,15),(21,17),(14,16),(12,14)],'lit')
 p([(13,11),(17,10),(19,11),(18,12),(14,12)],'hair')
 l([(23,11),(25,11)],'hair')
 r(16,13,2,2,'ink');r(24,13,1,2,'ink')
 p([(22,13),(24,16),(27,16),(27,17),(23,18),(21,16)],'sh');r(23,15,3,1,'lit')
 p([(12,18),(15,17),(18,18),(20,19),(23,18),(26,18),(27,20),(25,22),(23,21),(19,22),(16,21),(13,22)],'hair',True)
 l([(14,19),(16,18),(19,20)],'hair3');r(23,19,3,1,'hair2')
 r(18,23,6,1,'deep');r(17,24,6,1,'sh');r(14,22,2,1,'sh')
 return im

def portrait_mark():
 c=COLORS['mark'];im=Image.new('RGBA',(32,32));p,r,l=artist(im,c)
 p([(1,31),(2,27),(8,24),(12,21),(23,21),(28,25),(31,31)],'shirt',True)
 p([(3,28),(8,25),(10,27),(8,31),(2,31)],'shirt2')
 p([(9,24),(12,23),(13,26),(22,26),(23,23),(25,24),(26,31),(8,31)],'cloth',True)
 r(10,25,2,4,'cloth3');r(24,25,1,4,'cloth2');r(13,29,10,2,'cloth2')
 p([(13,22),(18,23),(22,22),(20,26),(16,27)],'cream',True)
 # Tilted narrow face and swept, irregular curls.
 p([(6,8),(6,5),(9,5),(9,2),(13,2),(15,4),(18,1),(22,0),(24,2),(22,5),(26,5),(27,8),(26,12),(28,15),(30,16),(29,18),(26,19),(26,23),(22,25),(16,24),(12,22),(9,19),(7,15),(5,12)],'hair',True)
 p([(9,10),(12,7),(18,7),(23,8),(25,11),(25,14),(28,16),(27,18),(25,19),(25,22),(22,24),(17,23),(13,21),(10,19),(8,15)],'skin',True)
 p([(11,11),(15,9),(21,9),(23,11),(23,14),(21,16),(14,16),(11,15)],'lit')
 p([(7,9),(7,6),(11,5),(11,3),(14,4),(16,5),(19,2),(22,1),(23,2),(20,5),(24,6),(25,9),(23,10),(20,8),(15,8),(12,10),(9,11)],'hair2')
 l([(8,7),(11,6),(12,4)],'hair3');l([(14,6),(17,5),(20,2),(22,2)],'hair3');l([(21,6),(23,7),(24,8)],'hair3')
 p([(8,13),(10,12),(12,14),(11,17),(9,16)],'sh',True);r(9,13,2,2,'lit')
 l([(13,12),(15,10),(17,10)],'hair');l([(23,11),(25,12)],'hair')
 r(16,13,2,2,'ink');r(24,14,1,2,'ink')
 p([(21,14),(24,16),(27,16),(26,18),(23,17),(21,16)],'sh')
 r(24,16,3,1,'lit');r(13,17,3,1,'sh')
 p([(16,18),(20,19),(25,18),(24,22),(21,23),(18,22)],'deep',True)
 r(18,19,6,1,'cream');r(19,21,3,1,'sh');r(18,23,4,1,'lit')
 return im

if __name__=='__main__':
 for id,fn,portrait in [('mike-mcgurk',make_mike,portrait_mike),('mark-mcflurp',make_mark,portrait_mark)]:
  make_sheet(fn).save(ROOT/'sprites'/f'{id}.png')
  portrait().save(ROOT/'portraits'/f'{id}.png')
