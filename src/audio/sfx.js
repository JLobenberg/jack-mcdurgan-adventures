// Short UI sound effects (dialogue open / close). Presentation only: no sim, no Three.js.
// It is deliberately small and does not replace music.js: mute state is read from the music
// player (`isMuted`), so the existing M key / Options toggle silences these too.
// - Every sound is created and preloaded up front, so the first play has no load delay.
// - One voice at a time: starting a sound stops whichever one is still playing, so rapid
//   open/close transitions never stack or overlap.
// `audioFactory` is injectable so this runs in Node with fakes.

export const DIALOGUE_SFX = { open: "dialogue-open.wav", close: "dialogue-close.wav" };

// Edge detector for the dialogue box: which sound (if any) goes with this frame's state change.
export function dialogueSound(wasOpen, isOpen) {
  if (isOpen === wasOpen) return null;
  return isOpen ? "open" : "close";
}

export function createSfx({
  sounds = DIALOGUE_SFX,
  baseUrl = "./assets/audio/sfx",
  volume = 0.4,
  isMuted = () => false,
  isHidden = () => false,
  audioFactory = (url) => new Audio(url)
} = {}) {
  const clips = new Map();
  let vol = Math.min(1, Math.max(0, volume));
  for (const [name, file] of Object.entries(sounds)) {
    const a = audioFactory(`${baseUrl}/${file}`);
    a.preload = "auto";
    a.volume = vol;
    if (typeof a.load === "function") a.load();
    clips.set(name, a);
  }
  let playing = null;

  const api = {
    // Returns true if the sound was started.
    play(name) {
      const a = clips.get(name);
      if (!a || isMuted() || isHidden()) return false;
      if (playing && playing !== a) { playing.pause(); playing.currentTime = 0; }
      a.pause(); a.currentTime = 0; a.volume = vol;
      playing = a;
      const p = a.play();
      if (p && p.catch) p.catch(() => {}); // blocked before the first gesture: skip silently
      return true;
    },
    setVolume(v) { vol = Math.min(1, Math.max(0, v)); for (const a of clips.values()) a.volume = vol; },
    get volume() { return vol; },
    has: (name) => clips.has(name)
  };
  return api;
}
