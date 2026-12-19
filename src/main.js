// Wires input -> sim -> render. The only file that imports all three layers.
import room from "./data/room01.js";
import { createState, step, snapshot, createAccumulator } from "./sim/index.js";
import { createKeyboard } from "./input/keyboard.js";
import { createRenderer } from "./render/renderer.js";
import { loadAssetDefs } from "./loader.js";
import { createMusic } from "./audio/music.js";
import { createZoneTracker } from "./audio/zones.js";

const canvas = document.getElementById("game");
// Asset manifests give prop footprints (collision) and tile layouts (rendering).
const { propDefs, terrainDef, atlasUrl, musicTracks, sheet, characters } = await loadAssetDefs();
const state = createState(room, propDefs);
const keyboard = createKeyboard();
// ?view=topdown shows the original straight-down camera for comparison.
const view = new URLSearchParams(location.search).get("view") || "tilted";
const debug = new URLSearchParams(location.search).get("debug") === "1"; // ?debug=1 shows footprints
const renderer = createRenderer(canvas, room, { view, propDefs, terrainDef, atlasUrl, debug, sheet, characters });
const clock = createAccumulator({ dt: 1 / 60, maxFrame: 0.25 });

// Music: browsers only allow audio after a key press or click, so it starts then.
const music = createMusic({ tracks: musicTracks });
const zones = createZoneTracker({ defaultTrack: room.music || null, zones: room.musicZones || [] });
const musicOn = musicTracks.length > 0;
if (musicOn && room.music) music.play(room.music);
const hint = document.getElementById("hint");
// Fullscreen keeps the 16:9 stage (the renderer re-fits on the resize event); the rest letterboxes.
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
}
const hintText = () => `WASD / arrows: move \u00b7 M: music ${music.muted ? "off" : "on"} \u00b7 F: fullscreen`;
const unlockAudio = () => {
  music.unlock();
  window.removeEventListener("keydown", unlockAudio);
  window.removeEventListener("pointerdown", unlockAudio);
};
window.addEventListener("keydown", unlockAudio);
window.addEventListener("pointerdown", unlockAudio);
window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (e.code === "KeyM") { music.toggleMute(); hint.textContent = hintText(); }
  if (e.code === "KeyF") toggleFullscreen();
});
document.addEventListener("visibilitychange", () => music.setHidden(document.hidden));
hint.textContent = hintText();

let last = performance.now();
function frame(now) {
  const frameSeconds = (now - last) / 1000;
  last = now;

  // Sample input once per frame; the same intent feeds every tick this frame.
  const intent = keyboard.getIntent();
  const alpha = clock.advance(frameSeconds, (dt) => step(state, intent, dt));

  if (musicOn) { const track = zones.update(state.player.x, state.player.y); if (track) music.play(track); }
  music.update(frameSeconds);
  renderer.draw(snapshot(state), alpha, frameSeconds);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Handy for debugging in the console; not used by the game itself.
window.__jack = { state };
