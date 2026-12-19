// Short-lived combat effects kept in the sim so they advance with the fixed ticks (the renderer only
// draws what the snapshot says; nothing here affects gameplay).
//   impact: a brief burst where a hit lands      decal: a beer puddle that stays a moment, then fades
export const FX = { impact: { life: 12 }, decal: { life: 180 } };
const MAX_FX = 24;

export function addFx(state, type, x, y) {
  state.fx.push({ type, x, y, age: 0, life: FX[type].life });
  while (state.fx.length > MAX_FX) state.fx.shift();
}

export function stepFx(state) {
  if (!state.fx.length) return;
  for (const f of state.fx) f.age += 1;
  state.fx = state.fx.filter((f) => f.age < f.life);
}
