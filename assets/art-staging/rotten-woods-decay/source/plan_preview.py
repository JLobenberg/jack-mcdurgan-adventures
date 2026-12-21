"""Create coordinate-specific art-only overlay proposal for exported current dry_forest.
No room data or gameplay writes. Input map.json must come from export-map.mjs.
"""
import json, math,sys,random
from pathlib import Path
P=Path(__file__).resolve().parents[1]
m=json.loads(Path(sys.argv[1]).read_text())
assert m['id']=='dry_forest' and m['bounds']['maxX']==80 and m['bounds']['maxY']==64
T=m['terrain']['rows']
props=m['props']
# Zones explicitly follow the actual route: south healthy, camp logs visibly
# spoiled, mushroom connector interior, freight east darkest. Shrine no-change disc.
def zone(x,y):
    if math.hypot(x-28,y-11)<9:return 'refuge'
    if y>=55:return 'southern-fringe'
    if x>=58 and y<43:return 'east-freight'
    if 32<=x<60 and 18<=y<39:return 'hollow-interior'
    if 7<=x<=33 and 33<=y<55:return 'logging-camp'
    if 6<=x<32 and 15<=y<=33:return 'western-trail'
    return 'ordinary-woods'
def h(x,y,k=0):return (int(round(100*x))*92821+int(round(100*y))*68917+int(k)*6067)%997
replacements=[]
for p in props:
    x,y=p['x'],p['y'];z=zone(x,y);id=p['id'];new=None
    if p.get('art'):continue
    if id=='tree-woodland-a' and abs(x-51.28)<1e-8 and y==31:
        new='hollow-heart';z='hollow-interior'
    elif id in ('tree-woodland-a','tree-woodland-b','tree-birch-a'):
        # Preserve every larger healthy 48×64 oak/willow, as well as all untouched fringe/refuge.
        chance={'logging-camp':.68,'hollow-interior':.88,'east-freight':.95,'western-trail':.4}.get(z,0)
        if h(x,y,19)/997 < chance:
            choices={'logging-camp':['tree-split','tree-split','tree-hollow','tree-fungal-shelf'],
                     'hollow-interior':['tree-hollow','tree-fungal-shelf','tree-hollow','tree-split'],
                     'east-freight':['tree-hollow','tree-fungal-shelf','tree-split','tree-fungal-shelf'],
                     'western-trail':['tree-fungal-shelf','tree-split','tree-fungal-shelf','tree-hollow']}[z]
            new=choices[h(x,y,7)%4]
    elif z=='east-freight' and id in ('tree-oak-b','tree-willow-b') and (p['index'] in (165,207,212,225)):
        # Crown loss: smaller 32x48 snag instead of a large live canopy; the original
        # 1 x .75 footprint is unchanged and lies within its flared root shape.
        new='tree-fungal-shelf' if p['index'] in (165,225) else 'tree-split'
    elif z=='logging-camp' and id=='fallen-log-a':new='hollow-log'
    elif z=='logging-camp' and id=='stump-a':new='rotten-stump'
    elif z in ('hollow-interior','east-freight','western-trail') and id=='mushrooms-gold-a' and h(x,y,5)%5!=0:
        new='fungus-cluster'
    if new:
        assert p['blocks'] and p['footprint']
        replacements.append(dict(index=p['index'],id=id,x=x,y=y,originalFile=p['artFile'],originalFootprint=p['footprint'],art=new,zone=z))
heart=[p for p in replacements if p['art']=='hollow-heart']
assert len(heart)==1 and heart[0]['originalFootprint']=={'w':.75,'d':.5}
# Ground overlays: centre on exact integer tiles with 2×2 coverage. Entire
# footprint must be grass; exclude a 9-tile shrine radius, pickups, stations,
# portal approach points and spawn circles. No path, stone or dirt pixels covered.
decals=[]
important=[*m['pickups'],*m['interactables'],*m['enemies'],*m['spawns'].values()]
important.extend(m['ordinary']['posts'][i][j] for i in range(len(m['ordinary']['posts'])) for j in range(len(m['ordinary']['posts'][i])))
def eligible(x,y):
    if x<3 or y<3 or x>77 or y>61:return False
    if y>=55 or math.hypot(x-28,y-11)<10:return False
    if any(T[cy][cx]!='g' for cy in (y-1,y) for cx in (x-1,x)):return False
    if any(math.hypot(x-(q['x'] if isinstance(q,dict) else q[0]),y-(q['y'] if isinstance(q,dict) else q[1]))<2.25 for q in important):return False
    if m.get('rescuePocket') and math.hypot(x-m['rescuePocket']['x'],y-m['rescuePocket']['y'])<4:return False
    if any(abs(x-q['x'])<2 and abs(y-q['y'])<2 for q in decals):return False
    return True
