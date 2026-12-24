# Build plan

*Part of [Gone to Ireland](README.md). A proposal: not approved, and not in the game.*

Build it as a campaign of its own, **Development → Test Campaigns → Gone to Ireland**, with its own save. Test Campaign 5 and the Adventure stay exactly as they are until you’ve played this and said yes.

It should offer two ways in. **From the arch** starts at scene 1, for judging the chapter. **From the Temporary House** starts one dungeon earlier, so the seven carry-overs can be earned and seen.

## How it plugs in

Test Campaign 5 already grows this way. `emptyRun.js` and `witnessRoad.js` each add people, scenes and goals on top of the same rooms without copying them. This would be a third layer, switched on only for the new campaign.

| File | What it holds |
| --- | --- |
| `src/data/goneToIreland/index.js` | Calls Test 5’s `buildTrial`, then adds the layer. Decides which scene is next |
| `src/data/goneToIreland/lines.js` | Every line from the three script files, and nothing else |
| `src/data/goneToIreland/places.js` | Who stands where, and what can be looked at |
| `src/data/goneToIreland/journal.js` | Objectives, the slate, the side pages |
| `src/data/goneToIreland/chapters.js` | The two starting points, plus one per part for testing |
| `src/data/goneToIreland/gap.js` | The wood of signs. The only new room |

Shared files that need a small edit:

- `campaigns.js` and `titleMenu.js`: one entry each.
- `main.js`: it checks for the name `test5` in about seven places. Give campaigns a `base` field and check that instead, so the new one behaves like Test 5 without a second list of exceptions.
- `game.html`: the new files need a version tag, like the others.

No change to combat, movement, the save format or the dialogue box. Lines stay under 220 characters and choices under 40, which I’ve already checked against the scripts.

## Where things go

Positions are from the current maps, in tiles. Treat them as a starting point.

| Room | What | Around |
| --- | --- | --- |
| `dry_arrival` | Arch 17.5, 16.5 and stool 14, 17.5 | Already there |
|  | The hedge scene | 19, 11 |
|  | Peg and the saucer | 12.5, 10.5 |
|  | Nessa and the cart | 14, 6 |
| `dry_crossing` | Three casks | By the overturned cart |
| `dry_tap` | Cloak and peg, sorting frame, envelope on the east table, Dermot | Along the walls |
| `dry_village` | Notice board | 17.5, 9 |
|  | The guessing game | 30, 16 |
| `dry_fields` | The scarecrow | 22, 14, inside the fence |
| `dry_forest` | Odo, floor plate, six casks | 42, 54 |
|  | Three oaks | West clearing, 22, 31 |
|  | End of the short cut | By the Twin Gate sign, 67 to 79, 15 to 22 |

## Art

**Already in the game and ready to use:** the elder woman (Peg), the market woman, the tradesman, the hen and Dermot, the cottage chairs, the floor plate, the cart and horse from Trade Town, Coddington’s and Trudi’s portraits, and the code-drawn cloak, envelopes and signs from the Temporary House.

**Needed from the art side.** Everything here can start as a placeholder:

| Piece | Why it matters |
| --- | --- |
| **Nessa** | She and the Egg Seller share one sprite today. She now carries two of the chapter’s most serious scenes |
| **Odo** | He and the Fitter share one too. A player could easily think they’re the same man |
| **Coddington** | He’s only ever been a portrait. Scene 12 wants him standing at the bar |
| **Trudi** | Only a portrait too. She also needs a head-and-shoulders in a barrel |
| Scarecrow | Four looks: hat, bareheaded, cabbage, roofer’s bill |
| Sorting frame, tin box, Biddy’s hollow | Small props |
| A dark road from the cart, for scene 42 | One picture. If there isn’t one, black with moving lamplight is fine |

New sounds: CLANG, THUD, SLOSH and one cough.

## In what order

Each step can be played before the next one starts.

1. **The empty campaign.** The menu entry, its own save, both starting points. *Done when it plays exactly like Test 5 and Test 5’s tests still pass.*
2. **Part One.** Scenes 1 to 11 and the new journal text. *Done when you’ve met Melvin and Peg and want to know about Colm.* Stop here and play it. If the meeting isn’t funny, nothing after it will save it.
3. **The Dry Tap.** Scenes 12 to 16 and the slate.
4. **The way through the village.** Scenes 19 to 21 and 24 to 26. *Done when Part Two can be finished with no optional scenes.*
5. **The woods.** Scenes 31 to 37, in all six orders of the three jobs.
6. **Back south and through the gate.** Scenes 38 to 46. *Done when the whole main road plays from the arch to the Receiving Halls.*
7. **The optional letters.** Scenes 17, 18, 22, 23, 27 and 28.
8. **The round and the wood of signs.** Scenes 29 and 30.
9. **The new art**, as it arrives.
10. **The Underworks’ two look-at items**, if you say yes to number 8.

After step 6 there’s a complete chapter. Steps 7 to 10 only make it richer, so it can stop at 6 if you’d rather move on.

## Tests

- Every line and choice fits its box, and every choice leads somewhere.
- A scripted player finishes with no optional scenes, and another finishes with all of them.
- The three woods jobs in all six orders, with Trudi found first, last and never.
- Save, close and reload at the start and in the middle of every scene.
- No carry-over line is spoken by a Jack who didn’t earn it. No line that depends on one is missing when he did.
- The weights add up everywhere they’re mentioned. An empty is always twelve stone.
- Test Campaign 5 and the Adventure behave exactly as before, checked against their existing tests.
- One real run in a browser, looking at each scene.

## The numbers in the book

All in stone. The barrel is always twelve.

| Who | On their own | In a barrel | Mentioned in |
| --- | --- | --- | --- |
| Colm | 11 | 23 | 18, 36, 37, 40, 43 |
| Biddy | 9 | 21 | 14, 20, 36, 37 |
| Bishop (dog) | 7 | 19 | 23, 36 |
| Trudi | 10 | 22 | 32 |
| Fintan Daly | 11 | 23 | 43 |
| Small Eamon | 17 | 29 | 43 |
| Jack | 14 | 26 | 21, 27, 43 |
| Farty | 19 | 31 | 21, 43 |
| Melvin | 8 | 20 | 21, 43 |
| The forties | ? | 40, every week | 17, 37 |
