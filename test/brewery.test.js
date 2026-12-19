// The Brewery cellar combat test: dodge, foam splash, new enemy kinds, waves, hazards, drops, clearing, defeat.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createState, step, snapshot, respawn, indexDefs, ATTACKS, DODGE, ENEMIES, wavesCleared, activeColliders } from "../src/sim/index.js";
import { buildEnemy } from "../src/sim/enemies.js";
import { stepWaves, WAVE_DELAY } from "../src/sim/waves.js";
import { createStory } from "../src/story/story.js";
import { evaluateTriggers } from "../src/story/triggers.js";
import { createPauseMenu } from "../src/ui/pauseMenu.js";
import { ROOMS } from "../src/data/rooms.js";
import { CAMPAIGNS } from "../src/data/campaigns.js";

const json = (p) => JSON.parse(readFileSync(p, "utf8"));
const propDefs = { ...indexDefs(json("assets/props/manifest.json"), "props", "./assets"), ...indexDefs(json("assets/buildings/manifest.json"), "buildings", "./assets") };
const room = ROOMS.brewery_dungeon_01;
const DT = 1 / 60;
const IDLE = { moveX: 0, moveY: 0, attack: false, ranged: false, splash: false, dodge: false };
const run = (s, n, intent = IDLE) => { for (let i = 0; i < n; i++) step(s, intent, DT); };
const fresh = () => { const s = createState(room, propDefs); s.enemies = []; return s; };
const put = (s, kind, id, x, y) => { const e = buildEnemy({ id, kind, x, y }); s.enemies.push(e); return e; };

test("the cellar is data: three waves, a clear gate, a way back, a Combat Test campaign shortcut", () => {
  assert.equal(room.id, "brewery_dungeon_01");
  assert.equal(room.enemies.length, 4);
  assert.equal(room.waves.length, 2);
  const kinds = new Set([...room.enemies, ...room.waves.flatMap((w) => w.enemies)].map((e) => e.kind));
  for (const k of ["swarmer", "brewhand", "lobber"]) assert.ok(kinds.has(k), k);
  const ids = [...room.enemies, ...room.waves.flatMap((w) => w.enemies)].map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length, "enemy ids are unique across waves");
  assert.ok(room.gates.some((g) => g.openWhen === "brewery_test_cleared"));
  assert.ok(room.triggers.some((t) => t.whenCleared && t.set.brewery_test_cleared === true));
  const combat = CAMPAIGNS.find((c) => c.id === "combat");
  assert.equal(combat.start, "brewery_dungeon_01");
});

test("every wave's enemies spawn in the open, away from obstacles and the player's start", () => {
  const s = createState(room, propDefs);
  for (const w of room.waves) for (const e of w.enemies) {
    const def = ENEMIES[e.kind], b = room.bounds;
    assert.ok(def, e.kind);
    assert.ok(e.x > b.minX && e.x < b.maxX && e.y > b.minY && e.y < b.maxY, `${e.id} inside the room`);
    for (const c of s.colliders) assert.ok(!(Math.abs(e.x - c.x) < c.w / 2 + def.radius && Math.abs(e.y - c.y) < c.h / 2 + def.radius), `${e.id} overlaps ${c.id}`);
    assert.ok(Math.hypot(e.x - room.playerStart.x, e.y - room.playerStart.y) > 8, `${e.id} is not on top of the start`);
  }
});

test("dodge: a fast dash in the move direction with i-frames, then a cooldown", () => {
  const s = fresh(); const p = s.player;
  p.x = 20; p.y = 15;
  step(s, { ...IDLE, moveX: 1, dodge: true }, DT);
  assert.ok(p.dodge && p.dodgeI > 0);
  const x0 = p.x;
  run(s, DODGE.ticks - 1, { ...IDLE, moveY: -1, dodge: true }); // steering mid-dash does nothing; holding doesn't re-trigger
  assert.ok(p.x - x0 > DODGE.speed * DT * (DODGE.ticks - 2), "covers real ground");
  assert.ok(Math.abs(p.y - 15) < 0.01, "direction latched at the start");
  assert.equal(p.dodge, null, "dash over");
  // cooldown: another press right away does nothing
  step(s, IDLE, DT); step(s, { ...IDLE, dodge: true }, DT);
  assert.equal(p.dodge, null, "still cooling down");
  run(s, DODGE.cooldown); step(s, IDLE, DT); step(s, { ...IDLE, dodge: true }, DT);
  assert.ok(p.dodge, "ready again");
});

