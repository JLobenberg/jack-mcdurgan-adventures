# Scripts, Part Two: The Last Post

*Part of [Gone to Ireland](README.md). A proposal: not approved, and not in the game.*

Schnitzelfritz Village and the Common Fields. Lines marked † are in the game now, word for word. Everything else is new. *Italic lines are stage directions or narration.* ▸ is something the player can choose.

## 12. Which county?

The Dry Tap, first visit. Plays by itself near the bar. Replaces the first half of `publican`. Until he’s gone, the box calls him “Gentleman with a ledger”. It calls Trudi “Woman”, as it does now. The player learns her name in scene 32. A hooded cloak is dripping on the peg by the door.

| Who | Line |
| --- | --- |
| Trudi | They turned me back. My daughter’s getting married tomorrow. Can’t you send her the shoes? † |
| Publican | Local deliveries only now. I’m sorry. † |
| Jack | What road’s that barrel taking out, then? † |
| Gentleman | Commercial freight. By warrant. † |
| Trudi | Put me down as a small barrel. † |
|  | *OUTWARD • GOODS ONLY †* |
| Gentleman | There’s no provision for that. † |
|  | *Trudi looks at the barrel for slightly longer than you’d expect. Then she goes out, with the shoes.* |
| Publican | Every road out’s shut to the likes of us. And they’re after this shelf now. † |
| Jack | This was on a pint I had in Ireland. Do you know the mark? † |
|  | *The whole pub stops. Somebody touches wood. Somebody touches Melvin, by mistake.* |
| Publican | We don’t say that one in here after dark. |
| Jack | It’s the middle of the day. |
| Publican | We’re not mad about it then, either. |
| Gentleman | Which county? |
|  | *He’s the only one in the room who hasn’t looked up.* |
| **Choose** | *How much do you tell him?* |
| ▸ | **Just the name and the pub.** (goes on) |
| ▸ | **The whole thing. There was a horse.** *He writes down HORSE. He underlines it. (Sets `gi_told_horse`.)* |
| ▸ | **Who’s asking?** Gentleman: The ledger. (Asks again.) |
| Jack | Jack McDurgan. My usual pub in Ireland. Here, I’ll write it down. † |
|  | *Jack writes the address. (The existing `address` cue.)* |
| Gentleman | And how are you spelling that? |
| Jack | The way it sounds. |
| Gentleman | Thank you. That’s a new one to me. |
| Jack | Now, a few nights before that, there was a delivery— † |
| Gentleman | That completes the particulars. Kindly stay clear of the works. † |
| Gentleman | Secure the records. No visitors before tomorrow’s inspection. I see no reason to revise our findings. † |
|  | *He shuts the ledger and goes. Nobody breathes till the door’s closed.* |

## 13. The man with the lovely handwriting

Control comes back. Talk to the publican (E). Replaces the second half of `publican`. Sets `co_publican`, as now.

| Who | Line |
| --- | --- |
| Publican | Do you know who you’ve just given your address to? |
| Jack | A fella with lovely handwriting. |
| Publican | Commissioner Sir Reginald B. Coddington. |
|  | *Jack stops with the tankard halfway up.* |
| Jack | Commissioner. Of a Commission? |
| Publican | There’s only the one. |
| Jack | They’d me under lock and key till this morning. It was on all the notices. |
| Melvin | He asked you how to spell it. |
| Jack | He did. |
| Melvin | If he’d locked you up, Jack, I think he’d know how to spell you. |
| Publican | That man forgets nothing. He once fined me for a chair. |
| Jack | And he never blinked at Ireland. He wanted to know which county. |
|  | *Jack looks into the tankard. For once he hasn’t a story to go with it.* |
| Publican | The Returning Hare! That’s their brewery seal. They shut before I took this place. † |
| Jack | If that pint brought me here, maybe another could get me home. Who’d know the recipe? † |
| Publican | Mr. Farty Pants. His family brewed it. Eastern Lane, cottage by the washing. † |
| Jack | Come again… Mr. Farty Pants? Is this a joke? † |
| Publican | (Snickers.) It’s… an endearing nickname. Go talk with him. All things in due time. † |
| Jack | Ah, grand. As if me day hadn’t been strange enough already. † |

