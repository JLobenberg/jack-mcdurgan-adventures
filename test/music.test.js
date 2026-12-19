// Music player logic with a fake audio element (no browser, no sound).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createMusic } from "../src/audio/music.js";
import room from "../src/data/room01.js";

const TRACKS = [
  { id: "a", file: "a.mp3", volume: 0.5, loop: true },
  { id: "b", file: "b.mp3", volume: 1, loop: false }
];
function setup({ muted = false } = {}) {
  const made = [];
  const store = new Map(muted ? [["jack-mcdurgan.musicMuted", "1"]] : []);
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const audioFactory = (url) => {
    const a = { url, volume: 1, loop: false, paused: true,
      play() { a.paused = false; return Promise.resolve(); }, pause() { a.paused = true; } };
    made.push(a); return a;
  };
  return { made, store, music: createMusic({ tracks: TRACKS, audioFactory, storage, fadeSeconds: 1 }) };
}

test("nothing plays before the first user gesture; unlock() starts the requested track", () => {
  const { music, made } = setup();
  music.play("a");
  assert.equal(made.length, 0, "no audio element created yet");
  assert.equal(music.pendingId, "a");
  music.unlock();
  assert.equal(made.length, 1);
  assert.equal(made[0].paused, false);
  assert.equal(made[0].loop, true);
  assert.equal(made[0].url, "./assets/audio/music/a.mp3");
  assert.equal(music.currentId, "a");
});

test("tracks fade in to their configured volume", () => {
  const { music, made } = setup();
  music.play("a"); music.unlock();
  assert.equal(made[0].volume, 0);
  music.update(0.5);
  assert.ok(Math.abs(made[0].volume - 0.25) < 1e-9, "half-way through the fade, half of 0.5");
  music.update(5);
  assert.equal(made[0].volume, 0.5);
});

test("switching tracks crossfades and stops the old one", () => {
  const { music, made } = setup();
  music.play("a"); music.unlock(); music.update(2);
  music.play("b");
  assert.equal(made.length, 2);
  music.update(0.5);
  assert.ok(made[0].volume < 0.5 && made[1].volume > 0, "old fading out, new fading in");
  music.update(2);
  assert.equal(made[0].paused, true, "old track stopped after its fade");
  assert.equal(made[1].paused, false);
  music.play("b"); // same track again: no restart
  assert.equal(made.length, 2);
});

test("mute pauses, unmute resumes, and the choice is remembered", () => {
  const { music, made, store } = setup();
  music.play("a"); music.unlock();
  assert.equal(music.toggleMute(), true);
  assert.equal(made[0].paused, true);
  assert.equal(store.get("jack-mcdurgan.musicMuted"), "1");
  assert.equal(music.toggleMute(), false);
  assert.equal(made[0].paused, false);
  // a fresh player starts muted if it was left muted
  const again = setup({ muted: true });
  again.music.play("a"); again.music.unlock();
  assert.equal(again.made[0].paused, true, "created but not playing while muted");
});

test("hiding the tab pauses music and showing it resumes", () => {
  const { music, made } = setup();
  music.play("a"); music.unlock();
  music.setHidden(true);
  assert.equal(made[0].paused, true);
  music.setHidden(false);
  assert.equal(made[0].paused, false);
});

test("a blocked play() waits for the next gesture instead of failing", async () => {
  const made = [];
  const audioFactory = (url) => { const a = { url, volume: 1, paused: true, play: () => Promise.reject(new Error("NotAllowedError")), pause() {} }; made.push(a); return a; };
  const music = createMusic({ tracks: TRACKS, audioFactory, storage: null });
  music.play("a"); music.unlock();
  await Promise.resolve(); await Promise.resolve();
  assert.doesNotThrow(() => music.unlock()); // the next gesture just retries
});

test("unknown track ids are rejected clearly", () => {
  const { music } = setup();
  assert.throws(() => music.play("nope"), /unknown music track "nope"/);
});

test("the starter room's music id exists in the music manifest", () => {
  const m = JSON.parse(readFileSync("assets/audio/music/manifest.json", "utf8"));
  assert.ok(m.tracks.some((t) => t.id === room.music), `room.music "${room.music}" not in manifest`);
});
