// Starter clearing (v2: terrain map + props). Plain data, no logic.
// World units: 1 unit = 1 tile = 16 px. Axes: +x east, +y south. Map is 40 x 30 tiles.
//
// terrain.rows: one string per tile row, north to south; the character at column x of
//   row y is the tile at world (x..x+1, y..y+1). Legend maps characters to terrain names.
//   Edges between grass and dirt/stone/path are drawn automatically (autotile).
// props: { id, x, y } where (x, y) is the prop's ANCHOR = middle of the south edge of
//   its footprint. Collision comes from the prop's manifest footprint, not from the art.
//   Prop ids live in assets/props/manifest.json and assets/buildings/manifest.json.
export default {
  id: "clearing_01",
  bounds: { minX: 0, minY: 0, maxX: 40, maxY: 30 },
  playerStart: { x: 20, y: 15 },
  // Music: these tracks alternate forever, each one starting under the tail of the last
  // (ids: assets/audio/music/manifest.json). Other rooms can instead use `music: "<id>"` for one
  // looping track, optionally with `musicZones` (rectangles that switch track; see audio/zones.js).
  musicPlaylist: ["quiet-morning-in-schnitzlefritz", "winding-roads-of-fallvalley"],
  musicCrossfade: 6, // seconds of overlap

  // Training dummy: a solid target the tankard swing can hit (hp 3). Placeholder until enemies exist.
  targets: [{ id: "training-dummy", x: 23.5, y: 15, radius: 0.4, hp: 3 }],

  // Enemies (kinds and stats: src/sim/enemies.js). They notice Jack within 7 units.
  enemies: [
    { id: "grunt-1", kind: "grunt", x: 29, y: 21 },
    { id: "grunt-2", kind: "grunt", x: 12, y: 21 }
  ],

  terrain: {
    legend: { g: "grass", d: "dirt", s: "stone", p: "path" },
    rows: [
      "ggggggggggggggggggggdddggggggggggggggggg",
      "ggggggggggggggggggggdddggggggggggggggggg",
      "ggggggggggggggggggggdddggggggggggggggggg",
      "ggggggggggggggggggggdddggggggggggggggggg",
      "ggggggggggggggggggggdddggggggggggggggggg",
      "ggggggggggggggggggggdddggggggggggggggggg",
      "ggggggggggggggggggggdddggggggggggggggggg",
      "ggggggggggggggggggggdddggggggggggggggggg",
      "ggggggggggggggggggggdddggggggggggggggggg",
      "ggggggggggggggggggggdddggggggggggggggggg",
      "ggggggggggggggggggggdddggggggggggggggggg",
      "ggggggggggggggggggsssddggggggggggggggggg",
      "gggggggggggggggggsssssgggggggggggggggggg",
      "ggggggggggggggggsssssssggggggggggggggggg",
      "ggggggggggggggggsssssssppppppppppppggggg",
      "ggggggggggggggggsssssssppppppppppppggggg",
      "gggggggggggggggggsssssgggggggggggppggggg",
      "ggggggggggggggggggsssggggggggggggggggggg",
      "gggggggggggggggggggggggggggggggggggggggg",
      "gggggggggggddggggggggggggggggggggggggggg",
      "gggggggggddddddggggggggggggggggggggggggg",
      "gggggggggddddddggggggggggggggggggggggggg",
      "gggggggggddddddggggggggggggggggggggggggg",
      "gggggggggddddddggggggggggggggggggggggggg",
      "gggggggggggddggggggggggggggggggggggggggg",
      "gggggggggggggggggggggggggggggggggggggggg",
      "gggggggggggggggggggggggggggggggggggggggg",
      "gggggggggggggggggggggggggggggggggggggggg",
      "gggggggggggggggggggggggggggggggggggggggg",
      "gggggggggggggggggggggggggggggggggggggggg"
    ]
  },

  props: [
    { id: "wall-stone-a", x: 6.5, y: 6 },
    { id: "wall-stone-a", x: 7.5, y: 6 },
    { id: "wall-stone-a", x: 8.5, y: 6 },
    { id: "wall-stone-a", x: 9.5, y: 6 },
    { id: "wall-stone-a", x: 10.5, y: 6 },
    { id: "wall-stone-a", x: 11.5, y: 6 },
    { id: "wall-stone-a", x: 12.5, y: 6 },
    { id: "wall-stone-a", x: 13.5, y: 6 },
    { id: "wall-stone-a", x: 14.5, y: 6 },
    { id: "wall-stone-a", x: 15.5, y: 6 },
    { id: "wall-stone-a", x: 16.5, y: 6 },
    { id: "wall-stone-a", x: 17.5, y: 6 },
    { id: "wall-stone-a", x: 18.5, y: 6 },
    { id: "wall-stone-a", x: 19.5, y: 6 },
    { id: "wall-stone-a", x: 24.5, y: 6 },
    { id: "wall-stone-a", x: 25.5, y: 6 },
    { id: "wall-stone-a", x: 26.5, y: 6 },
    { id: "wall-stone-a", x: 27.5, y: 6 },
    { id: "wall-stone-a", x: 28.5, y: 6 },
    { id: "wall-stone-a", x: 29.5, y: 6 },
    { id: "wall-stone-a", x: 30.5, y: 6 },
    { id: "wall-stone-a", x: 31.5, y: 6 },
    { id: "wall-stone-a", x: 6.5, y: 7 },
    { id: "wall-stone-a", x: 6.5, y: 8 },
    { id: "wall-stone-a", x: 6.5, y: 9 },
    { id: "wall-stone-a", x: 6.5, y: 10 },
    { id: "wall-stone-a", x: 6.5, y: 11 },
    { id: "tree-small-a", x: 14, y: 11.25 },
    { id: "tree-small-a", x: 16, y: 21.25 },
    { id: "tree-small-a", x: 27, y: 9.25 },
    { id: "tree-small-a", x: 10, y: 13.25 },
    { id: "tree-large-a", x: 8, y: 17.5 },
    { id: "tree-large-a", x: 30, y: 19.5 },
    { id: "tree-large-a", x: 37, y: 25.5 },
    { id: "bush-a", x: 31.5, y: 13.5 },
    { id: "bush-a", x: 31.5, y: 14.5 },
    { id: "rock-large-a", x: 26.5, y: 18.5 },
    { id: "rock-small-a", x: 11.5, y: 25.5 },
    { id: "rock-small-a", x: 33.5, y: 25.5 },
    { id: "rock-small-a", x: 5.5, y: 22.5 },
    { id: "sign-a", x: 22.5, y: 13 },
    { id: "fence-h-a", x: 25.5, y: 23 },
    { id: "fence-h-a", x: 26.5, y: 23 },
    { id: "fence-h-a", x: 27.5, y: 23 },
    { id: "fence-h-a", x: 28.5, y: 23 },
    { id: "fence-h-a", x: 29.5, y: 23 },
    { id: "fence-h-a", x: 25.5, y: 26 },
    { id: "fence-h-a", x: 26.5, y: 26 },
    { id: "fence-h-a", x: 27.5, y: 26 },
    { id: "fence-h-a", x: 28.5, y: 26 },
    { id: "fence-h-a", x: 29.5, y: 26 },
    { id: "fence-v-a", x: 25, y: 24 },
    { id: "fence-v-a", x: 30, y: 24 },
    { id: "fence-v-a", x: 25, y: 25 },
    { id: "fence-v-a", x: 30, y: 25 },
    { id: "house-small-a", x: 34, y: 14 }
  ],

  // NPCs: standing characters. (x, y) = feet = middle of the south edge of the footprint
  // (same anchor rule as props). `character` is a sheet id from assets/sprites/manifest.json;
  // `dialogue` is a conversation id from assets/dialogue/dialogue.json (press E facing them).
  npcs: [
    { id: "melvin", name: "Melvin", character: "melvin", x: 18, y: 9, facing: "east", dialogue: "melvin-greeting" },
    { id: "mr-farty-pants", name: "Mr. Farty Pants", character: "mr-farty-pants", x: 37, y: 15.2, facing: "west", dialogue: "mr-farty-pants-greeting" }
  ],

  // Extra raw collision boxes (centre + size) that have no art. Normally empty.
  obstacles: []
};