## 14. Where does a stamp go?

The Dry Tap. The publican stops Jack as he turns to leave. Plays by itself. The password is something the Temporary House taught. Wrong answers cost nothing.

| Who | Line |
| --- | --- |
| Publican | One more thing. Somebody asked me to ask. Where does a stamp go? |
| **Choose** | *Jack’s answer* |
| ▸ | **Top left.** Publican: Never mind, so. Melvin: Where was it on the last one you saw, Jack? (Asks again.) |
| ▸ | **Top right.** (goes on) |
| ▸ | **Depends where it’s going.** Publican: That’s a very good answer. It isn’t the one. (Asks again.) |
|  | *After a second miss: Every true word in that house had a little envelope beside it. The stamp was always in the same corner.* |
|  | *The publican looks at the door. Then he lifts the flap in the bar.* |
| Publican | Three weeks back, four in the morning, nine stone of stationery came in on my shelf. By five there was only brown paper, folded, and a coin for the storage. |
| Jack | B.T. |
| Publican | Biddy Tansey. She was our post. The whole valley thinks Ireland has her, and I’ve let them. It’s the one place nobody’ll go looking. |
| Publican | That same night, six letters went round the old way with nobody carrying them. Everyone who got one is terrified of it. There’s her sorting frame, with the slots still marked. |
|  | *THE TAP. THE WORKSHOP. THE COTTAGE. THE FIELDS. THE MEADOW. M., THE OAK, DRY SIDE.* |
| Publican | She said the letters were neither here nor there. She said to mind the backs. |
| Jack | The freight list. She copied it on the backs. (Only if Jack read her round book in Room 6.) |
| Publican | I never turned mine over. It’s for the two at the east table. It’s under a pint. Good luck to you. |

## 15. The slate

Straight on from scene 14. Sets `gi_post`. Opens a new journal page.

| Who | Line |
| --- | --- |
| Jack | Have you a slate? |
| Publican | You’ve no tab here. |
| Jack | It’s not for what I owe. |
|  | *OWED TO J. McDURGAN. One: who poured it? Two: who signed for me? Three: who else?* |
| Melvin | That’s very neat. You’ve left room at the bottom. |
| Jack | I’ve met this place. |

## 16. An empty peg

Optional. By the door, once Jack has talked to the publican. Sets `gi_peg_wet`.

| Who | Line |
| --- | --- |
|  | *An empty peg, and a puddle under it.* |
| Publican | Some fella, in out of the rain. |
| Jack | It hasn’t rained. |
| Publican | No. |

## 17. Two pints on an envelope

Optional. The east table, from scene 15. Letter one of six. Sets `gi_env1`. A Matter of Taste is untouched and can come before or after.

| Who | Line |
| --- | --- |
|  | *An envelope, with a pint at each end of it. Neither pint has moved in some time.* |
| Mike | I’d lift mine, only he’d say I’d conceded. |
| Mark | I’d lift mine, only he’d say I’d finished. |
| Mike | The master would’ve knocked our heads together. |
| Mark | He did. Thursdays. |
| **Choose** | *Raise the tankard.* |
| ▸ | **To four ingredients!** Mike lifts his. Mark: I’ll drink to that when there’s five. (Asks again.) |
| ▸ | **To the potato!** Mark lifts his. Mike: I’d sooner drink to the drought. (Asks again.) |
| ▸ | **The next round’s on me.** *They put the new pints down beside the old ones. Now there’s four. (Asks again.)* |
| ▸ | **To the man who taught you.** (goes on) |
|  | *Both pints come up. Nobody says anything. Jack has the envelope out from under them, and then he leaves it a moment longer anyway.* |
|  | *On the back: THU, EMPTY 40. THU, EMPTY 40. THU, EMPTY 40. Same every week, to the ounce. Beside the stamp, very small: THEY.* |
| Jack | Forty stone of empty. |

## 18. The one that didn’t ring

Optional. The Crooked Workshop, from scene 15. Letter two of six. Sets `gi_env2`, `gi_cough`. The Fitter keeps the two lines he has now.

