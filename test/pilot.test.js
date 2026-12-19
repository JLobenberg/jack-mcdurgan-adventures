// The pilot campaign: rooms registry, the Rotten Woods played through real data, room transitions
// in saves, defeat triggers, and the title / in-game menus.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createState, findInteractable, inZone, objectBox, npcBox, setGateOpen, indexDefs, activeColliders, PLAYER_MAX_HP, ENEMIES } from "../src/sim/index.js";
import { resolveCircleAabb } from "../src/sim/collision.js";
import { createDialogue } from "../src/dialogue/dialogue.js";
import { createStory } from "../src/story/story.js";
import { evaluateTriggers } from "../src/story/triggers.js";
import { createSaveStore, makeSave, makeTransitionSave, sanitizeSave, SAVE_KEY } from "../src/save/save.js";
import { createTitleMenu } from "../src/ui/titleMenu.js";
import { createPauseMenu } from "../src/ui/pauseMenu.js";
import { CONTROLS, controlsLines } from "../src/ui/controls.js";
import { ROOMS, START_ROOM } from "../src/data/rooms.js";

const json = (p) => JSON.parse(readFileSync(p, "utf8"));
const conversations = json("assets/dialogue/dialogue.json").conversations;
const quests = json("assets/story/quests.json").quests;
const characters = json("assets/sprites/manifest.json");
const propDefs = { ...indexDefs(json("assets/props/manifest.json"), "props", "./assets"), ...indexDefs(json("assets/buildings/manifest.json"), "buildings", "./assets") };
const woods = ROOMS.rotten_woods_01;

// ---- rooms --------------------------------------------------------------------------------
test("the registry holds both pilot rooms, keyed by their own ids", () => {
  assert.equal(START_ROOM, "clearing_01");
  assert.deepEqual(Object.keys(ROOMS).sort(), ["clearing_01", "rotten_woods_01"]);
  for (const [id, r] of Object.entries(ROOMS)) assert.equal(r.id, id);
});

for (const [id, room] of Object.entries(ROOMS)) {
  test(`${id}: terrain, props, enemies, NPCs and gates are consistent with the assets`, () => {
    const b = room.bounds;
    const rows = room.terrain.rows;
    assert.equal(rows.length, b.maxY - b.minY, "terrain row count");
    for (const r of rows) assert.equal(r.length, b.maxX - b.minX, "terrain row width");
    for (const ch of rows.join("")) assert.ok(room.terrain.legend[ch], `terrain char ${ch}`);
    const state = createState(room, propDefs); // throws on unknown props, NPC overlaps, unknown enemy kinds
    for (const e of room.enemies) assert.ok(ENEMIES[e.kind], `${e.id}: kind ${e.kind}`);
    for (const n of room.npcs) assert.ok(characters.characters.some((c) => c.id === n.character), `${n.id}: unknown character ${n.character}`);
    for (const o of [...room.interactables, ...room.npcs, ...room.exits.filter((x) => x.dialogue)]) assert.ok(conversations[o.dialogue], `${o.id}: unknown conversation ${o.dialogue}`);
    const ids = room.interactables.map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length, "interactable ids are unique");
    for (const p of [room.playerStart, ...room.exits.filter((x) => x.to).map((x) => x.to)].filter((p) => !p.room || p.room === id)) {
      for (const c of activeColliders(state)) assert.equal(resolveCircleAabb({ x: p.x, y: p.y }, 0.4, c), false, `(${p.x}, ${p.y}) is inside ${c.id}`);
    }
    for (const e of state.enemies) for (const c of state.colliders) {
      assert.ok(!(Math.abs(e.x - c.x) < c.w / 2 + e.radius && Math.abs(e.y - c.y) < c.h / 2 + e.radius), `${e.id} overlaps a collider`);
    }
  });
}

