// Attacks, defined in the simulation. Gameplay timing lives HERE, in fixed ticks (60 per
// second), never in animation: the renderer only plays whatever phase the sim reports.
// An attack is windup (telegraph, harmless) -> active (the hitbox exists, damage happens)
// -> recovery (vulnerable, can't act). Art is drawn to match these phases.

export const ATTACKS = {
  tankard: {
    windup: 6,     // ticks  = 0.10 s
    active: 6,     // ticks  = 0.10 s  (the only ticks that can hit)
    recovery: 14,  // ticks  = 0.23 s
    reach: 0.9,    // hitbox centre, world units in front of Jack's centre
    radius: 0.6,   // hitbox is a circle of this radius
    damage: 1
  }
};

export const attackTotal = (def) => def.windup + def.active + def.recovery;

// Phase at tick `t` (0 = the tick the swing starts): "windup" | "active" | "recovery" | null (over).
export function phaseAt(def, t) {
  if (t < def.windup) return "windup";
  if (t < def.windup + def.active) return "active";
  if (t < attackTotal(def)) return "recovery";
  return null;
}

// How far through its phase tick `t` is, 0..1 (for animation to follow; never used for rules).
export function phaseProgress(def, t) {
  const phase = phaseAt(def, t);
  if (!phase) return 0;
  const start = phase === "windup" ? 0 : phase === "active" ? def.windup : def.windup + def.active;
  return (t - start) / def[phase];
}

// The hitbox for an attack that started facing `facing` (unit vector), or null outside "active".
// `mods` (the attack itself, optional) can carry a mug's own reach / radius.
export function hitboxAt(def, t, player, facing, mods = null) {
  if (phaseAt(def, t) !== "active") return null;
  const reach = (mods && mods.reach) || def.reach, r = (mods && mods.radius) || def.radius;
  return { x: player.x + facing.x * reach, y: player.y + facing.y * reach, r };
}

// Begin a swing if the player is free to. Facing is latched so Jack can't be steered mid-swing.
// `mods` (from the mug, see loadout.js): { damage, reach (multiplier), drink, vs: { tags, mul } }.
export function tryStartAttack(player, kind, mods = {}) {
  if (player.attack || !ATTACKS[kind]) return false;
  const def = ATTACKS[kind];
  player.attack = {
    kind, t: 0, facing: { x: player.facing.x, y: player.facing.y }, hit: [],
    damage: mods.damage ?? def.damage, reach: def.reach * (mods.reach ?? 1), radius: def.radius,
    drink: mods.drink || null, vs: mods.vs || null
  };
  return true;
}

// Advance the swing by one tick; on "active" ticks, damage every target the hitbox overlaps
// (once per target per swing). Returns the targets hit this tick.
export function tickAttack(player, targets) {
  const a = player.attack;
  if (!a) return [];
  const def = ATTACKS[a.kind];
  const hits = [];
  const box = hitboxAt(def, a.t, player, a.facing, a);
  if (box) {
    for (const tg of targets) {
      if (tg.hp <= 0 || a.hit.includes(tg.id)) continue;
      if (Math.hypot(tg.x - box.x, tg.y - box.y) <= box.r + tg.radius) {
        a.hit.push(tg.id);
        let dmg = a.damage ?? def.damage;
        if (a.vs && tg.tags && tg.tags.some((x) => a.vs.tags.includes(x))) dmg *= a.vs.mul; // e.g. IPA vs the cursed
        tg.hp = Math.max(0, tg.hp - dmg);
        tg.hitTick = a.tickNow;
        hits.push(tg);
      }
    }
  }
  a.t += 1;
  if (a.t >= attackTotal(def)) player.attack = null;
  return hits;
}
