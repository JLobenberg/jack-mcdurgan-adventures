// Waves: groups of enemies that arrive after the field is cleared. Pure sim, data-driven from the room:
//   enemies: [...]   the first wave, standing there from the start
//   waves:   [ { id: "w2", enemies: [ { id, kind, x, y }, ... ] }, ... ]   each spawns once nothing is left alive
// The room is "cleared" when every wave has arrived and every enemy is down. A short pause (WAVE_DELAY)
// separates waves so there is a breath and a banner; main.js shows it from the `wave` event.
import { buildEnemy } from "./enemies.js";
import { addFx } from "./fx.js";

export const WAVE_DELAY = 90; // ticks (1.5 s) after the last enemy falls before the next wave arrives

export const buildWaves = (room) => ({ list: room.waves || [], next: 0, wait: 0 });

// Enemies still to arrive + those alive.
export const alive = (state) => state.enemies.some((e) => e.hp > 0);
export const wavesCleared = (state) => !alive(state) && state.waves.next >= state.waves.list.length && state.enemies.length > 0;

export function stepWaves(state) {
  const w = state.waves;
  if (!w.list.length || w.next >= w.list.length || alive(state) || state.player.defeated) return;
  if (w.wait < WAVE_DELAY) { w.wait += 1; return; }
  const wave = w.list[w.next];
  w.next += 1; w.wait = 0;
  for (const spec of wave.enemies) {
    state.enemies.push(buildEnemy(spec));
    addFx(state, "splash", spec.x, spec.y);
  }
  state.events.push({ type: "wave", n: w.next + 1, total: w.list.length + 1 });
}
