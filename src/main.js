// Wires input -> sim -> render. The only file that imports all three layers.
import room from "./data/room01.js";
import { createState, step, snapshot, createAccumulator } from "./sim/index.js";
import { createKeyboard } from "./input/keyboard.js";
import { createRenderer } from "./render/renderer.js";

const canvas = document.getElementById("game");
const state = createState(room);
const keyboard = createKeyboard();
// ?view=topdown shows the original straight-down camera for comparison.
const view = new URLSearchParams(location.search).get("view") || "tilted";
const renderer = createRenderer(canvas, room, { view });
const clock = createAccumulator({ dt: 1 / 60, maxFrame: 0.25 });

let last = performance.now();
function frame(now) {
  const frameSeconds = (now - last) / 1000;
  last = now;

  // Sample input once per frame; the same intent feeds every tick this frame.
  const intent = keyboard.getIntent();
  const alpha = clock.advance(frameSeconds, (dt) => step(state, intent, dt));

  renderer.draw(snapshot(state), alpha, frameSeconds);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Handy for debugging in the console; not used by the game itself.
window.__jack = { state };
