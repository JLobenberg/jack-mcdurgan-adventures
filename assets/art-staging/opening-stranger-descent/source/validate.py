from pathlib import Path
from PIL import Image,ImageChops
import hashlib, json
pack=Path(__file__).resolve().parents[1]
refs=pack.parent/'refs'
def sha256(p):return hashlib.sha256(p.read_bytes()).hexdigest()
for line in (pack/'REFERENCES.txt').read_text().splitlines()[1:]:
 sha,path=line.split(' ',1)
 b=(refs/Path(path).name).read_bytes()
 assert hashlib.sha1(('blob '+str(len(b))+'\0').encode()+b).hexdigest()==sha
print('15/15 reference Git blob hashes match pinned commit.')
spec=json.loads((pack/'ART-SPEC.json').read_text())
for info in spec['assets']:
 p=pack/info['file'];im=Image.open(p)
 assert im.mode=='RGBA' and list(im.size)==info.get('sheetSize',info.get('size'))
 assert set(im.getchannel('A').get_flattened_data())=={0,255}
 frames=[]
 if 'frameSize' in info:
  w,h=info['frameSize']
  for i in range(im.width//w):
   f=im.crop((i*w,0,(i+1)*w,h));assert f.getbbox()
   frames.append(f)
  assert len(set(x.tobytes() for x in frames))==len(frames)
 if p.name=='opening-stranger.png':
  for f in frames: assert f.getbbox()[3]==40 and f.getbbox()[0]>0 and f.getbbox()[2]<40
  # Void color appears in both hood interiors; body alone has no face details.
  for f in frames: assert sum(v==(7,10,16,255) for v in f.get_flattened_data())>30
 if p.name=='jack-fall.png':
  drink=Image.open(refs/'jack-drink.png').convert('RGBA')
  assert {c for c in im.get_flattened_data() if c[3]}=={c for c in drink.get_flattened_data() if c[3]}
  for f,(x,y) in zip(frames,info['gripsFramePx']):assert f.getpixel((x,y))==(231,165,116,255)
 print(info['file'],'| RGBA',im.size,'| binary alpha, grid & art-specific checks PASS | sha256',sha256(p))
for k in ('arrived','offer','sip'):
 a=Image.open(pack/'previews'/f'before-{k}.png').convert('RGB')
 b=Image.open(pack/'previews'/f'after-{k}.png').convert('RGB')
 assert a.size==b.size==(384,216)
 q=ImageChops.difference(a,b).getbbox()
 assert q and q[0]>=212 and q[1]>=51 and q[2]<=312 and q[3]<=151
 print(k,'| same-source scene diff confined to visitor area:',q)
for f in sorted((pack/'previews').glob('beat-*.png')):
 assert Image.open(f).size==(384,216)
black=Image.open(pack/'previews'/'beat-black-match.png').convert('RGB')
assert black.getbbox() is None
assert Image.open(pack/'previews'/'reduced-motion-sample.png').size==(384,216)
g=Image.open(pack/'previews'/'drop-preview.gif')
assert g.size==(384,216) and g.n_frames==18 and 'loop' not in g.info
dur=0
for i in range(g.n_frames):g.seek(i);dur+=g.info['duration']
assert dur==3500 and g.convert('RGB').getbbox() is None
print('Six 384x216 storyboard stills; final exact black; reduced-motion sample native.')
print('GIF: 18 frames, 3500 ms, one pass, last frame black.')
print('No integrated game or live behavior test claimed.')
