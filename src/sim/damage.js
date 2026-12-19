// Damage to Jack. Rules live in the sim: hit points, a short invulnerable window after a hit
// (so one swing can't drain every heart), knockback, and defeat -> respawn.

export const PLAYER_MAX_HP = 5;      // 1 heart = 1 hp
export const INVULN_TICKS = 60;      // 1 s of immunity after being hurt
export const KNOCK_TICKS = 8;        // stagger length
export const KNOCK_SPEED = 6;        // units/s at the start, fading to 0
export const RESPAWN_TICKS = 150;    // 2.5 s from defeat to being back at the start

// Returns true if the hit landed (false when Jack is immune or already defeated).
export function hurtPlayer(state, damage, fromX, fromY) {
  const p = state.player;
  if (p.defeated || p.invuln > 0 || p.dodgeI > 0) return false; // grace period, or mid-dodge (i-frames)
  state.events.push({ type: "hurt", x: p.x, y: p.y });
  p.hp = Math.max(0, p.hp - damage);
  p.invuln = INVULN_TICKS;
  p.attack = null; // being hit interrupts a swing
  const dx = p.x - fromX, dy = p.y - fromY;
  const len = Math.hypot(dx, dy) || 1;
  p.knockDir = { x: dx / len, y: dy / len };
  p.knockTicks = KNOCK_TICKS;
  if (p.hp <= 0) { p.defeated = true; state.respawnIn = RESPAWN_TICKS; }
  return true;
}
