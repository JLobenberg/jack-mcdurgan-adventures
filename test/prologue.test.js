import {walkable} from "./walkable.js";
import {floorMap} from "../src/ui/floorMap.js";
import {resolveCircleAabb} from "../src/sim/collision.js";

import { boltPose, vesselBolt } from "../src/render/enemyArt.js";
import { decodePng } from "../tools/png.mjs";
import { stepEnemies } from "../src/sim/enemies.js";
import { stepHazards } from "../src/sim/hazards.js";
import { spawnDrops, stepPickups } from "../src/sim/pickups.js";
import { snapshot } from "../src/sim/snapshot.js";
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { companyRooms, START } from "../src/data/company.js";
import { PROLOGUE_START } from "../src/data/world/prologue.js";
import { createCompany, nextScene } from "../src/story/company.js";
import { createStory } from "../src/story/story.js";
import { createFieldGuide } from "../src/story/tutorials.js";
import { createDialogue } from "../src/dialogue/dialogue.js";
import { evaluateTriggers } from "../src/story/triggers.js";
import { makeSave, makeTransitionSave, sanitizeSave } from "../src/save/save.js";
import {
  createState,
  restoreState,
  respawn,
  step,
  indexDefs,
  wavesCleared,
  addItem,
  countOf,
  findInteractable,
  activeColliders,
  setMugTier
} from "../src/sim/index.js";
import { restoreVictories } from "../src/sim/state.js";
import { checkpointBattle, installMechanisms, tickMechanisms, useDevice } from "../src/sim/mechanisms.js";
import { recordVisit, worldMap } from "../src/ui/maps.js";

const defs = Object.assign(
  {},
  ...["props", "buildings"].map((k) => indexDefs(JSON.parse(readFileSync("assets/" + k + "/manifest.json")), k))
);
function enter(id, story, raw) {
  const room = companyRooms[id];
  const s = createState(room, defs);
  const save = raw && sanitizeSave(raw, room, 5);
  if (raw) story.load(save.story);
  setMugTier(s.player.loadout, Number(story.get("mug_tier")) || 1);
  if (room.dungeon) installMechanisms(s, story);
  if (save) restoreState(s, save);
  restoreVictories(s, story);
  recordVisit(story, id);
  return s;
}
function reload(s, story) {
  return enter(s.room.id, story, JSON.parse(JSON.stringify(makeSave(s, story))));
}
function travel(s, story, to) {
  const next = createStory();
  next.load(story.toJSON());
  if (to.set) next.apply(to.set);
  const enemies = checkpointBattle(s, next, companyRooms[to.room]);
  return enter(to.room, story, { ...makeTransitionSave(s, next, to), enemies });
}
function direct(s, story) {
  const conversations = { ...s.room.conversations };
  const dialogue = createDialogue({ conversations, story });
  const cues = [];
  const stage = { cue: (k) => cues.push(k), end() {}, sound() {}, pose() {}, reveal: (t) => cues.push(t) };
  const director = createCompany({ state: s, story, conversations, dialogue, stage, notify() {} });
  function advance() {
    director.update(3);
    dialogue.update(60);
    director.advance();
    director.update(0.05);
  }
  return { director, dialogue, advance, cues };
}

test("the mysterious pint and awakening commit separately and survive reload", () => {
  const story = createStory({ mug_tier: 2 });
  const s = enter(PROLOGUE_START, story);
  assert.equal(nextScene(s, story), "wild_pint");
  const intro = direct(s, story);
  for (let i = 0; i < 3; i++) intro.advance();
  assert.equal(story.get("co_pint"), false);
  const resumed = direct(reload(s, story), story);
  for (let i = 0; i < 6 && !story.get("co_pint"); i++) resumed.advance();
  assert.equal(story.get("co_pint"), true);
  assert.equal(story.get("co_wake"), false);
  for (let i = 0; i < 3 && !story.get("co_wake"); i++) resumed.advance();
  assert.equal(story.get("co_wake"), true);
  assert.equal(nextScene(s, story), null);
  assert.deepEqual(
    worldMap(story, s.room.id).nodes.map((n) => n.key),
    [PROLOGUE_START]
  );
  assert.equal(nextScene(enter(START, createStory()), createStory()), "pint");
});

