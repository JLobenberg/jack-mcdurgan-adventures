// The ONLY view of the simulation that the renderer is allowed to see.
// Plain data copies / read-only references; no methods that mutate the sim.

import { enemyPhase } from "./enemies.js";
import { capacity } from "./loadout.js";
import { ATTACKS, attackTotal, phaseAt, phaseProgress, hitboxAt } from "./attacks.js";

export function snapshot(state) {
  const p = state.player;
  return {
    tick: state.tick,
    bounds: state.room.bounds,
    colliders: state.colliders, // static, read-only (used by the debug overlay)
    triggers: state.triggers,
    npcs: state.npcs, // static, read-only
    gates: state.gates.map((g) => ({ id: g.id, x: g.x, y: g.y, w: g.w, h: g.h, open: g.open })),
    enemies: state.enemies.map((e) => ({
      id: e.id, kind: e.kind, x: e.x, y: e.y, prevX: e.prevX, prevY: e.prevY, radius: e.radius,
      hp: e.hp, maxHp: e.maxHp, mode: e.mode, facing: { x: e.facing.x, y: e.facing.y },
      attack: enemyPhase(e) // { phase, progress } while attacking, else null
    })),
    targets: state.targets.map((t) => ({ id: t.id, x: t.x, y: t.y, radius: t.radius, hp: t.hp, hitTick: t.hitTick })),
    player: {
      x: p.x,
      y: p.y,
      prevX: p.prevX,
      prevY: p.prevY,
      radius: p.radius,
      facing: { x: p.facing.x, y: p.facing.y },
      hp: p.hp, maxHp: p.maxHp, invuln: p.invuln, defeated: p.defeated,
      loadout: { mug: p.loadout.mug, drink: p.loadout.drink, fill: p.loadout.fill, capacity: capacity(p.loadout) },
      // null when not swinging. `t` counts ticks since the swing began; `hitbox` exists only while active.
      attack: p.attack && {
        kind: p.attack.kind, drink: p.attack.drink,
        phase: phaseAt(ATTACKS[p.attack.kind], p.attack.t),
        t: p.attack.t,
        progress: phaseProgress(ATTACKS[p.attack.kind], p.attack.t), // 0..1 within the phase, for animation
        total: attackTotal(ATTACKS[p.attack.kind]),
        facing: { x: p.attack.facing.x, y: p.attack.facing.y },
        hitbox: hitboxAt(ATTACKS[p.attack.kind], p.attack.t, p, p.attack.facing, p.attack)
      }
    },
    pickups: state.pickups.map((k) => ({ id: k.id, kind: k.kind, x: k.x, y: k.y })),
    projectiles: state.projectiles.map((q) => ({ id: q.id, x: q.x, y: q.y, dx: q.dx, dy: q.dy, radius: q.radius, t: q.travelled / q.range })),
    fx: state.fx.map((f) => ({ type: f.type, x: f.x, y: f.y, t: f.age / f.life })), // t: 0..1 through its life
    puddles: state.puddles.map((u) => ({ x: u.x, y: u.y, r: u.r, ttl: u.ttl }))
  };
}
