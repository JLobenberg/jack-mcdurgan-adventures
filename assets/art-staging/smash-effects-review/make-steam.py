"""Native original pixel sprites; requires Pillow. No production asset is modified."""
from pathlib import Path
from PIL import Image, ImageDraw

HERE=Path(__file__).resolve().parent
ASSETS=HERE.parent.parent
BASE=HERE.parent/"forgotten-underworks"/"F-machinery"/"png"
PAL={"o":"#53666a","s":"#879394","m":"#b9c1b6","l":"#d8ded0","h":"#edf2df"}
W,H=24,32

def frame(body,shadow,light,high,motes):
    im=Image.new("RGBA",(W,H)); d=ImageDraw.Draw(im)
    for points,col in [(body,"o"),(shadow,"s"),(light,"m"),(high,"l")]:
        if points: d.polygon(points,fill=PAL[col])
    for box,col in motes:d.rectangle(box,fill=PAL[col])
    return im

# Every active cell touches the same nozzle contact at (12,28);
# new masses form at the stem while the upper billows shift and change silhouette.
frames=[
frame([(10,29),(9,27),(9,23),(7,22),(7,19),(5,17),(5,14),(7,12),(7,10),(10,8),(12,8),(13,5),(16,4),(19,5),(21,7),(21,11),(19,13),(19,16),(17,18),(17,21),(15,23),(14,27),(13,29)],
 [(11,28),(10,25),(11,22),(8,21),(8,18),(6,16),(6,14),(9,12),(9,10),(13,10),(14,6),(17,5),(20,7),(20,10),(17,13),(18,16),(16,17),(16,20),(14,22),(13,28)],
 [(10,24),(12,21),(9,20),(9,17),(8,16),(8,14),(10,13),(11,11),(15,11),(15,8),(17,7),(18,8),(18,10),(15,13),(16,15),(14,17),(14,20),(13,23),(12,26)],
 [(10,14),(11,12),(13,12),(13,14),(11,15),(10,17),(9,16)],
 [((15,6,16,6),"l"),((5,10,6,11),"s"),((20,3,21,4),"s"),((11,28,12,28),"l")]),
frame([(10,29),(9,26),(9,23),(6,21),(5,19),(5,16),(3,14),(3,11),(5,9),(7,9),(8,6),(11,5),(12,7),(15,6),(18,6),(20,8),(20,11),(22,13),(22,16),(19,19),(16,19),(16,23),(14,26),(13,29)],
 [(11,28),(10,25),(10,22),(7,20),(6,18),(7,16),(4,13),(4,11),(6,10),(8,11),(9,7),(11,6),(13,9),(16,7),(19,8),(19,12),(21,14),(20,16),(18,18),(15,18),(15,22),(13,25),(12,28)],
 [(11,26),(12,23),(11,21),(8,19),(8,16),(6,14),(6,12),(9,12),(10,9),(12,9),(14,11),(16,10),(18,10),(18,13),(20,14),(18,16),(15,16),(13,19),(14,21),(12,23)],
 [(7,12),(9,12),(9,14),(11,15),(10,17),(8,16),(7,14)],
 [((10,8,11,8),"l"),((15,10,16,10),"l"),((3,5,4,6),"s"),((11,28,12,28),"m")]),
frame([(10,29),(9,27),(9,23),(7,22),(7,19),(9,17),(7,15),(5,15),(3,13),(3,10),(5,8),(8,8),(9,5),(12,4),(15,6),(17,4),(19,5),(20,7),(19,10),(21,12),(21,15),(18,17),(16,17),(16,21),(14,23),(14,27),(13,29)],
 [(11,28),(10,26),(10,22),(8,21),(8,19),(11,17),(8,14),(5,14),(4,13),(4,10),(6,9),(9,9),(10,6),(12,5),(15,7),(17,5),(19,6),(19,8),(17,11),(20,13),(20,15),(17,16),(15,16),(15,20),(13,22),(13,27)],
 [(11,26),(11,22),(10,21),(10,19),(13,17),(11,15),(9,13),(6,13),(5,11),(7,10),(10,11),(11,8),(13,7),(15,9),(16,8),(18,8),(16,11),(18,13),(16,15),(14,15),(13,20),(12,23)],
 [(6,10),(8,10),(9,12),(8,13),(6,12)],
 [((11,7,12,7),"l"),((16,6,17,6),"m"),((2,16,3,17),"s"),((20,2,21,3),"s"),((11,28,12,28),"l")]),
frame([(10,29),(9,27),(9,24),(7,22),(6,20),(6,17),(8,15),(8,12),(10,10),(10,8),(12,6),(15,6),(17,8),(18,10),(21,11),(22,14),(20,16),(18,16),(18,19),(16,21),(15,22),(15,25),(13,29)],
 [(11,28),(10,26),(10,23),(8,21),(7,19),(7,17),(10,15),(9,13),(11,11),(11,9),(13,7),(15,7),(17,9),(17,11),(20,12),(21,14),(19,15),(17,15),(17,18),(15,20),(14,22),(14,24),(12,28)],
 [(11,25),(12,22),(9,20),(9,18),(11,16),(11,13),(12,11),(13,9),(15,9),(16,12),(19,13),(17,14),(15,14),(15,17),(13,19),(13,22)],
 [(10,18),(11,17),(12,17),(12,19),(11,20),(10,20)],
 [((12,10,13,10),"l"),((5,12,6,13),"s"),((16,2,18,3),"s"),((19,4,20,5),"m"),((11,28,12,28),"m")])
]
warning=frame([(10,29),(10,26),(8,24),(8,22),(10,20),(13,20),(15,22),(15,24),(13,26),(13,29)],
 [(11,28),(11,26),(9,24),(9,22),(11,21),(13,21),(14,22),(14,24),(12,26),(12,28)],
 [(10,22),(12,22),(12,24),(11,25),(10,24)],None,
 [((14,17,15,18),"s"),((11,28,12,28),"m")])
