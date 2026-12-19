// The single place simulation state is advanced. One call = one fixed tick.
import { applyIntent } from "./movement.js";
import { resolveWorld } from "./collision.js";
import { tryStartAttack, tickAttack, ATTACKS, DODGE, GUARD, phaseAt } from "./attacks.js";
import { swingMods, onHit, onKill, stepPuddles, mugDef } from "./loadout.js";
import { spawnDrops, stepPickups } from "./pickups.js";
import { stepEnemies, hurtEnemy } from "./enemies.js";
import { KNOCK_TICKS, KNOCK_SPEED } from "./damage.js";
import { respawn } from "./state.js";
import { activeColliders } from "./gates.js";
import { addFx, stepFx, splashAt, jitter } from "./fx.js";
import { spawnProjectile, stepProjectiles } from "./projectiles.js";
import { stepHazards } from "./hazards.js";
import { stepWaves } from "./waves.js";

const STILL = { moveX: 0, moveY: 0 };

export function step(state, intent, dt) {
  const p = state.player;
  p.prevX = p.x;
  p.prevY = p.y;

  // Defeated: Jack is down; the world carries on until the respawn timer runs out.
  if (p.defeated) {
    p.vx = 0; p.vy = 0; p.attack = null;
    stepEnemies(state, dt);
    stepHazards(state);
    stepPuddles(state);
    stepFx(state);
    // Rooms with `retryOnDefeat` wait for the player to choose Retry / Exit (main.js calls respawn); the rest respawn by themselves.
    if (!state.room.retryOnDefeat) { state.respawnIn -= 1; if (state.respawnIn <= 0) respawn(state); }
    state.tick += 1;
    return;
  }

  // Guard: held, not pressed. Not while swinging, dashing or reeling from a hit; dodging cancels it (see below).
  p.blocking = !!intent.block && !p.attack && !p.dodge && p.knockTicks === 0 && p.guardBroken === 0;
  p.guardT = p.blocking ? p.guardT + 1 : 0;
  if (p.guardBroken > 0) { p.guardBroken -= 1; if (p.guardBroken === 0) p.guard = GUARD.max * GUARD.restoreFrac; } // the guard comes back half full
  else if (!p.blocking && p.guard < GUARD.max) { // slow recovery once nothing has hit the guard for a moment
    if (p.guardWait > 0) p.guardWait -= 1; else p.guard = Math.min(GUARD.max, p.guard + GUARD.max / GUARD.regenTicks);
  }

  // Dodge: a dash with i-frames, on the press. Not while swinging or staggering, and on a cooldown.
  const wantsDodge = !!intent.dodge;
  if (wantsDodge && !p.dodgeHeld && !p.attack && !p.dodge && p.knockTicks === 0 && !(p.cooldowns.dodge > 0)) {
    let dx = intent.moveX || 0, dy = intent.moveY || 0;
    const len = Math.hypot(dx, dy);
    if (len) { dx /= len; dy /= len; } else { dx = p.facing.x; dy = p.facing.y; } // standing still: dash the way Jack faces
    p.dodge = { t: 0, dx, dy };
    p.blocking = false; p.guardT = 0; // dodging drops the guard
    p.dodgeI = DODGE.iframes;
    p.cooldowns.dodge = DODGE.cooldown;
    state.events.push({ type: "dodge" });
  }
  p.dodgeHeld = wantsDodge;

  // Attack button: starts a swing on the press (not while held), only when free to act.
  const wantsAttack = !!intent.attack;
  if (wantsAttack && !p.attackHeld && p.knockTicks === 0 && !p.dodge && !p.blocking && tryStartAttack(p, "tankard", swingMods(p.loadout))) {
    state.events.push({ type: "swing", drink: p.attack.drink }); // main.js plays the swing sound
  }
  p.attackHeld = wantsAttack;
  // Beer spill: its own button, same press-edge rule; the tankard wins if both are pressed on the same tick.
  const wantsRanged = !!intent.ranged;
  if (wantsRanged && !p.rangedHeld && p.knockTicks === 0 && !p.blocking) {
    const mul = ATTACKS.spill.damageMul;
    if (tryStartAttack(p, "spill", { damage: mugDef(p.loadout.mug).damage * mul })) state.events.push({ type: "swing", ranged: true });
  }
  p.rangedHeld = wantsRanged;
  // Foam Splash: spends fill (the drink charge); a dry mug can't cast it. Same press-edge rule.
  const wantsSplash = !!intent.splash;
  if (wantsSplash && !p.splashHeld && !p.attack && !p.dodge && !p.blocking && p.knockTicks === 0 && !(p.cooldowns.splash > 0)) {
    const def = ATTACKS.splash;
    if (p.loadout.fill < def.cost) state.events.push({ type: "dry", what: "splash" });
    else if (tryStartAttack(p, "splash", { damage: mugDef(p.loadout.mug).damage * def.damageMul })) {
      p.loadout.fill -= def.cost;
      state.events.push({ type: "swing", splash: true });
    }
  }
  p.splashHeld = wantsSplash;
  for (const k in p.cooldowns) if (p.cooldowns[k] > 0) p.cooldowns[k] -= 1;

  // Jack stands still while swinging or staggering (movement and facing are locked).
  const locked = p.attack || p.knockTicks > 0 || p.dodge;
  // Holding the guard up keeps Jack facing the way he raised it, so he can back away (or strafe) from an attacker without turning his shield away.
  const guardFacing = p.blocking && !locked ? { x: p.facing.x, y: p.facing.y } : null;
  applyIntent(p, locked ? STILL : intent);
  if (guardFacing) { p.facing.x = guardFacing.x; p.facing.y = guardFacing.y; }
  if (p.blocking) { p.vx *= GUARD.moveMul; p.vy *= GUARD.moveMul; } // guarding: slow, careful steps
  if (p.pushTicks > 0) { const k = p.pushTicks / GUARD.pushTicks; p.vx += p.pushDir.x * GUARD.pushSpeed * k; p.vy += p.pushDir.y * GUARD.pushSpeed * k; p.pushTicks -= 1; } // the shove from a blocked hit
  if (p.dodge) { // the dash: fixed direction and speed; collisions still apply below
    p.vx = p.dodge.dx * DODGE.speed; p.vy = p.dodge.dy * DODGE.speed;
    p.dodge.t += 1;
    if (p.dodge.t >= DODGE.ticks) p.dodge = null;
  }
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
    const shove = swing.kind === "splash" ? { knockMul: ATTACKS.splash.knockMul, stunBonus: ATTACKS.splash.stunBonus } : onHit(state, swing.drink, hit);
    hurtEnemy(hit, p.x, p.y, shove); // enemies stagger (the drink shapes how)
    if (hit.hp <= 0) onKill(state, swing.drink);
  }

  if (swing && swing.kind === "splash" && swingT === ATTACKS.splash.windup) { // the ring bursts out of Jack
    splashAt(state, p.x, p.y, 14);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; addFx(state, "foam", p.x + Math.cos(a) * 0.5, p.y + Math.sin(a) * 0.5, Math.cos(a) * 0.09, Math.sin(a) * 0.09); }
  }
  if (swing && swing.kind === "spill" && swingT === ATTACKS.spill.windup) spawnProjectile(state, swing); // the beer leaves the mug
  stepProjectiles(state, dt);

  if (p.invuln > 0) p.invuln -= 1; // before enemies act, so a fresh hit keeps its full window
  if (p.dodgeI > 0) p.dodgeI -= 1;
  stepEnemies(state, dt);
  stepHazards(state);
  stepWaves(state);
  spawnDrops(state);
  stepPickups(state);
  stepPuddles(state);
  stepFx(state);

  state.tick += 1;
}
