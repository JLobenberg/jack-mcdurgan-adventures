// Wires input -> sim -> render. The only file that imports all three layers.
import room from "./data/room01.js";
import { createState, step, snapshot, createAccumulator } from "./sim/index.js";
import { createKeyboard } from "./input/keyboard.js";
import { createRenderer } from "./render/renderer.js";
import { loadAssetDefs } from "./loader.js";
import { createMusic } from "./audio/music.js";
import { createZoneTracker } from "./audio/zones.js";
import { createDialogue } from "./dialogue/dialogue.js";
import { createHud } from "./ui/hud.js";
import { createDialogueView } from "./ui/dialogueView.js";
import { createTitleMenu } from "./ui/titleMenu.js";
import { createTitleView } from "./ui/titleView.js";
import { skinVars, isSkinned, textBox } from "./ui/skin.js";
import { paginate } from "./ui/paginate.js";
import { findInteractable, inZone, setGateOpen } from "./sim/index.js";
import { createStory } from "./story/story.js";
import { createSaveStore, makeSave, sanitizeSave } from "./save/save.js";
import { restoreState } from "./sim/index.js";
import { PLAYER_MAX_HP } from "./sim/index.js";
import { createJournal } from "./ui/journal.js";

const canvas = document.getElementById("game");
// Asset manifests give prop footprints (collision) and tile layouts (rendering).
const { propDefs, terrainDef, atlasUrl, musicTracks, sheet, characters, conversations, uiManifest, quests } = await loadAssetDefs();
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
const playlistMode = musicOn && Array.isArray(room.musicPlaylist) && room.musicPlaylist.length > 0;
if (playlistMode) music.playlist(room.musicPlaylist, { crossfadeSeconds: room.musicCrossfade });
else if (musicOn && room.music) music.play(room.music);
const hint = document.getElementById("hint");
// Fullscreen keeps the 16:9 stage (the renderer re-fits on the resize event); the rest letterboxes.
function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
}
// On-screen fullscreen button (also F). Hidden where the browser has no fullscreen API (e.g. iPhone Safari).
const fsButton = document.getElementById("fs");
if (!document.documentElement.requestFullscreen) fsButton.style.display = "none";
fsButton.addEventListener("click", () => { toggleFullscreen(); fsButton.blur(); }); // blur: Space/Enter must not re-click it
document.addEventListener("fullscreenchange", () => { fsButton.title = document.fullscreenElement ? "Exit fullscreen (F)" : "Fullscreen (F)"; });
const hintText = () => `WASD / arrows: move \u00b7 E: talk/inspect \u00b7 J: swing \u00b7 C: tankard \u00b7 Q: journal \u00b7 M: music ${music.muted ? "off" : "on"} \u00b7 F: fullscreen`;
const unlockAudio = () => {
  music.unlock();
  window.removeEventListener("keydown", unlockAudio);
  window.removeEventListener("pointerdown", unlockAudio);
};
window.addEventListener("keydown", unlockAudio);
window.addEventListener("pointerdown", unlockAudio);
// Dialogue: E / Space / Enter talks to the NPC you are facing, then skips / advances.
const stageEl = document.getElementById("stage");
// Dialogue UI art (assets/ui/dialogue-ui.json, drawn by the art side). Without it the plain built-in box is used.
const skin = skinVars(uiManifest, (file) => new URL(`./assets/ui/${file}`, document.baseURI).href);
let measure = null, paginateText = null, nameWidth = 0;
if (isSkinned(skin)) {
  for (const [k, v] of Object.entries(skin)) stageEl.style.setProperty(k, v);
  stageEl.classList.add("skinned");
  const px = uiManifest.recommendedFont?.sizePx || 8;
  try { await document.fonts.load(`${px}px "Pixelify Sans"`); } catch { /* falls back to monospace */ }
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = `${px}px "Pixelify Sans", monospace`;
  measure = (str) => ctx.measureText(str).width;
  const box = textBox(uiManifest);
  paginateText = (text) => paginate(text, measure, box.width - 2, box.maxLines); // 2 px safety margin
  nameWidth = uiManifest.nameplate ? uiManifest.nameplate.textRect[2] : 0;
}
// Long lines are split into pages here; the dialogue logic itself knows nothing about widths.
// Story flags (quest progress, discoveries) decide which lines play and are set when a conversation ends.
const story = createStory();
// Progress: restore the last save (if any), then keep saving as things change.
const saves = createSaveStore();
const newGame = new URLSearchParams(location.search).get("newgame") === "1";
if (newGame) saves.clear();
const loaded = newGame ? null : sanitizeSave(saves.read(), room, PLAYER_MAX_HP);
if (loaded) { story.load(loaded.story); restoreState(state, loaded); }
const dialogue = createDialogue({ conversations, paginate: paginateText, story });
const journal = createJournal(stageEl, quests, story);
const dialogueView = createDialogueView(stageEl, { measure, nameWidth, optionPad: 14 + 8 + 2 + 6 });
const hud = createHud(stageEl);
let talkingTo = null; // the NPC whose conversation is open
function interact() {
  if (dialogue.isOpen) {
    if (dialogue.advance() === "closed" && talkingTo) { renderer.setNpcFacing(talkingTo.id, null); talkingTo = null; }
    return;
  }
  if (state.player.defeated) return;
  const hit = findInteractable(state);
  if (!hit || !hit.target.dialogue) return;
  if (!dialogue.open(hit.target.dialogue, hit.target.name || "")) return;
  if (hit.kind === "npc") { // the NPC turns to look at Jack
    talkingTo = hit.npc;
    const p = state.player;
    renderer.setNpcFacing(hit.npc.id, { x: p.x - hit.npc.x, y: p.y - hit.npc.y });
  }
}
// "E: ..." label for whatever is in reach.
const promptFor = (hit) => (hit && hit.target.dialogue ? (hit.kind === "npc" ? `E: talk to ${hit.target.name}` : `E: ${hit.target.prompt || "inspect"}`) : null);
// Walk-in zones (the road north) start a conversation once per visit.
const inside = new Set();
function checkZones() {
  for (const z of room.exits || []) {
    const now = inZone(state.player, z);
    if (now && !inside.has(z.id) && !dialogue.isOpen && !state.player.defeated) { if (dialogue.open(z.dialogue)) inside.add(z.id); }
    else if (!now) inside.delete(z.id);
  }
}
// Title screen: shown on every visit except a forced new game (?newgame=1) or ?skiptitle=1.
// Until something is chosen the world is paused and nothing is saved (a stray close must not wipe a save).
let started = newGame || new URLSearchParams(location.search).get("skiptitle") === "1";
const titleMenu = createTitleMenu({ hasSave: !!loaded });
function titleAction(action) {
  if (action === "erase") { saves.clear(); window.removeEventListener("pagehide", saveNow); location.href = location.pathname + "?newgame=1"; }
  else if (action === "continue" || action === "new") { started = true; titleView.hide(); }
}
const titleView = createTitleView(stageEl, { onPick: (i) => titleAction(titleMenu.pick(i)) });
window.addEventListener("keydown", (e) => {
  if (started || e.repeat) return;
  if (e.code === "ArrowUp" || e.code === "KeyW") titleMenu.move(-1);
  else if (e.code === "ArrowDown" || e.code === "KeyS") titleMenu.move(1);
  else if (e.code === "Escape" || e.code === "Backspace") titleMenu.back();
  else if (e.code === "KeyE" || e.code === "Space" || e.code === "Enter") titleAction(titleMenu.pick());
  else return;
  e.titleHandled = true; // the game keys below must not also act on this press
  e.preventDefault();
});
window.addEventListener("keydown", (e) => {
  if (!started || e.titleHandled) return;
  if (e.repeat) return;
  if (dialogue.choosing) { // a choice menu is showing: arrows / W S move, 1-4 pick, E / Space / Enter confirm
    if (e.code === "ArrowUp" || e.code === "KeyW") { e.preventDefault(); dialogue.moveChoice(-1); return; }
    if (e.code === "ArrowDown" || e.code === "KeyS") { e.preventDefault(); dialogue.moveChoice(1); return; }
    const digit = /^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if (digit) { if (dialogue.chooseIndex(Number(digit[1]) - 1) === "closed" && talkingTo) { renderer.setNpcFacing(talkingTo.id, null); talkingTo = null; } return; }
  }
  if (e.code === "KeyE" || e.code === "Space" || e.code === "Enter") { e.preventDefault(); interact(); }
  if (e.code === "KeyC" && !dialogue.isOpen && !state.player.defeated && conversations["tankard-check"]) dialogue.open("tankard-check");
  if (e.code === "KeyQ") journal.toggle();
  if (e.code === "KeyM") { music.toggleMute(); hint.textContent = hintText(); }
  if (e.code === "KeyF") toggleFullscreen();
});
document.addEventListener("visibilitychange", () => music.setHidden(document.hidden));
hint.textContent = hintText();