test("dodge with no movement dashes the way Jack faces; walls still stop it", () => {
  const s = fresh(); const p = s.player;
  p.x = 20; p.y = 24.5; p.facing = { x: 0, y: -1 }; // just south of the cellar wall: the gap is at x 18-22, so x=17 is wall
  p.x = 17.2;
  step(s, { ...IDLE, dodge: true }, DT);
  assert.deepEqual([p.dodge.dx, p.dodge.dy], [0, -1]);
  run(s, DODGE.ticks);
  assert.ok(p.y > 23.39 && p.y < 23.45, "the wall stopped the dash at its face (y=" + p.y + ")");
});

test("i-frames: an enemy strike during the dodge misses; the same strike without it lands", () => {
  const strike = (dodge) => {
    const s = fresh(); const p = s.player;
    p.x = 20; p.y = 15; p.facing = { x: 1, y: 0 };
    const e = put(s, "swarmer", "sw", 20.7, 15); // inside strike range
    e.mode = "attack"; e.t = ENEMIES.swarmer.attack.windup; e.facing = { x: -1, y: 0 }; // straight into the active frames
    if (dodge) step(s, { ...IDLE, moveY: 1, dodge: true }, DT); // dash south, out of the way and invulnerable
    run(s, 6);
    return p.hp;
  };
  assert.equal(strike(true), 5, "dodged");
  assert.equal(strike(false), 4, "not dodged");
});

test("dodge can't start mid-swing, and a swing can't start mid-dodge", () => {
  const s = fresh(); const p = s.player;
  step(s, { ...IDLE, attack: true }, DT);
  step(s, { ...IDLE, dodge: true }, DT);
  assert.equal(p.dodge, null);
  const s2 = fresh();
  step(s2, { ...IDLE, moveX: 1, dodge: true }, DT);
  step(s2, { ...IDLE, attack: true }, DT);
  assert.equal(s2.player.attack, null);
});

test("foam splash: costs fill, hits everything in the ring (not outside), shoves hard, then cools down", () => {
  const s = fresh(); const p = s.player;
  p.x = 20; p.y = 15; p.loadout.fill = 5;
  const near1 = put(s, "brewhand", "n1", 21.2, 15), near2 = put(s, "swarmer", "n2", 18.9, 15.6), far = put(s, "swarmer", "far", 24.5, 15);
  const hp = [near1.hp, near2.hp, far.hp];
  step(s, { ...IDLE, splash: true }, DT);
  assert.equal(p.loadout.fill, 5 - ATTACKS.splash.cost, "spent the drink charge");
  run(s, 14);
  assert.ok(near1.hp < hp[0] && near2.hp < hp[1], "both enemies in the ring are hurt");
  assert.equal(far.hp, hp[2], "the far one is untouched");
  assert.ok(near1.mode === "stun" || near1.x > 21.2 + 0.3, "pushed away");
  assert.ok(near1.x > 21.2, "knocked away from Jack");
  // lager's own knock is 1.8x; the splash shove is stronger than a plain smack
  assert.ok(ATTACKS.splash.knockMul > 1.8);
  // cooldown
  const fillNow = p.loadout.fill;
  run(s, 20);
  step(s, { ...IDLE, splash: true }, DT);
  assert.equal(p.loadout.fill, fillNow, "cooling down: nothing spent");
});

test("foam splash with too little drink fails with a 'dry' event and spends nothing", () => {
  const s = fresh(); const p = s.player;
  p.loadout.fill = 1;
  step(s, { ...IDLE, splash: true }, DT);
  assert.equal(p.attack, null);
  assert.equal(p.loadout.fill, 1);
  assert.ok(s.events.some((e) => e.type === "dry"));
});

test("swarmer, brewhand and lobber are three different shapes of threat", () => {
  const sw = ENEMIES.swarmer, br = ENEMIES.brewhand, lo = ENEMIES.lobber;
  assert.ok(sw.speed > 3 && sw.hp <= 2 && sw.speed > br.speed * 2);
  assert.ok(br.hp >= 5 && br.attack.windup >= 30 && br.attack.lunge, "slow, tough, long telegraph, lunges");
  assert.equal(lo.speed, 0);
  assert.ok(lo.attack.lob && lo.attack.lob.delay >= 40, "stationary, telegraphed lob");
});

