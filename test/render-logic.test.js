// Pure render-side logic (no Three.js, no browser): terrain autotiling and draw order.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildTileGrid, neighbourMask, tileFor, cellHash } from "../src/render/terrain.js";
import { sortOrder, LAYER } from "../src/render/layers.js";
import room from "../src/data/room01.js";

const def = JSON.parse(readFileSync("assets/tiles/terrain.json", "utf8"));
const grid = (...rows) => buildTileGrid({ rows, legend: { g: "grass", d: "dirt", s: "stone", p: "path" } });

test("neighbour mask bits are N=1 E=2 S=4 W=8; the map border adds no edge", () => {
  const g = grid("ggg", "gdg", "ggg");
  assert.equal(neighbourMask(g, 1, 0, "dirt"), 4);  // dirt to the south
  assert.equal(neighbourMask(g, 0, 1, "dirt"), 2);  // dirt to the east
  assert.equal(neighbourMask(g, 2, 1, "dirt"), 8);  // dirt to the west
  assert.equal(neighbourMask(g, 1, 2, "dirt"), 1);  // dirt to the north
  assert.equal(neighbourMask(g, 0, 0, "dirt"), 0);  // diagonal does not count
});

test("grass touching dirt uses the dirt transition set at the mask index", () => {
  const g = grid("ggg", "gdg", "ggg");
  const [c0, r0] = def.transitions.dirt;
  assert.deepEqual(tileFor(g, 1, 0, def), { col: c0 + 0, row: r0 + 1 }); // mask 4 -> col 0, row 1
  assert.deepEqual(tileFor(g, 0, 1, def), { col: c0 + 2, row: r0 + 0 }); // mask 2
});

test("a grass cell with no overlay neighbours, and overlay cells themselves, use base tiles", () => {
  const g = grid("gggg", "gddg", "gggg");
  const isBase = (name, t) => def.base[name].some(([c, r]) => c === t.col && r === t.row);
  assert.ok(isBase("grass", tileFor(g, 0, 0, def)));
  assert.ok(isBase("dirt", tileFor(g, 1, 1, def)));
});

test("overlay priority: path beats dirt when both touch the same grass cell", () => {
  const g = grid("dgp"); // the grass cell has dirt on its west side and path on its east side
  const [pc, pr] = def.transitions.path;
  assert.deepEqual(tileFor(g, 1, 0, def), { col: pc + 2, row: pr + 0 }); // path set, mask 2 (east only)
  // swap the sides: the path set is still chosen, now with mask 8 (west)
  assert.deepEqual(tileFor(grid("pgd"), 1, 0, def), { col: pc + 0, row: pr + 2 });
});

test("variant choice is deterministic per cell and varies across cells", () => {
  assert.equal(cellHash(3, 4), cellHash(3, 4));
  const seen = new Set();
  for (let x = 0; x < 20; x++) seen.add(cellHash(x, 0) % def.base.grass.length);
  assert.ok(seen.size > 1, "grass variants should vary");
});

test("a bad terrain map is rejected with a clear error", () => {
  assert.throws(() => grid("gg", "g"), /row 1 has length/);
  assert.throws(() => grid("gx"), /not in the legend/);
});

test("draw order: nearer (larger y) things draw later; characters win ties", () => {
  assert.ok(sortOrder(10) < sortOrder(10.5));
  assert.ok(sortOrder(10) < sortOrder(10, true));
  // Jack north of a tree's trunk base is drawn BEFORE the tree (so the canopy covers him)...
  assert.ok(sortOrder(19, true) < sortOrder(20));
  // ...and south of it he is drawn after (in front).
  assert.ok(sortOrder(21, true) > sortOrder(20));
  assert.ok(LAYER.SHADOW < sortOrder(0) && sortOrder(30, true) < LAYER.OVERHEAD);
});

test("the starter room's terrain map loads against the real legend", () => {
  const g = buildTileGrid(room.terrain);
  assert.equal(g.w, 40);
  assert.equal(g.h, 30);
});
