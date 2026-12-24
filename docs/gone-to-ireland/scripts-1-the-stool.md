# Scripts, Part One: The Stool

*Part of [Gone to Ireland](README.md). A proposal: not approved, and not in the game.*

Barstool Meadow and Bridge Road. Lines marked † are in the game now, word for word. Everything else is new. *Italic lines are stage directions or narration.* ▸ is something the player can choose.

## 1. Out of the arch

Barstool Meadow, on arrival. Plays by itself after the title. Scene `arch_arrival`, unchanged.

| Who | Line |
| --- | --- |
| Jack | Ah. So that’s that, then. † |
| Jack | Grass. Birds. A barstool. Now if I can find the rest of the pub, I can ask where I am. † |

## 2. The arch, looked at again

Optional. Press E on the arch. Sets `gi_arch`.

| Who | Line |
| --- | --- |
|  | *Behind him there’s no bridge and no passage. There’s a stone arch, with a field on the other side of it.* |
| Jack | That’s a field. |
|  | *He walks through it. It’s still a field.* |
|  | *The sill’s worn hollow in the middle, on both sides.* |
| Jack | Nobody wears a step down going nowhere. |
|  | *Once Jack knows the rhyme (scene 10) he can do what it says. Beer Blast the sill, and the beer runs down a groove and under the stone. Something clicks. (Sets `gi_niche`.)* |
|  | *A little cupboard in the arch, full of things people have left for the Irish. Buttons. One good sock. A note: “Please send rain. Not Tuesday.” And a coin.* |
| Jack | That’s one of OURS. |

## 3. The stool

Optional. The stool beside the arch. Sets `gi_stool` to 1 (stood up) or 2 (sat). If Jack freed the hen in the Temporary House, play version B instead and set `gi_hen_seat`.

| Who | Line |
| --- | --- |
|  | *One barstool. No bar. It’s been knocked over. There’s a brass disc under the short leg to keep it level.* |
| **Choose** | *What does Jack do with it?* |
| ▸ | **Sit down.** *He sits. It’s exactly the right height. That never happens.* Jack: Well, wherever this is, they were expecting somebody. |
| ▸ | **Stand it up and leave it.** Jack: There. Somebody’ll want that. |
|  | *Version B. The hen from Room 4 is on the stool. She got out ahead of him.* |
| Jack | You might’ve held the door. |
|  | *She declines to amend her position.* |

## 4. The chicken

Plays as it does now: `chicken`, the fight, then `gravy`. No change.

## 5. The gentleman in the hedge

Plays by itself at the rustling bush after the chicken. Replaces the first half of `meeting`. The existing jokes stay. What’s new is that each of them is the other’s ghost story.

| Who | Line |
| --- | --- |
| Melvin | No. That’s a leaf. † |
| Jack | Sweet merciful Jaysus! You’re dead! † |
| Melvin | Yes. I was rather upset about it at the time. † |
| Jack | Jack McDurgan. And yourself? † |
| Melvin | Melvin the Zombie. I’ve forgotten my surname. And lost my underwear. † |
| Jack | Melvin will do. Where are we? † |
| Melvin | Schnitzelfritz Valley. † |
| Jack | And where in Ireland’s that? † |
|  | *Melvin gets up very slowly, and backs into the hedge.* |
| Melvin | Where did you say? |
| Jack | Ireland. |
| Melvin | Oh, good heavens. You’re one of the Thirsty People. |
| Jack | The what? |
| Melvin | One doesn’t say the name. You turn the milk. You carry people off. You can’t give a straight answer. |
| Jack | Well, that last one’s fair. |
|  | *Melvin throws a pinch of salt at him.* |
| Jack | There’s no such thing as zombies! |
| Melvin | There’s no such thing as Ireland! |
|  | *They look at each other for some time.* |
| Melvin | I’d always hoped that if I ever met one, I’d be wearing underwear. |

## 6. Hold out a hand

Control comes back. Melvin is in the hedge. Prompt: “Hold out a hand”. Replaces the second half of `meeting`. Sets `co_leaf`, `co_affliction`, `co_seal`, as now.

