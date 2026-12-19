// Turns an input intent into a velocity and a facing direction.
// intent = { moveX: -1|0|1, moveY: -1|0|1 }

export function applyIntent(player, intent) {
  // Clamp to -1/0/1 so a bad caller can't cheat speed.
  const ix = Math.sign(intent.moveX || 0);
  const iy = Math.sign(intent.moveY || 0);
  const len = Math.hypot(ix, iy); // 1 for cardinal, sqrt(2) for diagonal

  if (len === 0) {
    player.vx = 0;
    player.vy = 0;
    return; // facing is deliberately left unchanged
  }

  // Normalising here is what keeps diagonal speed equal to cardinal speed.
  const dx = ix / len;
  const dy = iy / len;
  player.vx = dx * player.speed;
  player.vy = dy * player.speed;
  player.facing.x = dx;
  player.facing.y = dy;
}
