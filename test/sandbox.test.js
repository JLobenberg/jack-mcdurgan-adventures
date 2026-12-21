import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {sandboxRooms as rooms} from "../src/data/world/sandbox.js";
import {ROOMS} from "../src/data/rooms.js";
import {companyRooms} from "../src/data/company.js";
import {createState,restoreState,restoreVictories} from "../src/sim/state.js";
import {indexDefs} from "../src/sim/props.js";
import {installMechanisms,tickMechanisms,useDevice,chamberReset,checkpointBattle} from "../src/sim/mechanisms.js";
import {createStory} from "../src/story/story.js";
import {makeSave,sanitizeSave,createSaveStore,saveKey} from "../src/save/save.js";
import {stepHazards} from "../src/sim/hazards.js";
import {stepWaves,wavesCleared,WAVE_DELAY} from "../src/sim/waves.js";
import {evaluateTriggers} from "../src/story/triggers.js";
import {resolveCircleAabb} from "../src/sim/collision.js";
import {activeColliders} from "../src/sim/gates.js";
import {labPanel} from "../src/ui/labPanel.js";
import {createPauseMenu} from "../src/ui/pauseMenu.js";
import {hurtPlayer} from "../src/sim/damage.js";
import {countOf} from "../src/sim/inventory.js";
const defs = indexDefs(JSON.parse(readFileSync("assets/props/manifest.json")),"props");
function enter(id,story=createStory()) {
  const state=createState(rooms["lab_"+id],defs);
  installMechanisms(state,story);
  return state;
}
const use=(s,story,i=0)=>useDevice(s,story,s.interactables[i]);

test("sandbox entrances are clear, independent and unregistered in Adventure",()=>{
  for (const r of Object.values(rooms)) {
    assert.ok(!ROOMS[r.id] && !companyRooms[r.id]);
    const links=[...r.exits,...r.interactables.map(i=>i.device)].filter(e=>e.to);
    for(const {to,when} of links) {
      const s=enter(to.room.slice(4));
      assert.ok(!activeColliders(s).some(b=>resolveCircleAabb({...to},.4,b)),r.id+" to "+to.room);
      if (r.id==="lab_hub") assert.ok(!when);
    }
  }
});

test("sandbox storage and developer commands cannot overwrite a named slot",()=>{
  const map=new Map([[saveKey("adventure"),"slot one"],[saveKey("adventure")+".2","slot two"]]);
  const storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  const saves=createSaveStore({storage,campaign:"sandbox"});
  const story=createStory({mug_tier:3}), state=enter("prep",story);
  const panel=labPanel(state,story);
  assert.ok(!createPauseMenu().view().items.includes("Developer panel"));
  const pause=createPauseMenu({panel});
  pause.pick(1); pause.pick(0); pause.pick(1);
  assert.equal(story.get("mug_tier"),4);
  assert.equal(state.player.loadout.drink,"stout");
  panel.run("immune");
  assert.equal(hurtPlayer(state,1,0,0),false);
  panel.run("supply");
  assert.equal(countOf(state.player.inventory,"pub_pretzel"),4);
  saves.write(makeSave(state,story));
  assert.equal(saves.read().room,"lab_prep");
  saves.clear();
  assert.equal(map.get(saveKey("adventure")),"slot one");
  assert.equal(map.get(saveKey("adventure")+".2"),"slot two");
});

test("puzzle reload restores cask collision and requires all four inputs",()=>{
  const story=createStory({lab_cut:true}), state=enter("puzzle",story);
  for(let i=0;i<3;i++) use(state,story,2);
  const data=sanitizeSave(makeSave(state,story),state.room,5);
  const restored=createStory(data.story.flags), s=enter("puzzle",restored);
  restoreState(s,data);
  assert.equal(s.blocks[0].x,9);
  assert.ok(s.colliders.includes(s.blocks[0]));
  use(s,restored,2); use(s,restored,0);
  Object.assign(s.player,{x:16,y:10});
  tickMechanisms(s,restored);
  assert.equal(restored.get("lab_lock"),false);
  use(s,restored,1);
  tickMechanisms(s,restored);
  assert.ok(restored.get("lab_lock"));
  restored.apply(chamberReset(s.room).set);
  assert.equal(restored.get("lab_lock"),false);
  assert.equal(restored.get("lab_cut"),true);
});

