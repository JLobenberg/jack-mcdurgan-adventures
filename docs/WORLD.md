# Act I · The Dry Valley

**Start the Adventure** launches a playable story draft. All new story beats are provisional.
Choose one of three browser-local slots and enter a name. Each occupied slot offers Continue,
Rename and Delete. Deletion requires confirmation. The original Adventure key
`jack-mcdurgan.save.v1.adventure` is slot one. Slots two and three append `.2` and `.3`.
The test campaigns remain separate. An older village save can reach Melvin across the southern bridge.

## Roads

The Arrival Clearing is the southern end of Barstool Meadow. The village includes the
Southern Bridge, Northern Gate and Eastern Lane. Follow the lane south to the adviser’s cottage
or east to the farm. The Abandoned Garden connects the west meadow road to the graveyard
once the contaminated trough has been investigated. Forest boundaries and their collision
boxes use the same portal spans in `src/data/valleyEdges.js`.

## Playtest route

Use E to talk or inspect, the arrow keys and Enter to pick a response, and Tab to review evidence.

1. **An Unexpected Departure** — Follow the pub cold open, fend off the chickens and meet Melvin at the bend and head north.
2. **A Pub Without Beer** — Enter the village. Look for the barrel pair outside the pub. Talk to McWuzzle and then Mr. Farty Pants outside the southeast cottage.
3. **Trouble on the Farms** — Go east. Dodge sideways when the rooster winds up. Clear the pen and sample the trough.
4. **The Dead Won't Rest** — Go west through the village to the Old Graveyard. After the fight inspect the broken stone. Decide with Melvin whether to share his past.
5. **The Toilet Wizard** — Return east. Meet Flushmore east of the crossroads.
6. **Into the Rotten Woods** — Leave by the Northern Gate. Salvage the cart, subdue the workers and inspect the eastern sign.
7. **The Guardian of the Rotten Woods** — Go east. Move off the marked ground. Rescue the Brewmaster and recover the Master Tap Key.
8. **The First Pint** — Go west, then south. Collect the mayor's reward and knock at the pub. Check the toast reflects Melvin's decision. The game saves here and allows further exploration.

The pub scenes use dialogue. The bosses borrow chicken and shambler art and the Brewmaster uses
Wimblydumf's pose pending dedicated art. Act II is a hook only.

The village lives in `src/data/room04.js`, the other six rooms in `src/data/dryValley.js`.
The chapter tracker in `src/story/dryValley.js` reads story flags and routes through the Adventure graph.

## Growing it, step by step
1. **Dress a room** by editing its data file: the `terrain.rows` map (g grass, d dirt, s stone, p path) and `props` (`{ id, x, y }`, ids from `assets/props/manifest.json` and `assets/buildings/manifest.json`).
2. **Add a room**: copy `room04.js`, change the `id`, register it in `src/data/rooms.js`.
3. **Link rooms through the world graph** (the real campaign's is `src/data/world/adventure_graph.js`; `valley_graph.js` is the test campaign's own map): a region lists its `portals` (north/east/south/west) with `target`, `spawnId` (a named arrival point in the target room's `spawns`), optional `unlockFlag` + `lockedMessage`, optional `set`. Each room says where its doorway is (`portalZones.<dir>`: x, y, w, h) and where you can arrive (`spawns`). `applyWorldGraph` (`src/world/graph.js`) turns that into ordinary walk-in exits at load. A region with `status: "stub"` is planned: its doorway stays shut and shows its message. Keep directions symmetrical (north out of one room = south doorway of the next); `test/world.test.js` fails on a one-way link, a missing spawn or an unplaced doorway. One-off walk-in zones (a conversation, a summary) still go in the room's `exits`.
4. **People and places to talk to**: `npcs` and `interactables`. The words live in `assets/dialogue/dialogue.json` (the art/story side writes them; see `docs/DIALOGUE_SPEC.md`).
5. **Fights**: `enemies` (kinds in `src/sim/enemies.js`), or waves and a clear-gate like `room03.js` (`docs/COMBAT_TEST.md`).
6. **Story state**: flags and quests (`docs/STORY_POC.md`); `initial` on the campaign sets a starter kit on a fresh start.

Keep rooms at least 24 x 13.5 units; all art here is placeholder until the art side replaces it (footprints stay the same, so rooms don't need rework).
