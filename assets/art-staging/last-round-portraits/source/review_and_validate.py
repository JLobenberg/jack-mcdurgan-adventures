"""Verify native art; build a contact sheet with actual production UI pixels.
Usage: python review_and_validate.py /path/to/pinned/repository /path/to/concept-reference.jpg
The second path is the original approved high-resolution portrait sheet; it is not copied to delivery.
"""
import sys,json,hashlib
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
root=Path(__file__).resolve().parents[1]
repo=Path(sys.argv[1])
old=root/'portraits'
ref=repo/'assets/art-staging/dialogue-portraits/portraits'
ui=repo/'assets/ui'
src=Image.open(sys.argv[2]).convert('RGB')
assert src.size==(1086,362)
names=[
("jack","Jack","approved; current JPG"),("melvin","Melvin","approved; current JPG"),("mr-farty-pants","Mr. Farty Pants","approved; current JPG"),("stranger","Stranger","reuse opening art"),
("publican","Publican","new"),("mayor-mcwuzzle","Mayor McWuzzle","new"),("porter","Porter","new"),("ale-seller","Ale Seller","new"),
("traveler","Traveler","new"),("otherworld-custodian","Otherworld Custodian","new · shrine voice"),("mike-mcgurk","Mike McGurk","approved; already mapped"),("mark-mcflurp","Mark McFlurp","approved; already mapped")]
spec=json.loads((ui/'dialogue-ui.json').read_text())
frame=Image.open(ui/'portrait-frame.png').convert('RGBA')
assert frame.size==(42,42) and spec['portraitFrame']['portraitRect']==[5,5,32,32]
assert spec['portraitFrame']['positionRelativeToFrame'][0]+42<spec['frame']['textRectWithPortrait'][0]
assert tuple(spec['frame']['size'])==(304,64)
def fn(size,bold=False):
    f='DejaVuSans-Bold.ttf' if bold else 'DejaVuSans.ttf'
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/'+f,size)
def text(d,xy,s,size=13,color='#e4dbc6',bold=False):d.text(xy,s,font=fn(size,bold),fill=color)
def pxsize(w,u):return round(w*u)
def in_frame(portrait,u,high=False):
    # Current game.html CSS computes --u via clamp(.403125*s,1.75px,1.2*s).
    b=frame.resize((pxsize(42,u),)*2,Image.Resampling.NEAREST)
    p=portrait.resize((pxsize(32,u),)*2,Image.Resampling.LANCZOS if high else Image.Resampling.NEAREST)
    b.alpha_composite(p.convert('RGBA'),(pxsize(5,u),pxsize(5,u)))
    return b
def stats(f):
    a=Image.open(f);assert a.mode=='RGBA' and a.size==(32,32)
    coords={(x,y) for y in range(32) for x in range(32) if a.getpixel((x,y))[3]}
    assert coords and len(coords)<1024
    assert set(a.getchannel('A').getdata())=={0,255}
    assert all(a.getpixel((x,y))==(0,0,0,0) for y in range(32) for x in range(32) if (x,y) not in coords)
    colors={a.getpixel(p)[:3] for p in coords}
    vis=set();stack=[next(iter(coords))]
    while stack:
        x,y=stack.pop()
        if (x,y) in vis or (x,y) not in coords:continue
        vis.add((x,y));stack.extend((x+dx,y+dy) for dx in (-1,0,1) for dy in (-1,0,1))
    assert vis==coords, f
    assert len(colors)<=22 and a.getbbox()[-1]==32
    b=f.read_bytes()
    return dict(file=f.name,dimensions=[32,32],opaqueColors=len(colors),opaquePixels=len(coords),alpha=[0,255],bounds=list(a.getbbox()),connectedSilhouette=True,gitBlob=hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest(),sha256=hashlib.sha256(b).hexdigest())
st=[]
# One complete sheet, 32x32 native pixels at 3x and CSS display previews at 1x and 3x.
W,H=1052,770
page=Image.new('RGB',(W,H),'#171e22');d=ImageDraw.Draw(page)
text(d,(16,10),'THE LAST ROUND · dialogue portrait roster',22,bold=True)
text(d,(16,41),'Native PNG ×3 on left; actual portrait-frame art at 1× (38 px face) and 3× (56 px face) on right.',13,color='#bcc5c0')
text(d,(16,60),'Existing trio display samples use the shipped high-resolution JPG; new files are original 32×32 hard-alpha PNGs.',12,color='#bcc5c0')
for i,(id,n,status) in enumerate(names):
    x=12+(i%4)*260;y=87+(i//4)*225
    d.rounded_rectangle((x,y,x+252,y+215),radius=5,fill='#25342f',outline='#445b50')
    text(d,(x+9,y+7),n,15,bold=True)
    text(d,(x+9,y+29),status,11,color='#d4bc80')
    f=old/(id+'.png') if (old/(id+'.png')).exists() else ref/(id+'.png')
    st.append(dict(id=id,**stats(f)))
    a=Image.open(f).convert('RGBA');b=a.resize((96,96),Image.Resampling.NEAREST)
    # aligned against real UI panel colors
    d.rectangle((x+9,y+51,x+106,y+148),fill='#243d35');page.paste(b,(x+10,y+52),b)
    display=src.crop((i*362,0,(i+1)*362,362)).convert('RGBA') if i<3 else a
    for u,dx,dy in [(1.2,133,63),(1.75,165,127)]:
        v=in_frame(display,u,i<3);page.paste(v,(x+dx,y+dy),v)
    text(d,(x+9,y+158),'Native ×3',12)
    text(d,(x+124,y+51),'1× dialogue',10,color='#b8c5b9')
    text(d,(x+155,y+114),'3× dialogue',10,color='#b8c5b9')
    # small truly unscaled PNG
    page.paste(a,(x+10,y+176),a)
    text(d,(x+46,y+181),'32×32',11,color='#b8c5b9')
page.save(root/'previews/last-round-portrait-contact.png')
# Assert existing stranger byte identity with opening art stage and original trio unchanged.
assert next(x for x in st if x['id']=='stranger')['gitBlob']=='fdcad6868703818a89f43d44660b911253d6bbc5'
assert next(x for x in st if x['id']=='jack')['gitBlob']=='f2cb5e9649691e1536614b8b5a63c4ca03d225f2'
assert next(x for x in st if x['id']=='melvin')['gitBlob']=='59307aa69764f7c27dc1db61840a6a20f6c39f98'
assert next(x for x in st if x['id']=='mr-farty-pants')['gitBlob']=='f57a8b5337345aba79b01c2e6718032878c19e70'
assert next(x for x in st if x['id']=='mike-mcgurk')['gitBlob']=='f2c9c0879bf0b28bcf4c6aceedb3991dbbea1d69'
assert next(x for x in st if x['id']=='mark-mcflurp')['gitBlob']=='35b21fc777b87d422ca9b9fe00636430ac8a1e12'
(root/'validation.json').write_text(json.dumps({'status':'passed','auditCommit':'ab0940f0e201042f24038c731efac2e5a5fb656f','checks':'32x32, RGBA, binary alpha, transparent RGB zero, connected 8-neighbor silhouette, nonempty, bottom crop, <=22 visible colors, original SHA checks, real frame dimensions and text clearance','samples':['384x216 CSS stage; u=1.2, 38.4px face','1152x648 CSS stage; u=1.75, 56px face'],'preview':'static composite using real UI art; not live browser or integration','portraits':st},indent=2)+'\n')
print('PASS',len(st),'portraits')