test("steam warns before damage, remote lever disables it, valve clears pools",()=>{
  const story=createStory(), s=enter("vents",story);
  Object.assign(s.player,{x:10,y:5});
  tickMechanisms(s,story);
  for(let i=0;i<60;i++) stepHazards(s);
  assert.equal(s.player.hp,5);
  stepHazards(s);
  assert.equal(s.player.hp,4);
  use(enter("puzzle"),story);
  tickMechanisms(s,story);
  assert.deepEqual(s.hazards.map(h=>h.source.kind),["pool","pool"]);
  use(s,story);
  tickMechanisms(s,story);
  assert.equal(s.hazards.length,0);
});

test("retreat restores a mixed wave, chamber reset clears only its checkpoint",()=>{
  const story=createStory(), s=enter("combat",story);
  s.enemies[0].hp=0;
  for(let i=0;i<=WAVE_DELAY;i++) stepWaves(s);
  s.enemies[1].hp=.5;
  const hub=enter("hub");
  checkpointBattle(s,story,hub.room);
  const data=sanitizeSave(makeSave(hub,story),hub.room,5);
  const next=createStory(data.story.flags);
  const enemies=checkpointBattle(hub,next,s.room);
  const back=enter("combat",next);
  restoreState(back,{...sanitizeSave(makeSave(back,next),back.room,5),enemies});
  assert.deepEqual(back.enemies.map(e=>e.hp),s.enemies.map(e=>e.hp));
  next.apply(chamberReset(back.room).set);
  assert.deepEqual(checkpointBattle(hub,next,s.room),{});
});

test("final reward is locked through both stages, one-time and persistent",()=>{
  const story=createStory(), s=enter("final",story);
  const clear=()=>{
    for(const e of s.enemies) e.hp=0;
    evaluateTriggers(s.room.triggers,s.enemies,story,wavesCleared(s));
  };
  clear();
  assert.equal(use(s,story),"Still locked");
  for(let i=0;i<=WAVE_DELAY;i++) stepWaves(s);
  clear();
  use(s,story); use(s,story);
  assert.equal(countOf(s.player.inventory,"corkscrew_token"),1);
  assert.ok(story.matches(s.room.exits.find(e=>e.id==="east").when));
  const back=enter("final",story);
  restoreVictories(back,story);
  assert.equal(back.enemies.length,0);
  assert.equal(back.waves.next,1);
});

test("full packs leave the hidden chest sealed, collection survives reload",()=>{
  const story=createStory(), s=enter("secret",story);
  s.player.inventory.backpack.fill({itemId:"water",qty:10});
  use(s,story,1);
  assert.equal(story.get("lab_loot"),false);
  s.player.inventory.backpack[0]=null;
  use(s,story,1);
  const save=sanitizeSave(makeSave(s,story),s.room,5);
  const loaded=createStory(save.story.flags), back=enter("secret",loaded);
  restoreState(back,save);
  assert.ok(back.opened.has("lab_loot"));
  use(back,loaded,1);
  assert.equal(countOf(back.player.inventory,"brass_tap"),1);
});


test("development templates have distinct isolated room sets and open landing points", async()=>{
  const {DUNGEON_TEMPLATES,templateRegistry}=await import("../src/data/world/dungeonTemplates.js");
  const {campaignById,listSaves}=await Promise.all([import("../src/data/campaigns.js"),import("../src/save/save.js")]).then(parts=>({...parts[0],...parts[1]}));
  for (const [i,template] of DUNGEON_TEMPLATES.entries()) {
    const c=campaignById(template.id), registry=templateRegistry(c.id);
    assert.equal(c.sessionOnly,true);
    assert.equal(c.template,true);
    assert.equal(listSaves([c],{getItem:()=>JSON.stringify({v:2,room:template.start})})[0].hasSave,false);
    assert.equal(Object.keys(registry).length,[3,2,3][i]);
    assert.ok(registry[c.start]);
    for (const r of Object.values(registry)) {
      assert.ok(!rooms[r.id] && !ROOMS[r.id] && !companyRooms[r.id]);
      const s=createState(r,defs);
      assert.ok(!activeColliders(s).some(b=>resolveCircleAabb({...r.playerStart},.4,b)),r.id+" entry");
      for (const {to} of r.exits) {
        assert.ok(registry[to.room],r.id+" exit");
        const dst=createState(registry[to.room],defs);
        assert.ok(!activeColliders(dst).some(b=>resolveCircleAabb({...to},.4,b)),r.id+" to "+to.room);
      }
    }
  }
  assert.equal(templateRegistry("adventure"),null);
});