test("the breakable blocks movement until a real swing lands and stays gone after retreat and death", () => {
  const story = createStory({ co_pint: true, co_wake: true, wild_stone: true });
  let s = enter("wild_pass", story);
  const breach = () => activeColliders(s).some((c) => c.id === "gate:breach");
  assert.ok(breach());
  Object.assign(s.player, { x: 16, y: 14.5, facing: { x: 0, y: -1 } });
  for (let i = 0; i < 30; i++) {
    step(s, { attack: i === 0, moveX: 0, moveY: 0 }, 1 / 60);
    tickMechanisms(s, story);
  }
  assert.ok(story.get("wild_broken"));
  s = reload(s, story);
  assert.ok(!breach());
  s.enemies[0].hp = 2;
  s = travel(s, story, s.room.exits.find((e) => e.id === "south").to);
  s = travel(s, story, s.room.exits[0].to);
  assert.equal(s.enemies[0].hp, 2);
  respawn(s);
  tickMechanisms(s, story);
  assert.equal(s.targets[0].hp, 0);
  assert.ok(!breach());
});

test("the optional shortcut and pretzel persist independently of the mandatory fork victory", () => {
  const story = createStory();
  let s = enter("wild_fork", story);
  const north = s.room.exits.find((e) => e.id === "north");
  const pack = s.interactables.find((i) => i.id === "wild_pack");
  useDevice(s, story, pack);
  s = reload(s, story);
  useDevice(s, story, pack);
  assert.equal(countOf(s.player.inventory, "pub_pretzel"), 1);
  assert.ok(s.gates.find((g) => g.id === "wild_shortcut").open);
  assert.ok(!story.matches(north.when));
  assert.ok(createStory({ wild_fork_clear: true }).matches(north.when));
});

test("either puzzle order works, including a save after every push and travel before completion", () => {
  for (const leverFirst of [false, true]) {
    const story = createStory({ wild_fork_clear: true });
    let s = enter("wild_court", story);
    const lever = () =>
      useDevice(
        s,
        story,
        s.interactables.find((i) => i.id === "wild_handle")
      );
    if (leverFirst) lever();
    for (let i = 0; i < 5; i++) {
      assert.equal(story.get("wild_open"), false);
      Object.assign(s.player, { x: 9 + i, y: 13, facing: { x: 1, y: 0 } });
      const { target } = findInteractable(s);
      assert.equal(target.id, "wild_rail");
      useDevice(s, story, target);
      tickMechanisms(s, story);
      s = reload(s, story);
      assert.equal(s.blocks[0].x, 11 + i);
      if (i === 2) {
        s = travel(s, story, s.room.exits.find((e) => e.id === "south").to);
        s = travel(s, story, s.room.exits.find((e) => e.id === "north").to);
      }
    }
    assert.equal(story.get("wild_plate"), true);
    if (!leverFirst) lever();
    tickMechanisms(s, story);
    assert.ok(reload(s, story).gates[0].open);
  }
});

test("the Guardian only unlocks the threshold, which carries a wounded party into the untouched meadow", () => {
  const story = createStory({ co_pint: true, co_wake: true, mug_tier: 2, lesson_wild_steps: -1 });
  let s = enter("wild_gate", story);
  const door = s.interactables.find((i) => i.id === "wild_threshold").device;
  assert.equal(story.matches(door.when), false);
  assert.equal(s.enemies[0].maxHp, 8);
  s.enemies[0].hp = 0;
  evaluateTriggers(s.room.triggers, s.enemies, story, wavesCleared(s));
  assert.ok(!story.matches(door.when));
  story.apply({ wild_fitting: true });
  assert.ok(story.matches(door.when));
  assert.equal(story.get("wild_crossed"), false);
  s = reload(s, story);
  respawn(s);
  assert.equal(s.enemies.length, 0);
  s.player.hp = 3;
  s.player.loadout.fill = 2;
  addItem(s.player.inventory, "hops");
  const mug = s.player.loadout.mug;
  const meadow = travel(s, story, door.to);
  assert.equal(meadow.room.id, "dry_arrival");
  assert.equal(meadow.player.hp, 3);
  assert.equal(meadow.player.loadout.fill, 2);
  assert.equal(meadow.player.loadout.mug, mug);
  assert.equal(countOf(meadow.player.inventory, "hops"), 1);
  assert.equal(story.get("lesson_wild_steps"), -1);
  for (const key of ["co_chicken", "co_first", "co_gravy", "co_affliction", "lab_done", "root_done"])
    assert.equal(story.get(key), false);
  const { director, advance } = direct(meadow, story);
  assert.ok(director.revealing);
  director.update(5);
  assert.ok(!director.revealing);
  assert.ok(!direct(reload(meadow, story), story).director.revealing);
  Object.assign(meadow.player, { x: 16, y: 15 });
  assert.equal(nextScene(meadow, story), "chicken");
  advance();
  advance();
  const guide = createFieldGuide(meadow, story);
  guide.tick({ device: "pad" });
  assert.equal(meadow.enemies[0].drill, undefined);
  assert.equal(story.get("lesson_sparring"), false);
});