test("every exit that leads to a room lands inside it, in the open, and not inside a zone that would bounce Jack back", () => {
  for (const room of Object.values(ROOMS)) for (const z of room.exits.filter((x) => x.to)) {
    const target = ROOMS[z.to.room];
    assert.ok(target, `${z.id}: unknown room ${z.to.room}`);
    const b = target.bounds;
    assert.ok(z.to.x > b.minX && z.to.x < b.maxX && z.to.y > b.minY && z.to.y < b.maxY, `${z.id}: arrival outside ${target.id}`);
    for (const back of target.exits) assert.equal(inZone({ x: z.to.x, y: z.to.y }, back) && !!back.to, false, `${z.id}: arrives inside ${back.id}`);
    assert.ok(target.exits.some((x) => x.to && x.to.room === room.id), `${target.id} has no way back to ${room.id}`);
  }
});

test("every gate's flag is set by some conversation or trigger; every room trigger names real enemies", () => {
  const written = new Set();
  const walk = (o) => { if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { if (k === "set" && v && typeof v === "object") Object.keys(v).forEach((f) => written.add(f)); walk(v); } };
  walk(conversations);
  for (const room of Object.values(ROOMS)) {
    for (const t of room.triggers || []) {
      Object.keys(t.set).forEach((f) => written.add(f));
      for (const id of t.whenDefeated) assert.ok(room.enemies.some((e) => e.id === id), `${t.id}: no enemy ${id}`);
    }
  }
  for (const room of Object.values(ROOMS)) for (const g of room.gates || []) assert.ok(written.has(g.openWhen), `${g.id}: nothing sets ${g.openWhen}`);
});

// ---- the Rotten Woods, played ---------------------------------------------------------------
function woodsGame() {
  const state = createState(woods, propDefs);
  const story = createStory();
  const dialogue = createDialogue({ conversations, story, charsPerSecond: 1000 });
  const sync = () => { evaluateTriggers(woods.triggers, state.enemies, story); for (const g of woods.gates) setGateOpen(state, g.id, !!story.get(g.openWhen)); };
  const read = () => { const out = []; for (let i = 0; dialogue.isOpen && i < 60; i++) { dialogue.update(5); out.push(dialogue.view().text); dialogue.advance(); } sync(); return out.join(" | "); };
  function use(id, pick) {
    const t = state.interactables.find((o) => o.id === id) || state.npcs.find((n) => n.id === id);
    assert.ok(t, `no such thing: ${id}`);
    const box = t.d !== undefined && t.w !== undefined ? objectBox(t) : npcBox(t);
    state.player.x = box.x; state.player.y = box.y + box.h / 2 + state.player.radius + 0.05;
    state.player.facing = { x: 0, y: -1 };
    const hit = findInteractable(state);
    assert.equal(hit && hit.target.id, id, `pressing E at ${id} should reach it`);
    assert.ok(dialogue.open(hit.target.dialogue, hit.target.name || ""));
    if (pick !== undefined) { dialogue.update(5); while (!dialogue.choosing) { dialogue.advance(); dialogue.update(5); } dialogue.chooseIndex(pick); }
    return read();
  }
  const defeatAll = () => { for (const e of state.enemies) { e.hp = 0; e.mode = "dead"; } sync(); };
  return { state, story, dialogue, use, read, sync, defeatAll };
}

test("woods: Jack's way in plays Melvin's welcome once and starts the quest", () => {
  const g = woodsGame();
  const entry = woods.exits.find((z) => z.id === "woods-entry");
  assert.equal(g.story.matches(entry.when), true);
  assert.ok(inZone(woods.playerStart, entry), "arriving from the clearing lands in the entry zone");
  g.dialogue.open(entry.dialogue); g.read();
  assert.equal(g.story.get("q_woods_started"), true);
  assert.equal(g.story.matches(entry.when), false, "the welcome does not replay");
  const tapKey = quests.find((q) => q.id === "tap-key");
  assert.equal(g.story.matches(tapKey.started), true);
  assert.equal(g.story.matches(tapKey.done), false);
});

