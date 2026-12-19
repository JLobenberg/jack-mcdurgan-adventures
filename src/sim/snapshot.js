// The ONLY view of the simulation that the renderer is allowed to see.
// Plain data copies / read-only references; no methods that mutate the sim.

import { ATTACKS, attackTotal, phaseAt, phaseProgress, hitboxAt } from "./attacks.js";

export function snapshot(state) {
  const p = state.player;
  return {
    tick: state.tick,
    bounds: state.room.bounds,
    colliders: state.colliders, // static, read-only (used by the debug overlay)
    triggers: state.triggers,
    npcs: state.npcs, // static, read-only
    targets: state.targets.map((t) => ({ id: t.id, x: t.x, y: t.y, radius: t.radius, hp: t.hp, hitTick: t.hitTick })),
    player: {
      x: p.x,
      y: p.y,
      prevX: p.prevX,
      prevY: p.prevY,
      radius: p.radius,
      facing: { x: p.facing.x, y: p.facing.y },
      // null when not swinging. `t` counts ticks since the swing began; `hitbox` exists only while active.
      attack: p.attack && {
        kind: p.attack.kind,
        phase: phaseAt(ATTACKS[p.attack.kind], p.attack.t),
        t: p.attack.t,
        progress: phaseProgress(ATTACKS[p.attack.kind], p.attack.t), // 0..1 within the phase, for animation
        total: attackTotal(ATTACKS[p.attack.kind]),
        facing: { x: p.attack.facing.x, y: p.attack.facing.y },
        hitbox: hitboxAt(ATTACKS[p.attack.kind], p.attack.t, p, p.attack.facing)
      }
    }
  };
}
