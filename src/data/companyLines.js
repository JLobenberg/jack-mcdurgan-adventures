// Act I, Part 1. Each tuple is a speaker and a complete line before pagination. Jack’s laugh can specify a delay in seconds.
export const DROP_SECONDS = 3.4;
export const wakeBanter = [
  ["Jack", "OHOHOHO! You're dead!", { laughAt: 0 }],
  ["Melvin", "Yes. I was rather upset about it at the time."],
  ["Jack", "Ah, forgive me. I've a few pints in me. Did you have a good wake?"],
  ["Melvin", "Apparently. I was the last to leave."],
  ["Jack", "Ha! Here, I'll buy the pair of you a drink."],
  ["Melvin", "There's only one of me."],
  ["Jack", "Oh, thank God. I thought the other poor devil was dead as well."],
  ["Jack", "OHOHOHOHO! Ah, here. What'll you have?", { laughAt: 0 }],
  ["Melvin", "Nothing, thank you. I haven't had a drop since I died."],
  ["Jack", "So you're... you're..."],
  ["Melvin", "Don't."],
  ["Jack", "DEAD SOBER! OHOHOHOHOHO!", { laughAt: 0.26 }],
  ["Melvin", "I knew I should've stayed in bed."],
  ["Jack", "Aye, but who'd have been there to WAKE you?"],
  ["Jack", "OHOHOHOHO! A WAKE! D'you get it? A WAKE!", { laughAt: 0 }],
  ["Melvin", "I was at it."],
  ["Jack", "BAHAHAHAHA! Oh, sweet merciful Jaysus...", { laughAt: 0 }],
  ["Melvin", "If you've quite finished, I was looking for something."]
];

export const pieBanter = [
  ["Mr. Farty Pants", "And here I was about to offer you a stiff drink."],
  ["Mr. Farty Pants", "HO HO HO HO! A STIFF drink!"],
  ["Melvin", "Oh, good. There are two of you."],
  ["Jack", "That's what I said to him!"],
  ["Melvin", "Yes, Jack. I remember."]
];

export const lastPint = [
  "Oh, I do love the Shamrock Brew at the Dry Tap!",
  "I've never been so happy in all my li—"
];

