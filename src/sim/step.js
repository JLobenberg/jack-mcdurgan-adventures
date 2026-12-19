// The single place simulation state is advanced. One call = one fixed tick.
import { applyIntent } from "./movement.js";
import { resolveWorld } from "./collision.js";
import { tryStartAttack, tickAttack } from "./attacks.js";
import { swingMods, onHit, onKill, stepPuddles } from "./loadout.js";
import { spawnDrops, stepPickups } from "./pickups.js";
import { stepEnemies, hurtEnemy } from "./enemies.js";
import { KNOCK_TICKS, KNOCK_SPEED } from "./damage.js";
import { respawn } from "./state.js";
import { activeColliders } from "./gates.js";
import { addFx, stepFx } from "./fx.js";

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
  for (const hit of tickAttack(p, [...state.targets, ...living])) {
    // Every target that really took damage (tickAttack hits each one once per swing): impact burst + beer puddle + sound event.
    state.events.push({ type: "hit", id: hit.id, x: hit.x, y: hit.y, kill: hit.hp <= 0 });
    addFx(state, "impact", hit.x, hit.y);
    addFx(state, "decal", hit.x, hit.y);
    if (!hit.kind) continue; // plain dummies just take the damage
    hurtEnemy(hit, p.x, p.y, onHit(state, swing.drink, hit)); // enemies stagger (the drink shapes how)
    if (hit.hp <= 0) onKill(state, swing.drink);
  }

  if (p.invuln > 0) p.invuln -= 1; // before enemies act, so a fresh hit keeps its full window
  stepEnemies(state, dt);
  spawnDrops(state);
  stepPickups(state);
  stepPuddles(state);
  stepFx(state);

  state.tick += 1;
}
