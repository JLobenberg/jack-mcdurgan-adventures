// Act I draft. All coordinates are in tiles. Inspectable clues share their prop's feet.
import { playlists } from "./music.js";

export const actor = (id, name, character, x, y) => ({ id, dialogue: id, name, character, x, y, facing: "south" });
export const prop = (id, x, y, art) => ({ id, x, y, art });
const foe = (kind, x, y, id = kind) => ({ id, kind, x, y });
const line = (n, make) => Array.from({ length: n }, (_, i) => make(i));
const clear = (flag, enemies) => ({ id: flag, whenDefeated: enemies.map(e => e.id), set: { [flag]: true } });
const melvin = (id, x, y) => actor(id, "Melvin", "melvin", x, y);

function area(id, musicPlaylist, entry, terrain, enemies, props, npcs, clues, flag) {
  const spawns = { west: { x: 3, y: 11 }, east: { x: 29, y: 11 }, south: { x: 16, y: 19 }, north: { x: 16, y: 3 } };
  const rows = line(22, y => line(32, x => terrain(x, y)).join(""));
  const border = line(7, i => 3 + i * 4).filter(x => x !== 15).flatMap(x => [prop("tree-large-a", x, 2), prop("tree-small-a", x, 22)]);
  return {
    id, musicPlaylist, playerStart: spawns[entry], spawns,
    bounds: { minX: 0, minY: 0, maxX: 32, maxY: 22 },
    portalZones: {
      west: { x: 0.6, y: 11, w: 1.2, h: 4 }, east: { x: 31.4, y: 11, w: 1.2, h: 4 },
      north: { x: 16, y: 0.6, w: 4, h: 1.2 }, south: { x: 16, y: 21.4, w: 4, h: 1.2 }
    },
    terrain: { legend: { g: "grass", d: "dirt", p: "path", s: "stone" }, rows },
    enemies, npcs, props: [...border, ...props, ...clues.map(c => c.prop)],
    interactables: clues.map(({ id, prompt, prop: p }) => ({ id, prompt, dialogue: id, x: p.x, y: p.y, w: 1, d: 0.5 })),
    triggers: [clear(flag, enemies)], gates: [], targets: [], obstacles: [], exits: []
  };
}
const clue = (id, prompt, prop) => ({ id, prompt, prop });
const road = (x, y) => Math.abs(y - 11) <= 1 ? "p" : "g";
const meadow = area("dry_meadow", playlists.valley, "west", road,
  [foe("chicken", 9, 10, "hen-1"), foe("chicken", 13, 12, "hen-2"), foe("chicken", 17, 10, "hen-3")],
  [prop("house-small-a", 6, 7), prop("bush-a", 12, 15), prop("rock-large-a", 22, 6),
    ...line(8, i => prop("fence-h-a", 15+i, 15))],
  [melvin("dry-guide", 21, 10.25)],
  [clue("dry-east-sign", "read the sign", prop("village-waypost", 27, 10))], "dry_hens");
meadow.exits.push({ id: "fall", x: 16, y: 11, w: 32, h: 22, dialogue: "dry-fall", when: { dry_fell: false } });

const farm = area("dry_farm", playlists.clearing, "west",
  (x, y) => x > 8 && x < 27 && y > 4 && y < 18 ? "d" : road(x, y),
  [foe("rooster", 19, 11), foe("chicken", 11, 9)],
  [prop("house-small-a", 7, 7), ...[6,17].flatMap(y => line(15, i => prop("fence-h-a", 10+i, y))),
    prop("bush-a", 8, 14), prop("rock-large-a", 28, 15)],
  [], [clue("dry-water", "sample the trough", prop("rock-large-a", 25, 11, "fermentation-vat"))], "dry_flock");

const graves = area("dry_graves", playlists.woods, "south",
  (x, y) => Math.abs(x-16) < 2 || Math.abs(y-9) < 2 ? "s" : "g",
  [foe("shambler", 14, 12, "sexton"), foe("shambler", 19, 9, "warden")],
  [prop("tree-large-a", 5, 10), prop("tree-large-a", 26, 13),
    ...[6,14].flatMap(y => [8,11,21,24].map(x => prop("rock-small-a", x, y, "celtic-pillar")))],
  [melvin("dry-memory", 13, 7)], [clue("dry-grave", "read the inscription", prop("rock-large-a", 16, 6, "half-built-stone-wall"))], "dry_rest");

const woods = area("dry_woods", playlists.woods, "north",
  (x, y) => (y < 12 && Math.abs(x-16) <= 1) || (x >= 10 && Math.abs(y-11) <= 1) ? "d" : "g",
  [foe("brewhand", 18, 10, "hand-1"), foe("brewhand", 24, 12, "hand-2")],
  [...[4,8,14,18].flatMap(y => [4,8,12,20,24,28].map(x => prop("tree-large-a", x, y))),
    prop("bush-a", 17, 16)],
  [], [clue("dry-cart", "recover brewing supplies", prop("rock-large-a", 12, 10, "toppled-cart")),
    clue("dry-sign", "check the tally marks", prop("sign-a", 27, 10))], "dry_workers");

const hollow = area("dry_hollow", playlists.brewery, "west",
  (x, y) => Math.hypot(x-18, y-11) < 9 ? "s" : road(x, y),
  [foe("guardian", 18, 11)], [prop("rock-large-a", 12, 6), prop("rock-large-a", 12, 16),
    ...[6,16].flatMap(y => [20,24,28].map(x => prop("tree-large-a", x, y)))],
  [actor("dry-rescue", "Brewmaster", "wimblydumf", 27, 11)], [], "dry_guardian");
hollow.gates.push({ id: "roots", openWhen: "dry_guardian", x: 25, y: 11, w: 0.6, h: 9 });
export const dryRooms = [meadow, farm, graves, woods, hollow];
