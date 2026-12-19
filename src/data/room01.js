// Starter clearing. Plain data only: no logic, no rendering details.
// World units: 1 unit = one "tile" (16 px at the default render scale).
// Sim axes: +x = east (right), +y = south (down the screen).
// Obstacles are axis-aligned boxes given by CENTER (x, y) and SIZE (w, h).
export default {
  id: "clearing_01",
  bounds: { minX: 0, minY: 0, maxX: 40, maxY: 30 },
  playerStart: { x: 20, y: 15 },
  obstacles: [
    // trees
    { id: "tree_1", kind: "tree", x: 14, y: 11, w: 1.5, h: 1.5 },
    { id: "tree_2", kind: "tree", x: 16, y: 20, w: 1.5, h: 1.5 },
    { id: "tree_3", kind: "tree", x: 27, y: 9, w: 1.5, h: 1.5 },
    { id: "tree_4", kind: "tree", x: 30, y: 21, w: 1.5, h: 1.5 },
    { id: "tree_5", kind: "tree", x: 8, y: 16, w: 1.5, h: 1.5 },
    // rocks
    { id: "rock_1", kind: "rock", x: 24, y: 17, w: 2, h: 1.5 },
    { id: "rock_2", kind: "rock", x: 11, y: 24, w: 1.5, h: 1.5 },
    { id: "rock_3", kind: "rock", x: 33, y: 14, w: 2.5, h: 2 },
    // walls: a ruined wall with a gap, to test sliding and corners
    { id: "wall_1", kind: "wall", x: 18, y: 5, w: 10, h: 1 },
    { id: "wall_2", kind: "wall", x: 30, y: 5, w: 6, h: 1 },
    { id: "wall_3", kind: "wall", x: 6, y: 8, w: 1, h: 6 }
  ]
};
