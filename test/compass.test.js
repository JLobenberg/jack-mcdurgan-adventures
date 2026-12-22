import test from "node:test";
import assert from "node:assert/strict";
import { createStory } from "../src/story/story.js";
import { companyObjective } from "../src/story/company.js";
import { dryObjective } from "../src/story/dryValley.js";
import { buildLastRound, roundGoal } from "../src/data/lastRound.js";
import { companyRooms } from "../src/data/company.js";
import { ROOMS } from "../src/data/rooms.js";
import { objectiveCue } from "../src/story/ledgerCompass.js";
import { roundGoal as test4Goal } from "../src/data/test4.js";
import { createObjectiveCompass } from "../src/ui/objectiveCompass.js";

const round = buildLastRound();
const roundCue = (story, id, pad = false) => objectiveCue(round, round[id], story, roundGoal(story, round[id], pad));
const oldCue = (story, id) => objectiveCue(companyRooms, companyRooms[id], story, companyObjective(story, id));
const bridge = { co_first: true, co_seal: true, co_assist: true };

test("Last Round routes each authored step independently of Nell and stops after supper", () => {
  const story = createStory({ track_nell: true, nell_ledger: true, dock_trail: true });
  for (const [id, room] of [
    ["co_first", "dry_arrival"], ["co_seal", "dry_arrival"], ["co_assist", "dry_crossing"],
    ["co_publican", "dry_tap"], ["co_friends", "dry_village"], ["co_recipe", "dry_fields"],
    ["co_route", "dry_office"], ["round_hops", "dry_forest"], ["round_water", "dry_forest"],
    ["co_manifest", "uw_1"], ["co_brew", "dry_village"], ["round_offering", "dry_forest"],
    ["co_supper", "dry_tap"]
  ]) {
    const before = story.toJSON();
    const cue = roundCue(story, "dry_village");
    assert.equal(cue?.key, "main:" + id + ":" + room);
    const local = roundCue(story, room);
    assert.ok(local.search && local.key === cue.key && !("x" in local) && !("y" in local));
    assert.deepEqual(story.toJSON(), before);
    story.apply({ [id]: true });
  }
  assert.equal(roundCue(story, "dry_tap"), null);
});

test("the Dry Tap trip keeps one identity across clues, controls, intervening rooms and arrival", () => {
  const story = createStory(bridge);
  const door = roundCue(story, "dry_village");
  assert.deepEqual([door.x, door.y, door.label], [14, 14, "The Dry Tap"]);
  story.apply({ co_tap: true, round_tasting: true, round_linen: true, visited_dry_village: true });
  assert.deepEqual(roundCue(story, "dry_village", true), door);
  const road = roundCue(story, "dry_crossing");
  assert.equal(road.key, door.key);
  assert.equal(road.room, "dry_village");
  assert.equal(road.label, door.label);
  assert.equal(roundCue(story, "dry_tap").key, door.key);
  story.apply({ co_publican: true });
  const out = roundCue(story, "dry_tap");
  assert.notEqual(out.key, door.key);
  assert.equal(out.room, "dry_village");
  assert.equal(out.y, round.dry_tap.exits[0].y);
});

test("Underworks guidance follows unlocked floors, then the hoist and the return road", () => {
  const story = createStory({ ...bridge, co_publican: true, co_friends: true, co_recipe: true,
    co_route: true, round_water: true, round_hops: true });
  const cue = id => roundCue(story, id);
  assert.equal(cue("dry_forest").room, "uw_1");
  assert.ok(cue("uw_1").search);
  story.apply({ uw_twin: true });
  assert.equal(cue("uw_1").room, "uw_2");
  assert.ok(cue("uw_2").search);
  story.apply({ uw_regulator: true });
  assert.equal(cue("uw_2").room, "uw_3");
  assert.ok(cue("uw_3").search);
  story.apply({ uw_seal: true });
  assert.equal(cue("uw_3").room, "uw_1");
  assert.equal(cue("uw_3").y, round.uw_3.interactables.find(i => i.id === "uw_hoist").y);
  assert.equal(cue("uw_2").room, "uw_1");
  story.apply({ co_manifest: true });
  assert.equal(cue("uw_1").room, "dry_forest");
  assert.equal(cue("dry_forest").room, "dry_village");
});

