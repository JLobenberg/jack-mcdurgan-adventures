import test from "node:test";
import assert from "node:assert/strict";
import { createStory } from "../src/story/story.js";
import { companyRooms } from "../src/data/company.js";
import { recordVisit, worldMap, townMap, renderMap } from "../src/ui/maps.js";

test("world map reveals only visited routes and keeps discoveries local to a slot", () => {
  const first = createStory(),
    second = createStory();
  recordVisit(first, "dry_arrival");
  recordVisit(first, "dry_orchard");
  second.load(first.toJSON());
  const map = worldMap(second, "dry_arrival");
  assert.equal(map.roads.length, 1);
  assert.deepEqual(
    map.nodes.map((n) => n.key),
    ["dry_arrival", "dry_orchard"]
  );
  recordVisit(second, "dry_crossing");
  assert.equal(worldMap(first, "dry_arrival").nodes.length, 2);
  assert.equal(worldMap(second, "dry_crossing").roads.length, 2);
});

test("old saves recover required routes without disclosing optional locations", () => {
  const story = createStory({ co_tap: true });
  recordVisit(story, "dry_tap");
  const map = worldMap(story, "dry_tap");
  assert.deepEqual(
    map.nodes.map((n) => n.key),
    ["dry_arrival", "dry_crossing", "dry_village"]
  );
  assert.equal(map.nodes.find((n) => n.current).key, "dry_village");
  const legacy = createStory({ dry_brief: true });
  recordVisit(legacy, "dry_farm");
  assert.deepEqual(
    worldMap(legacy, "dry_farm").nodes.map((n) => n.key),
    ["dry_meadow", "schnitzelfritz_01", "dry_farm"]
  );
});

test("town plan follows road locks and locates Jack indoors without changing story state", () => {
  const story = createStory(),
    state = { room: companyRooms.dry_tap };
  const { pin, closed } = townMap(story, state);
  assert.deepEqual([pin.x, pin.y], [14, 14]);
  story.apply({ co_business: true });
  assert.equal(townMap(story, state).closed.length, closed.length - 1);
  const before = story.toJSON();
  assert.match(renderMap("town", story, state), /The Dry Tap/);
  assert.doesNotMatch(renderMap("world", story, state), /Abandoned Garden/);
  assert.deepEqual(story.toJSON(), before);
});
