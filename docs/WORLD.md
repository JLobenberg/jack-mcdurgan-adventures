# Building the world (the real campaign)

The title screen's **Begin the Adventure** button starts the real campaign (`adventure` in `src/data/campaigns.js`).
It has its own save slot (`jack-mcdurgan.save.v1.adventure`) and starts in `schnitzelfritz_01`
(`src/data/room04.js`): Jack's corner of Schnitzelfritz Valley. The Test Campaign and Combat Test stay as they are.

## Growing it, step by step
1. **Dress a room** by editing its data file: the `terrain.rows` map (g grass, d dirt, s stone, p path) and `props` (`{ id, x, y }`, ids from `assets/props/manifest.json` and `assets/buildings/manifest.json`).
2. **Add a room**: copy `room04.js`, change the `id`, register it in `src/data/rooms.js`.
3. **Link rooms through the world graph** (the real campaign's is `src/data/world/adventure_graph.js`; `valley_graph.js` is the test campaign's own map): a region lists its `portals` (north/east/south/west) with `target`, `spawnId` (a named arrival point in the target room's `spawns`), optional `unlockFlag` + `lockedMessage`, optional `set`. Each room says where its doorway is (`portalZones.<dir>`: x, y, w, h) and where you can arrive (`spawns`). `applyWorldGraph` (`src/world/graph.js`) turns that into ordinary walk-in exits at load. A region with `status: "stub"` is planned: its doorway stays shut and shows its message. Keep directions symmetrical (north out of one room = south doorway of the next); `test/world.test.js` fails on a one-way link, a missing spawn or an unplaced doorway. One-off walk-in zones (a conversation, a summary) still go in the room's `exits`.
4. **People and places to talk to**: `npcs` and `interactables`. The words live in `assets/dialogue/dialogue.json` (the art/story side writes them; see `docs/DIALOGUE_SPEC.md`).
5. **Fights**: `enemies` (kinds in `src/sim/enemies.js`), or waves and a clear-gate like `room03.js` (`docs/COMBAT_TEST.md`).
6. **Story state**: flags and quests (`docs/STORY_POC.md`); `initial` on the campaign sets a starter kit on a fresh start.

Keep rooms at least 24 x 13.5 units; all art here is placeholder until the art side replaces it (footprints stay the same, so rooms don't need rework).
