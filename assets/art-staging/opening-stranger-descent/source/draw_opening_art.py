"""Original hand-placed native game pixels; Python/Pillow; does not edit game assets."""
from PIL import Image, ImageDraw
from pathlib import Path
O=Path(__file__).resolve().parents[1]
P=dict(ink='#17191e',void='#070a10',sh='#222a31',coal='#303b43',petrol='#3e5458',mid='#4c6365',lit='#687c76',warm='#94836c',
       umber='#493e3c',leather='#645047',brassD='#775534',brass='#b48a50',brassL='#e4bd75',boot='#3d302b',bootL='#745a45',
       skinD='#a36949',skin='#d0996c',skinL='#efd1a0')
def painter(im,pal):
 d=ImageDraw.Draw(im)
 def poly(coords,c,outline=False):d.polygon(coords,fill=pal[c],outline=pal['ink'] if outline else None)
 def rect(x,y,w,h,c):d.rectangle((x,y,x+w-1,y+h-1),fill=pal[c])
 def line(coords,c):d.line(coords,fill=pal[c],width=1)
 return poly,rect,line

def stranger(offer):
 im=Image.new('RGBA',(40,40));p,r,l=painter(im,P)
 # Planted feet: same sprite anchor and baseline for both cells.
 p([(12,33),(18,35),(18,39),(10,39),(9,38),(10,36)],'boot',True)
 p([(22,34),(27,33),(29,36),(29,39),(21,39),(21,36)],'boot',True)
 r(11,37,5,1,'bootL');r(23,37,4,1,'bootL')
 # Draped traveler's cloak, high uneven far shoulder and wind-frayed hem.
 p([(14,14),(24,12),(30,14),(33,17),(34,24),(34,29),(37,35),(36,38),(31,37),(29,39),(24,37),(21,38),(16,37),(12,39),(11,36),(6,37),(7,33),(9,29),(9,23),(7,20),(10,16)],'sh',True)
 p([(24,14),(29,15),(32,18),(33,23),(33,29),(36,36),(32,36),(29,34),(26,30),(27,23)],'coal')
 p([(27,16),(30,17),(32,21),(32,24),(29,22)],'petrol')
 p([(15,16),(20,16),(24,19),(23,25),(21,32),(21,36),(16,35),(13,37),(12,34),(7,36),(9,30),(10,25),(10,22),(9,20),(11,17)],'petrol')
 p([(13,23),(16,25),(15,30),(13,33),(12,34),(9,34),(11,28)],'mid')
 p([(18,23),(21,22),(20,27),(18,31),(18,35),(16,35),(17,29)],'coal')
 p([(24,22),(26,23),(26,29),(28,34),(29,37),(25,35),(23,36),(23,30)],'coal')
 l([(10,33),(13,32),(14,29)],'lit');l([(27,28),(28,31),(31,34)],'petrol')
 l([(8,35),(11,35),(12,36)],'warm');l([(25,36),(27,36)],'lit')
 # Diagonal layered mantle; wrap one shoulder more heavily than the other.
 p([(13,14),(21,14),(25,12),(30,14),(31,17),(28,20),(24,22),(21,22),(16,20),(13,22),(8,21),(8,19),(10,16)],'coal',True)
 p([(11,17),(16,15),(21,16),(24,18),(21,20),(17,19),(13,20),(9,20)],'mid')
 l([(11,17),(16,15),(19,16)],'lit')
 p([(25,14),(29,15),(30,17),(27,19),(24,18)],'umber')
 l([(25,15),(28,16),(29,17)],'leather');r(27,16,1,1,'warm')
 # Slanting fold/scarf falls from the closed hood to the right lapel.
 p([(18,15),(24,15),(27,18),(26,21),(24,23),(21,27),(20,23),(22,19)],'sh',True)
 l([(24,17),(24,20),(22,23)],'lit')
 # Old repaired crescent clasp, offset from the hood (no symbol).
 p([(19,18),(21,17),(24,18),(25,20),(23,23),(20,22),(18,20)],'brassD',True)
 l([(20,19),(21,18),(23,19),(23,21),(21,22),(20,21)],'brass')
 r(20,19,2,1,'brassL');r(22,21,1,1,'brassL');r(22,20,1,1,'sh')
 # Long crooked hood: point leans back, black aperture turns left toward Jack.
 p([(12,7),(14,4),(18,3),(22,1),(25,1),(25,3),(29,5),(31,9),(30,12),(28,15),(25,17),(20,18),(16,17),(12,15),(10,12),(10,9)],'coal',True)
 p([(13,7),(15,5),(19,4),(23,2),(24,2),(25,4),(28,6),(29,8),(26,8),(23,6),(20,6),(17,7),(15,9),(12,10)],'petrol')
 p([(16,5),(19,4),(23,2),(24,2),(23,4),(20,5),(17,6),(14,8)],'mid')
 l([(14,7),(16,5),(19,4),(22,3)],'lit')
 p([(15,8),(18,7),(21,7),(23,9),(23,12),(21,15),(18,16),(14,14),(12,12),(12,10)],'void')
 l([(13,9),(15,8),(18,7),(21,7)],'warm')
 l([(12,10),(12,12),(14,14)],'mid')
 p([(24,8),(27,8),(29,10),(28,13),(25,15),(22,16),(28,13)],'sh')
 l([(28,7),(29,9),(28,11)],'mid')
 # Dark far hand and patched sleeve.
 p([(29,22),(31,23),(31,27),(28,29),(26,27),(27,24)],'coal',True)
 r(28,25,2,1,'leather');r(28,26,2,1,'skinD');r(28,26,1,1,'skin')
 if offer:
  # Extended left hand, readable empty palm. Same canonical pint is already drawn by Jack.
  p([(12,18),(15,19),(16,22),(13,24),(8,24),(6,22),(3,23),(1,22),(1,20),(4,18),(8,19),(10,18)],'coal',True)
  p([(11,19),(14,20),(14,22),(12,23),(9,23),(6,21),(4,21),(4,19),(7,20)],'petrol')
  l([(8,20),(11,19),(13,20)],'lit');l([(6,19),(6,21)],'warm')
  p([(1,20),(3,19),(5,20),(5,22),(2,22)],'skinD')
  r(2,20,2,2,'skin');r(2,20,1,1,'skinL');r(4,20,1,1,'skin')
 else:
  p([(10,20),(13,21),(14,24),(13,28),(10,29),(8,27),(8,23)],'coal',True)
  p([(10,21),(12,22),(13,24),(12,26),(9,25),(9,22)],'petrol')
  l([(10,22),(10,24),(11,25)],'lit')
  r(10,26,2,2,'skinD');r(10,26,1,1,'skinL')
 return im

