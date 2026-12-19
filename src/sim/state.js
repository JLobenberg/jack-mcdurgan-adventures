import { buildColliders, buildTriggers } from "./props.js";
import { buildNpcColliders } from "./npcs.js";
import { buildEnemies } from "./enemies.js";
import { PLAYER_MAX_HP } from "./damage.js";
import { buildGates } from "./gates.js";

export const buildTargets = (room) => (room.targets || []).map((t) => ({ radius: 0.4, hp: 3, hitTick: -999, ...t }));

// Back to the start of the room: full health, enemies and dummies reset.
export function respawn(state) {
  const { x, y } = state.room.playerStart;
  Object.assign(state.player, { x, y, prevX: x, prevY: y, vx: 0, vy: 0, facing: { x: 0, y: 1 }, attack: null,
    hp: PLAYER_MAX_HP, invuln: 0, knockTicks: 0, defeated: false });
  state.targets = buildTargets(state.room);
  state.enemies = buildEnemies(state.room);
  state.respawnIn = 0;
}

// Simulation state. Pure data, no DOM, no rendering imports.
// Axes: +x = east, +y = south. Facing is a unit vector and persists when idle.

export const PLAYER_RADIUS = 0.4;
export const PLAYER_SPEED = 6; // world units per second

export function createState(room, propDefs = {}) {
  const { x, y } = room.playerStart;
  return {
    tick: 0,
    room, // static, never mutated by the sim
    // Everything the player collides with: raw boxes, prop footprints and NPC footprints.
    colliders: [...(room.obstacles || []), ...buildColliders(room, propDefs), ...buildNpcColliders(room),
      ...(room.targets || []).map((t) => ({ kind: "target", x: t.x, y: t.y, w: 0.8, h: 0.8 }))],
    npcs: room.npcs || [], // static for now (they stand still)
    // Things a swing can hurt: { id, x, y, radius, hp } (training dummies for now; enemies later).
    targets: buildTargets(room),
    // Things Jack can inspect with E: { id, x, y, w, d, dialogue, name?, prompt? } (x, y = south-edge middle, like props).
    interactables: room.interactables || [],
    gates: buildGates(room),
    enemies: buildEnemies(room), // { id, kind, x, y, hp, mode, ... } see enemies.js
    respawnIn: 0,               // ticks until Jack respawns after being defeated
    triggers: buildTriggers(room, propDefs),
    player: {
      x, y,
      prevX: x, prevY: y, // previous tick position, used for render interpolation
      vx: 0, vy: 0,       // current velocity, units/sec
      facing: { x: 0, y: 1 },
      attack: null,       // { kind, t, facing, hit[] } while swinging (see attacks.js)
      attackHeld: false,  // for press-edge detection
      hp: PLAYER_MAX_HP, maxHp: PLAYER_MAX_HP,
      invuln: 0,          // ticks of immunity left after a hit
      knockTicks: 0, knockDir: { x: 0, y: 0 }, // stagger after a hit
      defeated: false,
      radius: PLAYER_RADIUS,
      speed: PLAYER_SPEED
    }
  };
}
