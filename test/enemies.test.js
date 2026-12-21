// Enemies that hit back: all rules live in the sim.
import { enemyPose, kegPose, kegLayers } from "../src/render/enemyArt.js";
import { facingToRow } from "../src/render/anim.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createState, step, snapshot, indexDefs, ENEMIES, ATTACKS, PLAYER_MAX_HP, INVULN_TICKS, RESPAWN_TICKS } from "../src/sim/index.js";
import room from "../src/data/room01.js";

const DT = 1 / 60;
const G = ENEMIES.grunt;
const IDLE = { moveX: 0, moveY: 0, attack: false };
const SWING = { moveX: 0, moveY: 0, attack: true };
const run = (s, intent, n) => { for (let i = 0; i < n; i++) step(s, intent, DT); };
const mk = (enemies) => createState({ id: "t", bounds: { minX: 0, minY: 0, maxX: 40, maxY: 30 }, playerStart: { x: 10, y: 10 }, obstacles: [], enemies });
const grunt = (x, y, id = "g") => ({ id, kind: "grunt", x, y });
const json = (p) => JSON.parse(readFileSync(p, "utf8"));

test("an enemy far away stays idle; within sight it chases at its own speed", () => {
  const s = mk([grunt(10 + G.sight + 3, 10)]);
  run(s, IDLE, 30);
  assert.equal(s.enemies[0].mode, "idle");
  const near = mk([grunt(10 + 5, 10)]);
  const d0 = near.enemies[0].x - near.player.x;
  run(near, IDLE, 60);
  assert.equal(near.enemies[0].mode, "chase");
  assert.ok(Math.abs((d0 - (near.enemies[0].x - near.player.x)) - G.speed) < 0.1, "closes about speed units in 1 s");
});

test("it telegraphs: windup does no damage, and damage lands only on active ticks", () => {
  const s = mk([grunt(10 + G.trigger - 0.05, 10)]);
  const hp = [];
  for (let i = 0; i < G.attack.windup + G.attack.active + 2; i++) { step(s, IDLE, DT); hp.push(s.player.hp); }
  assert.equal(s.enemies[0].mode, "attack");
  assert.ok(hp.slice(0, G.attack.windup).every((h) => h === PLAYER_MAX_HP), "no damage during windup");
  assert.equal(s.player.hp, PLAYER_MAX_HP - G.attack.damage, "exactly one hit");
});

test("Jack can dodge by stepping out of the latched swing during the windup", () => {
  const s = mk([grunt(10 + G.trigger - 0.05, 10)]);
  step(s, IDLE, DT); // the enemy begins its attack, aimed at where Jack stands
  assert.equal(s.enemies[0].mode, "attack");
  run(s, { moveX: 0, moveY: 1, attack: false }, G.attack.windup + G.attack.active); // sidestep south
  assert.equal(s.player.hp, PLAYER_MAX_HP, "swing hit nothing");
});

test("after a hit Jack is knocked back and immune for a while, and a swing is interrupted", () => {
  const s = mk([grunt(10 + G.trigger - 0.05, 10)]);
  run(s, IDLE, 5);
  step(s, SWING, DT);                       // Jack starts swinging into the windup
  assert.ok(s.player.attack);
  let guard = 0;
  while (s.player.hp === PLAYER_MAX_HP && guard++ < 200) step(s, IDLE, DT);
  assert.equal(s.player.hp, PLAYER_MAX_HP - 1);
  assert.equal(s.player.attack, null, "being hit cancels the swing");
  assert.equal(s.player.invuln, INVULN_TICKS);
  const x = s.player.x; run(s, IDLE, 8);
  assert.ok(s.player.x < x - 0.1, "knocked away from the enemy (west)");
  // a second enemy strike inside the immunity window does nothing
  s.enemies[0].mode = "attack"; s.enemies[0].t = G.attack.windup; s.enemies[0].hitPlayer = false;
  s.enemies[0].x = s.player.x + 0.8; s.enemies[0].y = s.player.y; s.enemies[0].facing = { x: -1, y: 0 };
  run(s, IDLE, G.attack.active);
  assert.equal(s.player.hp, PLAYER_MAX_HP - 1, "immune");
});

test("Jack's swing hurts an enemy, staggers it away and cancels its attack", () => {
  const s = mk([grunt(10 + ATTACKS.tankard.reach, 10)]);
  s.player.facing = { x: 1, y: 0 };
  const e = s.enemies[0];
  e.mode = "attack"; e.t = 1; // mid-windup
  step(s, SWING, DT); run(s, IDLE, ATTACKS.tankard.windup + 1);
  assert.equal(e.hp, G.hp - ATTACKS.tankard.damage);
  assert.equal(e.mode === "stun" || e.mode === "chase", true);
  assert.equal(e.hitPlayer, false);
  assert.equal(s.player.hp, PLAYER_MAX_HP, "staggered enemy never struck");
  const x = e.x; run(s, IDLE, 3);
  assert.ok(e.x > x || e.mode !== "stun", "pushed away from Jack (east)");
});

