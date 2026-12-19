// The single place simulation state is advanced. One call = one fixed tick.
import { applyIntent } from "./movement.js";
import { resolveWorld } from "./collision.js";

export function step(state, intent, dt) {
  const p = state.player;
  p.prevX = p.x;
  p.prevY = p.y;

  applyIntent(p, intent);
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  resolveWorld(p, state.room.bounds, state.colliders);

  state.tick += 1;
}
