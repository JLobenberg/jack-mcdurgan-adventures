import { site, join, inspect, battle, gate } from "./sites.js";
import { trail } from "./woods.js";
import { playlists } from "../music.js";
import { prop } from "../dryValley.js";

export const PROLOGUE_START = "wild_grove";
const dungeon = { id: PROLOGUE_START, style: "wild", completion: "wild_crossed" };
function clearing(id, name, w, h, north, south, objectives) {
  const doors = { ...(north && { north }), ...(south && { south }) };
  const r = site("wild_" + id, w, h, playlists.woods, doors, south ? "south" : "north", dungeon);
  return Object.assign(r, { name, objectives, cast: [], keepEncounter: true, clearMessage: "The northern path is clear." });
}
function copse(r, ...points) {
  const trees = ["tree-woodland-b", "tree-willow-b", "tree-woodland-a", "tree-oak-b"];
  for (const [x, y] of points) {
    r.props.push(
      prop(trees[(x + y) % 4], x, y),
      prop("fern-b", x - 1, y + 0.7),
      prop((x + y) % 2 ? "rock-moss-small-a" : "bush-woodland-a", x + 1.4, y + 0.4)
    );
  }
}
function pillars(r, ...points) {
  for (const [x, y] of points) r.props.push(prop("rock-small-a", x, y, "celtic-pillar"), prop("fern-a", x + 0.8, y + 0.3));
}
function clue(r, p, id, prompt, words) {
  inspect(r, p, id, "Jack", prompt, [{ lines: words.map((text) => ({ speaker: "Jack", text })), set: { [id]: true } }]);
}
function seal(r, next, flag) {
  join(r, "north", next, "south", flag, "The way is sealed.");
  gate(r, "north", flag);
}
export function prologue(meadow) {
  const grove = clearing("grove", "Awakening Grove", 32, 24, 19, null, [
    ["wild_stone", "Touch the amber stone beside the northern arch."],
    [null, "Follow the broken stones north."]
  ]);
  grove.playerStart = { x: 14, y: 18 };
  trail(grove, "d", 2, [14, 18], [11, 13], [15, 9], [19, 7]);
  trail(grove, "s", 1.6, [19, 7], [19, 0]);
  trail(grove, "p", 1, [11, 13], [7, 11], [8, 7]);
  copse(grove, [5, 19], [9, 21], [19, 21], [25, 18], [27, 12], [24, 6], [6, 6], [12, 5], [17, 14], [22, 12]);
  pillars(grove, [12, 19], [16, 20], [17, 4], [21, 4], [10, 9]);
  grove.props.push(prop("fallen-log-a", 12, 16), prop("mushrooms-gold-a", 14, 6));
  clue(grove, prop("rock-small-a", 7, 9, "toppled-cart"), "wild_cart", "look under the cart", [
    "A pair of boots. Still tied. Whoever left in a hurry did it barefoot."
  ]);
  grove.lights = [[15.6, 6]];
  clue(grove, { ...prop("rock-small-a", 16, 6), pulse: true }, "wild_stone", "touch the glowing stone", [
    "Warm as a glass straight out of the wash.",
    "Ah. I seem to have opened something."
  ]);

  const pass = clearing("pass", "Broken Passage", 30, 26, 17, 13, [
    ["wild_broken", "Smash the cask in the ruined wall."],
    ["wild_clear", "Deal with the sentry beyond the breach."],
    [null, "Take the north path."]
  ]);
  seal(grove, pass, "wild_stone");
  trail(pass, "d", 1.7, [13, 26], [13, 21], [16, 17], [16, 10], [17, 5], [17, 0]);
  for (const x of [4, 8, 11, 21, 25]) pass.props.push(prop("bush-woodland-b", x, 14.6));
  clue(pass, prop("rock-large-a", 10, 20, "half-built-stone-wall"), "wild_notches", "count the notches", [
    "A notch for every day, I’d say. There’s seven.",
    "Hang on. The whole wall’s a tally."
  ]);
  copse(pass, [6, 21], [9, 17], [22, 20], [25, 23], [5, 9], [10, 5], [23, 6], [24, 10]);
  pillars(pass, [14, 15], [18, 15], [15, 4], [19, 4]);
  for (let x = 1.5; x < 29; x++) if (Math.abs(x - 16) > 1) pass.props.push(prop("wall-stone-a", x, 14));
  pass.gates.push({ id: "breach", x: 16, y: 13.6, w: 2, h: 0.8, openWhen: "wild_broken", art: "barrel-pair" });
  pass.targets.push({ id: "wild_cask", x: 16, y: 13.6, hp: 1, radius: 0.85, breakFlag: "wild_broken" });
  battle(pass, "wild_clear", [{ id: "wild_sentry", kind: "shambler", x: 17, y: 6 }]);

  const fork = clearing("fork", "Labyrinth Fork", 38, 32, 20, 19, [
    ["wild_fork_clear", "Clear the path by the eastern ruins."],
    [null, "Follow the stone path north to the court."]
  ]);
  seal(pass, fork, "wild_clear");
  trail(fork, "d", 1.7, [19, 32], [19, 25], [26, 21], [28, 15], [24, 9], [20, 6], [20, 0]);
  trail(fork, "p", 0.85, [19, 25], [11, 25], [6, 20], [6, 12], [10, 7], [20, 6]);
  // A strap ties the pack to a hidden latch. Taking it opens a second way out
  // of the alcove. The eastern trail never checks this optional flag.
  for (let x = 1.5; x < 16; x++) if (Math.abs(x - 8) > 1) fork.props.push(prop("wall-stone-a", x, 9));
  fork.gates.push({ id: "wild_shortcut", x: 8, y: 8.6, w: 2, h: 0.8, openWhen: "wild_cache", art: "barrel-pair" });
  trail(fork, "s", 2.5, [28, 18], [28, 13]);
  copse(
    fork,
    [5, 28],
    [13, 29],
    [26, 28],
    [33, 24],
    [34, 16],
    [31, 7],
    [26, 4],
    [14, 4],
    [5, 5],
    [12, 12],
    [16, 13],
    [20, 12],
    [20, 17],
    [15, 18],
    [11, 20],
    [16, 22],
    [4, 16]
  );
  pillars(fork, [24, 19], [31, 19], [25, 13], [31, 13], [18, 4], [22, 4], [6, 10], [10, 10]);
  fork.props.push(prop("mushrooms-gold-a", 8, 23), prop("mushrooms-gold-a", 5, 18));
  fork.props.push(prop("mushrooms-gold-a", 11, 24), prop("fallen-log-a", 9, 17), prop("bush-woodland-b", 12, 26));
  clue(fork, prop("rock-large-a", 22, 24, "half-built-stone-wall"), "wild_vessel", "trace the carving", [
    "Someone’s gone to an awful lot of trouble to draw a bottle.",
    "And there’s a wee man inside it. How’s he getting out?"
  ]);
  clue(fork, prop("rock-small-a", 7, 14, "toppled-cart"), "wild_traveler", "read the traveler’s note", [
    "‘Day twelve. The sun hasn’t moved. I’ve stopped winding my watch.’",
    "‘Day thirteen. I’ve started winding it again. I missed the noise.’",
    "There’s a strap running from that pack to the wall. Clever."
  ]);
  fork.props.push({ ...prop("rock-small-a", 9, 12, "treasure"), chest: "wild_cache" });
  fork.interactables.push({
    id: "wild_pack",
    x: 9,
    y: 12,
    w: 2,
    d: 1,
    prompt: "open the traveler’s pack",
    device: { flag: "wild_cache", item: "pub_pretzel", message: "Pub Pretzel in backpack · Shortcut open to the north." }
  });
  fork.pickups.push({ id: "wild_hops", kind: "hops", x: 7, y: 19 }, { id: "wild_water", kind: "water", x: 8, y: 20 });
  battle(fork, "wild_fork_clear", [
    { id: "wild_hand", kind: "brewhand", x: 28, y: 16 },
    { id: "wild_walker", kind: "shambler", x: 24, y: 10 }
  ]);

  const court = clearing("court", "Ancient Court", 32, 24, 16, 16, [
    ["wild_plate", "Push the cask east onto the blue tile."],
    ["wild_lever", "Pull the handle by the eastern pillar."],
    [null, "Pass through the northern arch."]
  ]);
  seal(fork, court, "wild_fork_clear");
  trail(court, "s", 2, [16, 24], [16, 0]);
  trail(court, "s", 2.5, [7, 13], [24, 13]);
  copse(court, [5, 6], [10, 6], [22, 6], [27, 7], [6, 19], [25, 20], [20, 18]);
  pillars(court, [14, 4], [18, 4], [7, 10], [25, 10], [10, 17], [22, 17]);
  clue(court, prop("rock-large-a", 6, 14, "half-built-stone-wall"), "wild_diagram", "study the worn diagram", [
    "There’s a barrel on a set of scales. An arrow points to a handle.",
    "I’ve spent half me life trying to get a barrel off a set of scales."
  ]);
  court.blocks = [{ id: "wild_rail", x: 10, y: 13, dx: 1, dy: 0, steps: 5 }];
  court.plates = [{ x: 15, y: 13, flag: "wild_plate", requires: "block" }];
  court.props.push(prop("rock-small-a", 23, 12, "jammed-fence-latch"));
  court.interactables.push({
    id: "wild_handle",
    x: 23,
    y: 12,
    w: 1.5,
    d: 1,
    prompt: "pull the brass handle",
    device: { flag: "wild_lever", message: "The latch clicks." }
  });
  court.rules = [{ flag: "wild_open", when: { wild_plate: true, wild_lever: true }, message: "The arch opens." }];

  const gateRoom = clearing("gate", "Guardian Gate", 32, 28, null, 16, [
    ["wild_guard", "Watch for the Guardian’s raised arms and marked ground."],
    [null, "Open the ancient gate to the north."]
  ]);
  seal(court, gateRoom, "wild_open");
  trail(gateRoom, "s", 1.8, [16, 28], [16, 4]);
  trail(gateRoom, "s", 6, [16, 14]);
  copse(gateRoom, [6, 7], [10, 5], [22, 5], [26, 9], [5, 16], [27, 18], [8, 23], [23, 24]);
  pillars(gateRoom, [13, 5], [19, 5], [9, 10], [23, 10], [10, 20], [22, 20]);
  battle(gateRoom, "wild_guard", [{ id: "wild_keeper", kind: "guardian", x: 16, y: 10, hp: 8 }]);
  gateRoom.clearMessage = "The seal fades. The gate awaits.";
  gateRoom.props.push(prop("rock-large-a", 16, 5, "cellar-door-arched-a"));
  gateRoom.lights = [
    [13.9, 5],
    [18.1, 5]
  ];
  gateRoom.interactables.push({
    id: "wild_threshold",
    x: 16,
    y: 5,
    w: 3,
    d: 1,
    prompt: "open the ancient gate",
    device: { when: { wild_guard: true }, to: { room: meadow.id, ...meadow.playerStart, set: { wild_crossed: true } } }
  });
  return [grove, pass, fork, court, gateRoom];
}
