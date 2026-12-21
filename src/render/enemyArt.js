// Each action sheet uses its own grid. All actors share a bottom-centre anchor.
const valley = "./assets/art-staging/valley-batches-1-2";
const sheet = (file, frameW, frameH, cols, rows = 1) => ({ file, frameW, frameH, cols, rows });
const combat = (kind, w, h) => sheet(`${valley}/enemies/${kind}-combat.png`, w, h, 3);
export const actionSheets = {
  throw: sheet("./assets/sprites/keg-lobber-throw.png", 24, 32, 6, 4),
  hurt: sheet("./assets/sprites/keg-lobber-hurt.png", 24, 32, 4),
  defeated: sheet("./assets/sprites/keg-lobber-defeated.png", 24, 32, 1),
  brewhand: combat("brewhand", 48, 48),
  grunt: combat("grunt", 32, 40),
  shambler: combat("shambler", 40, 40),
  chicken: combat("chicken", 32, 32)
};
export const kegFlight = sheet("./assets/sprites/keg-projectile.png", 16, 16, 4);
export const kegBurst = sheet("./assets/sprites/keg-landing.png", 32, 32, 5);
export const kegTarget = sheet("./assets/sprites/combat/keg-target.png", 64, 64, 10);
export const kegSpill = sheet("./assets/sprites/combat/keg-spill.png", 48, 48, 13);
export const kegSpray = sheet("./assets/sprites/combat/keg-spray.png", 80, 64, 16);

// One impact clock drives both layers. The spray dies away while the
// spill stays on the ground until the last damaging tick.
export function kegLayers(h) {
  if (!h.launch) return null;
  if (!h.active) return { target: Math.min(kegTarget.cols-1, Math.floor(h.age*kegTarget.cols/h.delay)) };
  const age = h.age - h.delay - 1;
  const spray = Math.floor(age/3);
  return { spill: Math.min(kegSpill.cols-1, Math.floor(age/4)), spray: spray < kegSpray.cols ? spray : null };
}

export const pickupArt = { hops: valley + "/effects/hops.png", water: valley + "/effects/water.png" };

export function enemyPose(e, row, walk, tick) {
  const attack = e.attack;
  if (e.kind === "lobber") {
    if (e.mode === "dead") return { sheet: "defeated", col: 0, row: 0 };
    if (e.mode === "stun") return { sheet: "hurt", col: row, row: 0 };
    if (attack) {
      const start = { windup: 0, active: 2, recovery: 4 }[attack.phase];
      return { sheet: "throw", col: start + (attack.progress >= 0.5 ? 1 : 0), row };
    }
    return { col: Math.floor(tick / 15) % 5, row };
  }
  // The Valley attack strips face right. Keep directional walking where available.
  const kind = ({ swarmer: "chicken", rooster: "chicken", guardian: "shambler" })[e.kind] || e.kind;
  if (actionSheets[kind] && (attack || kind === "brewhand")) {
    const col = attack?.phase === "windup" ? 1 : attack?.phase === "active" ? 2 : 0;
    return { sheet: kind, col, row: 0, flip: e.facing.x < 0 };
  }
  return { col: walk, row };
}

// Release frame 2 already contains the keg. Start the separate arc on frame 3.
// The target and launch point are fixed even if Jack moves or the thrower is hit.
export function kegPose(h, alpha = 0) {
  if (!h.launch) return null;
  if (h.active) {
    const frame = Math.floor((h.age - h.delay - 1) / 4);
    return frame < kegBurst.cols ? { burst: true, frame, x: h.x, y: h.y, height: 10 } : null;
  }
  const elapsed = h.age - h.launch.release;
  if (elapsed < 0) return null;
  const t = (elapsed + alpha) / (h.delay + 1 - h.launch.release);
  return {
    frame: Math.floor(elapsed / 3) % kegFlight.cols,
    x: h.launch.x + (h.x - h.launch.x) * t,
    y: h.launch.y + (h.y - h.launch.y) * t,
    height: 8 + (1 - t) * 16 + 4 * t * (1 - t) * 34
  };
}