export const lines = {
  orchard_hint: [
    ["Melvin", "Village is north. West is the old orchard. We kept provisions there."],
    ["Jack", "We?"],
    ["Melvin", "Apparently. I remember hiding the key. Fortunately the gate's only jammed."]
  ],
  delivery: [
    ["Jack", "Found Nell's cart tipped over by the bridge. She left this."],
    ["Publican", "‘Keep my glass out.’ She writes that on every docket."],
    ["Jack", "Where's her glass?"],
    ["Publican", "You're leaning on it."]
  ],
  wild_pint: [
    ["Jack", "Three men it took to get that horse out of the snug. And who got him in there in the first place?"],
    ["Jack", "Jack McDurgan. Single-handed."],
    ["Stranger", "For the gentleman with the horse. Something a little different."],
    ["Jack", "Now THAT is a pint worthy of a respectable gentleman!"],
    ["Stranger", "I trust you’ll enjoy the journey."],
    ["Jack", "The journey? OHOHO! There’s not a man alive could drink Jack McDurgan under the—"]
  ],
  wild_inscription: [
    ["Jack", "‘Three seals bind the passage. Three paths conceal the truth. Return what was taken.’"],
    ["Jack", "Right. And would it have killed somebody to leave a map?"]
  ],
  wild_wake: [
    ["Jack", "Well. This isn’t the pub."],
    ["Jack", "Still got me tankard. That’s the expensive bit."]
  ],
  pint: [
    ["Jack", "Now THAT is a pint worthy of a respectable gentleman!"],
    ["Jack", "Another evening of glorious accomplishments."],
    ["Jack", "What's that, then?"],
    ["Jack", "AH, FOR THE LOVE OF—"]
  ],
  chicken: [
    ["Jack", "Morning to you, poultry."],
    ["Jack", "Don't give me that look."]
  ],
  leaf: [
    ["Melvin", "No. That's a leaf."],
    ["Jack", "Excuse me, friend. Are you—"],
    ["Jack", "GOOD LORD!"],
    ["Melvin", "Good morning."],
    ["Jack", "You're dead!"],
    ...wakeBanter,
    ["Jack", "What are you looking for?"],
    ["Melvin", "My underwear."],
    ["Jack", "Your underwear?"],
    ["Melvin", "Yes. A rather comfortable pair. I remember having them at some point."],
    ["Jack", "How long ago was that?"],
    ["Melvin", "Difficult to establish."],
    ["Melvin", "What year is it?"],
    ["Jack", "Never mind. Is there a pub around here?"],
    ["Melvin", "There's one in the village. Although I don't believe they've had any beer lately."],
    ["Jack", "Explain yourself."]
  ],
  affliction: [
    ["Melvin", "Something peculiar has happened to the valley. The dead have been getting up, the chickens have become quite unpleasant, and the breweries have stopped working."],
    ["Jack", "All the breweries?"],
    ["Melvin", "As far as I'm aware."],
    ["Jack", "This is an outrage of historical proportions!"],
    ["Melvin", "Yes. People have been rather upset."],
    ["Jack", "Upset? This calls for immediate action!"],
    ["Melvin", "The village is the other way."],
    ["Jack", "I knew that."],
    ["Melvin", "Of course."],
    ["Jack", "Here, before I follow you into the wilderness. Jack McDurgan."],
    ["Melvin", "Melvin the Zombie."],
    ["Jack", "And your surname?"],
    ["Melvin", "I'd rather hoped you might know."],
    ["Jack", "Well, Melvin will do nicely. Come on. I'll buy you that drink."],
    ["Melvin", "Just the one of me, then?"],
    ["Jack", "Whichever of you knows the way."]
  ],
  walk: [
    ["Jack", "So, Melvin. What did you do before you were dead?"],
    ["Melvin", "I'm not entirely certain."],
    ["Jack", "Anything come to mind?"],
    ["Melvin", "I remember being rather good at something."],
    ["Jack", "Splendid. We'll narrow it down eventually."],
    ["Melvin", "Thank you, Jack."],
    ["Jack", "How did you die, anyway?", { memory: true }],
    ["Melvin", "A keg fell on me. I'd rather not elaborate."],
    ["Jack", "A keg, was it? Maybe you don't want a beer, so."],
    ["Melvin", "Thank you for understanding."],
    ["Jack", "Half a pint?", { offer: true }],
    ["Melvin", "No."],
    ["Jack", "Go on. Have a sup of mine.", { offer: true }],
    ["Melvin", "Jack. How many times must I say no?"],
    ["Jack", "Three, usually. Then I leave you in peace."],
    ["Melvin", "No. No. No."],
    ["Jack", "Grand. What'll you have?", { offer: true }]
  ],
  tap: [
    ["Jack", "Civilization at last!"],
    ["Melvin", "How can you tell?"],
    ["Jack", "See that patch of bare earth outside the door?"],
    ["Melvin", "Yes."],
    ["Jack", "That's where a man stands while he decides whether he's going home."],
    ["Melvin", "It's quite a large patch."]
  ],
  pies: [
    ["Mr. Farty Pants", "Ah! Visitors! Come, come, gentlemen! The afternoon is young!"],
    ["Jack", "What have you got there?"],
    ["Mr. Farty Pants", "A magnificent assortment of pies! Unfortunately, I've made considerable progress through them."],
    ["Melvin", "How unfortunate."],
    ["Mr. Farty Pants", "Ho ho ho! I wouldn't go that far!"],
    ["Mr. Farty Pants", "Mr. Farty Pants, at your service!"],
    ["Jack", "Jack McDurgan!"],
    ["Melvin", "Melvin."],
    ["Mr. Farty Pants", "Good heavens, you're a little pale, my friend!"],
    ["Melvin", "I'm dead."],
    ["Mr. Farty Pants", "Ah! That would explain it!"],
    ...pieBanter,
    ["Jack", "We're investigating the disappearance of beer from this valley."],
    ["Mr. Farty Pants", "A dreadful business, Jack. Simply dreadful."],
    ["Jack", "We're going to put an end to it."],
    ["Mr. Farty Pants", "Then I wholeheartedly approve!"],
    ["Melvin", "Have you happened to see any underwear?"],
    ["Mr. Farty Pants", "Not recently, my dear fellow, although I'll keep my eyes open!"],
    ["Jack", "Well, the name checks out."],
    ["Mr. Farty Pants", "Ho ho! Do you shmell the farties? Dey shmell so schtinky! OHOHOHOHOH!"]
  ],
  friends: [
    ["Mr. Farty Pants", "Gentlemen, what do you say to a little adventure? I haven't had a proper outing in ages!"],
    ["Jack", "Can you handle yourself in a fight?"],
    ["Mr. Farty Pants", "Splendidly! Though I prefer a feast to a fistfight."],
    ["Melvin", "That's quite understandable."],
    ["Jack", "Then come along! We'll restore the beer, solve this blasted mystery, and have ourselves a celebration worthy of kings!"],
    ["Mr. Farty Pants", "Ho ho ho! Now there's a man who speaks my language!"],
    ["Melvin", "And perhaps we'll find my underwear."],
    ["Jack", "Aye, Melvin. And your underwear."],
    ["Mr. Farty Pants", "A moment, gentlemen. One pie stays here."],
    ["Jack", "Saving it for later?"],
    ["Mr. Farty Pants", "For Nell. Drives the brewery cart. She'll come by hungry."],
    ["Melvin", "How long have you been leaving one out?"],
    ["Mr. Farty Pants", "This is the nineteenth."],
    ["Jack", "Right. We'll find Nell. Let's ask the mayor who went after her."]
  ],
  business: [
    ["Mayor McWuzzle", "And what qualifications do you gentlemen possess?"],
    ["Jack", "Courage, ambition, and an exceptionally strong right arm."],
    ["Melvin", "I have considerable experience with the deceased."],
    ["Mr. Farty Pants", "And I am thoroughly familiar with the brewing industry's finest products!"],
    ["Mayor McWuzzle", "You're the first volunteers we've had."],
    ["Jack", "Naturally!"],
    ["Mayor McWuzzle", "You're also the only volunteers we've had."],
    ["Melvin", "Ah."],
    ["Mr. Farty Pants", "Splendid! No competition!"],
    ["Mayor McWuzzle", "The livestock have gone berserk. The dead are wandering the countryside, and nobody who's gone near the brewery has been able to tell me what's happening."],
    ["Jack", "Sounds like the place needs a bit of McDurgan ingenuity."],
    ["Mayor McWuzzle", "If you can help restore order, we'll be in your debt."],
    ["Jack", "And if we get the brewery running?"],
    ["Mayor McWuzzle", "Drinks on the village."],
    ["Jack", "GENTLEMEN! WE HAVE OURSELVES A MISSION!"],
    ["Mr. Farty Pants", "HO HO HO! MAGNIFICENT!"],
    ["Melvin", "Should we ask for directions first?"],
    ["Jack", "Aye. Good thinking."],
    ["Mayor McWuzzle", "East. Start at the farms. That’s where we lost Nell’s trail."],
    ["Mr. Farty Pants", "Who went after her?"],
    ["Mayor McWuzzle", "I sent six of my staff to look for her. I've been setting seven places at supper."],
    ["Jack", "We'll bring them home."],
    ["Mayor McWuzzle", "Would you put that in writing?"],
    ["Jack", "Aye. Where do I sign?"],
    ["Mayor McWuzzle", "Anywhere. It's a letter to her mum. I've been staring at it since Tuesday."]
  ],
  knocking: [
    ["Jack", "That's the last of them. Everybody in one piece?"],
    ["Melvin", "Near enough."],
    ["Mr. Farty Pants", "Hush."],
    ["", "Knock. Knock.     Knock."],
    ["Mr. Farty Pants", "That's Nell! Two for the barrels, one for the pie!"],
    ["Jack", "Where's it coming from?"],
    ["Melvin", "Under your feet."],
    ["Jack", "How in God's name do you know that?"],
    ["Melvin", "I spent quite a long time knocking from that side."],
    ["Jack", "Did anyone knock back?"],
    ["Melvin", "No."],
    ["", "Jack kneels and taps the earth twice with his tankard. Then once more."],
    ["", "Knock. Knock.     Knock."],
    ["Jack", "Right. Whoever you are, we're here."],
    ["Mr. Farty Pants", "Jack?"],
    ["Jack", "Aye?"],
    ["Mr. Farty Pants", "Would you mind terribly if I went and got the pie?"],
    ["Melvin", "There’s a search party mark on that fence. It points north, to Timber Road."],
    ["Jack", "Bring the pie. We’ll check the sign at the fork in the woods."]
  ],
  wake: [
    ["Jack", "Well, at least I've got the important thing."],
    ["Jack", "Now where in God's name have I landed?"]
  ],
  gravy: [
    ["Jack", "Ohoho! Me trusty tankard! Best weapon in Ireland! Try asking a barman to refill a sword."],
    ["Jack", "Mind you, that chicken would've gone nicely with a bit of gravy."]
  ],
  assist: [
    ["Jack", "Ha! You've still got a bit of fight in you!"],
    ["Melvin", "Apparently so."],
    ["Jack", "Not bad for a dead man!"],
    ["Melvin", "That's very kind of you."],
    ["Jack", "Where'd you learn that trick with the elbow?"],
    ["Melvin", "I think I was trying to wave."],
    ["Jack", "Well, if you see any more of them, be friendly."]
  ],
  publican: [
    ["Jack", "Your finest pint, my good man!"],
    ["Publican", "Haven't got any."],
    ["Jack", "Your second-finest pint, then."],
    ["Publican", "Haven't got that either."],
    ["Jack", "Your WORST pint!"],
    ["Publican", "Sir, we haven't had a delivery in weeks."],
    ["Jack", "I have fallen through the floor of a perfectly good pub, been assaulted by poultry, and befriended a dead man.",
      { crossed: "One pint back home. I woke in a labyrinth, got out into this valley and made a friend." }],
    ["Melvin", "Hello."],
    ["Jack", "And now you're telling me there's not a drop of beer in the entire establishment?"],
    ["Publican", "That's correct.", { crossed: "Afraid so. What was in that pint of yours?" }],
    ["Jack", "Right. Who's responsible?", { crossed: "No idea. Who brings the beer here?" }],
    ["Publican", "If you hear two knocks and then a third, come and get me."],
    ["Jack", "Why?"],
    ["Publican", "Nell. She drives the brewery cart. She went missing on her last round."],
    ["Melvin", "You still have her glass out."],
    ["Publican", "I set it out every morning. Her friend on Eastern Lane still bakes her a pie. Ask him."],
    ["Publican", "Mind the step on your way out.", { crossed: "And the way out’s straight behind you." }],
    ["Jack", "Is it attached?", { crossed: "Lovely. Last time I needed a way out, I had to fight for it." }]
  ]
};