// Autosave: right after the story changes (a conversation ended), and every few seconds for
// position and health; also when the tab is hidden or closed. Writes only if something changed.
let lastStoryVersion = story.version, sinceSave = 0;
function saveNow() { if (started) saves.write(makeSave(state, story)); }
function autosave(dt) {
  sinceSave += dt;
  if (story.version !== lastStoryVersion || sinceSave >= 5) { lastStoryVersion = story.version; sinceSave = 0; saveNow(); }
}
window.addEventListener("pagehide", saveNow);
document.addEventListener("visibilitychange", () => { if (document.hidden) saveNow(); });
// New game: N twice (within 3 s) while the journal is open.
let newGameArmed = 0;
window.addEventListener("keydown", (e) => {
  if (e.code !== "KeyN" || e.repeat || !journal.open) return;
  const now = performance.now();
  if (now - newGameArmed < 3000) { saves.clear(); window.removeEventListener("pagehide", saveNow); location.href = location.pathname + "?newgame=1"; return; }
  newGameArmed = now; journal.note("Press N again to erase progress and start over");
});
if (loaded && started) { hint.textContent = "Progress restored"; setTimeout(() => { hint.textContent = hintText(); }, 3500); }

let last = performance.now();
function frame(now) {
  const frameSeconds = (now - last) / 1000;
  last = now;

  // Sample input once per frame; the same intent feeds every tick this frame.
  // While a conversation is open Jack stands still (the sim just receives "no movement").
  const held = keyboard.getIntent(); // always sampled, so taps made on the title screen don't linger
  const paused = dialogue.isOpen || !started;
  const intent = paused ? { moveX: 0, moveY: 0, attack: false } : held;
  const alpha = clock.advance(paused ? 0 : frameSeconds, (dt) => step(state, intent, dt));

  if (musicOn && !playlistMode) { const track = zones.update(state.player.x, state.player.y); if (track) music.play(track); }
  dialogue.update(frameSeconds);
  // Story effects drive the world: gates open when their flag is set.
  for (const g of room.gates || []) if (g.openWhen) setGateOpen(state, g.id, !!story.get(g.openWhen));
  if (started) checkZones();
  journal.update();
  if (started) autosave(frameSeconds); else titleView.show(titleMenu.view());
  const near = dialogue.isOpen ? null : findInteractable(state);
  dialogueView.render(dialogue.view(), promptFor(near));
  music.update(frameSeconds);
  const snap = snapshot(state);
  hud.render(snap.player);
  renderer.draw(snap, alpha, frameSeconds);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Handy for debugging in the console; not used by the game itself.
window.__jack = { state, story };
