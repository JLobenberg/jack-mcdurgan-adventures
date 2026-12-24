# Journal and triggers

*Part of [Gone to Ireland](README.md). A proposal: not approved, and not in the game.*

The first half is what the player reads. The second half is for whoever builds it.

## Objectives and the story so far

The journal keeps its two short lines per step: what to do, and why Jack cares. “As now” means Test Campaign 5’s text stays.

| Step | What to do | The story so far |
| --- | --- | --- |
| **The meadow** `co_first` | As now | As now |
| **A voice in the bushes** `co_seal` | As now | As now |
| **Bridge Road** `co_assist` | As now | Melvin’s dead, civil, and quite sure Ireland doesn’t exist. He also knew the hare on Jack’s tankard at a glance. He’d like to know how. |
| **The mark on the tankard** `co_publican` | As now | An old woman left stout out for the Irish, in case one of them has her son. Jack’s been Irish all his life and nobody’s told him about any son. The Dry Tap first. |
| **The brewers of the Hare** `co_friends` | As now | Jack gave his name and address to the Commissioner, who asked how to spell it. Either he’s a marvellous liar, or he doesn’t know who’s in his own prison. |
| **Granny’s recipe** `co_recipe` | As now | As now |
| **The missing jug** `co_route` | As now, until the last page. Then: “Ask the mayor about his clerk.” | As now. After scene 25: The Commission sent the mayor a stamp saying GONE TO IRELAND. It came a week before anybody went. |
| **Three jobs up north** `gi_woods` | In the Rotten Woods: hops at the logging camp, water at the spring, and M.’s letter at a dry oak. | Nobody signs for an empty. Jack would like a look at one. |
| **Nessa’s tally** `gi_south` | Odo needs a brass tally. Nessa’s back at the north end of Barstool Meadow. | They were rolled up this road in daylight, as empties. Jack knows where they are. Someone has to tell Peg. |
| **Peg’s letter** `gi_truth` | Talk to Peg at the Meadow Cottage. | Jack’s good at telling stories. This one isn’t one. |
| **Steady the stool** `take_brass` | As now | Nessa put her tally under Colm’s stool the day he didn’t come back. Peg’s always known. |
| **A lift to the gate** `gi_ride` | Take the tally back to Nessa. | There’s a kettle on in the meadow, and Nessa hasn’t been in that kitchen for two summers. |
| **Odo’s book** `gi_book` | Show Odo the tally at the southern fork. | He writes down what things weigh, and never what they’re called. |
| **The other end of the road** `gi_door` | Follow the freight road east to the Twin Gate. | Fourteen, nineteen and eight. They’re in the book for Thursday. Jack would rather arrive under his own name. |

The three jobs up north tick off one at a time, in whatever order they’re done. If one’s left, the objective shrinks to that one.

## The slate

A new journal page, opened in scene 15. It fills itself in as Jack learns things. The player never has to complete it, and nothing is locked behind it.

**OWED TO J. McDURGAN**

| Question | Line | Appears after |
| --- | --- | --- |
| **1. Who poured it?** | A hooded man. Lovely manners. | Scene 15 |
|  | The Returning Hare. Shut for years. | Scene 13 |
|  | Mr. Pants’s family brewed it. He didn’t send it. | Scene 19 |
|  | Somebody who knows where I’d put the fire. | Scene 45 |
| **2. Who signed for me?** | The Commission. It’s on all the notices. | Scene 15 |
|  | Not Coddington, or he’d know how to spell me. | Scene 13 |
|  | The stamp came a week early. | Scene 25 |
|  | They’d me in the book before I’d the pint in me hand. | Scene 43 |
| **3. Who else?** | Colm Halloran. | Scene 7 |
|  | Biddy Tansey. (Out!) | Scene 14 |
|  | The clerk. Dermot Pell. Bishop (dog). | Scene 25 |
|  | Fintan Daly. Small Eamon. | Scene 23 or 43 |
|  | Me. Mr. Pants. Melvin. Thursday. | Scene 43 |
| **Room at the bottom** | What’s in the forties? | Scene 37, if Jack has letter one |
| **On the back** | OWED BY J. McDURGAN. One Colm. To Mrs. Halloran. | Scene 40, if Jack promised |