# Deliberate dense patch of litter along the west/east legs surrounding Hollow Heart.
manual=[(49,29,'leaf-litter'),(51,29,'exposed-root'),(53,29,'leaf-litter'),(56,29,'dark-pooled-water'),
        (49,32,'dark-pooled-water'),(51,32,'exposed-root'),(53,32,'leaf-litter'),(55,32,'leaf-litter'),
        (50,34,'leaf-litter'),(53,34,'dark-pooled-water'),(55,34,'exposed-root'),(57,31,'leaf-litter'),
        (49,23,'leaf-litter'),(51,23,'exposed-root'),(54,23,'leaf-litter'),
        (69,24,'dark-pooled-water'),(72,24,'leaf-litter'),(76,24,'exposed-root'),(75,27,'dark-pooled-water'),
        (66,14,'leaf-litter'),(65,17,'leaf-litter'),(70,12,'leaf-litter'),(73,12,'leaf-litter'),(76,13,'exposed-root'),
        (69,22,'leaf-litter'),(73,22,'leaf-litter'),(76,22,'leaf-litter'),(63,20,'leaf-litter'),
        (67,27,'leaf-litter'),(70,29,'leaf-litter'),(73,28,'leaf-litter'),
        (11,45,'leaf-litter'),(12,52,'exposed-root'),(25,51,'leaf-litter'),(28,44,'leaf-litter')]
for x,y,a in manual:
    if eligible(x,y):decals.append(dict(x=x,y=y,art=a,zone=zone(x,y),layer='ground'))
# Deterministic sparse groups off the road; more water/root marks in the east.
rng=random.Random(632)
candidates=[(x+rng.choice([-1,0,1]),y+rng.choice([-1,0,1])) for y in range(8,55,3) for x in range(5,77,3)]
rng.shuffle(candidates)
for x,y in candidates:
    z=zone(x,y)
    if z not in ('east-freight','hollow-interior','logging-camp','western-trail'):continue
    chance={'east-freight':.81,'hollow-interior':.62,'logging-camp':.45,'western-trail':.24}[z]
    if h(x,y,23)/997>=chance or not eligible(x,y):continue
    a=['leaf-litter','leaf-litter','exposed-root','dark-pooled-water'][h(x,y,37)%4]
    if z=='logging-camp':a=['leaf-litter','leaf-litter','leaf-litter','exposed-root'][h(x,y,37)%4]
    if z=='east-freight':a=['leaf-litter','dark-pooled-water','exposed-root','leaf-litter'][h(x,y,37)%4]
    # Water patches never form an evenly spaced row or dense repeated chain.
    if a=='dark-pooled-water' and any(q['art']==a and math.hypot(x-q['x'],y-q['y'])<5 for q in decals):
        a='leaf-litter'
    decals.append(dict(x=x,y=y,art=a,zone=z,layer='ground'))
# Ground accents are placed without repeated rows or directional light flips.
assert all(T[q['y']+dy][q['x']+dx]=='g' for q in decals for dy in (-1,0) for dx in (-1,0))
assert all(math.hypot(q['x']-28,q['y']-11)>=10 for q in decals)
assert all(not props[p['index']].get('art') for p in replacements)
# No collider edits; for independent QA, materialize source collision fingerprint (hash).
import hashlib
digest=hashlib.sha256(json.dumps(m['colliders'],sort_keys=True,separators=(',',':')).encode()).hexdigest()
plan=dict(status='art-only proposed art overrides, not a room definition',
          auditCommit='ab0940f0e201042f24038c731efac2e5a5fb656f',room='dry_forest',campaign='test3',
          sourcePropCount=len(props),sourceColliderCount=len(m['colliders']),colliderFingerprint=digest,
          bounds=m['bounds'],replaceArtOnly=replacements,groundDecals=decals,
          note='Existing prop id, x, y, index, footprint, blocking flags remain exactly as-authored; new decals are ground render only. Source paths and placements are suggestions, not a runtime manifest.')
(P/'placement-plan.json').write_text(json.dumps(plan,indent=2)+'\n')
from collections import Counter
print('Art-only replacements:',len(replacements),Counter(x['zone'] for x in replacements),Counter(x['art'] for x in replacements))
print('Ground decals:',len(decals),Counter(x['zone'] for x in decals),Counter(x['art'] for x in decals))
print('Hollow Heart:',heart)
print('No grass-only overlap with roads. Colliders kept:',len(m['colliders']))