| Who | Line |
| --- | --- |
| Fitter | The letter? It’s in the pipe. Made a lovely washer. |
| Jack | Did you read it first? |
| Fitter | It came in the night with no hand on it. You don’t read those. You put iron round them. |
| **Choose** | *He’s a spanner in his hand.* |
| ▸ | **Stand well clear.** *The pipe sneezes on Melvin, who thanks it.* |
| ▸ | **Stand where you are.** *The pipe sneezes on Jack.* |
|  | *An envelope with a neat round hole through it. On the back: TUE, EMPTY 12. EMPTY 2… and then the hole. He’s kept the middle. The middle says 3. Beside the stamp: WRITE.* |
| Fitter | Twelve’s right. An empty’s twelve stone, and it rings. Any more than that and it isn’t one. |
| Jack | Would you ever get one that didn’t ring? |
| Fitter | The once. A company lad rolled it in for a hoop. I gave it a knock, same as always. |
| Jack | And? |
| Fitter | It coughed. |
|  | *Somewhere at the back of the shop, a drip.* |
| Jack | What did you do? |
| Fitter | I said bless you. You would, wouldn’t you? |
| Fitter | They’d it out the door before I’d the second hoop on. I’ve been meaning to think about it. |

## 19. The cottage

`entrance`, `pies` and `friends` play as they do now. One exchange is added to `pies`, after “It’s the bloody floor!” and before the table moves.

| Who | Line |
| --- | --- |
| Farty | Is it true you grant wishes? The Irish? |
| Jack | I only ever granted the one, and she gave it back. |

## 20. Twenty-one stone of empty

Eastern Lane, on the way to the fields, after `friends` and scene 15. Plays by itself. Letter three of six, on the main road. Sets `gi_env3`.

| Who | Line |
| --- | --- |
| Jack | Did you get a letter, Mr. Pants? In the night, with nobody carrying it? |
| Farty | I did! I was thrilled. I never get post. I’ve the good gravy written on the back. |
| Jack | Could I see it? |
| Farty | You can hear it. “Two onions. Pound of flour. Twenty-one stone of empty.” |
| Melvin | Of what? |
| Farty | I did think it was a lot. I’ve been leaving it out. |
|  | *Under the gravy, in a small square hand: MON, EMPTY 12. EMPTY 12. EMPTY 21. Beside the stamp: IT.* |
| Melvin | What does it say on the front? |
| Farty | The roofer. Fourth reminder. I’ve been leaving that out as well. |

## 21. Guess your weight

The village crossroads, first time past the Ale Seller with Farty. Plays by itself. Sets `gi_weights`. It should feel like a gag and nothing else.

| Who | Line |
| --- | --- |
| Ale Seller | Guess your weight, gents! Penny if I’m wrong! |
| Jack | Go on. |
| Ale Seller | Fourteen stone. |
| Jack | That’s mostly tankard. |
| Ale Seller | Nineteen. |
| Farty | Ho ho! Only nineteen! I must bring you a pie. |
| Ale Seller | And the gentleman’s… eight. I’m very sorry for your loss. |
| Melvin | Thank you. It was some time ago. |
|  | *The seller writes three numbers on a cuff, and moves along.* |

## 22. The dog who went to Ireland

Optional. The farmhouse in the Common Fields, from scene 15. The Egg Seller keeps the two lines she has now.

| Who | Line |
| --- | --- |
| Egg Seller | The letter? I gave it to Himself outside. I’ll not have post from over there near the eggs. |
| Jack | Who’s Himself? |
| Egg Seller | The scarecrow. He’s minding the hens till Bishop’s back. |
| Jack | And who’s Bishop? |
| Egg Seller | My dog. Ireland took him. |
| Jack | Ireland took your DOG? |
| Egg Seller | Same week as Peg’s Colm. He barked at the freight cart every Thursday for a year. Then one Thursday he didn’t. |
| Melvin | What sort of dog was he? |
| Egg Seller | Suspicious. |

## 23. Himself

Optional. The scarecrow by the field path, once the flocks are clear. Two things to press E on: the hat and the coat. The hat is letter four of six.