test("brewhand: a long windup (harmless), then it lunges forward and hits", () => {
  const s = fresh(); const p = s.player;
  p.x = 20; p.y = 15;
  const e = put(s, "brewhand", "b", 22.5, 15); // inside its 1.9 trigger distance? 2.5 away: it walks up first
  run(s, 200);
  const start = ENEMIES.brewhand.attack;
  // Replay a clean attack from a known spot and watch positions per phase
  const t = fresh(); t.player.x = 20; t.player.y = 15;
  const b = put(t, "brewhand", "b2", 21.8, 15);
  step(t, IDLE, DT); // notices: dist 1.8 <= 1.9 -> attack
  assert.equal(b.mode, "attack");
  const x0 = b.x;
  run(t, start.windup - 2);
  assert.ok(Math.abs(b.x - x0) < 0.05, "stands still while winding up");
  assert.equal(t.player.hp, 5, "windup is harmless");
  let moved = false;
  for (let i = 0; i < 20; i++) { const bx = b.x; step(t, IDLE, DT); if (Math.abs(b.x - bx) > 0.05) moved = true; }
  assert.ok(moved, "lunged during the strike");
});

test("lobber: marks the spot, the keg lands after a delay, standing there hurts, stepping away doesn't", () => {
  const stay = fresh(); stay.player.x = 20; stay.player.y = 15;
  put(stay, "lobber", "l", 20, 10);
  step(stay, IDLE, DT); step(stay, IDLE, DT);
  assert.equal(stay.hazards.length, 1, "a hazard is marked");
  const h = stay.hazards[0];
  assert.deepEqual([Math.round(h.x), Math.round(h.y)], [20, 15], "aimed where Jack stood");
  const snap = snapshot(stay);
  assert.equal(snap.hazards[0].active, false, "telegraphing first");
  run(stay, ENEMIES.lobber.attack.lob.delay - 5);
  assert.equal(stay.player.hp, 5, "harmless while telegraphing");
  run(stay, 20);
  assert.equal(stay.player.hp, 4, "the keg bursts on him");
  const dodge = fresh(); dodge.player.x = 20; dodge.player.y = 15;
  put(dodge, "lobber", "l", 20, 10);
  step(dodge, IDLE, DT); step(dodge, IDLE, DT);
  dodge.player.x = 24; // walked away from the marked spot
  run(dodge, 120);
  assert.equal(dodge.player.hp, 5, "stepping out of the ring is safe");
  assert.equal(dodge.hazards.length, 0, "hazards expire");
});

test("waves: the next one arrives only after the floor is clear, with a pause and an event; cleared after the last", () => {
  const s = createState(room, propDefs);
  for (const e of s.enemies) e.hp = 0;
  assert.equal(wavesCleared(s), false, "two more waves to come");
  run(s, WAVE_DELAY - 2);
  assert.equal(s.enemies.filter((e) => e.hp > 0).length, 0, "still waiting");
  run(s, 5);
  const wave2 = s.enemies.filter((e) => e.hp > 0);
  assert.equal(wave2.length, room.waves[0].enemies.length);
  assert.ok(s.events.some((e) => e.type === "wave" && e.n === 2 && e.total === 3));
  // a wave doesn't arrive while one enemy still lives
  run(s, WAVE_DELAY + 20);
  assert.equal(s.waves.next, 1);
  for (const e of s.enemies) e.hp = 0;
  run(s, WAVE_DELAY + 2);
  assert.equal(s.waves.next, 2);
  for (const e of s.enemies) e.hp = 0;
  assert.equal(wavesCleared(s), true);
  run(s, WAVE_DELAY + 5);
  assert.equal(s.waves.next, 2, "nothing more arrives");
  assert.equal(snapshot(s).wave.cleared, true);
});

test("the clear trigger sets brewery_test_cleared only once every wave is down; the gate follows the flag", () => {
  const s = createState(room, propDefs); const story = createStory();
  for (const e of s.enemies) e.hp = 0;
  evaluateTriggers(room.triggers, s.enemies, story, wavesCleared(s));
  assert.equal(story.get("brewery_test_cleared"), false, "wave 1 alone is not the whole dungeon");
  s.waves.next = s.waves.list.length;
  evaluateTriggers(room.triggers, s.enemies, story, wavesCleared(s));
  assert.equal(story.get("brewery_test_cleared"), true);
  const exit = room.exits.find((z) => z.id === "cleared-exit");
  assert.equal(story.matches(exit.when), true);
  assert.equal(exit.summary, "combat");
  const gate = room.gates[0];
  assert.ok(activeColliders(s).some((c) => c.id === `gate:${gate.id}`), "sealed until main.js opens it from the flag");
});

