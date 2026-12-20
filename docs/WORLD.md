# Act I · The Dry Valley

**Start the Adventure** launches a playable story draft. All new story beats are provisional.
Choose one of three browser-local slots and enter a name. Each occupied slot offers Continue,
Rename and Delete. Deletion requires confirmation. The original Adventure key
`jack-mcdurgan.save.v1.adventure` is slot one. Slots two and three append `.2` and `.3`.
The test campaigns remain separate. An older village save can reach Melvin across the southern bridge.

## Company route and the Part II benchmark

New Adventure slots use `src/data/company.js` and start in `dry_arrival`.
The graph below still serves earlier Dry Valley slots. Keep its IDs and
flags separate. The Company route ends its current script with the knock
at the farms (`co_knocking`). After this beat the north village gate
opens for optional exploration. No Part II mission depends on this detour.

- From the south fork of the 80 × 64 Rotten Woods, go west through the
  logging camp to the shrine, or follow the carts northeast to the stone road.
  A smaller mushroom path rejoins the road. A spur south of the barrels
  leads to an iron band. Four groups have separate persistent victory flags.
- Enter the Root Cellar from the east road. Inspect the stump for the
  optional store key and the sign for instructions. Go north to the pumps.
  Vent west before draining east. The optional stores are west of the pumps.
- Return to the entrance and take the east sluice. Clear two waves, then
  go north to the Guardian. Victory activates the north hoist in both
  directions. The shortcut is an elevation change at the northern edge
  of each map. It does not set any legacy rescue, key or ending flags.

### Adding sites

Use `src/data/world/sites.js` to build ordinary room data. Supply the ID,
dimensions, playlist, opening centers by compass side, entry side, and
optionally a shared dungeon object. The entry spawn is the retry point.
For a cellar use `{ id, style: "cellar", completion }` with the entrance
room ID and a unique completion flag. Attach the Company cast, register
every room and its name in company.js, and put the entrance on the world
map in ui/maps.js. All chambers share that discovery. Town buildings
still use the village door and indoor backdrop conventions.

Use `join` for paired roads with an optional lock on the outbound side,
or two `link` calls for independent conditions. Add `gate` on a locked
side for a physical barrier. Leave room to stand at the arrival anchor.
`inspect` binds a prop to a local conversation with ordinary dialogue
variants and effects. Use stable, globally unique flags for keys and
switches. Effects apply on dialogue completion. A full backpack cannot
block a mechanism. Use unique pickup IDs to prevent repeat loot.

Use `battle(room, flag, first, ...waves)` for a whole-room fight and set
`clearMessage` for the HUD. Use a unique enemy ID across waves. The slot
stores health for spawned waves inside the room. Leaving an unfinished
fight resets it. Completed rooms stay clear on travel, retry and reload.
For open maps use separate whenDefeated triggers per group. Keep the
story script separate from optional flags. Add tests in test/sites.test.js
and run npm test for reachability, spawn clearance, combat and saves.

The pump levers reuse fence-latch art and the store key uses the stump.
The Guardian uses its existing visual stand-in. Bespoke hoist, pump,
Guardian and cellar-entrance artwork would improve recognition.

## Legacy Dry Valley roads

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

See [Dungeon testing](DUNGEONS.md) for interactive devices, optional encounter checkpoints and the isolated sandbox.
