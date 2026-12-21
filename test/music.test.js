import { companyRooms } from "../src/data/company.js";
// Music player logic with a fake audio element (no browser, no sound).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createDungeonPlayer, createMusic, startRegionMusic } from "../src/audio/music.js";
import { ROOMS } from "../src/data/rooms.js";
import { TITLE_MUSIC, PUB_MUSIC, openingMusic } from "../src/data/music.js";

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
  assert.ok(Math.abs(made[0].volume - 0.5 * Math.sin(Math.PI / 4)) < 1e-9, "half-way: equal-power curve, sin(45deg) of 0.5");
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

// ---- playlist: alternate tracks with a fade-out, a short silence and a fade-in between them
function listSetup(duration = 100) {
  const made = [];
  const audioFactory = (url) => {
    const a = { url, volume: 1, loop: false, paused: true, currentTime: 0, duration, ended: false,
      play() { a.paused = false; return Promise.resolve(); }, pause() { a.paused = true; } };
    made.push(a); return a;
  };
  const music = createMusic({ tracks: [{ id: "a", file: "a.mp3", volume: 1 }, { id: "b", file: "b.mp3", volume: 1 }], audioFactory, storage: null, fadeSeconds: 1 });
  const tick = (secs) => { for (let i = 0; i < secs * 10; i++) { for (const a of made) if (!a.paused) a.currentTime = Math.min(a.duration, a.currentTime + 0.1); music.update(0.1); } };
  return { made, music, tick };
}

test("playlist: the track fades out near its end, there is a silent gap, then the next fades in", () => {
  const { made, music, tick } = listSetup(100);
  music.playlist(["a", "b"], { fadeOutSeconds: 4, gapSeconds: 2, fadeInSeconds: 3 });
  music.unlock();
  assert.equal(made[0].loop, false, "playlist tracks do not loop");
  tick(50);
  assert.ok(made[0].volume > 0.95, "full volume mid-track");
  tick(47);                                  // 97 s: inside the last 4 s -> fading out
  assert.equal(made.length, 1, "next track not started yet");
  const mid = made[0].volume;
  assert.ok(mid < 0.95 && mid > 0, `fading out (${mid.toFixed(2)})`);
  tick(2);                                   // 99 s: three quarters through the fade
  assert.equal(made.length, 1);
  assert.ok(made[0].volume < 0.45, `nearly gone (${made[0].volume.toFixed(2)})`);
  tick(1.5);                                 // 100.5 s: the fade is over, the 2 s gap has begun
  assert.equal(made.length, 1, "silent gap, nothing new yet");
  assert.ok(made[0].volume < 0.05);
  tick(1);                                   // 101.5 s: still in the gap
  assert.equal(made.length, 1);
  tick(1);                                   // 102.5 s: gap over
  assert.equal(made.length, 2);
  assert.equal(music.currentId, "b");
  assert.ok(made[1].volume < 0.3, "b starts quiet and fades in");
  assert.ok(made[0].volume < 0.05, "a was already silent");
  tick(1.5); const half = made[1].volume;
  tick(4);
  assert.ok(half > 0.05 && half < made[1].volume, "b rises");
  assert.ok(made[1].volume > 0.95, "b is at full volume after the fade-in");
  assert.equal(made[0].paused, true, "a stopped");
});

test("playlist: the two tracks never play loudly at the same time", () => {
  const { made, music, tick } = listSetup(40);
  music.playlist(["a", "b"]);
  music.unlock();
  let worst = 0;
  for (let i = 0; i < 2500; i++) { tick(0.1); const loud = made.filter((a) => !a.paused && a.volume > 0.05).length; worst = Math.max(worst, loud); }
  assert.equal(worst, 1);
  assert.ok(made.length >= 5);
});

test("playlist alternates a, b, a, b ... forever", () => {
  const { made, music, tick } = listSetup(30);
  music.playlist(["a", "b"]);
  music.unlock();
  tick(250);
  const order = made.map((a) => a.url.split("/").pop());
  assert.deepEqual(order.slice(0, 5), ["a.mp3", "b.mp3", "a.mp3", "b.mp3", "a.mp3"]);
});

test("playlist: a track that ends before its duration was known still hands over", () => {
  const { made, music, tick } = listSetup(NaN);
  music.playlist(["a", "b"]);
  music.unlock();
  tick(1);
  made[0].ended = true;
  tick(1);
  assert.equal(music.currentId, "a", "waits out the gap first");
  tick(2);
  assert.equal(music.currentId, "b");
});

