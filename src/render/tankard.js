// Centre of the handle's outer rail, measured on the 50 x 48 combat sprite.
export const handle = { x: 41 / 50, y: 23 / 48 };

// The pub and world both paint the knuckles on top of the handle pivot.
export function drawFist(ctx) {
  ctx.fillStyle = "#28232a";
  ctx.fillRect(0, 1, 6, 4);
  ctx.fillRect(1, 0, 4, 6);
  ctx.fillStyle = "#e7a574";
  ctx.fillRect(1, 1, 4, 4);
  ctx.fillStyle = "#ffcca0";
  ctx.fillRect(1, 1, 3, 1);
  ctx.fillStyle = "#b66b49";
  ctx.fillRect(3, 3, 2, 1);
}

export function pubGrip(beat, t) {
  const sip = beat === 1 && t * 0.7 < 1 ? Math.sin(Math.PI * t * 0.7) : 0;
  const lift = beat === 0 ? Math.max(0, 1 - t * 2) : 0;
  return { x: 19 - 10 * sip, y: 103 + 6 * lift - 13 * sip, angle: -1.05 * sip };
}
