// Headless tests: run with `node --test test/sim.test.js` (no browser, no Three.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import room from "../src/data/room01.js";
import { createState, step, createAccumulator } from "../src/sim/index.js";
import { resolveCircleAabb } from "../src/sim/collision.js";
import { intentFromKeys } from "../src/input/keyboard.js";

const DT = 1 / 60;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} !~ ${b}`);

// A tiny open room for movement tests, so scenery can't interfere.
const openRoom = (extra = []) => ({
  id: "test",
  bounds: { minX: 0, minY: 0, maxX: 100, maxY: 100 },
  playerStart: { x: 50, y: 50 },
  obstacles: extra
});
const run = (state, intent, ticks) => { for (let i = 0; i < ticks; i++) step(state, intent, DT); };

test("diagonal speed equals cardinal speed", () => {
  const a = createState(openRoom());
  const b = createState(openRoom());
  run(a, { moveX: 1, moveY: 0 }, 60);
  run(b, { moveX: 1, moveY: 1 }, 60);
  const distA = Math.hypot(a.player.x - 50, a.player.y - 50);
  const distB = Math.hypot(b.player.x - 50, b.player.y - 50);
  near(distA, distB, 1e-6);
  near(distA, a.player.speed, 1e-6); // 1 second at `speed` units/sec
});

test("facing tracks movement and persists when idle", () => {
  const s = createState(openRoom());
  run(s, { moveX: -1, moveY: 0 }, 3);
  assert.deepEqual(s.player.facing, { x: -1, y: 0 });
  run(s, { moveX: 0, moveY: 0 }, 5);
  assert.deepEqual(s.player.facing, { x: -1, y: 0 });
  run(s, { moveX: 1, moveY: 1 }, 1);
  near(s.player.facing.x, Math.SQRT1_2);
  near(s.player.facing.y, Math.SQRT1_2);
});

test("player cannot leave the room bounds", () => {
  const s = createState(openRoom());
  run(s, { moveX: 1, moveY: 1 }, 1800);
  near(s.player.x, 100 - s.player.radius, 1e-9);
  near(s.player.y, 100 - s.player.radius, 1e-9);
  run(s, { moveX: -1, moveY: -1 }, 3600);
  near(s.player.x, s.player.radius, 1e-9);
  near(s.player.y, s.player.radius, 1e-9);
});

test("walls block movement and the player slides along them", () => {
  // Vertical wall just east of the player; push diagonally into it.
  const wall = { id: "w", kind: "wall", x: 55, y: 50, w: 2, h: 40 };
  const s = createState(openRoom([wall]));
  run(s, { moveX: 1, moveY: 1 }, 120); // 2 seconds
  const wallWestFace = 55 - 1;
  assert.ok(s.player.x <= wallWestFace - s.player.radius + 1e-9, "must not enter wall");
  assert.ok(s.player.y > 50 + 3, "must keep sliding south along the wall");
});

test("a thin wall cannot be tunnelled through", () => {
  const wall = { id: "w", kind: "wall", x: 55, y: 50, w: 0.2, h: 40 };
  const s = createState(openRoom([wall]));
  run(s, { moveX: 1, moveY: 0 }, 600);
  assert.ok(s.player.x < 55, "stayed on the west side");
});

test("centre inside a box is pushed out", () => {
  const c = { x: 10.1, y: 10 };
  const hit = resolveCircleAabb(c, 0.4, { x: 10, y: 10, w: 2, h: 2 });
  assert.ok(hit);
  assert.ok(c.x >= 11.4 - 1e-9, "exited through the nearest face (east)");
});

test("starter room: start position is clear and obstacle ids are unique", () => {
  const s = createState(room);
  const p = s.player;
  for (const o of room.obstacles) {
    const probe = { x: p.x, y: p.y };
    assert.equal(resolveCircleAabb(probe, p.radius, o), false, `start overlaps ${o.id}`);
  }
  const ids = room.obstacles.map((o) => o.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("movement is frame-rate independent (fixed timestep)", () => {
  const simulate = (hz, seconds) => {
    const s = createState(openRoom());
    const acc = createAccumulator({ dt: DT });
    const frame = 1 / hz;
    for (let i = 0; i < hz * seconds; i++) {
      acc.advance(frame, (dt) => step(s, { moveX: 1, moveY: 0 }, dt));
    }
    return s.player.x;
  };
  const x60 = simulate(60, 2);
  const x144 = simulate(144, 2);
  const x30 = simulate(30, 2);
  // Differences come only from leftover partial ticks: at most one tick of travel.
  const oneTick = 6 * DT;
  assert.ok(Math.abs(x60 - x144) <= oneTick + 1e-9, `60 vs 144: ${x60} ${x144}`);
  assert.ok(Math.abs(x60 - x30) <= oneTick + 1e-9, `60 vs 30: ${x60} ${x30}`);
});

test("accumulator clamps huge frames (background tab)", () => {
  const acc = createAccumulator({ dt: DT, maxFrame: 0.25 });
  let n = 0;
  acc.advance(30, () => n++); // 30 s hiccup
  assert.ok(n <= Math.ceil(0.25 / DT), `ran ${n} steps`);
});

test("keyboard intent: opposing keys cancel, normal keys map", () => {
  assert.deepEqual(intentFromKeys(new Set(["KeyA", "KeyD"])), { moveX: 0, moveY: 0 });
  assert.deepEqual(intentFromKeys(new Set(["ArrowUp", "ArrowRight"])), { moveX: 1, moveY: -1 });
  assert.deepEqual(intentFromKeys(new Set(["KeyS"])), { moveX: 0, moveY: 1 });
  assert.deepEqual(intentFromKeys(new Set()), { moveX: 0, moveY: 0 });
});

test("separation of concerns: sim and input never import three/render/DOM", () => {
  const files = [];
  for (const dir of ["src/sim", "src/data"]) {
    for (const f of readdirSync(dir)) files.push(join(dir, f));
  }
  for (const f of files) {
    const src = readFileSync(f, "utf8");
    assert.ok(!/from\s+["']three["']|import\s+["']three["']/.test(src), `${f} imports three`);
    assert.ok(!/\/render\//.test(src), `${f} reaches into render/`);
    assert.ok(!/\b(document|window|requestAnimationFrame)\b/.test(src.replace(/\/\/.*$/gm, "")),
      `${f} touches the DOM/browser`);
  }
  const kb = readFileSync("src/input/keyboard.js", "utf8");
  assert.ok(!/three|\/sim\/|\/render\//.test(kb.replace(/\/\/.*$/gm, "")), "input must stay independent");
});

// ---- render-side animation helpers (pure; no Three.js) ----
import { facingToRow, frameColumn, ROW } from "../src/render/anim.js";

test("facing maps to the 4 art directions; diagonals keep the previous row", () => {
  assert.equal(facingToRow({ x: 0, y: 1 }), ROW.south);
  assert.equal(facingToRow({ x: 0, y: -1 }), ROW.north);
  assert.equal(facingToRow({ x: -1, y: 0 }), ROW.west);
  assert.equal(facingToRow({ x: 1, y: 0 }), ROW.east);
  const d = Math.SQRT1_2;
  assert.equal(facingToRow({ x: d, y: d }, ROW.south), ROW.south); // keeps south
  assert.equal(facingToRow({ x: d, y: d }, ROW.east), ROW.east);   // keeps east
  assert.equal(facingToRow({ x: d, y: d }, ROW.north), ROW.east);  // neither valid -> horizontal
});

test("walk cycle: idle is column 0, walking cycles columns 1-4", () => {
  assert.equal(frameColumn(false, 5), 0);
  const cols = new Set();
  for (let t = 0; t < 1; t += 0.01) cols.add(frameColumn(true, t));
  assert.deepEqual([...cols].sort(), [1, 2, 3, 4]);
});
