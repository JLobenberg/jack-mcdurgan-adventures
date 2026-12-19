import { buildColliders, buildTriggers } from "./props.js";
import { buildNpcColliders } from "./npcs.js";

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
    targets: (room.targets || []).map((t) => ({ radius: 0.4, hp: 3, hitTick: -999, ...t })),
    triggers: buildTriggers(room, propDefs),
    player: {
      x, y,
      prevX: x, prevY: y, // previous tick position, used for render interpolation
      vx: 0, vy: 0,       // current velocity, units/sec
      facing: { x: 0, y: 1 },
      attack: null,       // { kind, t, facing, hit[] } while swinging (see attacks.js)
      attackHeld: false,  // for press-edge detection
      radius: PLAYER_RADIUS,
      speed: PLAYER_SPEED
    }
  };
}