test("locked and concealed passages never get a direction, even with a stale objective", () => {
  const story = createStory();
  const cue = room => objectiveCue(round, round.dry_village, story, { navigation: { id: "trip", room } });
  for (const id of ["dry_office", "dry_forest", "uw_1", "dry_fields", "missing"]) assert.equal(cue(id), null);
  const door = round.dry_village.interactables.find(i => i.id === "dry_tap");
  const village = { ...round.dry_village, interactables: [{ ...door, revealWhen: "hidden" }] };
  assert.equal(objectiveCue(round, village, story, { navigation: { id: "pub", room: "dry_tap" } }), null);
  assert.equal(objectiveCue(round, village, story, null), null);
  assert.equal(objectiveCue(round, village, story, { test: true }), null);
});

test("Wild Labyrinth stays neutral for local puzzles, then uses the stairs and unlocked Echo arch", () => {
  const story = createStory({ wl_seen_hub: true, wl_stone: true });
  assert.ok(roundCue(story, "wild_halls").search);
  story.apply({ wl_flame: true });
  const step = roundCue(story, "wild_halls");
  assert.deepEqual([step.x, step.y], [65, 53]);
  assert.equal(roundCue(story, "wild_depths").key, step.key);
  assert.ok(roundCue(story, "wild_depths").search);
  story.apply({ wl_echo: true });
  const arch = round.wild_depths.interactables.find(i => i.id === "wl_arch");
  assert.equal(roundCue(story, "wild_depths").y, arch.y);
  assert.ok(roundCue(story, "wild_halls").search);
});

test("backtracking the original Labyrinth does not select an earlier quest", () => {
  const story = createStory({ wild_stone: true, wild_clear: true });
  const goal = oldCue(story, "wild_fork");
  assert.ok(goal.search);
  assert.equal(oldCue(story, "wild_grove").key, goal.key);
  assert.equal(oldCue(story, "wild_grove").room, "wild_pass");
  assert.equal(oldCue(story, "wild_pass").room, "wild_fork");
});

test("older quests use the existing pub, ledger, dock and Dry Valley routes", () => {
  const story = createStory({ ...bridge, co_chicken: true, co_affliction: true, co_walk: true });
  assert.equal(oldCue(story, "dry_village").room, "dry_tap");
  story.apply({ co_publican: true, co_friends: true });
  assert.equal(oldCue(story, "dry_village").room, "dry_office");
  story.apply({ co_knocking: true, nell_trail: true, track_nell: true });
  const goal = { ...companyObjective(story, "dry_village"), navigation: { id: "pub", room: "dry_tap" } };
  assert.equal(objectiveCue(companyRooms, companyRooms.dry_village, story, goal).room, "dry_forest");
  assert.ok(oldCue(story, "dry_root").search);
  story.apply({ track_nell: false });
  assert.equal(objectiveCue(companyRooms, companyRooms.dry_village, story, goal).room, "dry_tap");
  assert.equal(oldCue(story, "dry_village"), null);
  story.apply({ track_nell: true, nell_ledger: true, root_done: true });
  assert.equal(oldCue(story, "dry_vault").room, "dry_dock");
  story.apply({ dock_trail: true });
  assert.equal(oldCue(story, "dry_dock"), null);
  const valley = createStory({ dry_hens: true, dry_guide: true });
  const home = ROOMS.dry_meadow;
  assert.equal(objectiveCue(ROOMS, home, valley, dryObjective(valley, home.id)).room, "schnitzelfritz_01");
});

test("only a real destination or authored local search can produce a compass cue", () => {
  const village = round.dry_village;
  const story = createStory(bridge);
  const get = navigation => objectiveCue(round, village, story, { navigation });
  assert.equal(get({ id: "missing", label: "Nearby" }), null);
  assert.equal(get({ id: "missing", room: "unknown", label: "Nearby" }), null);
  assert.equal(get({ id: "locked", room: "dry_office" }), null);
  assert.equal(objectiveCue(round, village, story, { complete: true, navigation: { room: "dry_tap" } }), null);
  const broken = { ...village, exits: [], interactables: [{ door: { room: "dry_tap" } }] };
  assert.equal(objectiveCue(round, broken, story, { navigation: { room: "dry_tap" } }), null);
});