test("woods: patrol, cart, stump, gate, pilot complete", () => {
  const g = woodsGame();
  const { story, state } = g;
  story.apply({ q_woods_started: true });
  // Locked while the patrol lives
  assert.match(g.use("toppled-cart"), /Hostile poultry/);
  assert.equal(story.get("cart_salvaged"), false);
  assert.equal(state.gates.find((x) => x.id === "woods-thicket").open, false);
  assert.match(g.use("melvin-woods"), /Clear the clearing|Chickens are very honest/);
  // Defeating all four opens the thicket and the cart
  for (const e of state.enemies.slice(0, 3)) e.hp = 0;
  g.sync();
  assert.equal(story.get("woods_patrol_cleared"), false, "three of four is not enough");
  g.defeatAll();
  assert.equal(story.get("woods_patrol_cleared"), true);
  assert.equal(state.gates.find((x) => x.id === "woods-thicket").open, true);
  assert.match(g.use("toppled-cart"), /3 hops and 2 water/);
  assert.equal(story.get("hops"), 3); assert.equal(story.get("water"), 2);
  assert.match(g.use("toppled-cart"), /receipt/);
  assert.equal(story.get("hops"), 3, "the cart pays out once");
  // The stump
  assert.match(g.use("hollow-stump"), /Master Tap Key/);
  assert.equal(story.get("q_woods_key_found"), true);
  assert.match(g.use("melvin-woods"), /Master Tap Key/);
  assert.equal(story.get("melvin_saw_key"), true);
  // The brewery gate: the player chooses to turn the key
  assert.equal(state.gates.find((x) => x.id === "brewery-gate").open, false);
  g.use("brewery-gate", 1); // "Not yet."
  assert.equal(story.get("brewery_gate_unlocked"), false);
  assert.match(g.use("brewery-gate", 0), /gate swings open/);
  assert.equal(story.get("brewery_gate_unlocked"), true);
  assert.equal(state.gates.find((x) => x.id === "brewery-gate").open, true);
  // The road north ends the pilot
  const road = woods.exits.find((z) => z.id === "brewery-road");
  assert.equal(story.matches(road.when), true);
  g.dialogue.open(road.dialogue); g.read();
  assert.equal(story.get("pilot_complete"), true);
  assert.equal(road.summary, true);
  const tapKey = quests.find((q) => q.id === "tap-key");
  assert.equal(story.matches(tapKey.done), true);
});

test("woods: the key cannot be found, nor the gate opened, out of order", () => {
  const g = woodsGame();
  const road = woods.exits.find((z) => z.id === "brewery-road");
  assert.equal(g.story.matches(road.when), false, "the road is closed until the gate is unlocked");
  assert.match(g.use("brewery-gate"), /Locked/);
  assert.equal(g.story.get("brewery_gate_unlocked"), false);
});

test("the woods are walled: from the start Jack cannot reach the stump alcove or the brewery road without the gates opening", () => {
  const g = woodsGame();
  const blocked = (gate) => { const gt = g.state.gates.find((x) => x.id === gate); return gt && !gt.open; };
  assert.ok(blocked("woods-thicket") && blocked("brewery-gate"));
  const cols = activeColliders(g.state);
  for (const gate of woods.gates) assert.ok(cols.some((c) => c.x === gate.x && c.y === gate.y), `${gate.id} blocks while closed`);
});

// ---- triggers, saves ------------------------------------------------------------------------
test("triggers fire once every listed enemy is dead, and only plain values are allowed", () => {
  const story = createStory();
  const enemies = [{ id: "a", hp: 0 }, { id: "b", hp: 1 }];
  const t = [{ id: "t", whenDefeated: ["a", "b"], set: { cleared: true } }];
  assert.equal(evaluateTriggers(t, enemies, story), 0);
  enemies[1].hp = 0;
  assert.equal(evaluateTriggers(t, enemies, story), 1);
  assert.equal(story.get("cleared"), true);
  assert.equal(evaluateTriggers(t, enemies, story), 0, "does not fire again every frame");
  assert.equal(evaluateTriggers([{ id: "x", whenDefeated: ["ghost"], set: { z: true } }], enemies, story), 0, "unknown enemy never fires");
  assert.throws(() => evaluateTriggers([{ id: "bad", whenDefeated: ["a"], set: { n: { add: 1 } } }], enemies, createStory()), /plain/);
});

