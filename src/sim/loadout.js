// The player's mug: which tier, which drink, how much is left. Simulation only (no DOM, no Three.js).
// Rules (numbers in src/data/items.js): a smack with a wet mug (fill above 0, nothing is spent) applies the drink's
// effect; a dry mug swings at half damage with no effect.
import { DECANTER, MUGS, DRINKS, DRINK_TUNING } from "../data/items.js";

const vessels = [...MUGS, DECANTER];
const mugOf = (id) => vessels.find((m) => m.id === id) || MUGS[0];
export const mugDef = mugOf;
export const drinkDef = (id) => DRINKS.find((d) => d.id === id) || DRINKS[0];
export const capacity = (l) => mugOf(l.mug).capacity;
export const isDrink = (id) => DRINKS.some((d) => d.id === id);

export function createLoadout() {
  return { mug: MUGS[0].id, drink: "lager", fill: MUGS[0].capacity };
}

// Switch to the mug of the given tier (1..5). A better mug arrives full.
export function setMugTier(l, tier) {
  const m = MUGS[Math.min(MUGS.length, Math.max(1, Math.floor(tier) || 1)) - 1];
  if (l.mug === m.id) return false;
  l.mug = m.id;
  l.fill = m.capacity;
  return true;
}

// Swapping fittings is reversible. Never grant a free refill.
export function otherVessel(l) {
  if (l.mug === "pewter_stein") return DECANTER;
  return l.mug === DECANTER.id ? mugOf("pewter_stein") : null;
}

export function swapVessel(l) {
  const next = otherVessel(l);
  if (!next) return false;
  l.mug = next.id;
  l.fill = Math.min(l.fill, next.capacity);
  return true;
}

export function setDrink(l, id) {
  if (!isDrink(id)) return false;
  l.drink = id;
  return true;
}

// Add fill, up to capacity. Returns how much was actually added.
export function topUp(l, amount) {
  const before = l.fill;
  l.fill = Math.min(capacity(l), l.fill + amount);
  return l.fill - before;
}

// Called when a smack starts: returns the modifiers the attack carries. The smack is the mug itself, so it spends NO drink; the
// drink in the mug only decides whether the smack carries its effect (an empty mug hits dry: weaker, no effect). Drink is spent by the Foam Splash.
export function swingMods(l) {
  const m = mugOf(l.mug);
  const wet = l.fill > 0;
  const drink = wet ? l.drink : null;
  let damage = m.damage;
  if (!wet) damage *= DRINK_TUNING.dry.damageMul;
  if (drink === "shandy") damage *= DRINK_TUNING.shandy.damageMul;
  return {
    damage, reach: m.reach, drink,
    vs: drink === "ipa" ? { tags: DRINK_TUNING.ipa.tags, mul: DRINK_TUNING.ipa.mul } : null
  };
}

// A swing with drink `drinkId` just hurt enemy `e`: returns options for hurtEnemy and may add a puddle.
export function onHit(state, drinkId, e) {
  if (drinkId === "lager") return { knockMul: DRINK_TUNING.lager.knockMul, stunBonus: DRINK_TUNING.lager.stunBonus };
  if (drinkId === "stout") {
    const t = DRINK_TUNING.stout;
    state.puddles.push({ x: e.x, y: e.y, r: t.puddleRadius, ttl: t.puddleTicks });
    if (state.puddles.length > t.maxPuddles) state.puddles.shift();
  }
  return {};
}

// The swing killed an enemy.
export function onKill(state, drinkId) {
  if (drinkId === "shandy" && state.player.hp < state.player.maxHp) {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + DRINK_TUNING.shandy.healOnKill);
    state.events?.push({type:"heal"});
  }
}

// Enemy speed factor from puddles (1 = unaffected).
export function slowFactor(state, x, y) {
  return state.puddles.some((p) => Math.hypot(x - p.x, y - p.y) <= p.r) ? DRINK_TUNING.stout.slow : 1;
}

export function stepPuddles(state) {
  if (state.puddles.length) state.puddles = state.puddles.filter((p) => { p.ttl -= 1; return p.ttl > 0; });
}