## Side pages

| Page | Opens | While it’s open | When it’s done |
| --- | --- | --- | --- |
| **The Last Post** | Scene 14 | Six letters went round in the night with nobody carrying them. Biddy said to mind the backs. *Then the letters still out, by address: the Tap, the Workshop, the Cottage, the Fields, the Meadow, the Oak.* | They write it down beforehand. Biddy left her stamp for whoever did the round. |
| **Himself** | Scene 22 | The Egg Seller gave her letter to the scarecrow. The hens will want something in exchange. | A dog locked up for barking, and Fintan Daly’s good coat with nobody in it. The fiver wasn’t in it either. |
| **Pour him a small one** | Scene 10 | Melvin’s skipping rhyme sounds less like a rhyme and more like instructions. | The Irish are owed one good sock and some rain. Not Tuesday. |
| **The old way round** | Scene 29 | Biddy’s map shows a gap in a hedge in the Rotten Woods. The stamp goes in the top right. | Three cups, a warm kettle and a way through to the freight yard. She’s gone ahead. |

Three of the six letters are on the main road, so everyone meets half of them.

## When each scene plays

Scene names are suggestions. Flags starting `gi_` are new. All the others are already in Test Campaign 5.

### Part One

| # | Scene | Where and when | Sets |
| --- | --- | --- | --- |
| 1 | `arch_arrival` | As now | `arch_arrival` |
| 2 | `arch_look` | E on the arch, after 1. The cupboard: Beer Blast on the sill, once `gi_rhyme` is set | `gi_arch`, `gi_niche` |
| 3 | `stool_sit` | E on the stool, after 1 and before `t5_carter`. Version B if `tr_hen` | `gi_stool` 1 or 2, or `gi_hen_seat` |
| 4 | `chicken`, `gravy` | As now | As now |
| 5 | `hedge` | By itself at the bush, after `co_gravy` | `gi_hedge` |
| 6 | `hand` | E on Melvin, after `gi_hedge` | `co_leaf`, `co_affliction`, `co_seal` |
| 7 | `saucer` | By itself in the cottage lane, after `co_seal`. The north road stays shut until it’s played | `gi_peg` |
| 8 | `kitchen_table`, `kitchen_wall`, `kitchen_mantel` | E on each, in the Meadow Cottage. Extra lines if `tr_custom` | None |
| 9 | `walk`, `assist` | As now | As now |
| 10 | `rhyme` | By itself near the north end of Bridge Road, after `co_assist` | `gi_rhyme` |
| 11 | `casks` | E or a smack on the three casks by the cart | `gi_ring` |

### Part Two

| # | Scene | Where and when | Sets |
| --- | --- | --- | --- |
| 12 | `which_county` | By itself near the bar, first visit | `gi_tap`, maybe `gi_told_horse` |
| 13 | `handwriting` | E on the publican, after `gi_tap` | `co_publican` |
| 14 | `stamp_corner` | By itself as Jack heads for the door, after `co_publican`. Extra line if `ev_round` | Runs on into 15 |
| 15 | `slate` | Straight after 14 | `gi_post` |
| 16 | `wet_peg` | E by the door, after `gi_tap` | `gi_peg_wet` |
| 17 | `toast` | E on the envelope at the east table, after `gi_post` | `gi_env1` |
| 18 | `pipe` | E on the Fitter, after `gi_post` | `gi_env2`, `gi_cough` |
| 19 | `entrance`, `pies`, `friends` | As now, with one exchange added | As now |
| 20 | `gravy_letter` | By itself on Eastern Lane, after `co_friends` and `gi_post` | `gi_env3` |
| 21 | `guess_weight` | By itself near the Ale Seller, after `co_friends`. Skipped if he’s already been exposed | `gi_weights` |
| 22 | `bishop` | E on the Egg Seller, after `gi_post` | `gi_bishop` |
| 23 | `himself_hat`, `himself_coat` | E on the scarecrow, after `co_fields_clear` | `gi_env4`, `gi_coat` |
| 24 | `fields`, `flock`, `nest` | As now | As now |
| 25 | `absences` | A sixth page in the freight search, once the first five are read. Tully’s line depends on `tr_read` | `gi_absences` |
| 26 | `route` | Needs `gi_absences`. New last lines | `co_route` |
| 27 | `mislaid` | E on the notice board or fingerpost. Shows the newest notice Jack has earned | None |
| 28 | `dermot_home` | E on Dermot in the Dry Tap, after `co_friends`, if `tr_dermot` | `gi_dermot` |
| 29 | `round_frame` | E on the sorting frame, with `gi_env1` to `gi_env4`, `gi_truth` and `gi_oak` | `gi_frame` |
| 30 | `gap_1` to `gap_4`, `camp` | The Postwoman’s Gap, after `gi_frame` | `gi_camp` |

