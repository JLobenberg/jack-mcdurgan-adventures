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

const [room]=rootCellarV2.rooms;
function start() {
  const s=createState(room), story=createStory();
  installMechanisms(s,story);
  tickMechanisms(s,story);
  return {s,story};
}
function block(s,x,y,w,h) {
  s.colliders.push({x,y,w,h});
  const can=walkable(s);
  s.colliders.pop();
  return can;
}
test("cellar preview stays outside Adventure, legacy campaigns and reward state",()=>{
  const campaign=campaignById("root-cellar-v2");
  assert.ok(campaign.sessionOnly && campaign.development && campaign.template);
  assert.equal(campaignById("cellar").start,"dry_root");
  assert.equal(campaignById("dock").start,"dry_dock");
  assert.equal(companyRooms[room.id],undefined);
  for(const key of ["enemies","exits","pickups","waves","emitters","triggers"]) assert.deepEqual(room[key],[]);
  assert.deepEqual(room.portalZones,{});
  assert.ok(room.interactables.every(o=>o.id.startsWith("rc2_") && !o.device.to));
});
test("all seven cellar landmarks and future thresholds have safe walkable approaches",()=>{
  const {s}=start(), can=walkable(s);
  for(const [key,[x,y]] of Object.entries(cellarAnchors)) {
    for(const [dx,dy] of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]) assert.ok(can(x+dx,y+dy),key);
  }
  for(const [x,y] of [[2,61],[102,12],[80,2]]) assert.ok(!can(x,y));
  for(const [x,y,w,h,blocked,open] of [
    [27,35,1,5,"stores","pumps"],[42,72,5,1,"survey","hall"],
    [42.5,50,11,1,"pumps","vats"],[58,63,1,8,"vats","pumps"],
    [82.5,50,11,1,"settling","vats"],[80,23,6,1,"vault","settling"]
  ]){
    const cut=block(s,x,y,w,h);
    assert.ok(!cut(...cellarAnchors[blocked]),blocked);
    assert.ok(cut(...cellarAnchors[open]),open);
  }
});
test("only the Settling lever opens the return, then both directions and retry work",()=>{
  const {s,story}=start();
  const cut=()=>block(s,58,63,1,8);
  assert.ok(!cut()(...cellarAnchors.settling));
  Object.assign(s.player,{x:57,y:35,facing:{x:1,y:0}});
  assert.equal(findInteractable(s),null);
  Object.assign(s.player,{x:63,y:33,facing:{x:0,y:-1}});
  tickMechanisms(s,story);
  const {target}=findInteractable(s);
  assert.equal(target.id,"rc2_return");
  useDevice(s,story,target);
  const [gate]=s.gates;
  gate.open=story.get(gate.openWhen);
  assert.ok(cut()(...cellarAnchors.pumps));
  respawn(s);
  assert.deepEqual([s.player.x,s.player.y],cellarAnchors.settling);
  Object.assign(s.player,{x:41,y:41});
  assert.ok(cut()(...cellarAnchors.settling));
  assert.ok(Object.keys(story.snapshot()).every(k=>k.startsWith("rc2_")));
});
test("survey charts actual floor geometry while a fresh journal leaves unexplored rooms blank",()=>{
  const {s,story}=start();
  assert.doesNotMatch(floorMap(story,s),/Deep Vault/);
  Object.assign(s.player,{x:46,y:78.2,facing:{x:0,y:-1}});
  useDevice(s,story,findInteractable(s).target);
  const map=floorMap(story,s);
  for(const c of room.plan.chambers) assert.ok(map.includes(c.label));
  assert.match(map,/clipPath/);
  assert.ok(!story.get("rc2_return"));
});