test("field prompts switch device, skip and review without changing the world or forcing healing", () => {
  const story = createStory();
  const s = enter("wild_fork", story);
  const guide = createFieldGuide(s, story);
  assert.match(guide.tick({ device: "keys" }).text, /Shift/);
  assert.match(guide.tick({ device: "pad" }).text, /LB/);
  s.player.blocking = true;
  assert.match(guide.tick({ device: "pad" }).text, /press B/);
  guide.event({ type: "dodge" });
  assert.match(guide.tick({ device: "pad" }).text, /RT/);
  assert.ok(guide.skip());
  assert.equal(story.get("lesson_heal"), false);
  const before = makeSave(s, story, 0);
  const pages = guide.pages("keys");
  assert.equal(pages.find((t) => t.id === "wild_guarding").status, "Completed");
  assert.equal(pages.find((t) => t.id === "wild_foam").status, "Skipped");
  assert.deepEqual(makeSave(s, story, 0), before);
});

test("mill, court, catch box and seal use separate durable locks with a return route", () => {
  const story = createStory({ wild_fork_clear: true });
  const north = s => s.room.exits.find(e => e.id === "north");
  let s = enter("wild_mill", story);
  const read = () => {
    const { dialogue } = direct(s, story);
    dialogue.open("wild_grate");
    while (dialogue.isOpen) { dialogue.update(60); dialogue.advance(); }
  };
  read();
  assert.ok(!story.matches(north(s).when));
  story.apply({ wild_mill_clear: true });
  read();
  assert.ok(story.matches(north(s).when));
  s = travel(s, story, north(s).to);
  assert.equal(s.room.id, "wild_court");
  assert.ok(!story.matches(north(s).when));
  story.apply({ wild_lever: true, wild_plate: true, wild_rail: 5 });
  tickMechanisms(s, story);
  s = reload(s, story);
  assert.ok(s.gates.find(g => g.water).open);
  s = travel(s, story, north(s).to);
  assert.equal(s.room.id, "wild_basin");
  const take = () => useDevice(s, story, s.interactables.find(i => i.id === "wild_catch"));
  take();
  assert.ok(!story.matches(north(s).when));
  story.apply({ wild_basin_clear: true });
  respawn(s);
  take();
  assert.ok(story.matches(north(s).when));
  s = travel(s, story, north(s).to);
  assert.equal(s.room.id, "wild_gate");
  assert.ok(story.get("wild_fitting"));
  assert.equal(worldMap(story, s.room.id).roads.length, 3);
  s = travel(s, story, s.room.exits[0].to);
  assert.ok(s.opened.has("wild_fitting"));
  const old = sanitizeSave({v:2,room:"wild_gate",player:{x:16,y:25,hp:3},story:{flags:{wild_open:true}}},companyRooms.wild_gate,5);
  assert.ok(old.story.flags.wild_fitting);
});

test("each authored ration waits through overflow, retreat and retry without farming or auto-eating", () => {
  for (const id of ["wild_pass", "wild_basin"]) {
    const story = createStory();
    let s = enter(id, story);
    const ration = s.room.provision;
    const kill = () => {
      const e = s.enemies.find(e => e.id === ration.enemy);
      e.hp = 0;
      spawnDrops(s);
    };
    kill();
    const drop = s.events.find(e => e.type === "provision");
    story.apply({ [drop.id + "_x"]: drop.x, [drop.id + "_y"]: drop.y });
    for (let i = 0; i < 1900; i++) stepPickups(s);
    assert.equal(s.pickups.length, 1);
    s = travel(s, story, s.room.exits.find(e => e.id === "south").to);
    s = travel(s, story, s.room.exits.find(e => e.id === "north").to);
    respawn(s);
    tickMechanisms(s, story);
    kill();
    assert.equal(s.pickups.filter(k => k.kind === "pub_pretzel").length, 1);
    Object.assign(s.player, {x:drop.x, y:drop.y});
    s.player.inventory.backpack.fill({ itemId: "water", qty: 10 });
    stepPickups(s);
    assert.ok(s.events.some(e => e.type === "backpack_full"));
    assert.ok(!s.collected.has(drop.id));
    s.player.inventory.backpack[0] = null;
    stepPickups(s);
    assert.ok(s.collected.has(drop.id));
    story.apply({ ["got_" + drop.id]: true });
    s = reload(s, story);
    respawn(s);
    tickMechanisms(s, story);
    kill();
    assert.equal(countOf(s.player.inventory, "pub_pretzel"), 1);
    assert.ok(!s.pickups.some(k => k.kind === "pub_pretzel"));
  }
});