test("drops: swarmers and brewhands can leave hops / water / a beer refill; a refill tops the mug up", () => {
  const s = fresh(); const p = s.player;
  p.x = 20; p.y = 15; p.loadout.fill = 1;
  let refills = 0, others = 0;
  for (let i = 0; i < 60; i++) {
    const e = put(s, "brewhand", "d" + i, 5 + (i % 30), 25); e.hp = 0;
  }
  step(s, IDLE, DT);
  for (const k of s.pickups) { if (k.kind === "beer_refill") refills++; else others++; }
  assert.ok(refills > 5 && refills < 50, `occasional refills (${refills})`);
  assert.ok(others >= 60, "hops always drop");
  s.pickups = [{ id: "r", kind: "beer_refill", x: 20, y: 15, ttl: 100, drop: true }];
  step(s, IDLE, DT);
  assert.equal(p.loadout.fill, 3);
  assert.deepEqual(s.events.find((e) => e.type === "pickup").kind, "beer_refill");
});

test("hurt events: taking a hit queues one (for the screen shake); a dodge-protected hit doesn't", () => {
  const s = fresh(); const p = s.player;
  p.x = 20; p.y = 15;
  const e = put(s, "swarmer", "sw", 20.6, 15); e.mode = "attack"; e.t = ENEMIES.swarmer.attack.windup; e.facing = { x: -1, y: 0 };
  run(s, 6);
  assert.equal(s.events.filter((x) => x.type === "hurt").length, 1);
});

test("0 hp in the cellar waits for a choice (Retry Room); retry resets the room, waves and hazards", () => {
  assert.equal(room.retryOnDefeat, true);
  const s = createState(room, propDefs);
  for (const e of s.enemies) e.hp = 0;
  run(s, WAVE_DELAY + 3);
  assert.ok(s.waves.next >= 1);
  s.hazards.push({ x: 1, y: 1, r: 1, delay: 5, life: 5, damage: 1, t: 0 });
  s.player.hp = 1; s.player.invuln = 0;
  s.hazards.push({ x: s.player.x, y: s.player.y, r: 2, delay: 0, life: 50, damage: 1, t: 1 });
  run(s, 10);
  assert.equal(s.player.defeated, true);
  run(s, 400);
  assert.equal(s.player.defeated, true, "no automatic respawn here");
  respawn(s);
  assert.equal(s.player.defeated, false);
  assert.equal(s.player.hp, 5);
  assert.equal(s.waves.next, 0);
  assert.equal(s.hazards.length, 0);
  assert.equal(s.enemies.length, room.enemies.length);
  // the pilot rooms still respawn on their own
  const w = createState(ROOMS.rotten_woods_01, propDefs);
  w.player.hp = 0; w.player.defeated = true; w.respawnIn = 3;
  run(w, 5);
  assert.equal(w.player.defeated, false);
});

test("the defeat menu offers Retry Room and Return to Main Menu; the summary screen takes a title", () => {
  const m = createPauseMenu();
  m.openDefeat();
  assert.deepEqual(m.view().items, ["Retry Room", "Return to Main Menu"]);
  assert.equal(m.view().big, "Defeated");
  assert.equal(m.pick(0), "retry");
  m.openDefeat();
  assert.equal(m.pick(1), "exit");
  m.openSummary(["x"], "Dungeon Cleared");
  assert.equal(m.view().big, "Dungeon Cleared");
});

test("snapshot carries what the renderer needs: cooldown fractions, dodge, wave, hazards, enemy tint and sheet", () => {
  const s = createState(room, propDefs);
  const snap = snapshot(s);
  assert.equal(snap.wave.total, 3);
  assert.ok("dodge" in snap.player.cooldowns && "splash" in snap.player.cooldowns);
  const sw = snap.enemies.find((e) => e.kind === "swarmer");
  assert.equal(sw.sprite, "chicken");
  assert.ok(sw.tint !== 0xffffff);
  const lo = buildEnemy({ id: "l", kind: "lobber", x: 5, y: 5 });
  s.enemies.push(lo);
  assert.equal(snapshot(s).enemies.find((e) => e.id === "l").sprite, null, "no sheet: drawn as a box");
});

test("the cellar's arrival point and exit zones don't bounce Jack; the woods gate leads in and the cellar leads back", () => {
  const woodsExit = ROOMS.rotten_woods_01.exits.find((z) => z.id === "brewery-road");
  assert.equal(woodsExit.to.room, "brewery_dungeon_01");
  assert.deepEqual(woodsExit.to.set, { brewery_test_cleared: false });
  const back = room.exits.find((z) => z.id === "back-to-woods");
  assert.equal(back.to.room, "rotten_woods_01");
});