def portrait():
 im=Image.new('RGBA',(32,32));p,r,l=painter(im,P)
 p([(0,31),(0,27),(3,23),(8,21),(18,19),(24,19),(29,22),(31,26),(31,31)],'coal',True)
 p([(1,28),(6,24),(11,23),(16,25),(20,28),(17,31),(1,31)],'petrol')
 l([(2,28),(6,25),(10,24)],'lit');p([(23,21),(27,23),(29,25),(27,28),(23,26)],'umber')
 l([(24,22),(27,24)],'warm')
 p([(8,8),(11,4),(17,3),(22,0),(25,0),(24,3),(28,5),(30,10),(29,15),(25,20),(20,23),(14,22),(9,19),(6,14),(6,10)],'coal',True)
 p([(8,10),(11,6),(17,4),(22,1),(24,1),(25,4),(28,6),(29,10),(26,10),(23,7),(19,6),(14,8),(10,11)],'petrol')
 l([(9,9),(12,6),(17,4),(22,2)],'lit')
 p([(11,10),(15,8),(19,8),(23,11),(23,15),(21,18),(17,20),(12,18),(9,15),(9,12)],'void')
 l([(10,11),(13,9),(16,8),(19,8)],'warm');l([(9,12),(9,15),(12,18)],'mid')
 p([(24,9),(27,10),(28,14),(25,18),(21,21),(23,17)],'sh')
 l([(27,8),(28,10),(28,12)],'mid')
 p([(15,22),(20,21),(24,23),(24,26),(21,30),(18,28),(17,25)],'sh',True)
 p([(19,24),(21,23),(24,24),(25,26),(23,29),(20,29),(18,27)],'brassD',True)
 l([(20,25),(21,24),(23,25),(23,27),(21,28),(20,27)],'brass')
 r(20,25,2,1,'brassL');r(22,27,1,1,'brassL');r(22,26,1,1,'sh')
 return im