test("playlist ids are validated; one id just loops; play() leaves playlist mode", () => {
  const { music, made } = listSetup();
  assert.throws(() => music.playlist(["a", "zzz"]), /unknown music track "zzz"/);
  music.playlist(["a"]); music.unlock();
  assert.equal(made[0].loop, true);
  assert.equal(music.isPlaylist, false);
  music.playlist(["a", "b"]);
  assert.equal(music.isPlaylist, true);
  music.play("b");
  assert.equal(music.isPlaylist, false);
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

test("regional rotations avoid adjacent takes and reserve the title and tavern themes", () => {
  const { tracks } = JSON.parse(readFileSync("assets/audio/music/manifest.json", "utf8"));
  const theme = tracks.find(t => t.id === TITLE_MUSIC);
  assert.equal(theme.file, "quiet-morning-in-schnitzlefritz.mp3");
  assert.equal(theme.loop, true);
  assert.ok(tracks.some(t => t.id === PUB_MUSIC));
  assert.notEqual(PUB_MUSIC, TITLE_MUSIC);
  assert.notEqual(PUB_MUSIC, companyRooms.dry_arrival.musicPlaylist[0]);
  const used = new Set();
  const song = id => id.replace(/-take-\d+$/, "");
  for (const { indoor, musicPlaylist: ids } of Object.values({...ROOMS,...companyRooms})) {
    if (indoor === "tap") {
      assert.deepEqual(ids, [PUB_MUSIC]);
      used.add(PUB_MUSIC);
      continue;
    }
    assert.ok(ids.every(id => song(id) !== song(PUB_MUSIC)));
    assert.ok(ids.length >= 2);
    assert.equal(new Set(ids).size, ids.length);
    for (const [i, id] of ids.entries()) {
      assert.notEqual(id, TITLE_MUSIC);
      assert.notEqual(song(id), song(ids[(i + 1) % ids.length]));
      used.add(id);
    }
  }
  assert.deepEqual(used, new Set(tracks.filter(t => t !== theme && t.id !== "mr-farty-pants-magnificent-entrance-take-1").map(t => t.id)));
});

test("starting gameplay before the audio gesture discards the pending title loop", () => {
  const { music, made } = listSetup();
  music.play("a");
  music.playlist(["b", "a"]);
  music.unlock();
  music.unlock();
  assert.equal(music.currentId, "b");
  assert.equal(made.length, 1);
  assert.equal(made[0].loop, false);
});

test("controller input and mute toggles cannot restart an ended track in the silent gap", () => {
  const { music, made, tick } = listSetup(NaN);
  music.playlist(["a", "b"]);
  music.unlock();
  tick(2);
  made[0].ended = true;
  made[0].play = () => assert.fail("replayed the previous track");
  music.unlock();
  tick(0.1);
  music.unlock();
  music.setMuted(true);
  music.setMuted(false);
  tick(1.9);
  assert.equal(made.length, 1);
  tick(0.2);
  assert.equal(music.currentId, "b");
});

test("an opening reload resumes the song until it finishes in full", () => {
  const { made, music, tick } = listSetup(40);
  music.playlist(["a", "b"], { intro: "b", offset: 12, gapSeconds: 2 });
  assert.equal(music.introTime, 12);
  music.unlock();
  assert.equal(music.currentId, "b");
  assert.equal(made[0].loop, false);
  tick(27);
  assert.equal(made[0].volume, 1);
  assert.ok(music.introTime > 38);
  made[0].ended = true;
  tick(1);
  assert.equal(made.length, 1);
  assert.equal(music.introTime, null);
  tick(1.5);
  assert.equal(music.currentId, "a");
  assert.equal(made.length, 2);
});

test("travel starts each room's first song without waiting for another input", () => {
  const { tracks } = JSON.parse(readFileSync("assets/audio/music/manifest.json", "utf8"));
  for (const room of Object.values({ ...ROOMS, ...companyRooms })) {
    let plays = 0;
    const music = createMusic({ tracks, storage: null, audioFactory: () => ({
      paused: true,
      play() { this.paused = false; plays++; return Promise.resolve(); }
    }) });
    startRegionMusic(music, room);
    assert.equal(music.currentId, room.musicPlaylist[0], room.id);
    assert.equal(plays, 1);
    music.unlock();
    assert.equal(plays, 1);
  }
});

test("a failed regional track gives way to the next song after the gap", () => {
  const { made, music, tick } = listSetup(40);
  startRegionMusic(music, { musicPlaylist: ["a", "b"], musicGap: 1 });
  made[0].error = { code: 4 };
  tick(1.3);
  assert.equal(music.currentId, "b");
});

test("taverns loop the opening song while the opening itself plays once", () => {
  const { tracks } = JSON.parse(readFileSync("assets/audio/music/manifest.json", "utf8"));
  const made = [];
  const music = createMusic({ tracks, storage: null, audioFactory(url) {
    const audio = { url, play() {}, pause() {} };
    made.push(audio);
    return audio;
  } });
  startRegionMusic(music, companyRooms.dry_arrival, { intro: PUB_MUSIC });
  assert.equal(made[0].loop, false);
  startRegionMusic(music, companyRooms.dry_village);
  startRegionMusic(music, companyRooms.dry_tap);
  assert.equal(music.currentId, PUB_MUSIC);
  assert.equal(made.at(-1).url, made[0].url);
  assert.equal(made.at(-1).loop, true);
  assert.equal(music.introTime, null);
  startRegionMusic(music, companyRooms.dry_village);
  assert.equal(music.currentId, companyRooms.dry_village.musicPlaylist[0]);
});

test("an old opening offset cannot leak into exploration, returns or pub visits", () => {
  const resume = { introTime: 17 };
  const arrival = companyRooms.dry_arrival;
  assert.deepEqual(openingMusic(arrival), { intro: PUB_MUSIC, offset: 0 });
  assert.deepEqual(openingMusic(arrival, {}, resume), { intro: PUB_MUSIC, offset: 17 });
  for (const room of Object.values({ ...ROOMS, ...companyRooms })) {
    assert.deepEqual(openingMusic(room, { co_pint: true }, resume), {});
    if (["wild_halls","wild_grove"].includes(room.id)) assert.deepEqual(openingMusic(room, {}, resume), {intro:PUB_MUSIC,offset:17});
    else if (room !== arrival) assert.deepEqual(openingMusic(room, {}, resume), {});
  }
});

test("the pub intro plays once through the fall and never enters the meadow rotation", () => {
  const { tracks } = JSON.parse(readFileSync("assets/audio/music/manifest.json", "utf8"));
  const made = [];
  const music = createMusic({ tracks, storage: null, audioFactory(url) {
    const audio = { url, play() {}, pause() {} };
    made.push(audio);
    return audio;
  } });
  const room = companyRooms.dry_arrival;
  startRegionMusic(music, room, openingMusic(room));
  assert.equal(music.currentId, PUB_MUSIC);
  assert.equal(made[0].loop, false);
  assert.deepEqual(openingMusic(room, { co_pint: true }), {});
  for (const id of [...room.musicPlaylist, room.musicPlaylist[0]]) {
    made.at(-1).ended = true;
    music.update(0.1);
    music.update(10);
    assert.equal(music.currentId, id);
    assert.notEqual(id, PUB_MUSIC);
  }
});

test("a scene can drop the score without restarting playback or changing mute preferences", () => {
  const { music, made, store } = setup();
  music.play("a");
  music.unlock();
  music.update(1, 0);
  assert.equal(made[0].volume, 0);
  assert.equal(made[0].paused, false);
  music.update(0.1, 0.5);
  assert.equal(made[0].volume, 0.25);
  music.update(0.1);
  assert.equal(made[0].volume, 0.5);
  assert.equal(made.length, 1);
  assert.equal(store.size, 0);
});

test("dungeon doors preserve the playing track and playlist position until exit", () => {
  const players = [];
  const enter = createDungeonPlayer(() => {
    const player = setup();
    players.push(player);
    return player.music;
  });
  const { music } = enter("lab", TRACKS);
  startRegionMusic(music, { musicPlaylist: ["a", "b"] });
  const { made } = players[0];
  made[0].ended = true;
  music.update(1);
  music.update(3);
  made[1].currentTime = 27;
  const next = enter("lab", TRACKS);
  assert.equal(next.continuing, true);
  assert.equal(next.music, music);
  assert.equal(next.music.currentId, "b");
  assert.equal(made[1].currentTime, 27);
  assert.equal(made[1].paused, false);
  assert.equal(enter("dry_root", TRACKS).continuing, false);
  assert.equal(made[1].paused, true);
  assert.equal(enter(null, TRACKS).music, null);
  assert.equal(players.length, 2);
});
