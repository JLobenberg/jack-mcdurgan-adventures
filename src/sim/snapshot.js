// The ONLY view of the simulation that the renderer is allowed to see.
// Plain data copies / read-only references; no methods that mutate the sim.

export function snapshot(state) {
  const p = state.player;
  return {
    tick: state.tick,
    bounds: state.room.bounds,
    colliders: state.colliders, // static, read-only (used by the debug overlay)
    triggers: state.triggers,
    npcs: state.npcs, // static, read-only
    player: {
      x: p.x,
      y: p.y,
      prevX: p.prevX,
      prevY: p.prevY,
      radius: p.radius,
      facing: { x: p.facing.x, y: p.facing.y }
    }
  };
}