test("the three templates deliver a one-time reward only after their distinct gates", async()=>{
  const {templateRegistry}=await import("../src/data/world/dungeonTemplates.js");
  const {passageOpen}=await import("../src/story/ledgerCompass.js");
  const s=(reg,id,story)=>{
    const state=createState(reg[id],defs);
    installMechanisms(state,story);
    return state;
  };
  const activate=(state,story,id)=>useDevice(state,story,state.interactables.find(i=>i.id===id));
  const exit=(state,id)=>state.room.exits.find(e=>e.id===id);
  {
    const r=templateRegistry("dungeon-type-1"), story=createStory();
    const entry=s(r,"dev_loop_entry",story), bend=s(r,"dev_loop_gallery",story), cache=s(r,"dev_loop_cache",story);
    assert.ok(passageOpen(exit(entry,"north"),story) && passageOpen(exit(bend,"east"),story));
    assert.equal(passageOpen(exit(entry,"east"),story),false);
    assert.equal(activate(cache,story,"dev_loop_done"),"Unbolt the shortcut first.");
    activate(cache,story,"dev_loop_bolt");
    assert.ok(passageOpen(exit(entry,"east"),story) && passageOpen(exit(cache,"south"),story));
    const completion=activate(cache,story,"dev_loop_done");
    assert.match(completion,/complete/i);
    assert.equal(activate(cache,story,"dev_loop_done"),"Already collected");
    assert.equal(countOf(cache.player.inventory,"oak_stave"),1);
  }
  {
    const r=templateRegistry("dungeon-type-2"), story=createStory();
    const floor=s(r,"dev_pumps_floor",story), store=s(r,"dev_pumps_store",story);
    assert.match(activate(floor,story,"dev_pumps_drain"),/Vent the west pipe/);
    assert.equal(passageOpen(exit(floor,"north"),story),false);
    assert.ok(floor.gates.find(g=>g.id==="dev_pumps_channel" && !g.open));
    activate(floor,story,"dev_pumps_vent");
    activate(floor,story,"dev_pumps_drain");
    assert.ok(passageOpen(exit(floor,"north"),story));
    const data=sanitizeSave(makeSave(floor,story),floor.room,5), restored=s(r,floor.room.id,story);
    restoreState(restored,data);
    assert.ok(restored.gates.find(g=>g.id==="dev_pumps_channel" && g.open));
    activate(store,story,"dev_pumps_done");
    assert.equal(countOf(store.player.inventory,"brass_tap"),1);
  }
  {
    const r=templateRegistry("dungeon-type-3"), story=createStory();
    const porch=s(r,"dev_guard_porch",story), ward=s(r,"dev_guard_ward",story), boss=s(r,"dev_guard_boss",story);
    assert.equal(passageOpen(exit(ward,"north"),story),false);
    activate(porch,story,"dev_guard_key");
    tickMechanisms(ward,story);
    assert.equal(passageOpen(exit(ward,"north"),story),false);
    for (const e of ward.enemies) e.hp=0;
    evaluateTriggers(ward.room.triggers,ward.enemies,story,wavesCleared(ward));
    tickMechanisms(ward,story);
    assert.equal(passageOpen(exit(ward,"north"),story),true);
    assert.equal(activate(boss,story,"dev_guard_done"),"The Guardian bars the reward.");
    for (const e of boss.enemies) e.hp=0;
    evaluateTriggers(boss.room.triggers,boss.enemies,story,wavesCleared(boss));
    activate(boss,story,"dev_guard_done");
    assert.equal(countOf(boss.player.inventory,"cellar_apron"),1);
    assert.equal(story.get("dev_guard_done"),true);
  }
});
