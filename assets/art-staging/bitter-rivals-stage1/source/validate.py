from PIL import Image
from pathlib import Path
import hashlib
root=Path(__file__).resolve().parents[1]
for char in ('mike-mcgurk','mark-mcflurp'):
    p=root/'sprites'/f'{char}.png'
    im=Image.open(p)
    assert im.mode=='RGBA' and im.size==(120,128)
    assert set(im.getchannel('A').get_flattened_data())=={0,255}
    assert len({v for v in im.get_flattened_data() if v[3]})<=20
    frames=[]
    for row in range(4):
        for col in range(5):
            f=im.crop((24*col,32*row,24*(col+1),32*(row+1)))
            box=f.getbbox()
            assert box and box[0]>=1 and box[2]<=23 and box[3]==32
            for x in range(24):
                if f.getpixel((x,31))[3]:
                    assert 4<=x<=19
            frames.append(f.tobytes())
    assert len(set(frames))==20
    print(f'{p.relative_to(root)} 120x128 RGBA: all 20 unique frames, grid/alpha/feet/palette PASS; sha256 {hashlib.sha256(p.read_bytes()).hexdigest()}')
    p=root/'portraits'/f'{char}.png'
    im=Image.open(p)
    assert im.mode=='RGBA' and im.size==(32,32)
    assert set(im.getchannel('A').get_flattened_data())=={0,255}
    assert 8<=len({v for v in im.get_flattened_data() if v[3]})<=20
    print(f'{p.relative_to(root)} 32x32 RGBA: alpha/palette PASS; sha256 {hashlib.sha256(p.read_bytes()).hexdigest()}')
for p in sorted((root/'previews').glob('*-native.png')):
    assert Image.open(p).size==(384,216)
    print(f'{p.relative_to(root)} 384x216 PASS')
print('Static visual inspection completed; no engine or live tests claimed.')
