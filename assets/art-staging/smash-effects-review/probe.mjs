import assert from "node:assert/strict";
import { dungeonSmash, smashCampaign } from "../../../src/data/world/dungeonSmash.js";
import { underworks } from "../../../src/data/world/underworks.js";
import { createState, step, snapshot } from "../../../src/sim/index.js";
import { createStory } from "../../../src/story/story.js";
import { installMechanisms,tickMechanisms } from "../../../src/sim/mechanisms.js";
import { stepEnemies } from "../../../src/sim/enemies.js";
import { stepHazards } from "../../../src/sim/hazards.js";
import { boltPose, enemyPose } from "../../../src/render/enemyArt.js";
import { artFrame } from "../../../src/render/underworksArt.js";
import {readFileSync} from "node:fs";
const manifest = JSON.parse(readFileSync(new URL("../forgotten-underworks/F-machinery/manifest.json",import.meta.url)));
const jet=manifest.assets.find(a=>a.id==="under-steam-fx");
const report={};
const room=dungeonSmash(320), s=createState(room), story=createStory(smashCampaign.initial);
installMechanisms(s,story);
const vent=room.emitters.find(h=>!h.guardian&&h.off==="west_off");
const boss=s.enemies.find(e=>e.id==="smash_warden");
const middle=room.emitters.find(h=>h.guardian&&h.off==="west_off"&&!h.half);
const half=room.emitters.find(h=>h.guardian&&h.off==="west_off"&&h.half);
function start(v){s.hazards=[];s.tick=(v.period-v.offset%v.period)%v.period;tickMechanisms(s,story);return s.hazards.find(h=>h.source===v);}
function trace(v){
 let h=start(v);assert.ok(h);const samples=[];
 for(let age=0;age<=v.delay+v.life;age++){
  if([0,1,40,55,56,62,69,75,82,96,97,98].includes(age)){
   let snap=snapshot(s).hazards.find(h=>h.x===v.x&&h.y===v.y);
   samples.push({age,visible:!!snap,active:snap?.active??false,frame:snap?.active?artFrame(jet,age-v.delay-1):null});
  }
  stepHazards(s);
 }
 return samples;
}
report.boiler=trace(vent);
assert.equal(report.boiler.find(x=>x.age===55).active,false);
assert.equal(report.boiler.find(x=>x.age===56).active,true);
assert.equal(report.boiler.find(x=>x.age===98).visible,false);
report.vault=trace(middle);
assert.equal(start(half),undefined);
boss.hp=boss.maxHp/2;
assert.ok(start(half));
story.apply({west_off:true});
tickMechanisms(s,story);
assert.ok(!s.hazards.some(h=>h.source.off==="west_off"));
assert.equal(start(vent),undefined);
assert.equal(start(middle),undefined);
story.apply({west_off:false});
boss.hp=0;
start(middle);stepHazards(s);
assert.ok(!s.hazards.some(h=>h.source.guardian===boss.id));
report.switches="half health enables outer vents; shutoff clears entire west side; death removes vault jets";
boss.hp=boss.maxHp; story.apply({uw_hook:true,uw_wheel:true});tickMechanisms(s,story);
s.hazards=[];boss.hp=boss.maxHp;Object.assign(s.player,{x:boss.x,y:boss.y+1.52});boss.disabled=false;boss.rootTimer=1;
stepEnemies(s,1/60);
let h=s.hazards.find(h=>h.bolt);assert.ok(h);
report.cast=[];
for(let i=0;i<=82;i++){
 const snap=snapshot(s), mark=snap.hazards.find(x=>x.bolt), actor=snap.enemies.find(e=>e.id===boss.id);
 if([0,1,5,15,30,45,46,49,53,54,80,81].includes(i))report.cast.push({age:i,active:mark?.active??false,pose:boltPose(mark),body:enemyPose(actor,0,0,i),attack:actor.attack,mode:actor.mode});
 stepHazards(s);
}
assert.equal(report.cast.find(o=>o.age===1).pose.frame,0);
assert.equal(report.cast.find(o=>o.age===46).pose.height,0);
assert.equal(report.cast.find(o=>o.age===54).pose,null);
assert.equal(report.cast.find(o=>o.age===1).attack,null);
report.underworks=underworks.rooms.map(r=>({room:r.id,bosses:r.enemies.filter(e=>e.boss).map(e=>({id:e.id,boss:e.boss,kind:e.kind})),emitters:r.emitters.length}));
console.log(JSON.stringify(report,null,2));
