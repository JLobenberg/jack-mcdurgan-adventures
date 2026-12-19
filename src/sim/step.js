// The single place simulation state is advanced. One call = one fixed tick.
import { applyIntent } from "./movement.js";
import { resolveWorld } from "./collision.js";
import { tryStartAttack, tickAttack, ATTACKS, phaseAt } from "./attacks.js";
import { swingMods, onHit, onKill, stepPuddles, mugDef } from "./loadout.js";
import { spawnDrops, stepPickups } from "./pickups.js";
import { stepEnemies, hurtEnemy } from "./enemies.js";
import { KNOCK_TICKS, KNOCK_SPEED } from "./damage.js";
import { respawn } from "./state.js";
import { activeColliders } from "./gates.js";
import { addFx, stepFx, splashAt, jitter } from "./fx.js";
import { spawnProjectile, stepProjectiles } from "./projectiles.js";

const STILL = { moveX: 0, moveY: 0 };

export function step(state, intent, dt) {
  const p = state.player;
  p.prevX = p.x;
  p.prevY = p.y;

  // Defeated: Jack is down; the world carries on until the respawn timer runs out.
  if (p.defeated) {
    p.vx = 0; p.vy = 0; p.attack = null;
    stepEnemies(state, dt);
    stepPuddles(state);
    stepFx(state);
    state.respawnIn -= 1;
    if (state.respawnIn <= 0) respawn(state);
    state.tick += 1;
    return;
  }

  // Attack button: starts a swing on the press (not while held), only when free to act.
  const wantsAttack = !!intent.attack;
  if (wantsAttack && !p.attackHeld && p.knockTicks === 0 && tryStartAttack(p, "tankard", swingMods(p.loadout))) {
    state.events.push({ type: "swing", drink: p.attack.drink }); // main.js plays the swing sound
  }
  p.attackHeld = wantsAttack;
  // Beer spill: its own button, same press-edge rule; the tankard wins if both are pressed on the same tick.
  const wantsRanged = !!intent.ranged;
  if (wantsRanged && !p.rangedHeld && p.knockTicks === 0) {
    const mul = ATTACKS.spill.damageMul;
    if (tryStartAttack(p, "spill", { damage: mugDef(p.loadout.mug).damage * mul })) state.events.push({ type: "swing", ranged: true });
  }
  p.rangedHeld = wantsRanged;
  for (const k in p.cooldowns) if (p.cooldowns[k] > 0) p.cooldowns[k] -= 1;

  // Jack stands still while swinging or staggering (movement and facing are locked).
  const locked = p.attack || p.knockTicks > 0;
  applyIntent(p, locked ? STILL : intent);
  if (p.knockTicks > 0) {
    const k = p.knockTicks / KNOCK_TICKS; // fades out
    p.vx = p.knockDir.x * KNOCK_SPEED * k;
    p.vy = p.knockDir.y * KNOCK_SPEED * k;
    p.knockTicks -= 1;
  }
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  resolveWorld(p, state.room.bounds, activeColliders(state));

  if (p.attack) p.attack.tickNow = state.tick;
  const living = state.enemies.filter((e) => e.hp > 0);
  const swing = p.attack; // tickAttack clears it on the last tick, so keep a reference
  const swingT = swing ? swing.t : -1;
  const phase = swing ? phaseAt(ATTACKS[swing.kind], swingT) : null;
  if (swing && swing.kind === "tankard" && swing.drink && phase === "active") { // foam flung from the mug along the swing
    for (let i = 0; i < 2; i++) {
      const along = 0.4 + 0.9 * ((swingT + i * 0.5) / ATTACKS.tankard.active), side = jitter(state.tick, i) * 0.35;
      addFx(state, "foam", p.x + swing.facing.x * along - swing.facing.y * side, p.y + swing.facing.y * along + swing.facing.x * side, swing.facing.x * 0.02, swing.facing.y * 0.02);
    }
  }
  for (const hit of tickAttack(p, [...state.targets, ...living])) {
    // Every target that really took damage (tickAttack hits each one once per swing): impact burst + beer puddle + sound event.
    state.events.push({ type: "hit", id: hit.id, x: hit.x, y: hit.y, kill: hit.hp <= 0 });
    addFx(state, "impact", hit.x, hit.y);
    addFx(state, "decal", hit.x, hit.y);
    splashAt(state, hit.x, hit.y, 5);
    if (!hit.kind) continue; // plain dummies just take the damage
    hurtEnemy(hit, p.x, p.y, onHit(state, swing.drink, hit)); // enemies stagger (the drink shapes how)
    if (hit.hp <= 0) onKill(state, swing.drink);
  }

  if (swing && swing.kind === "spill" && swingT === ATTACKS.spill.windup) spawnProjectile(state, swing); // the beer leaves the mug
  stepProjectiles(state, dt);

  if (p.invuln > 0) p.invuln -= 1; // before enemies act, so a fresh hit keeps its full window
  stepEnemies(state, dt);
  spawnDrops(state);
  stepPickups(state);
  stepPuddles(state);
  stepFx(state);

  state.tick += 1;
}
