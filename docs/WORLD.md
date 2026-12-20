# Building the world (the real campaign)

The title screen's **Begin the Adventure** button starts the real campaign (`adventure` in `src/data/campaigns.js`).
It has its own save slot (`jack-mcdurgan.save.v1.adventure`) and starts in `schnitzelfritz_01`
(`src/data/room04.js`): Jack's corner of Schnitzelfritz Valley. The Test Campaign and Combat Test stay as they are.

## Growing it, step by step
1. **Dress a room** by editing its data file: the `terrain.rows` map (g grass, d dirt, s stone, p path) and `props` (`{ id, x, y }`, ids from `assets/props/manifest.json` and `assets/buildings/manifest.json`).
2. **Add a room**: copy `room04.js`, change the `id`, register it in `src/data/rooms.js`.
3. **Link rooms** with `exits`: `{ id, x, y, w, h, to: { room: "<id>", x, y } }` in both rooms (a walk-in zone that moves Jack). `when` makes an exit conditional on story flags.
4. **People and places to talk to**: `npcs` and `interactables`. The words live in `assets/dialogue/dialogue.json` (the art/story side writes them; see `docs/DIALOGUE_SPEC.md`).
5. **Fights**: `enemies` (kinds in `src/sim/enemies.js`), or waves and a clear-gate like `room03.js` (`docs/COMBAT_TEST.md`).
6. **Story state**: flags and quests (`docs/STORY_POC.md`); `initial` on the campaign sets a starter kit on a fresh start.

Keep rooms at least 24 x 13.5 units; all art here is placeholder until the art side replaces it (footprints stay the same, so rooms don't need rework).
