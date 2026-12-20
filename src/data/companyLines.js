// Act I, Part 1. Each tuple is a speaker and a complete line before pagination. Jack’s laugh can specify a delay in seconds.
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
  ["Jack", "BAHAHAHAHA! Oh, sweet suffering Jaysus...", { laughAt: 0 }],
  ["Melvin", "If you've quite finished, I was looking for something."]
];

export const pieBanter = [
  ["Mr. Farty Pants", "And here I was about to offer you a stiff drink."],
  ["Mr. Farty Pants", "HO HO HO HO! A STIFF drink!"],
  ["Melvin", "Oh, good. There are two of you."],
  ["Jack", "That's what I said to him!"],
  ["Melvin", "Yes, Jack. I remember."]
];

export const lines = {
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
    ["Melvin", "Of course."]
  ],
  walk: [
    ["Jack", "So, Melvin. What did you do before you were dead?"],
    ["Melvin", "I'm not entirely certain."],
    ["Jack", "Anything come to mind?"],
    ["Melvin", "I remember being rather good at something."],
    ["Jack", "Splendid. We'll narrow it down eventually."],
    ["Melvin", "Thank you, Jack."]
  ],
  tap: [
    ["Jack", "Civilization at last!"]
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
    ["Jack", "Aye, Melvin. And your underwear."]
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
    ["Jack", "Aye. Good thinking."]
  ],
  ambition: [
    ["Mr. Farty Pants", "Jack, my boy, what would you do with a brewery of your own?"],
    ["Jack", "Build another brewery!"],
    ["Mr. Farty Pants", "Ho ho ho! An entrepreneur!"],
    ["Melvin", "That seems unnecessarily complicated."]
  ],
  last_words: [
    ["Jack", "Do you remember your last words, Melvin?"],
    ["Melvin", "Apparently they were ‘That’ll hold.’"]
  ],
  home: [
    ["Melvin", "Have either of you ever forgotten where you live?"],
    ["Jack", "Only after an exceptionally good evening."],
    ["Mr. Farty Pants", "Ha ha! Several, in my experience!"],
    ["Melvin", "How comforting."]
  ],
  shoulder: [
    ["Jack", "Melvin, you've got something on your shoulder."],
    ["Melvin", "Is it my shoulder?"],
    ["Jack", "No, a leaf."],
    ["Melvin", "Oh, good."]
  ],
  company: [
    ["Mr. Farty Pants", "There's something wonderful about a walk with good company."],
    ["Melvin", "Particularly when nobody is chasing us."],
    ["Jack", "Give it a minute."]
  ],
  blue: [
    ["Melvin", "I think my underwear might have been blue."],
    ["Jack", "That's progress!"],
    ["Mr. Farty Pants", "Ho ho! The investigation advances!"]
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
    ["Melvin", "That's very kind of you."]
  ],
  publican: [
    ["Jack", "Your finest pint, my good man!"],
    ["Publican", "Haven't got any."],
    ["Jack", "Your second-finest pint, then."],
    ["Publican", "Haven't got that either."],
    ["Jack", "Your WORST pint!"],
    ["Publican", "Sir, we haven't had a delivery in weeks."],
    ["Jack", "I have fallen through the floor of a perfectly good pub, been assaulted by poultry, and befriended a dead man."],
    ["Melvin", "Hello."],
    ["Jack", "And now you're telling me there's not a drop of beer in the entire establishment?"],
    ["Publican", "That's correct."],
    ["Jack", "Right. Who's responsible?"],
    ["Publican", "Nobody knows. Something happened at the brewery. You'll want to speak with Mayor McWuzzle."],
    ["Publican", "Mind the step on your way out."],
    ["Jack", "Is it attached?"]
  ]
};