| Who | Line |
| --- | --- |
|  | *Melvin counts the fingers. He seems relieved by the number.* |
| Melvin | You’re warm. The books all say damp. |
| Jack | That’ll be Galway you’re thinking of. |
| Jack | I walked out through that stone gate down there. † |
| Melvin | Through it? Those old gates only work in nursery rhymes. Did you bump your head? † |
| Jack | Only on the way out. † |
| Jack | I saw a barrel I wasn’t meant to see. I told a publican, a snug and a man waiting for a bus. Next thing a fella in a hood buys me a pint, and I wake up in a cell. |
| Melvin | We haven’t got a cell. We’ve a shed, for the goat. |
| Jack | You’ve a cell, a night porter and a house with its walls on castors. There were other people’s beds in it. |
| Melvin | But there’s nobody missing. |
| Jack | Nobody? |
| Melvin | Well. There’s the post. And Peg Halloran’s boy. But they weren’t locked up, Jack. Ireland took them. |
| Jack | US? We can’t organise a BUS! |
|  | *A pause. A bird. Jack turns the tankard round in his hands.* |
| Jack | You’ve a sensible face on you, Melvin. What do you make of it? |
|  | *Nobody’s asked Melvin what he makes of anything in a good while. It takes him a moment to remember where he keeps it.* |
| Melvin | Hold still. That lead seal under your tankard handle. The Returning Hare! † |
| Melvin | We checked the brewer’s mark against the freight book. How on earth do I know that? † |
| Jack | I kept it off a sample a stranger gave me in Ireland. Who’d know the brew? † |
| Melvin | The publican at the Dry Tap. North across the bridge. I’ll take you. I was going that way. † |
| Jack | You’re not worried I’ll turn the milk? |
| Melvin | I’m dead, Jack. I take it black. |

## 7. A saucer on the wall

Barstool Meadow, first time Jack and Melvin reach the crossroads. Plays by itself. Peg stands in the lane to her cottage. Sets `gi_peg`.

| Who | Line |
| --- | --- |
|  | *An old woman is standing in the lane with a saucer of stout. She puts it on the wall, takes two steps back and looks at the sky.* |
| Peg | I’m not looking at you. I’m told you don’t like it. |
| Jack | Is that for me? |
| Peg | It’s for the Thirsty People. You leave it out, and they leave you alone. |
| Jack | Missus, that has never once worked. |
|  | *If the hen got out first:* |
| Peg | You’re the second today. The first was shorter, and she’d lovely manners. |
| Jack | Was she a hen? |
| Peg | I didn’t like to ask. |
|  | *Otherwise:* |
| Peg | In the stories you’re nine foot tall. |
| Jack | It’s been a hard week. |
|  | *Then, whichever:* |
| Peg | Was the stool all right for you? |
|  | *If he sat:* |
| Jack | Grand. It’s the first thing here that fit me. |
|  | *She puts a hand to her mouth.* |
| Peg | My gran left that out for one of you. And her gran. Nobody ever came. |
| Jack | I’d have come sooner if I’d known there was a seat. |
|  | *If he stood it up, never touched it, or the hen had it:* |
| Peg | A hundred years that’s been left out for one of you. |
| Jack | I’ll sit on it on the way back, so. |
|  | *Then, whichever:* |
| Peg | Would you do me the one kindness, sir? If you see my Colm over there, tell him the door’s not locked. |
|  | *She goes in. The curtain moves. It gets moved a good deal, by the look of it.* |
| Melvin | Two summers now. He went out to work, and Ireland took him. |
| Jack | Melvin. I’m FROM Ireland. I’d have heard. |

## 8. Peg’s kitchen

Optional. The Meadow Cottage. Peg keeps the two lines she has now. Three things to look at.

| Who | Line |
| --- | --- |
|  | *The table. Two places laid. One has a plate over the plate, to keep it warm.* |
|  | *The wall. A kitchen chair, pushed flat against it. Somebody couldn’t decide which way it ought to face.* |
| Jack | A chair to the fire, we expect you back. A chair to the door, we’ll sit up till you come. |
| Melvin | Where did you hear that? |
| Jack | It was cut in a wall. (This line and the last two only if Jack read the stone by the Long Table.) |
|  | *The mantel. A letter, unopened, under a horseshoe. The stamp’s in the top right corner.* |
| Peg | Leave that be. It came in the night, with nobody carrying it. It’s his writing. |
| Jack | You’ve not opened it? |
| Peg | I know what a letter from Ireland means, sir. It means they’re dead, and being polite about it. |
| Peg | While it’s shut, it’s only a letter. |

## 9. Bridge Road

`walk`, the keg memory, the hens, `assist`, the tea hedge and the cart rope all play as they do now. Two additions.

## 10. The skipping rhyme

Bridge Road, after `assist`, on the last stretch north. Plays by itself. Sets `gi_rhyme`.

| Who | Line |
| --- | --- |
| Melvin | “One for the table and two for the door, three for the Irishman under the floor.” |
| Melvin | “Pour him a small one and bid him good day, and never, no never, invite him to stay.” |
| Jack | What’s that? |
| Melvin | A skipping rhyme. It’s very good for stairs. |
| Jack | Under the floor. |
| Melvin | I expect it was needed to rhyme. |
| Jack | Melvin, that’s how I LEFT. The floor opened. |

## 11. An empty rings

Optional. Three casks by the overturned cart. Knock (E) or smack them. Each makes its own sound, with the word on screen. Sets `gi_ring`.

| Who | Line |
| --- | --- |
|  | *CLANG.* |
| Melvin | Empty. An empty rings. |
|  | *THUD.* |
| Melvin | Full. |
|  | *SLOSH.* |
| Jack | Half full. |
| Melvin | Half empty. |
| Jack | You would. |