### Part Three

| # | Scene | Where and when | Sets |
| --- | --- | --- | --- |
| 31 | `weighs` | E on Odo, first time, after `co_route` | `gi_odo`, `t5_dray` |
| 32 | `trudi` | The fourth cask Jack knocks on. By itself if Jack passes Odo with `gi_oak` and hasn’t knocked | `gi_trudi` |
| 33 | `camp`, `hops` | As now. The badge drops once | `round_hops`, as now |
| 34 | `water` | As now, with a new opening and one question after | `round_water`, as now |
| 35 | `dry_side` | E on either wet oak. Melvin moves to the right one after a minute nearby | None |
| 36 | `dear_melvin` | E on the tin box | `gi_oak` |
| 37 | `what_coughs` | By itself once `gi_oak` and `gi_trudi` are both set | `gi_people` |
| 38 | None | The doorsteps change, after `gi_people` | None |
| 39 | `carter` | E on Nessa, after `gi_people` | `t5_carter`, maybe `gi_listened` |
| 40 | `two_spoons` | E on Peg, after `gi_people` | `gi_truth`, maybe `gi_promise` |
| 41 | `take_brass` | E on the stool, after `t5_carter` and `gi_truth` | `t5_brass` |
| 42 | `both_ends` | E on Nessa, after `t5_brass`. “Not yet” is allowed, for anyone who wants the village first. If they walk, she pulls up beside them at Odo’s fork | `gi_ride` |
| 43 | `thursday` | E on Odo with `gi_ride`, `round_hops`, `round_water` and `gi_oak` | `gi_book`, `gi_spoon` |
| 44 | `stamp`, `named` | Straight after 43 | `t5_empty_run` |
| 45 | `offer` | As now, with two additions | `t5_package_declined` |
| 46 | `mouth` | By itself at the mouth of the works, after `t5_package_declined` | `gi_door` |

## What carries over from the Temporary House

All of these are already saved by the dungeon. If one’s missing, the line simply isn’t said.

| If Jack did this | Flag | It pays off in |
| --- | --- | --- |
| Let the hen out | `tr_hen` | 3, 7 |
| Let Dermot out | `tr_dermot` | 28, 37 |
| Read Biddy’s round book | `ev_round` | 14 |
| Read the stone by the Long Table | `tr_custom` | 8 |
| Went into Room 5 | `tr_house_seen_five` | 40 |
| Found the New Wing | `ev_rota` | 43 |
| Gave Mr Tully his letter | `tr_read` | 25 |

## If things happen in an odd order

- **Trudi before the letters, or the letters before Trudi.** Scene 37 waits for both and doesn’t mind which came first.
- **Straight to Nessa.** Before scene 37 she only says the cart’s being mended. The tally is never in the player’s hands early.
- **At Odo’s gate without the hops or the water.** He says what’s missing, and so does the journal. The camp and the spring are both in the same woods.
- **Skipping every optional scene.** The chapter still makes sense, and the end still lands. This one gets its own test.
- **Loading an old Test Campaign 5 save.** It never loads one. This campaign has its own save slot.
- **Quitting in the middle of a scene.** Scenes restart from the last beat, the way Test Campaign 5 already does it.
