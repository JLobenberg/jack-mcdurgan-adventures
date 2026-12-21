// Ground hazards lobbed by enemies (the Keg Lobber): a marked spot that first TELEGRAPHS (harmless, drawn
// on the floor) and then goes ACTIVE for a while; standing in it when it is active hurts Jack.
// Pure sim. hurtPlayer already ignores hits during the grace period and dodge i-frames.
import { hurtPlayer } from "./damage.js";

export function addHazard(state, x, y, spec, launch = null) {
  state.hazards.push({ x, y, launch, r: spec.r, delay: spec.delay, life: spec.life, damage: spec.damage, t: 0 });
}

export function stepHazards(state) {
  if (!state.hazards.length) return;
  const p = state.player;
  for (const h of state.hazards) {
    if (h.source?.guardian && !state.enemies.some(e => e.id === h.source.guardian && e.hp > 0)) {
      h.t = h.delay + h.life;
      continue;
    }
    h.t += 1;
    if (h.launch && h.t === h.delay + 1) state.events.push({ type: "impact" });
    if (h.t > h.delay && h.t <= h.delay + h.life && !p.defeated && Math.hypot(p.x - h.x, p.y - h.y) <= h.r + p.radius * 0.5) {
      hurtPlayer(state, h.damage, h.x, h.y, { blockable: false }); // a shield can't stop a keg landing on you
    }
  }
  state.hazards = state.hazards.filter((h) => h.t < h.delay + h.life);
}
