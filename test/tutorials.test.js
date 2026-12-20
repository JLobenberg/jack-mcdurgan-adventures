import test from "node:test";
import assert from "node:assert/strict";
import { createStory } from "../src/story/story.js";
import { createTutorials, createFieldGuide } from "../src/story/tutorials.js";
import { createInventoryMenu } from "../src/ui/inventoryMenu.js";
import { createState, restoreState } from "../src/sim/state.js";
import { addItem, countOf, useItem } from "../src/sim/inventory.js";
import { adventureSlot } from "../src/save/slots.js";
import { makeSave, sanitizeSave } from "../src/save/save.js";
import { combatSound, COMBAT_SFX } from "../src/audio/sfx.js";

const room = {
  id: "dry_arrival",
  playerStart: { x: 5, y: 5 },
  bounds: { minX: 0, minY: 0, maxX: 16, maxY: 16 },
  enemies: [],
  props: [],
  targets: [],
  npcs: [],
  obstacles: []
};
const key = "pub_pretzel";
function setup(raw) {
  const state = createState(room, {}),
    story = createStory();
  if (raw) {
    const data = sanitizeSave(raw, room, 5);
    story.load(data.story);
    restoreState(state, data);
  }
  const guide = createFieldGuide(state, story),
    p = state.player,
    inv = p.inventory;
  function wound() {
    p.hp--;
    guide.event({ type: "hurt" });
  }
  function win() {
    guide.event({ type: "hit", kill: true });
  }
  return { state, story, guide, p, inv, wound, win };
}

test("a flawless first victory defers healing until a damaging fight ends safely", () => {
  const { guide, inv, state, wound, win } = setup();
  win();
  assert.equal(guide.tick({}), null);
  assert.equal(guide.pages("keys").length, 0);
  wound();
  assert.equal(guide.tick({}), null);
  win();
  state.enemies.push({ hp: 1, x: 6, y: 6, mode: "attack" });
  assert.equal(guide.tick({}), null);
  state.enemies = [];
  state.hazards.push({});
  assert.equal(guide.tick({}), null);
  state.hazards = [];
  assert.equal(guide.tick({ blocked: true }), null);
  assert.equal(countOf(inv, key), 0);
  assert.equal(guide.tick({}).target, "#hearts");
  assert.equal(countOf(inv, key), 1);
  assert.match(guide.tick({ device: "pad" }).text, /Start/);
  assert.match(guide.tick({ device: "mouse" }).text, /Click/);
  assert.equal(countOf(inv, key), 1);
});

test("a real selection and a successful use are required, cancelling backs up a step", () => {
  const { guide, inv, wound, win, p } = setup();
  addItem(inv, "water");
  addItem(inv, key);
  wound();
  wound();
  win();
  const menu = createInventoryMenu(inv, {
    flagOn: () => false,
    heal: (n) => {
      p.hp += n;
      return n;
    }
  });
  const tick = () => guide.tick({ pack: true, picked: inv.backpack[menu.picked]?.itemId });
  assert.equal(guide.tick({}).position, 1);
  assert.equal(countOf(inv, key), 1);
  assert.equal(tick().position, 2);
  menu.confirm();
  assert.equal(tick().position, 2);
  menu.cancel();
  menu.move(1, 0);
  menu.confirm();
  assert.equal(tick().position, 3);
  menu.cancel();
  assert.equal(tick().position, 2);
  menu.confirm();
  const result = menu.confirm();
  guide.action({ pack: true, picked: result.used, used: result.used });
  assert.equal(result.restored, 2);
  assert.equal(p.hp, 5);
  assert.equal(countOf(inv, key), 0);
  assert.equal(guide.tick({}), null);
  assert.equal(guide.pages("keys", ["health"])[0].status, "Completed");
  addItem(inv, key);
  assert.equal(useItem(inv, key, { heal: () => 0 }).ok, false);
  assert.equal(countOf(inv, key), 1);
});

test("full bags defer the gift, and skipping and reviewing cannot duplicate it", () => {
  const { guide, state, inv, wound, win, story } = setup();
  inv.backpack.fill({ itemId: "water", qty: 1 });
  wound();
  win();
  assert.equal(guide.tick({}), null);
  inv.backpack[4] = null;
  assert.equal(guide.tick({}).position, 1);
  assert.ok(guide.skip());
  const before = makeSave(state, story, 1);
  for (const mode of ["pad", "keys", "mouse"]) {
    assert.equal(guide.pages(mode)[0].status, "Skipped");
    assert.equal(guide.tick({ device: mode }), null);
  }
  assert.deepEqual(makeSave(state, story, 1), before);
  const next = setup(before);
  assert.equal(next.guide.tick({}), null);
  assert.equal(countOf(next.inv, key), 1);
});

