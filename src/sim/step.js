// The single place simulation state is advanced. One call = one fixed tick.
import { applyIntent } from "./movement.js";
import { resolveWorld } from "./collision.js";
import { tryStartAttack, tickAttack } from "./attacks.js";

export function step(state, intent, dt) {
  const p = state.player;
  p.prevX = p.x;
  p.prevY = p.y;

  // Attack button: starts a swing on the press (not while held), only when free to act.
  const wantsAttack = !!intent.attack;
  if (wantsAttack && !p.attackHeld) tryStartAttack(p, "tankard");
  p.attackHeld = wantsAttack;

  // Jack stands still while swinging (movement and facing are locked until recovery ends).
  applyIntent(p, p.attack ? { moveX: 0, moveY: 0 } : intent);
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  resolveWorld(p, state.room.bounds, state.colliders);

  if (p.attack) p.attack.tickNow = state.tick;
  tickAttack(p, state.targets);

  state.tick += 1;
}