function compassStage() {
  const ownerDocument = {
    createElement() {
      const attributes = new Map();
      return {
        style: {}, classList: {
          toggle(name, on) { this[name] = on; }
        },
        append(...children) { this.children = children; },
        setAttribute: (name, value) => attributes.set(name, value),
        getAttribute: name => attributes.get(name),
        removeAttribute: name => attributes.delete(name)
      };
    }
  };
  const wallet = { before(icon) { icon.parentElement = this.parentElement; }, parentElement: {} };
  return { ...ownerDocument.createElement(), ownerDocument, wallet,
    querySelector(selector) { return selector === ".wallet" ? wallet : null; },
    append(child) { this.children = [child]; child.parentElement = this; }
  };
}

test("Adventure keeps its full compass label between objective updates", () => {
  const stage = compassStage();
  const story = createStory(bridge);
  const room = round.dry_village;
  const compass = createObjectiveCompass(stage, round, room, story, () => roundGoal(story, room));
  const [root] = stage.children;
  const [arrow, label] = root.children;
  const player = { x: 24, y: 20 };
  let now = 1;
  const draw = (obscured = false) => compass.draw(player, obscured, now);
  draw();
  assert.match(root.getAttribute("aria-label"), /The Dry Tap.*northwest/);
  assert.equal(label.textContent, "The Dry Tap");
  const direction = arrow.style.transform;
  now += 60000;
  draw();
  assert.ok(!root.hidden && !root.classList.compact && !root.classList.collapsible);
  assert.equal(label.textContent, "The Dry Tap");
  player.x = 8;
  draw();
  assert.notEqual(arrow.style.transform, direction);
  assert.match(root.getAttribute("aria-label"), /The Dry Tap.*northeast/);
  draw(true);
  assert.ok(root.hidden);
  story.apply({ co_publican: true });
  draw();
  assert.ok(!root.hidden && !label.hidden && !root.classList.compact);
  assert.equal(label.textContent, "Schnitzelfritz Village");
  assert.equal(arrow.style.transform, "");
  assert.match(root.getAttribute("aria-label"), /Schnitzelfritz Village.*Search/);
  story.apply({ co_friends: true, co_recipe: true, co_route: true, round_hops: true,
    round_water: true, co_manifest: true, co_brew: true, round_offering: true, co_supper: true });
  draw();
  assert.ok(root.hidden);
  assert.equal(label.textContent, "");
  assert.equal(root.getAttribute("aria-label"), undefined);
});

import { smashRegistry } from "../src/data/world/smashRun.js";
import { smashTarget, createSmashRoute } from "../src/story/smashCompass.js";

test("Smash compass follows each job, gate, boss and exit without marking discoveries",()=>{
  const jobs=new Set();
  for(let seed=1;seed<=32;seed++){
    const story=createStory();
    for(const room of Object.values(smashRegistry(seed))){
      const {job,goals}=room.plan, start=room.playerStart;
      jobs.add(job.id);
      const route=createSmashRoute(room,story);
      function check(label){
        const before=story.version;
        const goal=smashTarget(room,story,start);
        assert.ok(goal?.label,seed+" "+room.id+" "+job.id+" "+label);
        if(label)assert.equal(goal.label,label);
        let p=start;
        for(let n=0;n<100;n++){
          p=route(p);
          if(!p.search)assert.equal(p.label,goal.label);
          if(p.x===goal.x && p.y===goal.y)break;
          assert.equal(room.plan.rows[Math.floor(p.y)][Math.floor(p.x)],".");
        }
        assert.equal(p.x,goal.x);
        assert.equal(p.y,goal.y);
        const here=route(goal);
        if(label==="Stairs down")assert.ok(!here.search);
        else assert.ok(here.search && here.label,seed+" "+room.id+" "+goal.label);
        assert.equal(story.version,before);
      }
      if(!job.index){check(room.npcs[0].name);story.apply({smash_round:true});}
      if(job.gate){check();story.apply({[job.gate]:true});}
      if(job.index<2){check();story.apply({[job.flag]:true});}
      for(const g of goals || [{flag:"uw_hook",label:"Hook"},{flag:"uw_wheel",label:"Wheel"}]){
        check(g.label);story.apply({[g.flag]:true});
      }
      check(room.bossReward.name||"Warden");
      story.apply({[room.bossReward.flag]:true});
      check(job.index===2?"Finish the job":"North chest");
      story.apply({[room.dungeon.completion]:true});
      if(job.index<2)check("Stairs down");
      else assert.ok(!route(start));
    }
  }
  assert.equal(jobs.size,4);
});