test("slot flags survive reload independently and legacy inventory remains intact", () => {
  const memory = new Map();
  const storage = {
    getItem: (k) => memory.get(k) ?? null,
    setItem: (k, v) => memory.set(k, v),
    removeItem: (k) => memory.delete(k)
  };
  for (const id of [1, 2, 3]) {
    const { guide, state, story, wound, win, inv } = setup();
    addItem(inv, "water");
    if (id < 3) {
      wound();
      win();
      guide.tick({});
      if (id === 1) guide.skip();
    }
    assert.ok(adventureSlot(id, storage).create("Player" + id, makeSave(state, story)));
  }
  for (const id of [1, 2, 3]) {
    const { guide, inv } = setup(adventureSlot(id, storage).read());
    assert.equal(guide.pages("pad")[0]?.status, ["Skipped", "In progress", undefined][id - 1]);
    assert.equal(guide.tick({})?.position, id === 2 ? 1 : undefined);
    assert.equal(countOf(inv, "water"), 1);
    assert.equal(countOf(inv, key), id === 3 ? 0 : 1);
  }
});

test("guides queue in encounter order and suspend during danger", () => {
  const story = createStory();
  const guide = createTutorials(
    story,
    ["first", "second"].map((id) => ({ id, trigger: (c) => c[id], steps: [{ keys: "Go", done: (c) => c.done }] }))
  );
  assert.equal(guide.update({ safe: true, second: true }).id, "second");
  assert.equal(guide.update({ safe: true, first: true }).id, "second");
  assert.equal(guide.update({ safe: false }), null);
  assert.equal(guide.skip(), false);
  guide.update({ safe: true });
  guide.skip();
  assert.equal(guide.update({ safe: true }).id, "first");
  assert.equal(guide.update({ safe: true, done: true }), null);
});

test("each production clip has a distinct event, with no launch during windup", () => {
  const events = [
    { type: "swing" },
    { type: "hit" },
    { type: "hit", heavy: true },
    { type: "spill" },
    { type: "hit", ranged: true },
    { type: "splash" },
    { type: "dodge" },
    { type: "block" },
    { type: "block", broke: true },
    { type: "hurt" },
    { type: "hurt", fatal: true },
    { type: "heal" }
  ];
  assert.deepEqual(events.map(combatSound), Object.keys(COMBAT_SFX));
  assert.equal(combatSound({ type: "swing", ranged: true }), null);
  assert.equal(combatSound({ type: "swing", splash: true }), null);
  assert.equal(combatSound({ type: "hit", splash: true }), null);
});

test("meadow practice waits for successful combat actions, then walks through a backpack refill", () => {
  const { guide, story, p, inv } = setup();
  const tick = (ui = {}) => guide.tick({ device: "pad", ...ui });
  story.apply({ co_wake: true });
  assert.equal(tick({ blocked: true }), null);
  assert.equal(tick().practice, "attack");
  guide.event({ type: "swing", ranged: true });
  assert.equal(tick().practice, "attack");
  guide.event({ type: "swing" });
  assert.equal(tick(), null);
  story.apply({ co_chicken: true, co_gravy: true });
  assert.equal(tick().practice, "ranged");
  guide.event({ type: "spill" });
  story.apply({ co_affliction: true });
  assert.equal(tick().practice, "splash");
  assert.match(tick().text, /RT/);
  guide.event({ type: "splash" });
  p.loadout.fill -= 2;
  addItem(inv, "hops");
  addItem(inv, "water");
  assert.equal(tick().position, 2);
  assert.equal(tick({ pack: true }).position, 3);
  assert.equal(tick({ pack: true, picked: "water" }).item, "hops");
  const refill = "fresh_foam_refill";
  addItem(inv, refill);
  assert.equal(tick({ pack: true }).position, 5);
  assert.equal(tick({ pack: true, picked: refill }).position, 6);
  guide.action({ pack: true, picked: refill, used: refill, hasRefill: true });
  for (const name of ["smack", "blast", "foam", "refill"]) assert.equal(story.get("lesson_" + name), -1);
});
