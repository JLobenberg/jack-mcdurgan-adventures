// Background music. Lives outside the sim (audio is presentation) and has no Three.js.
// Browsers refuse to start audio before the player presses a key or clicks, so play()
// before that is remembered and starts at the first gesture (unlock()).
// Fades are driven by update(dtSeconds) from the game loop, so there are no timers.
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

  const shouldRun = () => unlocked && !muted && !hiddenPaused;

  function applyVolume(t) { t.audio.volume = clamp01(t.gain * t.volume); }

  function start(id) {
    const def = byId.get(id);
    if (!def) throw new Error(`unknown music track "${id}"`);
    const audio = audioFactory(`${baseUrl}/${def.file}`);
    audio.loop = def.loop !== false;
    const t = { id, audio, gain: 0, target: 1, volume: def.volume ?? 0.6 };
    applyVolume(t);
    if (current) { current.target = 0; fading.push(current); }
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
      if (current && current.id === id) return;
      if (!byId.has(id)) throw new Error(`unknown music track "${id}"`);
      if (!unlocked) { pendingId = id; return; }
      start(id);
    },
    // Call from a real user gesture (keydown / pointerdown).
    unlock() {
      unlocked = true;
      if (pendingId) { const id = pendingId; pendingId = null; start(id); }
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
      const step = dt / fadeSeconds;
      for (const t of [current, ...fading]) {
        if (!t) continue;
        t.gain = t.gain < t.target ? Math.min(t.target, t.gain + step) : Math.max(t.target, t.gain - step);
        applyVolume(t);
      }
      for (let i = fading.length - 1; i >= 0; i--) {
        if (fading[i].gain <= 0) { fading[i].audio.pause(); fading.splice(i, 1); }
      }
    },
    get muted() { return muted; },
    get currentId() { return current ? current.id : null; },
    get pendingId() { return pendingId; }
  };
  return api;
}
