// Saving and loading progress. Everything the game needs to continue: story flags, Jack's
// position and health, and which enemies/dummies are already beaten. Stored as JSON in the
// browser's localStorage (injectable so it can be tested). Pure data in and out: nothing here
// touches the DOM or the sim, and anything read back is checked before it is trusted.
//
// What is NOT saved on purpose: living enemies' positions (they return to their posts), open
// dialogue, music position. Saving while Jack is defeated is skipped (he respawns anyway).

export const SAVE_KEY = "jack-mcdurgan.save.v1";
export const SAVE_VERSION = 1;
import { DRINKS } from "../data/items.js";
const DRINK_IDS = DRINKS.map((d) => d.id);
const FLAG_RE = /^[a-z][a-z0-9_]*$/;
const ID_RE = /^[a-z0-9][a-z0-9_-]*$/;

function browserStorage() {
  try { return window.localStorage; } catch { return null; } // blocked in some privacy modes
}

// Game state -> plain object (null if there is nothing worth saving right now).
export function makeSave(state, story, now = Date.now()) {
  if (state.player.defeated) return null;
  const p = state.player;
  return {
    v: SAVE_VERSION,
    room: state.room.id,
    savedAt: now,
    story: story.toJSON(),
    player: { x: +p.x.toFixed(3), y: +p.y.toFixed(3), hp: p.hp },
    loadout: { drink: p.loadout.drink, fill: p.loadout.fill },
    enemies: Object.fromEntries(state.enemies.map((e) => [e.id, e.hp])),
    targets: Object.fromEntries(state.targets.map((t) => [t.id, t.hp]))
  };
}

// Moving to another room: the story carries over, Jack arrives at `to` ({ room, x, y }) with his
// current health; enemies and dummies of the new room start fresh.
export function makeTransitionSave(state, story, to, now = Date.now()) {
  return {
    v: SAVE_VERSION, room: to.room, savedAt: now, story: story.toJSON(),
    player: { x: to.x, y: to.y, hp: Math.max(1, state.player.hp) },
    loadout: { drink: state.player.loadout.drink, fill: state.player.loadout.fill },
    enemies: {}, targets: {}
  };
}

const isNum = (v) => typeof v === "number" && Number.isFinite(v);

// Untrusted value -> a clean save for this room, or null. Never throws.
export function sanitizeSave(raw, room, maxHp) {
  try {
    if (!raw || typeof raw !== "object" || raw.v !== SAVE_VERSION || raw.room !== room.id) return null;
    const flags = {};
    for (const [k, v] of Object.entries((raw.story && raw.story.flags) || {})) {
      if (FLAG_RE.test(k) && (typeof v === "boolean" || (isNum(v) && Math.abs(v) < 1e6))) flags[k] = v;
    }
    const visits = {};
    for (const [k, v] of Object.entries((raw.story && raw.story.visits) || {})) {
      if (ID_RE.test(k) && Number.isInteger(v) && v >= 0 && v < 1e6) visits[k] = v;
    }
    const pl = raw.player || {};
    const b = room.bounds;
    if (!isNum(pl.x) || !isNum(pl.y) || pl.x < b.minX || pl.x > b.maxX || pl.y < b.minY || pl.y > b.maxY) return null;
    const hp = Number.isInteger(pl.hp) ? Math.min(maxHp, Math.max(1, pl.hp)) : maxHp;
    const hpMap = (m) => Object.fromEntries(Object.entries(m || {}).filter(([k, v]) => ID_RE.test(k) && Number.isInteger(v) && v >= 0 && v <= 99));
    const lo = raw.loadout && typeof raw.loadout === "object" ? raw.loadout : null;
    const loadout = lo && typeof lo.drink === "string" && DRINK_IDS.includes(lo.drink) && Number.isInteger(lo.fill) && lo.fill >= 0 && lo.fill <= 99
      ? { drink: lo.drink, fill: lo.fill } : null;
    return { story: { flags, visits }, player: { x: pl.x, y: pl.y, hp }, loadout, enemies: hpMap(raw.enemies), targets: hpMap(raw.targets) };
  } catch { return null; }
}

export function createSaveStore({ storage = browserStorage(), key = SAVE_KEY } = {}) {
  let lastWritten = null;
  return {
    get available() { return storage !== null; },
    // Returns the parsed JSON (still untrusted: pass it to sanitizeSave) or null.
    read() {
      if (!storage) return null;
      try {
        const text = storage.getItem(key);
        const parsed = text ? JSON.parse(text) : null;
        if (parsed && typeof parsed === "object") lastWritten = JSON.stringify({ ...parsed, savedAt: 0 }); // what is on disk now
        return parsed;
      } catch { return null; }
    },
    // Writes only when something besides the timestamp changed. Returns true if it wrote.
    write(save) {
      if (!storage || !save) return false;
      const body = JSON.stringify({ ...save, savedAt: 0 });
      if (body === lastWritten) return false;
      try { storage.setItem(key, JSON.stringify(save)); lastWritten = body; return true; } catch { return false; } // full or blocked
    },
    // True when `save` holds nothing newer than what is stored (used to ask before throwing progress away).
    isCurrent(save) {
      if (!save) return true;
      return lastWritten !== null && lastWritten === JSON.stringify({ ...save, savedAt: 0 });
    },
    clear() { lastWritten = null; if (storage) try { storage.removeItem(key); } catch { /* ignore */ } }
  };
}