test("a transition save puts Jack in the new room with the story and his health intact", () => {
  const state = createState(ROOMS.clearing_01, propDefs);
  state.player.hp = 3;
  const story = createStory();
  story.apply({ exit_unlocked: true, discoveries: 2 });
  const to = ROOMS.clearing_01.exits.find((z) => z.to).to;
  const save = makeTransitionSave(state, story, to, 123);
  assert.equal(save.room, "rotten_woods_01");
  assert.equal(sanitizeSave(save, ROOMS.clearing_01, PLAYER_MAX_HP), null, "not valid for the old room");
  const clean = sanitizeSave(save, woods, PLAYER_MAX_HP);
  assert.deepEqual(clean.player, { x: to.x, y: to.y, hp: 3 });
  assert.equal(clean.story.flags.exit_unlocked, true);
  assert.deepEqual(clean.enemies, {});
  // a full save in the woods round-trips
  const wstate = createState(woods, propDefs);
  assert.equal(sanitizeSave(JSON.parse(JSON.stringify(makeSave(wstate, story))), woods, PLAYER_MAX_HP).player.x, woods.playerStart.x);
});

test("isCurrent tells unsaved progress from saved, including after loading from storage", () => {
  const mem = new Map();
  const storage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) };
  const store = createSaveStore({ storage });
  const state = createState(ROOMS.clearing_01, propDefs);
  const story = createStory();
  assert.equal(store.isCurrent(makeSave(state, story)), false, "nothing saved yet");
  store.write(makeSave(state, story, 1));
  assert.equal(store.isCurrent(makeSave(state, story, 2)), true, "only the timestamp differs");
  story.apply({ met_melvin: true });
  assert.equal(store.isCurrent(makeSave(state, story)), false);
  store.write(makeSave(state, story));
  // a fresh page load reads the save and sees it as current
  const fresh = createSaveStore({ storage });
  assert.ok(fresh.read());
  assert.equal(fresh.isCurrent(makeSave(state, story, 99)), true);
  state.player.defeated = true;
  assert.equal(fresh.isCurrent(makeSave(state, story)), true, "nothing savable while defeated counts as nothing to lose");
  assert.ok(mem.has(SAVE_KEY));
});

// ---- menus ----------------------------------------------------------------------------------
test("every control is listed: movement, attack keys, talk, choices, menu and quick save", () => {
  const text = controlsLines().join("\n");
  for (const must of ["WASD", "J or X", "E, Space or Enter", "Esc or P", "F9", "Q", "M", "F"]) assert.ok(text.includes(must), must);
  assert.ok(CONTROLS.every(([a, b]) => a && b));
});

test("title: Controls opens a keys screen and Back returns to the same menu", () => {
  const m = createTitleMenu({ hasSave: true });
  m.move(3);
  assert.equal(m.view().items[m.view().selected], "How to Play");
  assert.equal(m.pick(), null);
  const v = m.view();
  assert.equal(v.screen, "controls");
  assert.equal(v.lines.length, CONTROLS.length);
  assert.deepEqual(v.items, ["Back"]);
  assert.equal(m.pick(), null);
  assert.equal(m.view().screen, "main");
});

test("pause menu: resume, save, controls and exit; exit asks first only when progress is unsaved", () => {
  const m = createPauseMenu();
  m.open();
  assert.deepEqual(m.view().items, ["Resume", "Save Game", "Controls", "Exit to Main Menu"]);
  assert.equal(m.pick(0), "resume");
  m.open();
  assert.equal(m.pick(1), "save");
  m.setNotice("Game saved");
  assert.equal(m.view().heading, "Game saved");
  assert.equal(m.pick(3, { dirty: false }), "exit");
  // unsaved: a confirmation with three ways out
  assert.equal(m.pick(3, { dirty: true }), null);
  assert.equal(m.view().screen, "confirm-exit");
  assert.deepEqual(m.view().items, ["Save and exit", "Exit without saving", "Cancel"]);
  assert.equal(m.pick(0), "save-exit");
  assert.equal(m.pick(1), "exit");
  assert.equal(m.pick(2), null);
  assert.equal(m.view().screen, "main");
  // controls screen and Esc-style back
  m.pick(2);
  assert.equal(m.view().screen, "controls");
  m.back();
  assert.equal(m.view().screen, "main");
});

