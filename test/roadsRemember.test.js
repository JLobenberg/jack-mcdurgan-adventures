import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createDialogue} from "../src/dialogue/dialogue.js";
import {createStory} from "../src/story/story.js";
import {buildTown} from "../src/data/world/tradeTown.js";
import {installRoads,refreshParty,investigation,guide,marker} from "../src/data/world/roadsRemember.js";
import {createState} from "../src/sim/state.js";
import {indexDefs} from "../src/sim/props.js";
import {installMechanisms,useDevice} from "../src/sim/mechanisms.js";
import {CAMPAIGNS} from "../src/data/campaigns.js";
import {makeSave,sanitizeSave} from "../src/save/save.js";
import {findInteractable} from "../src/sim/interact.js";
import {resolveWorld} from "../src/sim/collision.js";
const defs=indexDefs(JSON.parse(readFileSync("assets/props/manifest.json")),"props");
const seed=CAMPAIGNS.find(c=>c.id==="roads-remember").initial;
const world=buildTown({});
installRoads(world);
function play(story,key,id,...indices) {
  const room=world["trade_"+key];
  const talk=createDialogue({story,conversations:room.conversations});
  assert.ok(talk.open(id??room.npcs[0].dialogue));
  for(let i=0;i<40 && talk.isOpen;i++) {
    talk.update(30);
    if(talk.choosing) {
      assert.ok(indices.length,"choice required at "+key);
      talk.chooseIndex(indices.shift());
    } else talk.advance();
  }
  assert.equal(indices.length,0);
  assert.ok(!talk.isOpen);
}
function apparatus(story,key){
  const state=createState(world["trade_"+key],defs);
  installMechanisms(state,story);
  return id=>useDevice(state,story,state.interactables.find(i=>i.id===id));
}
const jobs={
  weight(s){
    const move=apparatus(s,"weights");
    play(s,"weights","standard");
    play(s,"weights","trade_weights_notice_12_6");
    for(const i of [0,2,3,2,1])move("t5_p4_load"+i);
    play(s,"weights");
  },
  records(s){
    for(const id of ["return","dispatch","release"])play(s,"records",id);
    play(s,"records",null,0,2);
  },
  carter(s){
    play(s,"toll");play(s,"square");play(s,"square","trade_square_notice_53_49");
    play(s,"guild");play(s,"guild",null,1,2);
  },
  warehouse(s){
    const use=apparatus(s,"warehouse");
    use("catch");assert.ok(!s.get("t5_p4_lever"));
    use("t5_p4_roll");use("t5_p4_roll");use("catch");
    play(s,"warehouse","marks");play(s,"warehouse","rope");
    play(s,"warehouse");play(s,"warehouse");
  }
};
function orders(keys) {
  return keys.length?keys.flatMap(k=>orders(keys.filter(i=>i!==k)).map(rest=>[k,...rest])):[[]];
}
test("four investigations in all 24 orders, no shopping, membership or optional quest",()=>{
  for(const order of orders(Object.keys(jobs))) {
    const s=createStory({...seed,registered_letter:true});
    play(s,"square","trade_arrival");play(s,"beer");play(s,"beer");
    for(const [i,key] of order.entries()) {
      assert.equal(investigation(s).questPicker.choices.length,4-i);
      assert.ok(!s.get("t5_p4_access"));
      jobs[key](s);
      assert.ok(s.get("t5_p4_"+key),key);
    }
    play(s,"guild");
    assert.ok(s.get("t5_p4_access")&&s.get("registered_letter"));
    assert.ok(!s.get("t5_p4_ticket"));
    assert.equal(investigation(s).finished.length,4);
  }
});
test("early witnesses, noncommitting interruption, pins and safe party restore",()=>{
  const s=createStory(seed), state=createState(world.trade_beer,defs);
  refreshParty(state,s);refreshParty(state,s);
  assert.equal(state.party.length,2);
  play(s,"square");play(s,"toll");play(s,"beer");refreshParty(state,s);
  assert.ok(s.get("co_friends")&&s.get("co_affliction"));
  assert.equal(state.party.length,0);play(s,"beer");
  const r=world.trade_records;
  for(const id of ["return","dispatch","release"])play(s,"records",id);
  const talk=createDialogue({story:s,conversations:r.conversations});
  talk.open(r.npcs[0].dialogue);
  for(let i=0;i<3;i++) {talk.update(20);talk.advance();}
  talk.update(20);talk.chooseIndex(2);talk.close();
  assert.ok(!s.get("t5_p4_records"));
  s.apply({tracked_side:2});
  assert.equal(guide(world,world.trade_square,s)().x,85);
  assert.equal(marker(r.npcs[0],s),"main");
  const save=sanitizeSave(JSON.parse(JSON.stringify(makeSave(state,s))),state.room,5);
  const next=buildTown({});installRoads(next,save.story.flags);
  const restored=createStory();restored.load(save.story);
  const a=createState(next.trade_archive,defs);refreshParty(a,restored);
  assert.equal(a.party.length,0);
  assert.equal(a.npcs.filter(n=>n.name==="Melvin").length,1);
  assert.ok(restored.get("t5_p4_lorenz")&&restored.get("t5_p4_ida"));
  play(restored,"records",null,2);assert.equal(marker(r.npcs[0],restored),null);
});
test("the repaired trunk can be declined, retried and permanently returned independently",()=>{
  const s=createStory(seed);
  play(s,"porter",null,1);assert.ok(!s.get("t5_p4_ticket"));
  play(s,"porter",null,0);play(s,"coach");play(s,"coach","luggage",0,1);play(s,"porter");
  assert.ok(s.get("t5_p4_passenger")&&!s.get("t5_p4_case"));
  const town=buildTown({});installRoads(town,s.snapshot());
  assert.ok(town.trade_porter.cottage.standing.some(x=>x.id==="cottage-storage-chest"));
});
test("every added indoor clue, resident and rail is reachable from its doorway",()=>{
  for(const key of ["weights","records","warehouse","coach","porter","cellar","guild","toll","beer"]) {
    const room=world["trade_"+key],state=createState(room,defs),p=state.player;
    if(room.mechanisms)installMechanisms(state,createStory());
    const pending=new Set([...state.npcs,...state.interactables]);
    const queue=[[p.x,p.y]],seen=new Set();
    for(const [x,y] of queue) {
      if(seen.has(x+","+y))continue;
      seen.add(x+","+y);Object.assign(p,{x,y});resolveWorld(p,room.bounds,state.colliders);
      if(x!==p.x||y!==p.y)continue;
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        p.facing={x:dx,y:dy};pending.delete(findInteractable(state)?.target);
        queue.push([x+dx/2,y+dy/2]);
      }
      if(!pending.size)break;
    }
    assert.deepEqual([...pending].map(x=>x.id),[],key);
  }
});
