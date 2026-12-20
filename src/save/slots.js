import { createSaveStore, saveKey } from "./save.js";

export const SLOT_IDS = [1, 2, 3];
const campaign = "adventure";

// Keep the original key for slot one. Older saves need no copy or destructive migration.
export function adventureSlot(id, storage) {
  if (!SLOT_IDS.includes(id)) throw new RangeError("Invalid Adventure slot");
  const key = saveKey(campaign) + (id === 1 ? "" : "." + id);
  const store = createSaveStore({ campaign, key, storage });
  const initial = store.read();
  const run = initial?.runId;
  const name = initial?.playerName || "Player " + id;
  // A tab left open after deletion must never restore or overwrite a replacement run.
  const current = () => {
    const saved = store.read();
    return saved && saved.runId === run ? saved : null;
  };
  function withIdentity(save) {
    const record = current();
    return record && save ? { ...save, playerName: record.playerName || name, runId: run } : null;
  }
  return {
    id, name, occupied: !!initial, room: initial?.room,
    read: current,
    create(playerName, save) {
      const label = playerName.trim().slice(0, 16);
      if (!label || store.read() || !save) return false;
      return store.write({ ...save, playerName: label, runId: crypto.randomUUID() });
    },
    rename(playerName) {
      const label = playerName.trim().slice(0, 16);
      const record = current();
      return !!(label && record && (label === name || store.write({ ...record, playerName: label })));
    },
    remove() {
      if (!current()) return false;
      store.clear();
      return !store.read();
    },
    write(save) { return store.write(withIdentity(save)); },
    isCurrent(save) {
      const data = withIdentity(save);
      return !!data && store.isCurrent(data);
    }
  };
}