test("pause menu: the pilot-complete summary offers to keep exploring or leave", () => {
  const m = createPauseMenu();
  m.openSummary(["Quests completed: 4 of 4"]);
  const v = m.view();
  assert.equal(v.big, "Pilot Complete");
  assert.deepEqual(v.lines, ["Quests completed: 4 of 4"]);
  assert.deepEqual(v.items, ["Keep exploring", "Exit to Main Menu"]);
  assert.equal(m.pick(0), "resume");
  assert.equal(m.pick(1, { dirty: true }), "exit", "summary exit does not nag: autosave covers it");
});

// ---- item stubs (not wired) -----------------------------------------------------------------
import * as items from "../src/data/items.js";
test("the weapon / drink / resource stubs are well-formed and still unwired", () => {
  assert.equal(items.STATUS, "stub-awaiting-approval");
  assert.deepEqual(items.MUGS.map((m) => m.id), ["chipped_pub_glass", "wooden_tankard", "pewter_stein", "copper_brewmaster_mug", "royal_keg_mug"]);
  assert.deepEqual(items.MUGS.map((m) => m.tier), [1, 2, 3, 4, 5]);
  assert.equal(items.MUGS.filter((m) => m.starter).length, 1);
  assert.deepEqual(items.DRINKS.map((d) => d.id), ["lager", "stout", "ipa", "shandy"]);
  assert.equal(items.DRINKS.filter((d) => d.default).length, 1);
  assert.deepEqual(items.RESOURCES.map((r) => r.id), ["hops", "water", "forgotten_pint", "tavern_tap"]);
  assert.equal(items.RANGED.unlocked, false);
  assert.equal(items.RANGED.flag, "has_jameson_shots");
  const ids = [...items.MUGS, ...items.DRINKS, ...items.RESOURCES].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  // nothing in the game imports the stub yet
  for (const f of ["src/main.js", "src/sim/index.js", "src/render/renderer.js"]) assert.ok(!readFileSync(f, "utf8").includes("data/items.js"), `${f} imports the stub`);
});

// ---- the new enemy kinds fight ---------------------------------------------------------------
import { step, snapshot } from "../src/sim/index.js";
for (const kind of ["chicken", "shambler"]) {
  test(`${kind}: notices Jack, chases, telegraphs, and can be beaten with the tankard`, () => {
    const def = ENEMIES[kind];
    const room = { id: "t", bounds: { minX: 0, minY: 0, maxX: 30, maxY: 30 }, playerStart: { x: 15, y: 15 }, props: [],
      enemies: [{ id: "e", kind, x: 15 + def.sight - 0.5, y: 15 }] };
    const s = createState(room, {});
    s.player.facing = { x: 1, y: 0 };
    const modes = new Set();
    let hurt = false;
    for (let i = 0; i < 600 && !hurt; i++) { step(s, { moveX: 0, moveY: 0, attack: false }, 1 / 60); modes.add(s.enemies[0].mode); hurt = s.player.hp < PLAYER_MAX_HP; }
    assert.ok(modes.has("chase") && modes.has("attack"), `${kind} modes: ${[...modes]}`);
    assert.ok(hurt, `${kind} hit Jack`);
    // and it goes down to enough swings
    const s2 = createState({ ...room, enemies: [{ id: "e", kind, x: 16.2, y: 15 }] }, {});
    s2.player.facing = { x: 1, y: 0 };
    for (let swings = 0; swings < 12 && s2.enemies[0].hp > 0; swings++) {
      for (let t = 0; t < 40; t++) step(s2, { moveX: 0, moveY: 0, attack: t === 0 }, 1 / 60);
      s2.enemies[0].x = 16.2; s2.enemies[0].y = 15; s2.player.hp = PLAYER_MAX_HP; s2.player.invuln = 0; // hold still for the test
    }
    assert.ok(s2.enemies[0].hp <= 0, `${kind} can be defeated (hp ${s2.enemies[0].hp})`);
    assert.equal(snapshot(s2).enemies[0].mode, "dead");
  });
}