strip=Image.new("RGBA",(96,32))
for i,f in enumerate(frames):strip.paste(f,(i*24,0))
strip.save(HERE/"steam-active-anchored.png")
warning.save(HERE/"steam-warning-wisp.png")
for i,f in enumerate(frames):
    assert set(f.getchannel("A").get_flattened_data())=={0,255}
    assert f.getpixel((12,28))[3]==255
assert strip.size==(96,32) and warning.size==(24,32)

# Native room-scale review, not screenshots. Render model follows the
# exact 16 px/tile floor projection; ring approximated in Pillow.
floor=Image.open(HERE.parent/"dark-dungeon-starter"/"underkeep-floor-a.png").convert("RGBA")
old=Image.open(BASE/"under-steam-fx.png").convert("RGBA")
outlet=Image.open(BASE/"under-pressure-outlet-released.png").convert("RGBA")
closed=Image.open(BASE/"under-pressure-outlet-closed.png").convert("RGBA")
bolt=Image.open(ASSETS/"sprites/combat/vessel-bolt.png").convert("RGBA")
keg=Image.open(ASSETS/"sprites/keg-projectile.png").convert("RGBA")
def backdrop():
    im=Image.new("RGBA",(384,216))
    for y in range(0,216,16):
        for x in range(0,384,16):im.alpha_composite(floor,(x,y))
    return im
def sample(im,x,y,asset,proposal=False,active=False,disabled=False):
    d=ImageDraw.Draw(im)
    if active or (asset is warning and not disabled):
        ring="#caedff" if active else "#ff2a2a"
        d.ellipse((x-22,y-22,x+22,y+22),outline="#1a0505",width=3)
        d.ellipse((x-21,y-21,x+21,y+21),outline=ring,width=2)
    im.alpha_composite(closed if disabled else outlet,(x-12,y-16))
    if asset:im.alpha_composite(asset,(x-12,y-38 if proposal else y-32))
