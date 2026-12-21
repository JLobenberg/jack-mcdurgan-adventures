import test from "node:test";
import assert from "node:assert/strict";
import {cellarAnchors,rootCellarV2} from "../src/data/world/rootCellarV2.js";
import {campaignById} from "../src/data/campaigns.js";
import {companyRooms} from "../src/data/company.js";
import {createState,findInteractable,respawn} from "../src/sim/index.js";
import {installMechanisms,tickMechanisms,useDevice} from "../src/sim/mechanisms.js";
import {createStory} from "../src/story/story.js";
import {floorMap} from "../src/ui/floorMap.js";
import {walkable} from "./walkable.js";

import {readFileSync} from "node:fs";
import {activeColliders,indexDefs,restoreState,step,setMugTier} from "../src/sim/index.js";
import {roomForCombatProfile} from "../src/sim/combatProfile.js";
import {resolveCircleAabb} from "../src/sim/collision.js";
import {stepWaves,WAVE_DELAY} from "../src/sim/waves.js";
import {countOf} from "../src/sim/inventory.js";
import {makeSave,sanitizeSave} from "../src/save/save.js";

const [room]=rootCellarV2.rooms;
const defs=indexDefs(JSON.parse(readFileSync("assets/props/manifest.json")),"props");
function start(flags={},save=null) {
  const s=createState(room,defs), story=createStory(flags);
  if(save) story.load(save.story);
  installMechanisms(s,story);
  if(save) restoreState(s,sanitizeSave(save,room,5));
  function tick(){
    tickMechanisms(s,story);
    for(const g of s.gates) if(g.openWhen) g.open=!!story.get(g.openWhen);
  }
  function use(id){
    const target=s.interactables.find(i=>i.id===id);
    assert.ok(target,id);
    const message=useDevice(s,story,target);
    tick();
    return message;
  }
  tick();
  return {s,story,tick,use,reload:()=>start({},makeSave(s,story))};
}

test("preview is isolated from legacy Adventure and stops at the vault threshold",()=>{
  const campaign=campaignById("root-cellar-v2");
  assert.ok(campaign.sessionOnly && campaign.development && campaign.template);
  assert.equal(campaignById("cellar").start,"dry_root");
  assert.equal(campaignById("dock").start,"dry_dock");
  assert.equal(companyRooms[room.id],undefined);
  assert.deepEqual(room.exits,[]);
  assert.deepEqual(room.portalZones,{});
  assert.ok(!room.enemies.some(e=>e.kind==="guardian"));
  assert.equal(room.gates.filter(g=>g.art==="barrel").length,34);
  assert.equal(room.plan.fixtures.filter(o=>o.kind==="chest").length,7);
  const {s}=start({root_drain:true,root_waves:true,root_key:true,root_guardian_key:true,root_done:true,nell_ledger:true});
  const can=walkable(s);
  for(const [name,[x,y]] of Object.entries(cellarAnchors))
    assert.equal(can(x,y),!["vault","dock","hoist"].includes(name),name);
  assert.ok(can(80,23) && !can(80,20));
  for(const f of room.barriers.filter(b=>b.kind==="fitting"))
    assert.ok(!room.barriers.some(b=>b.kind==="wall" &&
      Math.abs(f.x-b.x)<(f.w+b.w)/2 && Math.abs(f.y-b.y)<(f.h+b.h)/2),JSON.stringify(f));
  for(const e of [...s.enemies,...room.waves[0].enemies,...s.gates.filter(g=>g.art==="barrel")])
    assert.ok(!activeColliders(s).some(w=>w.id!=="gate:"+e.id && resolveCircleAabb({...e},e.radius||.49,w)),e.id);
});

