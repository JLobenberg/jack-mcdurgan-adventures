import { createSaveStore, hasSaveHeader, saveKey } from "./save.js";

export const SLOT_IDS = [1, 2, 3];
const campaign = "adventure";

// Only creation opts into the new story. These routes share room IDs,
// including the opening, so location and quest flags cannot identify it.
export const EXPANDED_ROUND = "last-round-v2";
export const LAST_ROUND = "last-round";
export const ORIGINAL = "original";
export const adventureRoute = save => save?.route === EXPANDED_ROUND ? EXPANDED_ROUND :
  save?.route === LAST_ROUND ? LAST_ROUND : ORIGINAL;

// Keep the original key for slot one. Older saves need no copy or destructive migration.
export function adventureSlot(id, storage) {
  if (!SLOT_IDS.includes(id)) throw new RangeError("Invalid Adventure slot");
  const key = saveKey(campaign) + (id === 1 ? "" : "." + id);
  const store = createSaveStore({ campaign, key, storage });
  const { raw, save: initial } = store.inspect();
  const unreadable = typeof raw === "string" && !hasSaveHeader(initial);
  const run = initial?.runId;
  const route = adventureRoute(initial);
  const name = unreadable ? "Unreadable save" : initial?.playerName || "Player " + id;
  // A tab left open after deletion must never restore or overwrite a replacement run.
  const current = () => {
    const saved = store.read();
    return hasSaveHeader(initial) && hasSaveHeader(saved) && saved.runId === run && adventureRoute(saved) === route ? saved : null;
  };
  function withIdentity(save) {
    const record = current();
    return record && save ? { ...save, route, playerName: record.playerName || name, runId: run } : null;
  }
  return {
    id, name, route, occupied: typeof raw === "string", unreadable, unavailable: raw === undefined, room: initial?.room,
    read: current,
    create(playerName, save) {
      const label = playerName.trim().slice(0, 16);
      if (!label || store.readRaw() !== null || !save) return false;
      return store.write({ ...save, route: EXPANDED_ROUND, playerName: label, runId: crypto.randomUUID() });
    },
    rename(playerName) {
      const label = playerName.trim().slice(0, 16);
      const record = current();
      return !!(label && record && (label === record.playerName || store.write({ ...record, playerName: label })));
    },
    remove() {
      if (unreadable ? store.readRaw() !== raw : !current()) return false;
      store.clear();
      return store.readRaw() === null;
    },
    write(save) { return store.write(withIdentity(save)); },
    isCurrent(save) {
      const data = withIdentity(save);
      return !!data && store.isCurrent(data);
    }
  };
}
