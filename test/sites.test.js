import test from "node:test";
import assert from "node:assert/strict";
import { site, battle } from "../src/data/world/sites.js";
import { createState, restoreState, restoreVictories, respawn } from "../src/sim/state.js";
import { stepWaves, WAVE_DELAY } from "../src/sim/waves.js";
import { createStory } from "../src/story/story.js";
import { makeSave, sanitizeSave } from "../src/save/save.js";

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