test("survey exposes the flooded path but hides the cache, and the vent must precede hydraulic routing",()=>{
  const {s,story,use}=start();
  assert.doesNotMatch(floorMap(story,s),/Deep Vault/);
  use("root_survey");
  assert.ok(story.matches({root_survey:true,nell_marks:true}));
  const wet=floorMap(story,s);
  assert.match(wet,/Deep Vault/);
  assert.match(wet,/#548893/);
  assert.doesNotMatch(wet,/Wall Cache/);
  assert.ok(!walkable(s)(70,62));
  use("rc2_cover_32");
  assert.ok(!s.interactables.some(i=>i.id==="root_air"));
  use("rc2_a");use("root_drain");
  assert.ok(!story.get("rc2_a") && !story.get("root_drain"));
  use("rc2_cover_33");use("root_air");use("rc2_b");use("root_drain");
  assert.ok(!story.get("root_drain"));
  use("rc2_a");use("root_drain");
  assert.ok(story.matches({root_air:true,root_drain:true}));
  assert.ok(walkable(s)(70,62));
  assert.ok(!walkable(s)(68,38));
  assert.ok(!walkable(s)(17,35));
  const legacy=start({root_drain:true});
  assert.ok(legacy.story.get("rc2_feed") && walkable(legacy.s)(70,62));
});

test("protected keys, resettable cargo, secret and unique receipts survive retries and full packs",()=>{
  const a=start({root_waves:true,root_drain:true});
  a.s.player.inventory.backpack.fill({itemId:"pub_pretzel",qty:5});
  a.use("root_key");
  assert.ok(a.s.player.inventory.keyItems.includes("root_stores_key"));
  assert.ok(walkable(a.s)(17,35) && !walkable(a.s)(17,17));
  a.use("got_root_cache_0");
  assert.ok(!a.story.get("got_root_cache_0"));
  a.use("rc2_bond");
  Object.assign(a.s.player,{x:15,y:39,facing:{x:0,y:-1}});
  assert.equal(findInteractable(a.s).target.id,"rc2_bond_reset");
  a.use("rc2_bond_reset");assert.equal(a.s.blocks[0].n,0);
  a.use("rc2_bond");a.use("rc2_cask");a.use("rc2_cask_reset");
  assert.deepEqual(a.s.blocks.map(b=>b.n),[1,0]);
  a.use("rc2_bond");a.use("seam");
  assert.ok(a.story.matches({root_niche:true,rc2_bonded:true}) && walkable(a.s)(17,17));
  for(const key of ["root_stave","got_root_cache_0","root_supplies"]){
    assert.match(a.use(key),/full/);
    assert.ok(!a.story.get(key));
  }
  a.s.player.inventory.backpack.fill(null);
  const ids=["got_root_cache_0","got_root_cache_1","got_root_cache_2","root_stave","root_supplies"];
  for(const id of ids) a.use(id);
  const b=a.reload();
  for(const id of ids) b.use(id);
  for(const item of ["oak_stave","brass_tap","yeast_clump","fresh_foam_refill"]) assert.equal(countOf(b.s.player.inventory,item),1);
  assert.equal(countOf(b.s.player.inventory,"pub_pretzel"),2);
  Object.assign(b.s.player,{x:41,y:62});
  assert.ok(!b.s.interactables.some(i=>i.id==="root_settled"));
  for(let i=0;i<5;i++)b.use("rc2_cask");
  b.use("rc2_cask_reset");
  assert.equal(b.s.blocks[1].n,5);
  assert.ok(!b.s.interactables.some(i=>i.id==="root_guardian_key"));
  b.use("root_settled");
  b.s.player.inventory.backpack.fill({itemId:"pub_pretzel",qty:5});
  b.use("root_guardian_key");
  assert.ok(b.s.player.inventory.keyItems.includes("root_guardian_key"));
  assert.ok(walkable(b.s)(80,23));
  Object.assign(b.s.player,{x:80,y:23});b.tick();respawn(b.s);
  assert.deepEqual([b.s.player.x,b.s.player.y],[80,23]);
});

test("local wave survives reload and retry, leaves patrols optional and enables the one-sided bolt",()=>{
  const a=start({root_drain:true});
  a.use("root_return");
  assert.ok(!a.story.get("root_return"));
  assert.ok(!walkable(a.s)(68,38));
  for(const id of ["scurry","rush"]) a.s.enemies.find(e=>e.id===id).hp=0;
  for(let i=0;i<=WAVE_DELAY;i++) stepWaves(a.s);
  a.s.enemies.find(e=>e.id==="porter").hp=0;
  const b=a.reload();
  respawn(b.s);b.tick();
  assert.equal(b.s.enemies.find(e=>e.id==="porter").hp,0);
  assert.ok(!b.story.get("root_waves"));
  b.s.enemies.find(e=>e.id==="keg").hp=0;b.tick();
  assert.ok(b.story.get("root_waves") && b.s.enemies.some(e=>e.hp>0));
  assert.ok(walkable(b.s)(68,38) && !walkable(b.s)(80,23));
  Object.assign(b.s.player,{x:57,y:35,facing:{x:1,y:0}});
  assert.equal(findInteractable(b.s),null);
  Object.assign(b.s.player,{x:63,y:33,facing:{x:0,y:-1}});
  assert.equal(findInteractable(b.s).target.id,"root_return");
  b.use("root_return");respawn(b.s);
  assert.deepEqual([b.s.player.x,b.s.player.y],cellarAnchors.settling);
  b.s.colliders.push({x:58,y:63,w:1,h:8});
  assert.ok(walkable(b.s)(41,41));
  for(let i=0;i<185;i++){b.s.tick++;b.tick();}
  assert.ok(b.s.hazards.some(h=>h.source?.off==="rc2_steam"));
  b.use("rc2_steam");
  assert.equal(b.s.hazards.length,0);
});

// Normal fixed-step inputs from the Woods spawn. No position changes,
// granted flags, health edits or direct damage to the two crews.
test("walk from the Dev spawn to the final checkpoint using the production combat profile",()=>{
  const s=createState(roomForCombatProfile(room),defs);
  const story=createStory({mug_tier:2}),p=s.player;
  setMugTier(p.loadout,2);
  installMechanisms(s,story);
  const dist=e=>Math.hypot(e.x-p.x,e.y-p.y);
  function tick(moveX=0,moveY=0,attack=false){
   tickMechanisms(s,story);step(s,{moveX,moveY,attack},1/60);
   for(const g of s.gates)g.open=!!story.get(g.openWhen);
   if(p.defeated)throw Error("dead at "+p.x+","+p.y)
  }
  function walk(x,y){
   for(let i=0;i<600;i++){
    const dx=x-p.x,dy=y-p.y;
    const close=s.enemies.filter(e=>e.hp>0 && dist(e)<1.65).sort((a,b)=>dist(a)-dist(b))[0];
    if(close)tick(Math.sign(close.x-p.x),Math.abs(close.y-p.y)>.5?Math.sign(close.y-p.y):0,s.tick%4===0);
    else if(p.attack) tick();
    else if(Math.abs(dx)<.1 && Math.abs(dy)<.1)return;
    else tick(Math.abs(dx)>.09?Math.sign(dx):0,Math.abs(dy)>.09?Math.sign(dy):0);
   }
   throw Error("stuck "+p.x+","+p.y+" to "+x+","+y)
  }
  function path(...points){for(const a of points)walk(...a)}
  function use(id,x,y,dx=0,dy=-1){
   walk(x,y);tick(dx,dy);tick();
   const hit=findInteractable(s)?.target;
   if(hit?.id!==id) throw Error('wanted '+id+' found '+hit?.id+' '+p.x+','+p.y);
   useDevice(s,story,hit);tick()
  }
  path([19,61],[19,57],[30,57.9],[33,58.5],[33,61]);
  use('root_key',35,60.9);
  path([41,62],[41,78]);use('root_survey',46,78.2);
  path([41,78],[41,62],[39,59],[39,54],[40,49],[40,46],[36,42],[36,32],[32,32]);
  use('rc2_cover_32',32,31.2);use('rc2_cover_33',33,31.2);
  use('root_air',32.5,29.7);
  path([36,30],[36,41]);use('rc2_a',39,41.2);use('rc2_b',47,41.2);
  path([49,38.6],[52,38]);use('root_drain',52,33.2);
  path([52,38],[49,38.5],[43,38],[42,42],[43,49],[40,50],[40,60],[43,63],[54,63],[58,63],[61,64],[68,64],[72,63],[76,62]);
  for(let i=0;i<1200&&!story.get('root_waves');i++){
   const e=s.enemies.filter(e=>['rush','scurry','keg','porter'].includes(e.id)&&e.hp>0).sort((a,b)=>dist(a)-dist(b))[0];
   if(!e)tick();
   else tick(Math.abs(e.x-p.x)>.35?Math.sign(e.x-p.x):0,Math.abs(e.y-p.y)>.35?Math.sign(e.y-p.y):0,dist(e)<1.8&&s.tick%4===0)
  }
  if(!story.get('root_waves'))throw Error('wave')
  assert.ok(s.enemies.some(e=>e.hp>0));
  path([80,62],[80,55],[85,53],[85,48],[83,44],[69,44],[68,40],[62,40]);
  for(let i=0;i<5;i++)use('rc2_cask',61.8+i,39,1,0);
  path([67,33],[66,32],[66,31],[69,31],[69,28],[70,28]);use('root_settled',72,29.2);
  path([83,29],[83,38]);use('root_guardian_key',79,38.05);
  path([83,38],[83,29],[80,28],[80,23]);tick();
  assert.ok(story.matches({root_key:true,root_survey:true,root_drain:true,root_waves:true,root_settled:true,root_guardian_key:true,rc2_at_vault:true}));
});