def say(im,p,s):ImageDraw.Draw(im).text(p,s,fill="#fff1c8",stroke_width=1,stroke_fill="#1a2025")
im=backdrop()
xs=[40,112,184,256,328]
say(im,(8,6),"SHIPPED: SAME PUFFS SHIFT UP THEN SNAP BACK")
say(im,(8,105),"PROPOSED: NOZZLE-ANCHORED PUFFS")
for i,x in enumerate(xs):
    if i==0:
        sample(im,x,75,None)
        sample(im,x,174,warning,True)
        say(im,(x-17,83),"WARN")
        say(im,(x-17,183),"WARN")
        # warning mark on old no-plume cell
        d=ImageDraw.Draw(im);d.ellipse((x-22,75-22,x+22,75+22),outline="#ff2a2a",width=3)
        im.alpha_composite(outlet,(x-12,75-16))
    elif i<4:
        sample(im,x,75,old.crop(((i-1)*24,0,i*24,32)),active=True)
        sample(im,x,174,frames[i-1],True,active=True)
        say(im,(x-15,83),f"F{i-1}")
        say(im,(x-15,183),f"F{i-1}")
    else:
        sample(im,x,75,old.crop((72,0,96,32)),active=True)
        sample(im,x,174,frames[3],True,active=True)
        say(im,(x-15,83),"F3");say(im,(x-15,183),"F3")
im.save(HERE/"steam-compare-native.png")
im.resize((1152,648),Image.Resampling.NEAREST).save(HERE/"steam-compare-3x.png")
# Actual strips, nearest-neighbor, side by side on neutral dungeon slate.
sheet=Image.new("RGB",(600,460),"#29363d");d=ImageDraw.Draw(sheet)
def row(label,art,y,k=5):
    d.text((10,y),label,fill="white")
    scaled=art.resize((art.width*k,art.height*k),Image.Resampling.NEAREST)
    sheet.paste(scaled,(10,y+17),scaled)
row("EXISTING  |  4 x 24 x 32",old,4,4)
row("PROPOSED  |  4 x 24 x 32 + WARNING WISP",strip,153,4)
w=warning.resize((96,128),Image.Resampling.NEAREST);sheet.paste(w,(407,170),w)
row("WARDEN / KEEPER  |  KEEP EXISTING SEAL BOLT",bolt,305,4)
row("ORDINARY KEG LOBBER  |  KEEP EXISTING KEG",keg,386,3)
sheet.save(HERE/"effect-strips-review.png")

# Compare the actual current body and combat artwork at its 1.8x scale.
# This is a pose study. The cast pose is proposed, not present in released game.
from PIL import ImageChops
assert all(ImageChops.difference(old.crop((i*24,7-i*2,(i+1)*24,27-i*2)),old.crop((0,7,24,27))).getbbox(alpha_only=False) is None for i in range(4))
boss=Image.open(ASSETS/"sprites/shambler.png").convert("RGBA").crop((0,96,24,128))
attack=Image.open(HERE.parent/"valley-batches-1-2"/"enemies"/"shambler-combat.png").convert("RGBA").crop((80,0,120,40))
def shade(im):
    r,g,b,a=im.split()
    rgb=Image.merge("RGB",(r,g,b))
    tinted=ImageChops.multiply(rgb,Image.new("RGB",rgb.size,(169,235,187)));tinted.putalpha(a)
    return tinted
def shown_actor(img,x,y,pose):
    # Normal frame 24x32 and action frame 40x40, each at 1.8x.
    # Keep the Warden tint on the existing action art for continuity.
    v=shade(pose).resize((round(pose.width*1.8),round(pose.height*1.8)),Image.Resampling.NEAREST)
    img.alpha_composite(v,(x-v.width//2,y-v.height))
def shot(img,x,y,cell,scale=1.):
    p=bolt.crop((16*cell,0,16*(cell+1),16))
    n=round(16*scale);p=p.resize((n,n),Image.Resampling.NEAREST)
    img.alpha_composite(p,(int(x-n/2),int(y-n/2)))
ward=backdrop()
say(ward,(8,5),"CURRENT: IDLE + BOLT")
shown_actor(ward,70,84,boss);shot(ward,70,54,0)
say(ward,(202,5),"PROPOSED: CAST GESTURE")
shown_actor(ward,260,84,attack);shot(ward,283,54,0)
say(ward,(8,110),"CURRENT: CENTRED IMPACT")
d=ImageDraw.Draw(ward);d.ellipse((60,165,104,209),outline="#ffd187",width=2)
shot(ward,82,187,1,1.6)
say(ward,(196,110),"PROPOSED: FOOT ANCHOR")
d.ellipse((268,165,312,209),outline="#ffd187",width=2)
shot(ward,290,187-13,1,1.6)
ward.save(HERE/"warden-pose-native.png")
ward.resize((1152,648),Image.Resampling.NEAREST).save(HERE/"warden-pose-3x.png")