test("Test 4 shows four visible seconds per update and keeps steering while compact", () => {
  const stage = compassStage(), room = round.dry_village;
  const story = createStory({...bridge, co_publican:true, co_friends:true, round_tasting:true});
  const compass = createObjectiveCompass(stage, round, room, story, () => test4Goal(story, room));
  const [root] = stage.children;
  const [needle] = root.children;
  const player = {x:24, y:20};
  const draw = (now, obscured=false) => compass.draw(player, obscured, now);
  draw(0);
  assert.ok(root.classList.collapsible);
  draw(3999);
  assert.ok(!root.classList.compact);
  draw(4000);
  assert.equal(root.classList.compact, true);
  assert.equal(root.parentElement, stage.wallet.parentElement);
  const before = needle.style.transform;
  player.y = 5;
  story.apply({schnitzel_coin:3});
  draw(5000);
  assert.notEqual(needle.style.transform, before);
  assert.equal(root.classList.compact, true);
  story.apply({tracked_side:3});
  draw(5100,true);
  draw(20000);
  assert.match(root.getAttribute("aria-label"), /West cask/);
  assert.equal(root.parentElement, stage);
  assert.ok(!root.classList.compact);
  draw(22000);
  draw(22001,true);
  draw(30000);
  draw(31999);
  assert.ok(!root.classList.compact);
  draw(32000);
  assert.equal(root.classList.compact, true);
  story.apply({round_barrel:true});
  draw(32100);
  assert.match(root.getAttribute("aria-label"), /Porter’s flask/);
  assert.ok(!root.classList.compact);
  draw(36100);
  assert.equal(root.classList.compact, true);
  compass.toggle();
  draw(36500);
  assert.ok(root.hidden);
  compass.toggle();
  draw(37000);
  assert.ok(!root.hidden && !root.classList.compact);
});

test("Smash restores five visible seconds after each Journal close, even on a new objective",()=>{
  const stage=compassStage(), story=createStory(), room=smashRegistry(320).smash;
  const compass=createObjectiveCompass(stage,null,room,story,null,null,createSmashRoute(room,story));
  const root=stage.children[0], draw=(ms,hidden=false)=>compass.draw(room.playerStart,hidden,ms);
  draw(0);draw(4000);
  assert.ok(root.classList.compact);
  draw(4100,true);
  story.apply({smash_round:true});
  compass.journalClosed();
  draw(5000);
  assert.equal(root.parentElement,stage);
  assert.match(root.getAttribute("aria-label"),/Rescue/);
  draw(9999);
  assert.ok(!root.classList.compact);
  draw(10000);
  assert.ok(root.classList.compact);
  compass.journalClosed();
  draw(11000);draw(12000);draw(12001,true);draw(30000);draw(33999);
  assert.ok(!root.classList.compact);
  draw(34000);
  assert.ok(root.classList.compact);
  compass.toggle();
  compass.journalClosed();
  draw(35000);
  assert.ok(root.hidden);
});

test("Smash slides from the old needle center and settles on a new job or resize", () => {
  const stage = compassStage(), story = createStory(), room = smashRegistry(320).smash;
  const media = Object.assign(new EventTarget(), { matches: false });
  const win = stage.ownerDocument.defaultView = Object.assign(new EventTarget(), { matchMedia: () => media });
  const compass = createObjectiveCompass(stage, null, room, story, null, null, createSmashRoute(room, story));
  const root = stage.children[0], needle = root.children[0];
  needle.getBoundingClientRect = () => root.parentElement === stage
    ? { left: 240, top: 10, width: 30, height: 30 }
    : { left: 790, top: 16, width: 20, height: 20 };
  let moves = 0, stops = 0;
  root.animate = (frames, options) => {
    assert.equal(frames[0].transform, "translate(-545px, -1px)");
    assert.equal(options.duration, 250);
    moves++;
    return { cancel() { stops++; } };
  };
  const draw = ms => compass.draw(room.playerStart, false, ms);
  draw(0); draw(4000);
  story.apply({ smash_round: true });
  draw(4100);
  assert.equal(stops, 1);
  assert.equal(root.parentElement, stage);
  draw(8100);
  win.dispatchEvent(new Event("resize"));
  assert.equal(stops, 2);
  media.matches = true;
  compass.journalClosed();
  draw(8200); draw(13200);
  assert.equal(root.parentElement, stage.wallet.parentElement);
  assert.equal(moves, 2);
});