test("defeating an enemy takes its hp to 0; it stops moving and can't hurt Jack", () => {
  const s = mk([grunt(11, 10)]);
  s.player.facing = { x: 1, y: 0 };
  for (let i = 0; i < G.hp; i++) {
    s.enemies[0].x = 10 + ATTACKS.tankard.reach; s.enemies[0].y = 10;
    step(s, SWING, DT); run(s, IDLE, 40);
  }
  const e = s.enemies[0];
  assert.equal(e.hp, 0);
  const x = e.x;
  const hpAfterKill = s.player.hp;
  run(s, IDLE, 120);
  assert.equal(e.mode, "dead");
  assert.equal(e.x, x);
  assert.equal(s.player.hp, hpAfterKill);
});

test("at 0 hp Jack is defeated, controls stop, then he respawns at the start with full health and the room reset", () => {
  const s = mk([grunt(30, 20)]);
  s.player.hp = 1;
  s.enemies[0].x = 10.5; s.enemies[0].y = 10; s.enemies[0].mode = "attack"; s.enemies[0].t = G.attack.windup; s.enemies[0].facing = { x: -1, y: 0 };
  run(s, IDLE, 10);
  assert.equal(s.player.defeated, true);
  const pos = [s.player.x, s.player.y];
  run(s, { moveX: 1, moveY: 0, attack: true }, 30);
  assert.deepEqual([s.player.x, s.player.y], pos, "no control while defeated");
  assert.equal(snapshot(s).player.defeated, true);
  run(s, IDLE, RESPAWN_TICKS);
  assert.equal(s.player.defeated, false);
  assert.equal(s.player.hp, PLAYER_MAX_HP);
  assert.deepEqual([s.player.x, s.player.y], [10, 10]);
  assert.deepEqual([s.enemies[0].x, s.enemies[0].y], [30, 20], "enemy back at its post");
});

test("enemies stay out of walls and out of Jack", () => {
  const s = mk([grunt(11, 10)]);
  s.colliders.push({ x: 12, y: 10, w: 1, h: 8 }); // a wall between them
  run(s, IDLE, 200);
  const e = s.enemies[0];
  assert.ok(Math.hypot(e.x - s.player.x, e.y - s.player.y) >= e.radius + s.player.radius - 1e-6);
});

test("snapshot exposes enemies with mode, hp and attack phase", () => {
  const s = mk([grunt(10 + G.trigger - 0.05, 10)]);
  step(s, IDLE, DT);
  const e = snapshot(s).enemies[0];
  assert.deepEqual([e.id, e.mode, e.hp, e.maxHp], ["g", "attack", G.hp, G.hp]);
  assert.equal(e.attack.phase, "windup");
  assert.equal(snapshot(s).player.hp, PLAYER_MAX_HP);
});

test("unknown enemy kinds are rejected clearly", () => {
  assert.throws(() => mk([{ id: "x", kind: "dragon", x: 1, y: 1 }]), /unknown kind "dragon"/);
});

test("starter room: enemies stand in free space and out of sight of the start", () => {
  const defs = { ...indexDefs(json("assets/props/manifest.json"), "props", "./assets"), ...indexDefs(json("assets/buildings/manifest.json"), "buildings", "./assets") };
  const s = createState(room, defs);
  assert.ok(s.enemies.length >= 1);
  for (const e of s.enemies) {
    for (const c of s.colliders) {
      const overlap = Math.abs(e.x - c.x) < c.w / 2 + e.radius && Math.abs(e.y - c.y) < c.h / 2 + e.radius;
      assert.equal(overlap, false, `${e.id} overlaps a collider at (${c.x},${c.y})`);
    }
    assert.ok(Math.hypot(e.x - room.playerStart.x, e.y - room.playerStart.y) > G.sight, `${e.id} would attack at spawn`);
  }
});

