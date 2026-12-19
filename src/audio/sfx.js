// Short UI sound effects (dialogue open / close). Presentation only: no sim, no Three.js.
// It is deliberately small and does not replace music.js: mute state is read from the music
// player (`isMuted`), so the existing M key / Options toggle silences these too.
// - Every sound is created and preloaded up front, so the first play has no load delay.
// - One voice per group (default group: all sounds share one): starting a sound stops whichever
//   one of its group is still playing, so rapid open/close transitions never stack or overlap.
// `audioFactory` is injectable so this runs in Node with fakes.

// open / close / advance / choice sounds. Open and close share one voice (so they never overlap); the small
// UI ticks have their own voices, so a blip never cuts a chime off.
export const DIALOGUE_SFX = {
  open: "dialogue-open.wav",
  close: "dialogue-close.wav",
  advance: { file: "dialogue-advance.wav", group: "tick" },
  move: { file: "dialogue-move.wav", group: "move" },
  select: { file: "dialogue-select.wav", group: "tick" },
  // title / pause menus: a light tick when the highlight moves, a fuller click when a button is pressed
  menumove: { file: "menu-move.wav", group: "move" },
  menuselect: { file: "menu-select.wav", group: "menuselect" },
  campaignstart: { file: "campaign-start.wav", group: "campaignstart" } // Continue / Test Campaign: the "off we go" whoosh
};
// Combat sounds: the swing whoosh and the hit splash sit in separate voice groups, so a hit landing
// 0.1 s into a swing does not cut the whoosh off.
export const COMBAT_SFX = { swing: { file: "beer-swing.wav", group: "swing" }, hit: { file: "beer-hit.wav", group: "hit" } };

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
  const clips = new Map(), groups = new Map(); // groups: name -> clip name
  const playingIn = new Map();
  let vol = Math.min(1, Math.max(0, volume));
  for (const [name, def] of Object.entries(sounds)) {
    const file = typeof def === "string" ? def : def.file;
    groups.set(name, typeof def === "string" ? "default" : def.group || "default");
    const a = audioFactory(`${baseUrl}/${file}`);
    a.preload = "auto";
    a.volume = vol;
    if (typeof a.load === "function") a.load();
    clips.set(name, a);
  }

  const api = {
    // Returns true if the sound was started.
    play(name) {
      const a = clips.get(name);
      if (!a || isMuted() || isHidden()) return false;
      const g = groups.get(name), prev = playingIn.get(g);
      if (prev && prev !== a) { prev.pause(); prev.currentTime = 0; }
      a.pause(); a.currentTime = 0; a.volume = vol;
      playingIn.set(g, a);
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
