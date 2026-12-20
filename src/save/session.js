// Reloading the game frame is how travel works. Only the current tab's play
// session can resume its temporary checkpoint. Continue reads the named save.
export function createSession(id, runId, storage) {
  const key = "jack.play." + id;
  function access() {
    return storage ?? window.sessionStorage;
  }
  return {
    read() {
      try {
        const entry = JSON.parse(access().getItem(key));
        return entry && entry.runId === runId ? entry : null;
      } catch {
        return null;
      }
    },
    write(save, introTime) {
      if (!save) return false;
      try {
        access().setItem(key, JSON.stringify({ runId, save, introTime }));
        return true;
      } catch {
        return false;
      }
    },
    clear() {
      try {
        access().removeItem(key);
      } catch {
        /* unavailable storage */
      }
    }
  };
}