test("each melee kind commits at windup, strikes and recoils on the same cardinal axis", () => {
  for (const [kind, def] of Object.entries(ENEMIES)) {
    if (def.attack.lob) continue;
    for (const [x, y] of [[1,0], [-1,0], [0,1], [0,-1]]) {
      const d = def.trigger - 0.1;
      const s = mk([{ kind, id: "a", x: 10 - x*d + y*0.2, y: 10 - y*d + x*0.2 }]);
      const e = s.enemies[0], a = def.attack;
      const side = () => x ? e.y : e.x;
      const start = side();
      for (let i = 0; i <= a.windup + a.active; i++) {
        step(s, IDLE, DT);
        const view = snapshot(s).enemies[0];
        assert.deepEqual(view.facing, { x, y }, kind);
        assert.equal(side(), start, kind);
        const phase = i <= a.windup ? "windup" : "active";
        assert.equal(view.attack.phase, phase);
        if (phase === "windup") assert.equal(s.player.hp, PLAYER_MAX_HP);
        const row = facingToRow(view.facing);
        const pose = enemyPose(view, row, 0, i);
        if (x) assert.equal(pose.flip, x < 0);
        else if (kind !== "brewhand") assert.equal(pose.row, y > 0 ? 0 : 1);
      }
      assert.equal(s.player.hp, PLAYER_MAX_HP - a.damage, kind);
      assert.deepEqual(s.player.knockDir, { x, y });
    }
  }
});

test("diagonal approaches line up before attacking and exact ties consistently choose vertical", () => {
  for (const kind of ["chicken", "swarmer", "grunt", "shambler", "brewhand", "rooster", "guardian"]) {
    const s = mk([{ kind, id: "a", x: 12, y: 12 }]);
    const e = s.enemies[0];
    e.rootTimer = 999;
    step(s, IDLE, DT);
    if (kind !== "rooster") assert.ok(e.x < 12 && e.y < 12);
    for (let i = 0; i < 180 && e.mode !== "attack"; i++) step(s, IDLE, DT);
    assert.equal(e.mode, "attack", kind);
    assert.deepEqual(e.facing, { x: 0, y: -1 }, kind);
    const a = ENEMIES[kind].attack;
    run(s, IDLE, a.windup + a.active);
    assert.equal(s.player.hp, PLAYER_MAX_HP - 1, kind);
  }
});

test("stepping just outside a peck or charge lane during windup evades the entire strike", () => {
  for (const kind of ["chicken", "brewhand", "rooster"]) {
    const { attack: a, trigger } = ENEMIES[kind];
    const s = mk([{ kind, id: "a", x: 10 - trigger + 0.05, y: 10 }]);
    const e = s.enemies[0];
    step(s, IDLE, DT);
    const ticks = Math.floor(a.radius * 10) + 1;
    run(s, { ...IDLE, moveY: 1 }, ticks);
    run(s, IDLE, a.windup - ticks);
    const start = e.x;
    for (let i = 0; i < a.active; i++) {
      step(s, IDLE, DT);
      assert.deepEqual(e.facing, { x: 1, y: 0 });
      assert.equal(e.y, 10);
    }
    if (a.lunge) assert.ok(e.x > start);
    assert.equal(s.player.hp, PLAYER_MAX_HP, kind);
  }
});

test("diagonal throws and Guardian marks keep their ground targets", () => {
  for (const kind of ["lobber", "guardian"]) {
    const s = mk([{ kind, id: "a", x: 7, y: 6 }]);
    s.enemies[0].rootTimer = 2;
    run(s, IDLE, 2);
    const [h] = s.hazards;
    assert.deepEqual([h.x, h.y], [10, 10]);
    if (kind === "lobber") {
      assert.deepEqual(s.enemies[0].facing, { x: 0.6, y: 0.8 });
      assert.deepEqual(h.launch, { x: 7, y: 6, release: 25 });
      assert.equal(enemyPose(snapshot(s).enemies[0], 0, 0, 0).sheet, "throw");
      assert.ok(kegLayers(snapshot(s).hazards[0]).target >= 0);
    }
    run(s, { ...IDLE, moveX: 1 }, h.delay - 1);
    assert.deepEqual([h.x, h.y], [10, 10]);
    step(s, IDLE, DT);
    if (kind === "lobber") {
      const impact = snapshot(s).hazards[0];
      assert.equal(kegPose(impact).burst, true);
      assert.equal(kegLayers(impact).spray, 0);
    } else assert.equal(h.launch, null);
    assert.equal(s.player.hp, PLAYER_MAX_HP);
  }
});

test("a pecker starting on Jack separates along a valid attack axis", () => {
  const s = mk([{ kind: "chicken", id: "a", x: 10, y: 10 }]);
  step(s, IDLE, DT);
  const e = s.enemies[0];
  assert.deepEqual(e.facing, { x: 0, y: 1 });
  assert.equal(e.x, 10);
  assert.ok(e.y < 10);
  run(s, IDLE, ENEMIES.chicken.attack.windup + 1);
  assert.equal(s.player.hp, PLAYER_MAX_HP - 1);
});