| Who | Line |
| --- | --- |
|  | *The hat. A scarecrow in a hat folded out of an envelope. The stamp’s in the top right. Twelve hens are watching it.* |
| **Choose** | *You can’t leave him bareheaded.* |
| ▸ | **Give him a cabbage.** *The hens consider the cabbage. On the whole, it’s an improvement.* |
| ▸ | **Give him the roofer’s bill.** *The hens keep a respectful distance. Everybody does. (After scene 20.)* |
| ▸ | **Take it and run.** *Three pullets take it personally. (One small fight.)* |
|  | *On the back: MON, EMPTY 12. EMPTY 19. (Barked.) Beside the stamp: DOWN. (Sets `gi_env4`.)* |
| Jack | They locked up a dog for barking. |
|  | *The coat. Good wool. Too good for the job. There’s something in the pocket. (Sets `gi_coat`.)* |
|  | *A bus ticket. Single.* |
| Melvin | What’s a bus? |
| Jack | It’s a sort of rumour. Hold on. I know this coat. That’s Fintan Daly’s. He owes me a fiver. |
|  | *Jack checks the other pocket.* |
| Jack | It’s not in it. |
| Farty | He’s from Ireland? |
| Jack | From across the road. Himself and Small Eamon haven’t been seen in days. I was told it the same night, in the pub. |
| Farty | How small is he? |
| Jack | Six foot four. There was already an Eamon. |
| Jack | They said the old folk were blaming the fairies. And I made a joke of it. |
|  | *The scarecrow’s sleeve lifts, and drops.* |
| Egg Seller | That was in the hedge below the freight road. Good coat. Nobody in it. (If Jack asks her, before or after.) |

## 24. Granny’s book

`fields`, both flocks and `nest` play as they do now. No change.

## 25. The stamp that came early

The Village Office. The freight search plays as it does now through `inward`, `outward`, `warrant`, `finding` and `appointment`. This is a sixth paper before `route`. Menu line: “Ask after the clerk”. Sets `gi_absences`. It sits right behind the certificate dated tomorrow, so the player has just laughed at the same trick.

| Who | Line |
| --- | --- |
| Melvin | A clerk would have caught that date. |
| Mayor | Mine would. He went out for a sandwich, and Ireland took him. |
|  | *The mayor takes down a thin book. ABSENCES. There’s a red stamp beside every name. GONE TO IRELAND.* |
|  | *The clerk. C. Halloran, carter’s boy. B. Tansey, post. D. Pell. Bishop (dog).* |
| Jack | You’ve a STAMP for it? |
| Mayor | The Commission sent it down. Very considerate. It saves me writing it out each time. |
| Farty | When did they send it, Your Worship? |
| Mayor | Oh, the week before. |
| Farty | Before what? |
| Mayor | Before the first one w— |
|  | *The mayor looks at the stamp. He puts it down on the desk. Then he moves it a bit further away.* |
| **Choose** | *What do you make of that?* |
| ▸ | **That’s very good service.** Melvin: It’s exceptionally good service, Jack. He hadn’t left. (Asks again.) |
| ▸ | **It’s a coincidence.** Mayor: I’d like it to be. (Asks again.) |
| ▸ | **They knew they’d need it.** (goes on) |
| Jack | They’d it made before anybody was gone. |
| Mayor | I stamped every one. I went round to the houses. I said it as kindly as I could. |
| Jack | None of them’s in Ireland. I’m from Ireland. And I’ve seen the beds they’re in. |
|  | *On an older page, in brown ink: C. Tully, toll-house. “Gone up the road. Back for supper.” Nobody’s ever stamped it.* |
| Jack | I’ve met him. He hit me with a door. |
| Mayor | Is he well? |
| Jack | He’d like a card. (If Jack gave him his letter in the Temporary House: He’s had a letter. I’d say it did him good.) |

## 26. Nobody counts an empty

Straight on into `route`, which plays as it does now. These lines replace the two the empties run adds to its end.