J=dict(ink='#29252b',skin='#e7a574',shirt='#e6d6ac',green='#315c38',hilite='#66945b',beard='#a34b24',beardlit='#e77c32',boot='#563b29',buckle='#e8bd54')
grips=[(26,15),(23,18),(28,13)]
def jack_fall(i):
 im=Image.new('RGBA',(32,32));p,r,l=painter(im,J)
 # Identity: literal current game palette, green cap, square ginger beard,
 # olive vest, ivory shirt and boots. Pose pixels drawn from scratch.
 if i==0:
  # Arms flung out; knees separating.
  p([(11,23),(16,23),(16,28),(12,31),(7,30),(7,27)],'boot',True)
  p([(17,23),(21,23),(25,28),(25,30),(20,31),(17,28)],'boot',True)
  p([(9,14),(22,14),(23,19),(22,25),(10,25),(9,21)],'green',True)
  r(10,16,4,7,'shirt');r(14,24,4,1,'buckle')
  p([(10,14),(8,13),(5,9),(3,8),(1,10),(2,13),(6,18),(9,20),(11,18)],'skin',True)
  r(7,14,2,3,'shirt')
  p([(21,15),(25,12),(28,12),(29,14),(28,17),(24,20),(21,19)],'skin',True)
  r(22,16,2,3,'shirt')
  x,y=8,2
 elif i==1:
  # Tucking knees and drawing mug to chest.
  p([(11,22),(15,22),(19,25),(19,29),(16,30),(12,27),(9,27),(8,25)],'boot',True)
  p([(20,20),(24,21),(26,25),(25,28),(21,29),(17,26),(17,23)],'boot',True)
  p([(10,14),(21,14),(23,18),(21,24),(11,25),(9,21)],'green',True)
  r(11,16,4,7,'shirt');r(15,24,4,1,'buckle')
  p([(10,15),(7,15),(5,18),(7,21),(10,22),(12,19),(11,17)],'skin',True)
  r(9,16,2,3,'shirt')
  p([(21,15),(25,16),(25,19),(22,21),(19,20),(19,18)],'skin',True)
  r(20,16,2,2,'shirt')
  x,y=9,3
 else:
  # Curl for the descent, one elbow raised. Fist remains in front of mug grip.
  p([(12,22),(17,23),(18,27),(17,30),(12,30),(10,28),(9,24)],'boot',True)
  p([(18,22),(22,21),(26,24),(26,28),(21,29),(18,26)],'boot',True)
  p([(10,14),(21,14),(23,20),(22,25),(10,25),(9,21)],'green',True)
  r(11,16,4,7,'shirt');r(15,24,4,1,'buckle')
  p([(10,15),(7,13),(5,12),(3,15),(4,18),(8,21),(11,20)],'skin',True)
  r(8,15,2,4,'shirt')
  p([(20,15),(24,14),(25,11),(28,10),(30,12),(30,15),(27,18),(23,19),(21,19)],'skin',True)
  r(21,15,2,2,'shirt')
  x,y=9,3
 # Square, slightly exaggerated canonical Jack head. Eyes/mouth indicate surprise
 # without changing face identity. Cap is always intact and has original colors.
 r(x,y+3,16,12,'ink');r(x+1,y+4,14,10,'skin')
 r(x+1,y,14,4,'green');r(x+3,y,6,1,'hilite');r(x-1,y+3,18,3,'green')
 r(x+1,y+1,1,2,'ink');r(x+14,y+1,1,2,'ink')
 r(x+3,y+7,2,2,'ink');r(x+11,y+7,2,2,'ink')
 r(x+1,y+10,14,4,'beard');r(x+6,y+10,4,1,'beardlit')
 r(x+7,y+11,3,2,'ink')
 return im

def main():
 for sub in ('sprites','portraits'): (O/sub).mkdir(exist_ok=True)
 sheet=Image.new('RGBA',(80,40));sheet.paste(stranger(False),(0,0));sheet.paste(stranger(True),(40,0));sheet.save(O/'sprites'/'opening-stranger.png')
 portrait().save(O/'portraits'/'stranger.png')
 tumble=Image.new('RGBA',(96,32))
 for i in range(3):tumble.paste(jack_fall(i),(32*i,0))
 tumble.save(O/'sprites'/'jack-fall.png')
if __name__=='__main__':main()
