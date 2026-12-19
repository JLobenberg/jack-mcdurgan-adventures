import { test } from "node:test";
import assert from "node:assert/strict";
import { createGamepad, readPad, mergeIntent, BUTTONS } from "../src/input/gamepad.js";

const mk = (btn = [], axes = [0, 0]) => {
  const buttons = Array.from({ length: 17 }, (_, i) => ({ pressed: btn.includes(i), value: btn.includes(i) ? 1 : 0 }));
  return { connected: true, axes, buttons };
};
function rig() {
  let pad = null;
  const g = createGamepad({ getPads: () => [pad] });
  return { g, set: (p) => { pad = p; } };
}

test("left stick and D-pad give 8-way movement; the dead zone ignores drift", () => {
  assert.deepEqual([readPad(mk([], [0.2, -0.3])).moveX, readPad(mk([], [0.2, -0.3])).moveY], [0, 0]);
  const r = readPad(mk([], [0.9, -0.9]));
  assert.deepEqual([r.moveX, r.moveY], [1, -1]);
  const d = readPad(mk([BUTTONS.left, BUTTONS.down]));
  assert.deepEqual([d.moveX, d.moveY], [-1, 1]);
});

test("X is attack while held (RT is the foam splash, B the dodge); A is a single press per physical press", () => {
  const { g, set } = rig();
  set(mk([BUTTONS.x]));
  assert.equal(g.poll().intent.attack, true);
  set(mk([BUTTONS.rt]));
  assert.equal(g.poll().intent.attack, false);
  assert.equal(g.poll().intent.splash, true);
  set(mk([BUTTONS.b]));
  assert.equal(g.poll().intent.dodge, true);
  set(mk([]));
  assert.equal(g.poll().intent.attack, false);
  set(mk([BUTTONS.a])); assert.deepEqual(g.poll().presses, ["a"]);
  assert.deepEqual(g.poll().presses, [], "held A does not repeat");
  set(mk([])); g.poll();
  set(mk([BUTTONS.a])); assert.deepEqual(g.poll().presses, ["a"]);
});

test("B, Y, shoulders, triggers, Start and View are reported as presses", () => {
  const { g, set } = rig();
  set(mk([BUTTONS.b, BUTTONS.y, BUTTONS.lb, BUTTONS.rb, BUTTONS.lt, BUTTONS.rt, BUTTONS.start, BUTTONS.back]));
  assert.deepEqual(g.poll().presses.sort(), ["b", "back", "lb", "lt", "rb", "rt", "start", "y"]);
});

test("pad: X = tankard smack, RB = beer spill, RT = foam splash (held states), independent of each other; LB blocks", () => {
  const { g, set } = rig();
  set(mk([BUTTONS.x])); let i = g.poll().intent; assert.deepEqual([i.attack, i.ranged, i.splash], [true, false, false]);
  set(mk([BUTTONS.rb])); i = g.poll().intent; assert.deepEqual([i.attack, i.ranged, i.splash], [false, true, false]);
  set(mk([BUTTONS.rt])); i = g.poll().intent; assert.deepEqual([i.attack, i.ranged, i.splash], [false, false, true]);
  set(mk([BUTTONS.y])); i = g.poll().intent; assert.deepEqual([i.attack, i.ranged, i.splash], [false, false, false], "Y only cycles the drink");
  set(mk([BUTTONS.lb])); i = g.poll().intent; assert.equal(i.block, true);
});

test("up/down press once, then repeat while held (menus)", () => {
  const { g, set } = rig();
  set(mk([], [0, 1]));
  assert.deepEqual(g.poll(0.016).presses, ["down"]);
  assert.deepEqual(g.poll(0.1).presses, []);
  let n = 0; for (let i = 0; i < 60; i++) n += g.poll(0.016).presses.length;
  assert.ok(n >= 4 && n <= 8, `repeats while held (${n})`);
});

test("no pad connected: neutral intent, no presses", () => {
  const g = createGamepad({ getPads: () => [null] });
  assert.deepEqual(g.poll(), { intent: { moveX: 0, moveY: 0, attack: false, ranged: false, splash: false, dodge: false, block: false }, presses: [] });
  assert.equal(g.connected, false);
});

test("mergeIntent: keyboard movement wins, attacks combine", () => {
  assert.deepEqual(mergeIntent({ moveX: 1, moveY: 0, attack: false, ranged: false }, { moveX: -1, moveY: 1, attack: true, ranged: true, splash: true }), { moveX: 1, moveY: 1, attack: true, ranged: true, splash: true, dodge: false, block: false });
});

import { controlsLines, setControlsMode, talkKey } from "../src/ui/controls.js";
test("on-screen controls name pad buttons in pad mode and keys otherwise", () => {
  setControlsMode("keys");
  assert.equal(talkKey(), "Space");
  assert.ok(controlsLines().some((l) => l.includes("Arrow keys")));
  setControlsMode("pad");
  assert.equal(talkKey(), "A");
  const text = controlsLines().join("\n");
  assert.ok(text.includes("Left stick") && text.includes("Talk / inspect / continue: A") && !text.includes("Arrow keys"));
  setControlsMode("keys");
});