test("Keeper bolts use the mark clock, leave an escape axis and vanish on death or retry", () => {
  const strip = decodePng(readFileSync(vesselBolt.file));
  assert.deepEqual([strip.width, strip.height], [64, 16]);
  const s = enter("wild_gate", createStory({wild_fitting:true}));
  const boss = s.enemies[0];
  Object.assign(s.player, { x:16, y:16 });
  boss.rootTimer = 1;
  stepEnemies(s, 1/60);
  assert.equal(s.hazards.length, 2);
  const pose = () => boltPose(snapshot(s).hazards[0]);
  for (let age = 1; age <= 45; age++) {
    stepHazards(s);
    if (age === 1) assert.deepEqual([pose().x,pose().y], [16,10]);
    assert.equal(pose().frame, Math.floor((age-1)/4)%4);
    assert.equal(s.player.hp, 5);
  }
  stepHazards(s);
  assert.equal(s.player.hp, 4);
  assert.deepEqual([pose().x,pose().y,pose().height], [16,16,0]);
  for (let i=0;i<8;i++) stepHazards(s);
  assert.equal(pose(), null);
  boss.hp = 4;
  boss.rootTimer = 1;
  stepEnemies(s,1/60);
  assert.deepEqual(s.hazards.slice(2).map(h => h.y), [16,13.4,18.6]);
  boss.hp = 0;
  stepHazards(s);
  assert.equal(s.hazards.length,0);
  respawn(s);
  assert.equal(s.enemies[0].hp, 8);
  assert.equal(s.player.y, 25);
  assert.equal(s.hazards.length,0);
});

test("skipping the valley reveal commits once and leaves Jack in control before Melvin", () => {
  const story = createStory({co_pint:true, co_wake:true, wild_crossed:true});
  const s = enter("dry_arrival", story);
  const { director } = direct(s, story);
  director.update(.25);
  director.skipReveal();
  director.skipReveal();
  assert.ok(story.get("wild_reveal"));
  assert.ok(!director.active);
  assert.equal(nextScene(s, story), null);
  assert.ok(!story.get("co_affliction"));
});

test("a wound before the sentry drop cannot create an extra tutorial ration", () => {
  const story = createStory({ wild_clear:true, lesson_wound:true, lesson_victory:true });
  const s = enter("wild_pass", story);
  s.player.hp = 3;
  const guide = createFieldGuide(s, story);
  guide.tick({device:"keys"});
  assert.equal(countOf(s.player.inventory, "pub_pretzel"), 0);
  assert.equal(story.get("lesson_heal"), false);
  addItem(s.player.inventory, "pub_pretzel");
  guide.tick({device:"keys"});
  assert.ok(story.get("lesson_heal"));
  assert.equal(s.player.hp, 3);
});

test("the Vault Guardian keeps its steam pattern and never launches Keeper bolts", () => {
  const s = enter("dry_vault", createStory({root_guardian_key:true}));
  const boss = s.enemies.find(e => e.kind === "guardian");
  Object.assign(s.player, {x:boss.x, y:boss.y + 4});
  boss.rootTimer = 1;
  stepEnemies(s,1/60);
  assert.equal(s.hazards.length,1);
  assert.equal(s.hazards[0].source.kind,"steam");
  assert.equal(boltPose(snapshot(s).hazards[0]),null);
});

