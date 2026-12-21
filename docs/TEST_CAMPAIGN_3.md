# Test Campaign 3 — The Last Round

Open Development → Test Campaign 3. The direct link
`?campaign=test3&skiptitle=1` resumes the draft or starts at the pub
if no checkpoint exists. New Game asks for confirmation before reset.

The draft uses `jack-mcdurgan.save.v1.test3` for room arrivals, manual
saves and the completed supper. The tab checkpoint is `jack.play.test3.0`.
Use Save Game for progress within a room before leaving. The draft
does not set the last campaign preference or use Adventure slots.

## Stage 1 playtest route

1. Finish the pint and three-seal prologue. Meet Melvin in the meadow,
   examine the Returning Hare seal together and clear Bridge Road.
2. Visit the Dry Tap and the Eastern Cottage. Clear both flocks in the
   Common Fields, then take the recipe number to the Village Office.
3. Search the cart at the western logging camp after clearing it and
   visit the spring to the north. Take the east road into the Underworks.
   The southern entrance remains available for retreat.
4. Open the Twin Gate, drain the reservoir, balance the scales and beat
   the Foreman. Solve the Warden’s sequence and defeat the Warden.
   Ride the emergency hoist and activate the Great Freight Lift. Finish
   Melvin’s delivery dialogue to bring the jug back to the woods.
5. Brew at the cottage, return the first pour to the spring and speak
   to the publican for supper. Check the completed journal after reload.

The journal records the quest ingredients separately from backpack
supplies so crafting or a full bag cannot consume the story items.
The draft builds its own room graph in `src/data/lastRound.js`. Local
room IDs match the originals for rendering and simulation. No campaign
migration or crossover is defined.

Run `node --test test/lastRound.test.js` for the scripted route,
checkpoint, graph, collision and storage tests. The scenario supplies
enemy defeats directly and does not measure difficulty or playtime.
