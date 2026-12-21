import test from "node:test";
import assert from "node:assert/strict";
import { createStory } from "../src/story/story.js";
import { passageRemarks } from "../src/story/passageRemarks.js";
import { buildGates, setGateOpen } from "../src/sim/gates.js";
import { useDevice } from "../src/sim/mechanisms.js";
import { companyRooms } from "../src/data/company.js";
import { buildLastRound } from "../src/data/lastRound.js";
import { cellarPreview } from "../src/data/cellarRoutes.js";
import { sandboxRooms } from "../src/data/world/sandbox.js";
import { templateRegistry } from "../src/data/world/dungeonTemplates.js";
import { ROOMS } from "../src/data/rooms.js";

const round = buildLastRound();
function visit(room, target, flags = {}) {
  const story = createStory(flags);
  const state = {room, gates:buildGates(room), interactables:room.interactables,
    player:{x:target.x,y:target.y,radius:.4}, colliders:[]};
  const update = passageRemarks(room);
  return {story,state,read: quiet => update(state,story,quiet)};
}
function at(room,id,flags) {
  return visit(room,[...room.gates,...room.interactables,...room.exits].find(x=>x.id===id),flags);
}

test("one line per approach, after combat, no retrigger on a bump or after opening",()=>{
  const r = templateRegistry("dungeon-type-1").dev_loop_cache;
  const {read,state,story} = at(r,"south");
  assert.equal(read(true),null);
  assert.match(read(),/Lift.*from here/);
  for(let i=0;i<100;i++) {
    state.player.y=state.gates[0].y-(i%2 ? .7 : 2);
    assert.equal(read(),null);
  }
  state.player.y-=4;
  assert.equal(read(),null);
  state.player.y=state.gates[0].y-1;
  assert.match(read(),/Lift/);
  assert.equal(story.version,0);
  useDevice(state,story,r.interactables.find(i=>i.device.flag==="dev_loop_bolt"));
  assert.equal(story.get("dev_loop_bolt"),true);
  setGateOpen(state,"south",true);
  assert.equal(read(),null);
  state.player.y-=5; read();
  state.player.y+=5;
  assert.equal(read(),null);
  assert.match(at(templateRegistry("dungeon-type-1").dev_loop_entry,"east").read(),/far side/);
});

test("same crossing and hoist follow the campaign's actual locks",()=>{
  assert.match(at(companyRooms.dry_crossing,"west").read(),/far side/);
  assert.match(at(companyRooms.dry_orchard,"north").read(),/from here/);
  assert.match(at(round.dry_crossing,"west").read(),/No getting through/);
  for(const r of [companyRooms.dry_forest,cellarPreview.dry_forest]) {
    assert.match(at(r,"north").read(),/below/);
    assert.equal(at(r,"north",{root_done:true}).read(),null);
  }
  assert.match(at(round.dry_forest,"north",{root_done:true}).read(),/Shaft.*closed|Shaft.*shut/);
  const shutter = at(cellarPreview.dev_root_cellar_v2,"rc2_shutter");
  shutter.state.player.x=57;
  assert.match(shutter.read(),/far side/);
  shutter.state.player.x=63;
  shutter.read();
  shutter.state.player.x=59;
  assert.match(shutter.read(),/my side/);
  assert.match(at(companyRooms.wild_halls,"stoneGrille").read(),/grate/);
  assert.match(at(ROOMS.clearing_01,"portal-west").read(),/No getting through/);
});

test("doors and travel devices check actual availability without activating an inspection",()=>{
  for(const village of [companyRooms.dry_village,round.dry_village]) {
    assert.match(at(village,"dry_office").read(),/door/);
    assert.equal(at(village,"dry_office",{co_friends:true}).read(),null);
    assert.equal(at(village,"dry_tap").read(),null);
  }
  const lift=at(round.uw_1,"uw_complete");
  assert.match(lift.read(),/Lift/);
  assert.equal(lift.story.version,0);
  assert.equal(at(round.uw_1,"uw_complete",{uw_seal:true}).read(),null);
  assert.match(at(round.uw_3,"uw_hoist").read(),/Hoist/);
  assert.equal(at(round.uw_3,"uw_hoist",{uw_seal:true}).read(),null);
  assert.match(at(round.uw_1,"Down").read(),/Stairs/);
  assert.equal(at(round.uw_1,"Down",{uw_twin:true}).read(),null);
});

test("never hint at hidden routes, scenery, breakables or completed dialogue zones",()=>{
  for(const [room,id] of [[sandboxRooms.lab_explore,"north"],[companyRooms.dry_stores,"niche"],
      [round.wild_halls,"cache"],[round.wild_halls,"library"],[round.uw_1,"uw_snack"],
      [round.dry_forest,"forest-hatch"],[ROOMS.clearing_01,"wake-up"]])
    assert.equal(at(room,id,{woke_up:true}).read(),null,id);
});

test("cover hides a gate, opening it clears the line and closing it restores the warning",()=>{
  const room = round.wild_halls;
  const {state,story,read} = at(room,"sentinel");
  state.player.y += 1.5;
  state.colliders.push({x:state.player.x,y:state.player.y-.5,w:3,h:.2});
  assert.equal(read(),null);
  state.colliders.length=0;
  assert.match(read(),/gate/);
  story.apply({wl_bound:true});
  setGateOpen(state,"sentinel",true);
  assert.equal(read(),null);
  setGateOpen(state,"sentinel",false);
  assert.match(read(),/gate/);
});

test("flooded crossings, concealed seams and permanent grates remain distinct",()=>{
  const room = cellarPreview.dev_root_cellar_v2;
  assert.match(at(room,"rc2_sluice").read(),/Flooded/);
  assert.equal(at(room,"seam").read(),null);
  assert.equal(at(room,"rc2_tank").read(),null);
  const grate = at(round.wild_halls,"stoneGrille");
  assert.match(grate.read(),/grate/);
  assert.equal(grate.read(),null);
});
