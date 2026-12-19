// Background music. Lives outside the sim (audio is presentation) and has no Three.js.
// Browsers refuse to start audio before the player presses a key or clicks, so play()
// before that is remembered and starts at the first gesture (unlock()).
// Fades are driven by update(dtSeconds) from the game loop, so there are no timers.
// Two ways to ask for music: play(id) loops one track; playlist([ids]) alternates through the
// tracks forever, starting the next one under the tail of the previous so they overlap and
// blend (an "equal-power" crossfade: the volume curves are quarter sine waves, so the
// combined loudness stays level instead of dipping in the middle).
// `audioFactory` and `storage` are injectable so this is testable in Node with fakes.

const MUTE_KEY = "jack-mcdurgan.musicMuted";

function browserStorage() {
  try { return window.localStorage; } catch { return null; } // blocked in some privacy modes
}
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

export function createMusic({
  tracks = [],
  baseUrl = "./assets/audio/music",
  audioFactory = (url) => new Audio(url),
  storage = browserStorage(),
  fadeSeconds = 1.5
} = {}) {
  const byId = new Map(tracks.map((t) => [t.id, t]));
  let unlocked = false;
  let pendingId = null;
  let hiddenPaused = false; // tab hidden
  let muted = storage ? storage.getItem(MUTE_KEY) === "1" : false;
  let current = null;       // { id, audio, gain, target, volume }
  const fading = [];        // outgoing tracks
  let list = null;          // playlist ids (alternating), or null for single-track mode
  let listIndex = 0;
  let pendingList = null;   // playlist asked for before the first gesture
  let crossfade = 6;        // seconds of overlap between playlist tracks

  const shouldRun = () => unlocked && !muted && !hiddenPaused;

  // gain 0..1 is linear in time; the audible volume follows a quarter sine so two overlapping
// tracks (one rising, one falling) always add up to about the same loudness.
function applyVolume(t) { t.audio.volume = clamp01(Math.sin(t.gain * Math.PI / 2) * t.volume); }

  function start(id, fade = fadeSeconds, loopIt = true) {
    const def = byId.get(id);
    if (!def) throw new Error(`unknown music track "${id}"`);
    const audio = audioFactory(`${baseUrl}/${def.file}`);
    audio.loop = loopIt && def.loop !== false;
    const t = { id, audio, gain: 0, target: 1, volume: def.volume ?? 0.6, fade, queued: false };
    applyVolume(t);
    if (current) { current.target = 0; current.fade = fade; fading.push(current); }
    current = t;
    if (shouldRun()) run(t);
  }

  function run(t) {
    const p = t.audio.play();
    if (p && p.catch) p.catch(() => { unlocked = false; }); // blocked: wait for the next gesture
  }

  const api = {
    // Ask for a track. Safe to call before the player has interacted.
    play(id) {
      list = null; pendingList = null;
      if (current && current.id === id) return;
      if (!byId.has(id)) throw new Error(`unknown music track "${id}"`);
      if (!unlocked) { pendingId = id; return; }
      start(id);
    },
    // Alternate through these tracks forever, overlapping each hand-over by `crossfadeSeconds`.
    playlist(ids, { crossfadeSeconds = 6 } = {}) {
      for (const id of ids) if (!byId.has(id)) throw new Error(`unknown music track "${id}"`);
      if (!ids.length) return;
      crossfade = crossfadeSeconds;
      if (ids.length === 1) { api.play(ids[0]); return; } // nothing to alternate with
      list = [...ids]; listIndex = 0;
      if (!unlocked) { pendingList = list; return; }
      start(list[0], fadeSeconds, false);
    },
    // Call from a real user gesture (keydown / pointerdown).
    unlock() {
      unlocked = true;
      if (pendingList) { pendingList = null; start(list[0], fadeSeconds, false); }
      else if (pendingId) { const id = pendingId; pendingId = null; start(id); }
      else if (current && shouldRun()) run(current);
    },
    setMuted(value) {
      muted = !!value;
      if (storage) storage.setItem(MUTE_KEY, muted ? "1" : "0");
      for (const t of [current, ...fading]) {
        if (!t) continue;
        if (muted) t.audio.pause(); else if (shouldRun()) run(t);
      }
    },
    toggleMute() { api.setMuted(!muted); return muted; },
    // Pause while the tab is hidden; resume when it returns.
    setHidden(hidden) {
      hiddenPaused = !!hidden;
      for (const t of [current, ...fading]) {
        if (!t) continue;
        if (hiddenPaused) t.audio.pause(); else if (shouldRun()) run(t);
      }
    },
    // Advance fades. Call every frame with real elapsed seconds.
    update(dt) {
      for (const t of [current, ...fading]) {
        if (!t) continue;
        const step = dt / (t.fade || fadeSeconds);
        t.gain = t.gain < t.target ? Math.min(t.target, t.gain + step) : Math.max(t.target, t.gain - step);
        applyVolume(t);
      }
      // Playlist: when the current track is within `crossfade` seconds of its end (or has ended),
      // bring in the next one so the two overlap.
      if (list && current && !current.queued && shouldRun()) {
        const a = current.audio;
        const known = Number.isFinite(a.duration) && a.duration > 0;
        const overlap = known ? Math.min(crossfade, a.duration / 3) : crossfade; // short tracks: never overlap more than a third
        if (a.ended || (known && a.duration - a.currentTime <= overlap)) {
          current.queued = true;
          listIndex = (listIndex + 1) % list.length;
          start(list[listIndex], a.ended ? 1 : overlap, false);
        }
      }
      for (let i = fading.length - 1; i >= 0; i--) {
        if (fading[i].gain <= 0) { fading[i].audio.pause(); fading.splice(i, 1); }
      }
    },
    get muted() { return muted; },
    get currentId() { return current ? current.id : null; },
    get isPlaylist() { return list !== null; },
    get pendingId() { return pendingId; }
  };
  return api;
}
