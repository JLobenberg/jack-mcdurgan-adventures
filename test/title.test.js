import test from "node:test";
import assert from "node:assert/strict";
import { createTitleMenu } from "../src/ui/titleMenu.js";

test("without a save the choices are Play Pilot Campaign and Controls; the campaign starts at once", () => {
  const m = createTitleMenu({ hasSave: false });
  assert.deepEqual(m.view().items, ["Play Pilot Campaign", "Controls"]);
  assert.equal(m.pick(), "new");
});

test("with a save, Continue comes first and is selected", () => {
  const m = createTitleMenu({ hasSave: true });
  assert.deepEqual(m.view().items, ["Continue", "Play Pilot Campaign", "Controls"]);
  assert.equal(m.view().selected, 0);
  assert.equal(m.pick(), "continue");
});

test("selection wraps", () => {
  const m = createTitleMenu({ hasSave: true });
  m.move(-1);
  assert.equal(m.view().selected, 2);
  m.move(1);
  assert.equal(m.view().selected, 0);
});

test("New Game over a save asks first, with the safe choice selected", () => {
  const m = createTitleMenu({ hasSave: true });
  m.move(1);
  assert.equal(m.pick(), null);
  const v = m.view();
  assert.equal(v.screen, "confirm");
  assert.match(v.heading, /erased/);
  assert.equal(v.selected, 0);
  assert.equal(v.items[0], "Keep my progress");
  assert.equal(m.pick(), null, "confirming the safe choice goes back");
  assert.equal(m.view().screen, "main");
  assert.equal(m.view().selected, 0, "back on Continue");
  m.pick(1); m.move(1);
  assert.equal(m.pick(), "erase");
});

test("back() leaves the confirmation; clicking an item picks it", () => {
  const m = createTitleMenu({ hasSave: true });
  m.pick(1);
  m.back();
  assert.equal(m.view().screen, "main");
  assert.equal(m.pick(0), "continue");
  m.select(9);
  assert.equal(m.view().selected, 0, "out-of-range select ignored");
});
