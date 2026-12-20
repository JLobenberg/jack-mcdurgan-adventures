// THE REAL CAMPAIGN, room 1: Jack's corner of Schnitzelfritz Valley. BOILERPLATE: a calm, empty starting
// area to build the world from. Everything here is placeholder scenery (the same props as the test rooms)
// and is meant to be rewritten room by room as the story and art arrive.
//
// How to grow the world from here (see docs/WORLD.md):
//   * terrain: edit the map below (g grass, d dirt, s stone, p path); props: add { id, x, y }.
//   * NPCs / inspect points: add to `npcs` / `interactables`; the words live in assets/dialogue/dialogue.json (art side).
//   * a new room: copy this file, give it an id, register it in rooms.js, then link the two with `exits` (`to`).
//   * enemies: `enemies: [{ id, kind, x, y }]` (kinds in src/sim/enemies.js); a wave fight: see room03.js.
// World units: 1 unit = 1 tile = 16 px. +x east, +y south. This map is 48 x 32 tiles.
const W = 48, H = 32;

// Build the ASCII map: grass everywhere, a dirt yard around the cottage, a path road running east-west.
const grid = Array.from({ length: H }, () => Array.from({ length: W }, () => "g"));
const paint = (ch, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) grid[y][x] = ch; };
paint("d", 9, 11, 19, 17);   // the yard in front of Jack's cottage
paint("p", 0, 18, W - 1, 19); // the valley road, west to east
paint("p", 14, 17, 15, 17);   // a short track from the yard down to the road
const rows = grid.map((r) => r.join(""));

// A straight run of one prop (trees, hedges, fences) from (x0, y) to (x1, y), one every `step` tiles.
const run = (id, x0, x1, y, step = 1) => Array.from({ length: Math.floor((x1 - x0) / step) + 1 }, (_, i) => ({ id, x: x0 + i * step, y }));

export default {
  id: "schnitzelfritz_01",
  bounds: { minX: 0, minY: 0, maxX: W, maxY: H },
  playerStart: { x: 15, y: 21 },
  // Named arrival points and doorways (the world graph, src/data/world/adventure_graph.js, decides where each portal leads).
  spawns: { spawn_home: { x: 15, y: 21 } },
  portalZones: {
    east: { x: 47.4, y: 18.5, w: 1.2, h: 4 },
    west: { x: 0.6, y: 18.5, w: 1.2, h: 4 }
  },

  // Music: the title screen loops musicTitle; in game the playlist alternates (ids: assets/audio/music/manifest.json).
  musicTitle: "quiet-morning-in-schnitzlefritz",
  musicPlaylist: ["winding-roads-of-fallvalley", "quiet-morning-in-schnitzlefritz"],
  musicFadeOut: 3, musicGap: 2, musicFadeIn: 3,

  terrain: { legend: { g: "grass", d: "dirt", s: "stone", p: "path" }, rows },

  props: [
    { id: "house-small-a", x: 14, y: 14 },                       // Jack's cottage (door on its south side)
    { id: "sign-a", x: 17, y: 20.5 },                             // by the road
    ...run("fence-h-a", 9.5, 12.5, 17.5), ...run("fence-h-a", 16.5, 18.5, 17.5),
    ...run("tree-large-a", 2, 46, 2.5, 4),                        // a tree line along the northern edge
    ...run("tree-small-a", 3, 45, 30.5, 6),                       // and a few along the south
    { id: "tree-large-a", x: 3, y: 12.5 }, { id: "tree-large-a", x: 44, y: 11.5 },
    { id: "rock-large-a", x: 30.5, y: 10.5 }, { id: "rock-small-a", x: 24.5, y: 25.5 }, { id: "rock-small-a", x: 36.5, y: 22.5 },
    { id: "bush-a", x: 7.5, y: 14.5 }, { id: "bush-a", x: 21.5, y: 12.5 }, { id: "bush-a", x: 26.5, y: 6.5 }
  ],

  // Nothing alive yet: the world is empty on purpose. Add the first NPC or enemy here.
  enemies: [], targets: [], npcs: [], interactables: [], gates: [], obstacles: [],

  // Things to find (backpack items; collected once, remembered in the save). Scattered by the landmarks; the pack holds 10 slots.
  pickups: [
    { id: "find_pretzel", kind: "pub_pretzel", x: 17.5, y: 19.8 },        // by the road sign
    { id: "find_yeast", kind: "yeast_clump", x: 8.5, y: 15.5 },          // behind the west bush
    { id: "find_peat", kind: "spiced_peat", x: 22.5, y: 13.5 },
    { id: "find_stave", kind: "oak_stave", x: 4.5, y: 11.5 },            // under the lone west tree
    { id: "find_iron", kind: "iron_band", x: 31.5, y: 11.8 },            // at the big rock
    { id: "find_tap", kind: "brass_tap", x: 27.5, y: 7.5 },              // north bush
    { id: "find_sock", kind: "mismatched_sock", x: 25.5, y: 26.3 },      // by the south rock
    { id: "find_pebble", kind: "painted_pebble", x: 37.5, y: 23.3 },
    { id: "find_token", kind: "corkscrew_token", x: 43.5, y: 12.3 }      // under the lone east tree
  ],

  // The east and west ends of the road are portals from the world graph (shut for now). One-off walk-in zones go here.
  exits: []
};