| Who | Line |
| --- | --- |
| Mayor | Mind, the freight gate’s barred. I’ve seen the empties go in, though. † |
| Jack | Empties. What do they want with empties, if the lift’s broken? |
| Melvin | We never counted those. |
| Jack | Never? |
| Melvin | You sign for a full one. You sign for a broken one. Nobody ever signed for an empty. |
|  | *Jack takes out the slate.* |

## 27. Mislaid

Optional. The notice board outside the Village Office, and the fingerpost in the Rotten Woods. Four notices, each one pasted over the last. Nobody ever sees who does it. The paste is always wet.

| Who | Line |
| --- | --- |
|  | *Before the Dry Tap. MISLAID. One parcel, nine stone. If found, do not open. If opened, do not read.* |
|  | *After the Dry Tap. MISLAID. One guest, fourteen stone. Answers to Jack. Talks. (Add “Claims a horse.” if he told the gentleman.)* |
|  | *After the Village Office. MISLAID, as above. Now accompanied by one (1) deceased and one (1) cook. Do not accept pie.* |
| Farty | Do not ACCEPT it? |
|  | *In the woods, once both ingredients are in hand. MISLAID. Never mind. We know where they’re going.* |

## 28. The breakfast’s very reliable

Optional. Only if Jack opened the road and spoke to Dermot in the Temporary House. He’s in the Dry Tap from `co_friends` on. Sets `gi_dermot`.

| Who | Line |
| --- | --- |
| Publican | Dermot’s back! From Ireland! He’s the first there’s ever been! |
| Dermot | Room 9! How are you settling in? |
| Jack | Dermot, would you ever tell these people where you were? |
| Dermot | I’ve told them. Ireland. It’s mostly corridors. The breakfast’s very reliable. |
| Jack | That’s NOT IRELAND! |
| Dermot | Well, you’d say that. You only had the one room. |
| Melvin | How did you get there, Mr. Pell? |
| Dermot | By barrel. I thought it was a bit much, but it was all included. |

## 29. The round, in order

Optional. All six letters, back at the sorting frame in the Dry Tap. Put each one in its slot. Sets `gi_frame`.

| Who | Line |
| --- | --- |
|  | *Six stamps in a row. Beside each one, a word in very small print. THEY. WRITE. IT. DOWN. BEFORE. HAND.* |
| Publican | She always said the round only made sense if you did it in order. |
|  | *Behind the frame: a square rubber stamp, twelve coins, and a pencil map of a gap in a hedge. (Opens the Postwoman’s Gap, a short cut in the Rotten Woods.)* |
| Melvin | She’s left you her stamp, Jack. |
| Jack | Left it for whoever did the round. |

## 30. The old way round

Optional. The Rotten Woods, through the Postwoman’s Gap from scene 29. A small wood of four forks. Every fork has two signs, one true and one forged, and the rule is the Temporary House’s own: the stamp belongs in the top right. A wrong turn loops straight back to the last fork, past something worth seeing. Sets `gi_camp`.

| Who | Line |
| --- | --- |
|  | *Fork one. A small square stamp, top right: “Left at the holly. Mind the badger, he’s a gossip.”* |
|  | *Beside it, stamp on the left: “Right! Right is lovely! Yours faithfully, A Genuine Postwoman.”* |
| Melvin | She wouldn’t say “lovely”. |
|  | *Fork two. True: “Uphill. It’s shorter if you’re honest with yourself.” Forged: “Please wait here for a guide.”* |
|  | *There’s a bench at the forged one. It’s very comfortable. It’s been sat on.* |
|  | *Fork three. Both signs have the stamp top right. One’s still wet.* |
| Jack | They’re learning. |
| Farty | That one’s spelled “beware” right. She never had time to spell. |
|  | *Fork four has one sign. “If you’ve come this far you know the way. B.T.”* |
|  | *A hollow under a hedge. A bicycle. A kettle, still warm. Three cups set out, upside down.* |
|  | *Under the third cup: “If you’ve done the round, you’ve earned the tea. I’ve gone ahead. Somebody has to read them their own post.”* |
|  | *The far side of the hollow comes out in the freight yard, beside the Twin Gate. It’s open from now on, both ways.* |