test("an early final pint confirm waits for the animation and never advances Jack's next line", () => {
  const story = createStory({ line_wild_pint: 5 });
  const {director} = direct(enter("wild_grove", story), story);
  director.update(.01);
  assert.equal(director.advance(), "typed");
  director.update(2.3);
  assert.ok(!story.get("co_pint"), "revealing alone cannot confirm");
  const second = createStory({ line_wild_pint:5 });
  const fast = direct(enter("wild_grove", second), second);
  fast.director.update(.01);
  fast.director.advance();
  for (let i = 0; i < 6; i++) fast.director.advance();
  assert.ok(!second.get("co_pint"));
  fast.director.update(2.3);
  fast.director.update(.01);
  assert.ok(second.get("co_pint"));
  assert.ok(!second.get("co_wake"));
  assert.equal(fast.dialogue.view().index, 0);
  assert.equal(fast.dialogue.view().complete, false);
});

test("Halls and Depths have walkable approaches, no vault bypass and no spawns in walls",()=>{
  const story=createStory({co_pint:true,co_wake:true});
  const s=enter(PROLOGUE_START,story);
  for(const id of ["wild_halls","wild_depths"]) {
    const state=enter(id,story);
    for(const e of state.enemies)
      assert.ok(!activeColliders(state).some(b=>resolveCircleAabb({...e},e.radius,b)),e.id);
    for(const g of state.gates) g.open=true;
    const can=walkable(state);
    for(const target of state.interactables) {
      const {x,y}=target;
      assert.ok([.5,1,1.5].some(d=>can(x,y+d)||can(x,y-d)||can(x-d,y)||can(x+d,y)),target.id);
    }
  }
  assert.ok(!walkable(s)(52,46));
  s.gates.find(g=>g.id==="wild_broken").open=true;
  const can=walkable(s);
  for(const [x,y] of [[52,46],[65,53],[10.5,55],[14,33],[76,50],[86,28],[76,34],[86,45]]) assert.ok(can(x,y),[x,y].join(","));
  for(const [x,y] of [[16,10],[87,10],[52,18],[23,74],[87,76],[7,74]]) assert.ok(!can(x,y));
  const below=enter("wild_depths",story), depths=walkable(below);
  assert.ok(depths(13,21)&&depths(63,21)&&depths(38,28)&&depths(38,56));
  assert.ok(!depths(38,10));
  assert.doesNotMatch(floorMap(story,s),/Gallery/);
  story.apply({wl_survey:true});
  assert.match(floorMap(story,s),/Gallery/);
  assert.match(floorMap(story,below),/Belfry/);
  assert.doesNotMatch(floorMap(story,s),/Treasury|Reliquary/);
});

test("all six seal orders survive reload and stairs with a full backpack, then require the Guardian",()=>{
  for(const order of ["sfe","sef","fse","fes","esf","efs"]) {
    const story=createStory({co_pint:true,co_wake:true,wild_broken:true});
    let s=enter(PROLOGUE_START,story);
    s.player.inventory.backpack.fill({itemId:"pub_pretzel",qty:5});
    function tick(){
      tickMechanisms(s,story);
      for(const g of s.gates) g.open=!!story.get(g.openWhen);
    }
    function use(id){
      const target=s.interactables.find(t=>t.id===id);
      assert.ok(target,id);
      useDevice(s,story,target);tick();
    }
    for(const which of order){
      assert.ok(!story.get("wl_bound"));
      if(which==="s") {
        use("wl_hide_10");use("wl_handle");
        for(let i=0;i<5;i++){use("wl_rail");s=reload(s,story);}
        use("wl_stone");
      } else if(which==="f"){
        for(const n of [3,0,2,1]) use("wl_fire"+n);
        use("wl_flame");
      } else {
        s=travel(s,story,s.room.exits[0].to);
        use("wl_bell_noon");assert.equal(story.get("wl_song_misses"),1);
        for(const key of ["dusk","dawn","noon"]) use("wl_bell_"+key);
        use("wl_echo");
        s=travel(s,story,s.room.exits[0].to);
      }
      s=reload(s,story);tick();
    }
    assert.deepEqual(s.player.inventory.keyItems.sort(),["wl_echo","wl_flame","wl_stone"]);
    assert.ok(story.get("wl_bound"));
    const exit=s.interactables.find(i=>i.id==="wild_threshold").device;
    assert.ok(!story.matches(exit.when));
    s.enemies.find(e=>e.id==="wild_keeper").hp=0;tick();
    assert.ok(story.matches(exit.when));
    assert.equal(travel(s,story,exit.to).room.id,"dry_arrival");
    assert.equal(story.get("wild_crossed"),true);
  }
});
