import test from "node:test";
import assert from "node:assert/strict";
import { site, battle } from "../src/data/world/sites.js";
import { createState, restoreState, restoreVictories, respawn } from "../src/sim/state.js";
import { stepWaves, WAVE_DELAY } from "../src/sim/waves.js";
import { createStory } from "../src/story/story.js";
import { makeSave, sanitizeSave } from "../src/save/save.js";
import { companyRooms } from "../src/data/company.js";
import { createDialogue } from "../src/dialogue/dialogue.js";
import { evaluateTriggers } from "../src/story/triggers.js";
import { wavesCleared } from "../src/sim/waves.js";
import { recordVisit, worldMap } from "../src/ui/maps.js";
import { indexDefs } from "../src/sim/props.js";
import { readFileSync } from "node:fs";
import { syncParty } from "../src/sim/party.js";
import { step } from "../src/sim/step.js";
import { setMugTier } from "../src/sim/loadout.js";

test("a cleared site stays empty across travel, retries and slot reload", () => {
  const room = site("dry_test", 24, 18, [], { south: 12 }, "south");
  battle(room, "test_clear", ...["one","two"].map(id => [{ id, kind: "chicken", x: 10, y: 8 }]));
  const story = createStory({ test_clear: true });
  const state = createState(room, {});
  restoreVictories(state, story);
  const data = sanitizeSave(makeSave(state, story), room, 5);
  const next = createState(room, {});
  restoreState(next, data);
  restoreVictories(next, createStory(data.story.flags));
  respawn(next);
  for (let i = 0; i <= WAVE_DELAY; i++) stepWaves(next);
  assert.equal(next.enemies.length, 0);
  assert.equal(next.waves.next, 1);
});

const defs = indexDefs(JSON.parse(readFileSync("assets/props/manifest.json")), "props");

test("optional Root Cellar loop requires the vent before drainage and both waves before the vault", () => {
  let story = createStory();
  const open = (id, side) => story.matches(companyRooms[id].exits.find(z => z.id === side).when);
  function use(id, object) {
    const dialogue = createDialogue({ conversations: companyRooms[id].conversations, story });
    assert.ok(dialogue.open(object));
    while (dialogue.isOpen) { dialogue.update(60); dialogue.advance(); }
  }
  assert.equal(open("dry_village","north"), false);
  story.apply({co_knocking:true});
  assert.ok(open("dry_village","north"));
  assert.equal(open("dry_forest","north"), false);
  assert.equal(open("dry_pump","west"), false);
  use("dry_root","root-key");
  assert.ok(open("dry_pump","west"));
  use("dry_pump","root-drain");
  assert.equal(open("dry_root","east"), false);
  use("dry_pump","root-vent");
  const pump = companyRooms.dry_pump;
  const save = sanitizeSave(makeSave(createState(pump, defs), story), pump, 5);
  story = createStory(save.story.flags);
  use("dry_pump","root-drain");
  assert.ok(open("dry_root","east"));
  const vats = createState(companyRooms.dry_vats,defs);
  const clear = state => {
    for (const e of state.enemies) e.hp = 0;
    evaluateTriggers(state.room.triggers,state.enemies,story,wavesCleared(state));
  };
  clear(vats);
  assert.equal(open("dry_vats","north"), false);
  for (let i=0;i<=WAVE_DELAY;i++) stepWaves(vats);
  const retry = createState(vats.room,defs);
  restoreState(retry,sanitizeSave(makeSave(vats,story),vats.room,5));
  assert.equal(retry.enemies.filter(e=>e.hp>0).length,2);
  clear(retry);
  assert.ok(open("dry_vats","north"));
  assert.equal(open("dry_vault","north"), false);
  clear(createState(companyRooms.dry_vault,defs));
  assert.ok(open("dry_vault","north") && open("dry_forest","north"));
  assert.equal(story.get("dry_guardian"),false);
  for (const id of ["dry_forest","dry_root","dry_vault"]) recordVisit(story,id);
  const map = worldMap(story,"dry_vault");
  assert.equal(map.nodes.find(n=>n.current).key,"dry_root");
  assert.ok(map.roads.some(pair=>pair.every(n=>["dry_root","dry_forest"].includes(n.key))));
});


for (const id of ["dry_vats","dry_vault"]) test("party can clear " + id + " using combat inputs", () => {
  const state = createState(companyRooms[id],defs);
  const story = createStory({co_affliction:true,co_friends:true});
  syncParty(state,story);
  const p = state.player;
  setMugTier(p.loadout,2);
  const distance = e=>Math.hypot(e.x-p.x,e.y-p.y);
  for (let i=0;i<1800 && !wavesCleared(state);i++) {
    const e = state.enemies.filter(e=>e.hp>0).sort((a,b)=>distance(a)-distance(b))[0];
    const d = e && distance(e);
    step(state,{
      moveX:d ? (e.x-p.x)/d : 0, moveY:d ? (e.y-p.y)/d : 0,
      attack:d<1.5 && i%6===0, ranged:d>1.5 && d<6 && i%12===0
    },1/60);
    assert.ok(!p.defeated);
  }
  assert.ok(wavesCleared(state));
});
