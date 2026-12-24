// Everything anybody says.
//
//   beats   play by themselves, once, the first time their `when` holds
//   topics  things Jack can ask; each leaves the menu once heard
//   idle    what they say when there's nothing new (first match wins, lines rotate)
//   SCENES  beats shared by several people: talk to any of them to start it
//
// `q` ties a beat or topic to a questline (quests.js), which is what puts a mark
// over somebody's head. `set` holds short flag names (flags.js adds the prefix).
// Everything heard can be read again in the journal, under People.
// `lines` may be a function of (has) when the wording depends on what happened.
import { ORDERS } from "./flags.js";

export const J = text => ({ speaker: "Jack", text });
export const S = (speaker, text) => ({ speaker, text });
export const N = text => ({ speaker: " ", text }); // narration
const ask = (text, choices) => ({ text, choices });
const opt = (text, lines, extra = {}) => ({ text, lines, ...extra });

const ORDER_LINES = {
  oats: "One sack of oats a week. Cut thin.", wicks: "Five lamp wicks a month. One always comes back.",
  casks: "Six small casks, stamped with a hare.", scale: "One public scale, adjusted.",
  horse: "One loose horse, every Tuesday, not to be remarked on.", hours: "Night hours for eight porters."
};

const MINUTE = [
  S("Anselm", "“Resolved: that the passenger road be shut tonight. Goods excepted.”"),
  S("Anselm", "“That three persons already below be boarded at the town’s expense until the road reopens. The expense to be charged to nobody.”"),
  J("Charged to nobody."),
  S("Anselm", "Some clerk copied it out and thought it was a name. By the third page he’s N. O’Body. By the tenth, he’s a Mister."),
  S("Anselm", "“That the matter not be discussed.” And then fifty-two years of receipts."),
  J("So it never reopened. And nobody cancelled the dinners."),
  N("Pinned to the page is the first payment: one big brown coin. A harp on one side. On the other, a hen."),
  J("That’s a penny. That’s an Irish penny. My nan had a jar of them.")
];
const LAST_COACH = [
  "I was nineteen. Eleven people and a dog, in the rain, in their good coats.",
  "The man at the arch said goods only. I said, these are good. He said that isn’t a plural.",
  "Three of them went below, to wait where it was dry. He said it’d be an hour.",
  "Then he gave me the waybill. Passengers, it said. So I wrote: nobody.",
  J("…N. O’Body."),
  "If there’s no such place, you see, then I didn’t leave them short of it."
];

export const PEOPLE = {
  // ------------------------------------------------------------------ Taproom
  lotte: {
    beats: [
      { id: "lotte_hello", q: "so", title: "A room, and a hare", set: { so_start: true, ld_brid: true, ld_ida: true, ld_roisin: true }, lines: [
        "Three of you came over that bridge, and only two of you knew where you were going.", J("I’m the third. Have you a room?"),
        "Where are you from?", J("Ireland."), "Ah. Then it’s already paid for.", J("By who?"), "Nobody.", J("…Right. Well, tell nobody I said thanks."),
        N("Jack turns his tankard over. Under the handle there’s a lead seal: a hare, running home."),
        J("This is a friend’s mark. It came to Ireland on a pint, and I came back the other way. Has it been through here?"),
        "On a few odd things, going by at odd hours. Ask the people who deal in odd things.",
        "Bríd has the groceries. Ida has the toll. Róisín has the barrels, down in Coopers’ Court."] }
    ],
    topics: [
      { id: "lotte_town", ask: "Who runs this town?", lines: [
        "The guilds set the weights and the wages. The porters lift it all. The carters say they do.",
        "And I set closing time. So, me.",
        "If you want them honest, sit on a bench till evening. They all end up in here."] },
      { id: "lotte_motion", ask: "What’s on the slate behind you?", when: { mo_start: false }, set: { mo_start: true }, q: "mo", lines: [
        "“That Ireland does not exist.” Dieter moves it every year. It’s a tradition.",
        J("And it passes?"), "Every year. Then we have sausages.", J("I’m from Ireland."),
        "Then you’d better change some minds before the vote. I count them. I’m very fair. I’m also very bored."] },
      { id: "lotte_door", ask: "Who bolted the cellar door?", when: { td_doors: true, td_lotte: false }, keep: true, q: "td", lines: [
        J("There’s no bolt on Greta’s side. There’s no bolt on Klaus’s. So what’s in the middle?"),
        "…My cellar stairs.", "I was nineteen. I’d gone down for a jug. And somebody knocked, from under the floor. Three knocks. Very polite.",
        J("And you bolted it."), "I bolted it and I sang so I wouldn’t hear. By morning the brew had burst and they were already shouting at each other.",
        "And I thought, well. That’s loud. That’ll do.",
        ask("What do we tell them?", [
          opt("The truth. I’ll sit beside you.", ["I’d nearly prefer the knocking.", "Tonight, then. When they’re both in."], { set: { td_truth: 1, td_lotte: true } }),
          opt("It was the frost. Leave it at that.", ["The frost.", "Nobody ever fell out with frost. Tonight, then."], { set: { td_truth: 2, td_lotte: true } })])] },
      { id: "lotte_room", ask: "Who really paid for my room?", when: { so_laid: true }, set: { so_room: true }, q: "so", quiet: true, lines: [
        "Mr. O’Body. Strays go on his slate. My gran did it, and her aunt before.", J("Strays."),
        "People who turn up with nowhere to be from. You’re the fourth since I’ve had the keys.",
        J("Where did the other three go?"), "They were gone by morning. I thought they were just… early risers.",
        N("Lotte puts a second bolt on the front door that night. This time she tells everybody.")] },
      { id: "lotte_eoin", ask: "Would you take on a quiet lad?", when: { ko_met: true, ko_home: false }, set: { ko_lotte: true }, q: "ko", lines: [
        J("He’s neat, he’s honest, and he can’t look at porridge."),
        "Nobody’s looked at porridge in here since my gran. Can he wash a glass?", J("He’s an eel man."), "Then the glass won’t surprise him."] },
      { id: "lotte_call", ask: "Get everybody in here tonight.", when: { so_ready: true }, set: { meet_called: true }, q: "so", title: "Calling the town in", end: true, lines: [
        "Everybody? On a night with no music?", J("Tell them Nobody’s buying."),
        "…Oh, that’s very good. They’ll be here in ten minutes."] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["I’ve wiped the slate. First time it’s been clean since my gran. I keep looking at it.", "Your room’s still paid for. By me. It’s a much worse rate."] },
      { when: { td_lotte: true, td_done: false }, lines: ["Tonight, when they’re both in. Don’t let me go down for a jug."] },
      { when: { phase: 2 }, lines: ["We’re shut. Sit down."] },
      { lines: ["When the Weighhouse shuts, the shouting moves in here. At least here it’s in tune.", "Eat something. You’ve the elbows of a much hungrier man."] }
    ]
  },
  // ------------------------------------------------------------- Beer and Spirits
  greta: {
    beats: [{ id: "greta_hello", title: "Beer Guild", lines: [
      "Märzen. Brewed in March, kept cold all summer. First glass goes to the guest.",
      J("In Ireland the guest gets the better beer. Irish beer."), "Then bring a cask of it. We’ll taste them blind. You can keep your eyes open."] }],
    topics: [
      { id: "greta_klaus", ask: "What’s behind the big door?", set: { td_start: true, td_greta: true }, q: "td", lines: [
        "A cellar. We shared it, Beer and Spirits. Till a certain person bolted it on the first night of the frost.",
        "Forty gallons of wedding brew behind it. It split like a boiled egg.", J("Whose wedding?"),
        "…That isn’t the point of the story.", J("Which certain person?"), "He’ll be across the way, writing labels."] },
      { id: "greta_seal", ask: "Do you know this hare?", lines: [
        "The Returning Hare. A small house, own collection yard. The McGuffins. Lovely beer, terrible invoices.",
        J("I came in with one. He’s over at the Barm House."), "I know. We’ve moved the glasses."] },
      { id: "greta_box", ask: "Who opened Mr. O’Body’s account?", when: { so_laid: true, td_done: false, so_minute: false }, set: { td_start: true, td_box: true }, q: "so", quiet: true, lines: [
        "Before my time. It’d be in the guild strongbox. That takes two keys.", J("And you’ve one."),
        "And the other one’s across the way, labelled, I’ve no doubt, “Key”. Get him to say good morning first, and we’ll see."] }
    ],
    idle: [
      { when: { so_done: true, td_done: true }, lines: ["We’re calling it The Unbolted. Klaus wanted “Joint Brew Number One, Pear, Unfiltered”. I let him put that on the back."] },
      { when: { td_done: true }, lines: ["Nine winters of beer and not one of them had pear in it. What was I doing?"] },
      { when: { phase: 1 }, lines: ["I’m sitting here because I like this corner. It has nothing to do with being able to see the other corner."] },
      { lines: ["Turn the ice. Rinse the glass cold. Two fingers of foam. The rest is showing off."] }
    ]
  },
  klaus: {
    beats: [{ id: "klaus_hello", title: "Spirits Guild", lines: [
      "Smell this. Pear. Same orchard, two casks, a year apart. The older one smells of baked fruit. And regret.",
      J("There’s a label on the door says “Door”."), "In case of fog."] }],
    topics: [
      { id: "klaus_greta", ask: "And what’s that door labelled?", set: { td_start: true, td_klaus: true }, q: "td", lines: [
        "“Not Mine.” It leads to a cellar. I had a half share, till the other half bolted it. From her side.",
        "Forty gallons. I’d grown the pears.", J("Greta says you bolted it."),
        "Does she? Did she say it to you directly? How did she look?", J("Loud."), "…Good. Good."] },
      { id: "klaus_box", ask: "Have you a key to the strongbox?", when: { so_laid: true, td_done: false, so_minute: false }, set: { td_start: true, td_box: true }, q: "so", quiet: true, lines: [
        "One of two. It opens nothing on its own.", J("There’s a lot of that about."), "I’ll turn mine when she turns hers. I’m told that takes a conversation."] }
    ],
    idle: [
      { when: { so_done: true, td_done: true }, lines: ["I have relabelled the door. It says “Ours”. She laughed so hard she had to hold on to it."] },
      { when: { td_done: true }, lines: ["I kept two casks of the pear must. In case. I labelled them “In Case”."] },
      { when: { phase: 1 }, lines: ["From here one can see the whole room. Including that corner. It’s simply geometry."] },
      { lines: ["The grower and the date, on both ends. A barrel rolls. A label falls off. People, likewise."] }
    ]
  },
  // ------------------------------------------------------------------ The scales
  nora: {
    beats: [{ id: "nora_hello", title: "The public scales", lines: [
      "Watch the beam. Thirty pounds with the sack. Two for the sacking. What goes in the public book?",
      { choices: [opt("Twenty-eight.", ["Right. You’d be surprised how often that’s the wrong answer."]), opt("Thirty.", ["Only if you’re planning to grind the sack into flour."])] }] }],
    topics: [
      { id: "nora_seal", ask: "Ever weigh anything with this hare?", set: { ld_gert: true }, lines: [
        "Six small casks. Declared empty. They weigh empty.", J("But?"), "But an empty cask doesn’t slosh. I wrote “sloshes” in the margin. It’s the most I’m allowed.",
        "Gert tuned the beam for that customer in the spring. He had a work order. Ask Gert."] },
      { id: "nora_agnes", ask: "You sealed the bakehouse.", when: { sw_start: true, sw_gert: false }, q: "sw", quiet: true, lines: [
        "Fourteen ounces in every pound loaf. Eleven loaves. I weighed them twice, and I cried on the way home.",
        J("Could the scale be wrong?"), "I’d sooner believe I was."] },
      { id: "nora_short", ask: "Who else was weighed on it?", when: { sw_done: true }, set: { np_short: true, so_light: true }, q: "sw", quiet: true, lines: [
        "Everybody. Every load since spring. Porters are paid by the pound. They’ve been paid light, every week, by me.",
        J("Why would anybody want a scale that reads light?"), "So that a cart with something extra on it reads as honest.",
        J("What’s the something extra?"), "I don’t know. It sloshes."] }
    ],
    idle: [
      { when: { sw_done: true, sw_told: 1 }, lines: ["He comes at two every day to check the pivot. It’s never been so checked. Don’t say anything."] },
      { when: { sw_done: true }, lines: ["Sixteen to the pound. I say it out loud every morning now. People have started saying it back."] },
      { when: { phase: 1 }, lines: ["I read the whole day’s book back before I lock it. It’s very restful. Nothing in it has ever surprised me."] },
      { lines: ["Both parties watch the beam settle. Then nobody has to be believed.", "It’s never wrong. That’s the whole point of it."] }
    ]
  },
  gert: {
    beats: [{ id: "gert_hello", title: "Scale Repair", lines: [
      "A good beam swings free. Even a bit of string at the pivot can cost a baker her… her, um. Breakfast.", J("That’s very specific."), "Is it?"] }],
    topics: [
      { id: "gert_seal", ask: "Do you know this hare?", set: { so_scale: true }, q: "so", lines: [
        N("Gert drops a spanner. Then he picks it up and drops it again."),
        "That was on a work order. “One public scale, to be adjusted. N. O’Body.”", J("And you did it?"),
        "It was very official. It had a border."] },
      { id: "gert_confess", ask: "Tell me about the string, Gert.", when: { sw_known: true, sw_gert: false }, keep: true, q: "sw", lines: [
        "It’s only two ounces in the pound. The order said the beam read heavy.", J("Did it read heavy?"), "…No. It was perfect. She keeps it perfect.",
        "Then Agnes got sealed. And by then I’d have had to say.", "Nora’s never had a wrong weight in her life. I’ve given her eight months of them.",
        ask("So who’s going to tell her?", [
          opt("You are. I’ll stand beside you.", ["…Could you stand slightly in front?"], { set: { sw_told: 1, sw_gert: true, so_scale: true } }),
          opt("I will. You bring the ladder.", ["I’ll bring the ladder. I’ll stay up it."], { set: { sw_told: 2, sw_gert: true, so_scale: true } }),
          opt("Let’s start with Agnes.", ["Oh no. Oh, she’ll be so loud."], { set: { sw_told: 3, sw_gert: true, so_scale: true } })])] }
    ],
    idle: [
      { when: { sw_done: true, sw_told: 1 }, lines: ["Two o’clock every day. She says “mind the beam”. I say “I will”. It’s going very well."] },
      { when: { sw_done: true }, lines: ["She let me hold the pound weight. The real one."] },
      { when: { sw_gert: true }, lines: ["Down at the scales. Together. Before I think about it."] },
      { when: { phase: 1 }, lines: ["I have one drink and I listen for squeaks. There’s one in the third stair."] },
      { lines: ["It’s swinging nicely. Everything’s swinging nicely. Why do you ask?"] }
    ]
  },
  agnes: {
    beats: [
      { id: "agnes_hello", q: "sw", title: "Sealed for short weight", set: { sw_start: true, sw_exhibit: true }, lines: [
        "Don’t touch the seal. It’s official. It’s wax, spite, and official.", J("What did you do?"),
        "I baked a pound loaf that weighs a pound. That scale says fourteen ounces. Eleven years I’ve weighed dough by hand. Look at these arms.",
        J("Those are honest arms."), "Here. Exhibit A. Put that on any other scale in town. Do NOT eat it."] }
    ],
    topics: [
      { id: "agnes_loaf", ask: "Bríd’s scale says sixteen ounces.", when: { sw_loaf: true, sw_gert: false }, q: "sw", quiet: true, lines: [
        "SIXTEEN. I knew it. I’ll have it stitched on a flag.", "So either Nora’s bent or the beam is. And Nora once fined herself.", J("Who minds the beam?"), "Gert. Poor lamb. He’d never."] },
      { id: "agnes_note", ask: "Could a twist hold a note?", when: { sw_done: true, so_laid: true, so_done: false }, set: { agnes_note: true }, lines: [
        "A letter, a file, or a small bird. What are we sending, and who to?", J("Hope, mostly. I don’t know who to."), "Then I’ll put salt on it."] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["Three dozen before dawn, and one that isn’t for sale. You know the one."] },
      { when: { sw_done: true }, lines: ["Mind, it’s hot! Smell that! That’s sixteen ounces of smell!", "Hilda’s pot goes back tonight under the biggest loaf she’s ever seen."] },
      { when: { phase: 1 }, lines: ["I’m drinking the flour money. It’s going down in very exact measures."] },
      { lines: ["I get up at four and stand here. My arms don’t know we’re shut.", "The first carter used to eat a twist with one finger still through the reins. Now he just looks at me."] }
    ]
  },
  // ------------------------------------------------------------------- Supplies
  brid: {
    beats: [{ id: "brid_hello", title: "General Goods", lines: [
      "Mind the step. The step’s not for sale.", "Oats, string, soap, and what people are saying. All by weight."] }],
    topics: [
      { id: "brid_seal", ask: "Do you know this hare?", set: { so_oats: true, np_prepaid: true, ld_elsa: true }, q: "so", lines: [
        "On a docket, every Monday. Mr. N. O’Body. One sack of oats, cut thin.", J("How thin?"),
        "He’s very firm on it. I sent decent ones once and he sent a note back. “Thinner.”", J("And you’ve met him?"),
        "Nobody has. He pays in advance, so I never got curious.", "He buys something off Elsa as well. Up Loom Lane. She sews my sacks."] },
      { id: "brid_loaf", ask: "Would you weigh a loaf for me?", when: { sw_exhibit: true, sw_done: false }, set: { sw_loaf: true }, q: "sw", lines: [
        N("Bríd puts Exhibit A on her own little counter scale."), "Sixteen ounces. On the nose.", J("Nora’s says fourteen."),
        "Then Nora’s is wrong. And you’ll notice I said that very quietly."] },
      { id: "brid_bread", ask: "What’s the loaf with the cross on?", set: { di_bread: true }, lines: [
        "Nobody’s bread, my gran called it. Soda and buttermilk. You cut a cross on top to let the fairies out.",
        J("That’s soda bread. That’s my mam’s bread."), "It’s just bread, love.",
        N("She gives him the heel of it, with butter. It’s exactly right. Jack doesn’t say anything for a bit.")] },
      { id: "brid_truth", ask: "I know who eats your oats.", when: { so_laid: true, so_done: false }, set: { so_brid: true }, q: "so", quiet: true, lines: [
        J("There’s a labyrinth under the hill. They put you in it if you’ve seen the wrong cart. I woke up there. I found the bowl."),
        "…Were they very thin?", J("You could see the pattern on the bottom."),
        "Eleven years I’ve been cutting them thinner. He kept saying thinner, and I thought, there’s a man with a delicate stomach.",
        "Well. He can have a delicate war."] }
    ],
    idle: [
      { when: { so_choice: 1 }, lines: ["One sack by the back door. Thick ones. In case anybody comes up those stairs hungry."] },
      { when: { so_done: true }, lines: ["Cut thick, with a bit of honey in the middle. The docket still says thin. I’ve terrible eyesight."] },
      { when: { np_done: true }, lines: ["Shelves are full! I’d forgotten what the top one was for."] },
      { lines: ["Half the shelf’s sitting in a yard on a strike. You can have string. There’s loads of string.", "If you’re taking the hill road, take water twice."] }
    ]
  },
  elsa: {
    beats: [{ id: "elsa_hello", title: "Loom Lane", set: { di_sacks_on: true }, lines: [
      "I put one blue thread through every sack I weave. When one turns up as a pillowcase, I know.", J("Does that happen a lot?"),
      "Three are out there now. If you see them, I’d like to know where. I shan’t be cross. I’ll be informed."] }],
    topics: [
      { id: "elsa_seal", ask: "Do you know this hare?", set: { so_wicks: true }, q: "so", lines: [
        "Mr. O’Body. Five lamp wicks, every new moon. And every month, one comes back unburnt.",
        J("Five lamps. And one of them kept dark."), "How would you know that?", J("I’ve lit them. There was a rule on the wall about it.")] },
      { id: "elsa_thread", ask: "Is this your blue thread?", when: { sw_pivot: true, sw_done: false }, set: { sw_thread: true }, q: "sw", quiet: true, lines: [
        "It is. Off an oat sack. See the wax? Where was it?", J("Tied round the pivot of the public scale."),
        "Then somebody tied it who uses whatever’s nearest, and does it very neatly.", "There’s only one man in town who ties a bow on a boiler."] },
      { id: "elsa_sacks", ask: "I found your three sacks.", when: { di_threads: true }, set: { di_sacks: true, schnitzel_coin: { add: 8 } }, lines: [
        J("A pillow, an apron, and a curtain in a cellar."), "A curtain!", N("Elsa sits very straight. She may be about to cry, or to weave something."),
        "Let them keep them. I only wanted to know they’d gone to good homes.", "Eight coins, for the census."] },
      { id: "elsa_row", ask: "Where was Passenger Row?", when: { so_laid: true, so_minute: false }, set: { row_elsa: true }, q: "so", quiet: true, lines: [
        "They changed all the names. Mother said that on Passenger Row you could smell barm on one side and horses on the other."] }
    ],
    idle: [
      { when: { so_choice: 2 }, lines: ["Two threads on the right sack, so they’ll know which one to open. It’s the first time I’ve ever sewn a secret. I liked it."] },
      { when: { so_done: true }, lines: ["I sent the fifth wick back burnt. Let him wonder who lit it."] },
      { when: { phase: 1 }, lines: ["The light’s no good after six, so I come out and look at other people’s hems."] },
      { lines: ["When the loom stops for tea, the whole lane comes round. They think I don’t know why."] }
    ]
  },
  // -------------------------------------------------------------- Coopers’ Court
  roisin: {
    beats: [
      { id: "roisin_hello", q: "ko", title: "A saucer of milk", set: { ko_start: true }, lines: [
        "Mind the saucer! That’s for the kobold.", J("The what?"),
        "In the loft. Sweeps the shavings, sorts the staves, never a word. Three weeks now.",
        J("And you’ve seen him?"), "Seen him? That’d be rude.", "The cat used to get the milk. Look at her. She was a much rounder cat.",
        "Go up and say hello if you like. If he turns you into anything, shout which."] },
      { id: "roisin_met", q: "ko", title: "About your kobold", when: { ko_met: true, ko_home: false }, set: { ko_told: true }, lines: [
        J("Your kobold’s a man called Eoin. He sells eels."), "A kobold who sweeps, sorts staves AND does eels?", J("He’s a man, Róisín."),
        "He can be both. I’m not here to put people in casks.", "Will he be wanting the milk?"] }
    ],
    topics: [
      { id: "roisin_seal", ask: "Do you know this hare?", set: { so_casks: true }, q: "so", lines: [
        "The Returning Hare! Gran made the casks for the McGuffins. That mark means it’ll come home.",
        J("Farty McGuffin hasn’t bought a cask in years."), "No. It’s Mr. O’Body now. Six small ones a month. And they never do come home.",
        "Which is a funny thing, for that hare."] },
      { id: "roisin_hare", ask: "Eoin’s frightened of that hare.", when: { ko_hare: true }, set: { hare_two: true }, q: "ko", quiet: true, lines: [
        "Of the hare? It’s a promise, that hare. It’s the whole trade in one picture. You send a thing out, it comes back.",
        J("Somebody’s been putting it on doors that only open one way."), N("She takes the branding iron off its hook and puts it in her apron."),
        "Then they can’t have it."] }
    ],
    idle: [
      { when: { ko_home: 3 }, lines: ["He signs for the milk now. Lovely handwriting. You’d know he was a kobold."] },
      { when: { ko_done: true }, lines: ["I still put the saucer out. The cat’s delighted. And you never know."] },
      { when: { so_done: true }, lines: ["I’m only burning the hare on casks I’d walk home myself."] },
      { lines: ["I believe in everything. It saves a lot of time.", "Hear that? That’s the sound of somebody up there not making a sound."] }
    ]
  },
  eoin: {
    beats: [{ id: "eoin_hello", q: "ko", title: "Out of the hay", lines: [
      "Eoin. From Ballyvaughan. I sell eels. I’m sorry about the milk.", J("Jack. How did you end up in the hay?"),
      "I saw a cart go down a lane that wasn’t there. I told one person. A lovely woman. She gave me a scone.", J("Mine was a pint."), "And then the floor?", J("And then the floor."),
      "Six days. There was a very big fella on the front gate. So I went round by the goods, and walked out behind the horse, like luggage."] }],
    topics: [
      { id: "eoin_notes", ask: "Was it you left the notes?", q: "ko", quiet: true, lines: has => [
        J("“Took me six days. You can have it for free.”"), "Somebody READ that?", J("I’d be in there yet."),
        N("Eoin looks at the floor for a while. He’s smiling at it."),
        ...(has("t5_note_wl_bowl") ? ["I’d a rubbing, too. Of the hare. I put it under the bowl.", J("I found it. That’s how I knew the mark meant something."), "I never knew what. It was on every bowl.", J("Pies, mostly. It’s a long story. He’s over at the Barm House.")]
          : ["I left a rubbing as well, of that mark. Under the bowl.", J("I never looked under the bowl."), "No. Well. You’d have been in a hurry."])] },
      { id: "eoin_cell", ask: "What did you see in there?", set: { eoin_cell: true }, q: "ko", lines: [
        "A bowl, a lamp, a hatch. Never a face. The sacks had one blue thread in them. I used to talk to it.",
        J("Was there anybody else?"), "Tapping, some nights. Through the wall. Three knocks. Very polite.", "I tapped back. I hope that was all right."] },
      { id: "eoin_hare", ask: "Do you know this hare?", set: { ko_hare: true }, q: "ko", quiet: true, lines: [
        N("Eoin goes back into the hay."), "Put that away!", J("It’s only a brewery. I know the man. He makes pies."),
        "It’s on the bowl. It’s on the hatch. It’s on the inside of the door, where the handle should be.",
        N("Jack turns the tankard round. After a while the hay comes back out.")] },
      { id: "eoin_home", ask: "You can’t live in hay.", when: { ko_home: false }, keep: true, q: "ko", lines: [
        "It’s the best hay I’ve ever had.", ask("But go on. Where would have me?", [
          opt("Lotte wants somebody for the glasses.", ["A pub. With other people in it. Would they mind me being quiet?", J("They’ve been waiting for somebody quiet for years.")], { when: { ko_lotte: true }, set: { ko_home: 1, ko_done: true, give_pebble: { add: 1 } } }),
          opt("Edda has a spare bed, and porters’ work.", ["Lifting things. And then putting them down again. That sounds lovely."], { when: { ko_edda: true }, set: { ko_home: 2, ko_done: true, give_pebble: { add: 1 } } }),
          opt("Stay. Róisín thinks you’re a kobold.", ["It’s steady work, is it?", J("There’s milk.")], { set: { ko_home: 3, ko_done: true, give_pebble: { add: 1 } } }),
          opt("Let me ask around first.", ["No rush. I’ll sort the staves again."])])] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["I’ll go back up to that arch with you. When it’s time. I know which side the draught comes from."] },
      { when: { ko_home: 1 }, lines: ["A man tipped me today. I tried to give it back. He got quite upset."] },
      { when: { ko_home: 2 }, lines: ["Edda and me both don’t sleep. We’ve a rota."] },
      { when: { ko_home: 3 }, lines: ["I did the staves by height, then by mood. She was thrilled.", "I painted you the way I came. On the pebble. It’s not to scale. It’s a pebble."] },
      { lines: ["You’re the first person I’ve talked to in a month that wasn’t a thread."] }
    ]
  },
  // ------------------------------------------------------------- Quay and carts
  ida: {
    beats: [{ id: "ida_hello", title: "Quay Office", lines: [
      "Feet. Thank you. Bridge toll is one coin, waived for anybody who can spell “aqueduct”.", J("A-Q…"), "Go on through."] }],
    topics: [
      { id: "ida_seal", ask: "Seen this hare on anything?", set: { so_horse: true, lh_start: true, lh_ida: true, ld_edda: true }, q: "so", lines: [
        "One bell for a laden wagon. Two for a loose horse. On Tuesdays there is a loose horse.", J("Every Tuesday?"), "She’s very punctual.",
        J("With a hare on her harness?"), "Harness is not a matter for the toll.",
        "And Mr. O’Body gives handsomely to the river wall. In case anybody was going to bring that up."] },
      { id: "ida_edda", ask: "Edda says your horse has wheels.", when: { lh_both: true, lh_done: false }, set: { lh_admit: true }, q: "lh", quiet: true, lines: [
        "Edda ought to be asleep.", "…It has wheels. The first night I was alone, it was dark, and there was nobody holding the reins. So I wrote “loose horse”.",
        "After that it would have been a correction. I don’t make corrections. I give them."] },
      { id: "ida_flood", ask: "What’s the line on the wall?", set: { di_flood: true }, lines: [
        "High water, last spring. I drew it from up on the desk, with the chalk in one hand and the cash box in the other.",
        J("It’s over my head."), "It was over the school. We got everybody out. Then I asked four guilds for a wall, and got four very nice letters.",
        "Then Mr. O’Body sent money. So you’ll forgive me for not asking him what it was for."] },
      { id: "ida_row", ask: "Where was Passenger Row?", when: { so_laid: true, so_minute: false }, set: { row_ida: true }, q: "so", quiet: true, lines: [
        "It’s in the first toll book. “Passenger Row: third lamp north of the scales. Wait for the bell.”", "There’s no third lamp now. There’s only a coach lane nobody uses."] },
      { id: "ida_truth", ask: "I followed your loose horse.", when: { lh_seen: true, lh_done: false }, keep: true, q: "lh", lines: [
        J("There’s nobody driving. She does the round by herself."), "Then it IS a loose horse.", J("It is."), "I was right.", J("You were completely right."),
        "I’ve felt sick about it for eight months, and I was RIGHT.",
        ask("What do I put in the book?", [
          opt("The truth. Laden cart, no driver.", ["It’ll be read out at the quarter meeting, in front of everybody.", "Good. I’ve a very clear reading voice."], { set: { lh_book: 1, lh_done: true, schnitzel_coin: { add: 8 } } }),
          opt("“Loose horse.” Don’t warn anybody.", ["A true entry that’s also a trick. Father would be so proud. Mother would have left the room."], { set: { lh_book: 2, lh_done: true, schnitzel_coin: { add: 8 } } })])] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["I’ve written to Mr. O’Body to return his donation. I addressed it to the wall.", "Two bells tonight. And then I’m going to walk along beside her."] },
      { when: { lh_done: true }, lines: ["I leave a lamp out for her now. It’s not toll business. It’s just manners."] },
      { when: { phase: 2 }, lines: ["You’re out late. If you’re waiting for a horse, there’s a bench. I didn’t say which horse."] },
      { lines: ["The bridge is safe, the wall is sound, and the ducks are on a warning."] }
    ]
  },
  edda: {
    beats: [
      { id: "edda_tag", title: "A luggage label", when: { so_tags: true }, set: { edda_tag: true, edda_tickets: true, give_camomile: { add: 1 } }, lines: [
        N("Jack puts a luggage label on the table. “N. Farrell. Two seats.”"), "…That’s her writing.",
        J("It was on a peg, up at the old yard. Somebody’s kept the dust off it."), "She always did take the window seat. I was to have the aisle.",
        N("Edda turns it over, and over, and puts it in her pocket, and leaves her hand there."),
        "I still polish her shoes, you know. By the door. Don’t tell the motion.", "Here. It’s only camomile. It’s never worked on me."] },
      { id: "edda_hello", title: "Porter’s Rest", lines: [
        "Come in, I’m not asleep. I’m never asleep.", "My father counted carts to drop off. Trouble was, he’d wake up to count them back."] }
    ],
    topics: [
      { id: "edda_carts", ask: "What do you count?", set: { lh_start: true, lh_edda: true, ld_ida: true }, q: "lh", lines: [
        "Six carts go to bed in Maeve’s yard. Some nights, seven go past my window.", J("Ida says there’s a loose horse."),
        "Loose horses don’t have iron tyres. Ida knows that. Ida taught me “tyres”.", "Tuesdays. After the last lamp. Sit on a bench by the quay and be quiet, if you’re able."] },
      { id: "edda_tickets", ask: "You don’t laugh when I say Ireland.", set: { edda_tickets: true }, lines: [
        "My mother had two tickets. Hers and mine. I was eight.", "They shut the road the night we were going. She kept her good shoes by the door for seventeen years.",
        J("I’m sorry."), "She had very good shoes. It seemed a pity not to mention it."] },
      { id: "edda_eoin", ask: "Have you a spare bed?", when: { ko_met: true, ko_home: false }, set: { ko_edda: true }, q: "ko", lines: [
        J("He’s quiet. He’s been a kobold."), "Does he sleep?", J("Not much."), "Then we’ll get on. Niamh snores like a cooperage."] },
      { id: "edda_seven", ask: "I followed the seventh cart.", when: { lh_seen: true }, set: { lh_told: true }, q: "lh", quiet: true, lines: [
        J("It’s a horse on her own. She stops at the doors and people load her in the dark."), "On her own?",
        "That’s worse. I always gave him a hat. The driver. I’d a whole face for him.", "Seven, then. And I’ll say goodnight to her."] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["I slept. Four hours, straight through. I woke up and didn’t know what to do with myself. I made soup."] },
      { when: { phase: 2 }, lines: ["Four. Five. Six. …Ssh."] },
      { when: { phase: 1 }, lines: ["I like the square at this hour. Everybody’s going home and thinks nobody’s noticed them."] },
      { lines: ["Niamh’s bed is the one that looks like a fight. Mine’s the one that looks like a shop."] }
    ]
  },
  ernst: {
    beats: [{ id: "ernst_hello", title: "The boatman", lines: [
      "Forty years I rowed this river. Then they built a bridge, forty feet from my boat. Forty!", J("Where would you have put it?"), "Somewhere people didn’t want to go."] }],
    topics: [
      { id: "ernst_carrots", ask: "Why are there carrots on the wall?", set: { di_carrots: true, lh_start: true }, lines: [
        "The children leave them. For the night horse.", J("Do they ever see who’s driving?"), "They say nobody is. They say she’ll take the carrot but she won’t stop for a chat.",
        "I say children say things."] },
      { id: "ernst_fares", ask: "Do you still get any fares?", set: { di_sock: true, give_sock: { add: 1 } }, lines: [
        "Sundays. I row people out to look at the bridge.", "One left his sock. I’ve looked for him every Sunday since. You have it. It’s haunting me."] },
      { id: "ernst_row", ask: "Did your father row passengers?", when: { so_laid: true, so_minute: false }, set: { row_ernst: true }, q: "so", quiet: true, lines: [
        "Eleven of them, last load ever. Trunks, a dog, a clock. “Up past the scales,” he told them, “and stop at the smell of horse.”",
        "He waited to row them back. They’d only paid one way. He was like that."] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["If that road opens there’ll be people. People with trunks. A bridge can’t carry a trunk for you. …Just saying."] },
      { when: { phase: 1 }, lines: ["Best light for looking at a bridge, this. Makes it look nearly sorry."] },
      { lines: ["That’s the bridge. I’m not looking at it. I’m telling you it’s behind me."] }
    ]
  },
  // ------------------------------------------------------------- Freight Exchange
  fritz: {
    beats: [{ id: "fritz_hello", title: "Freight Office", lines: [
      "Are you a letter?", J("No."), "Have you got a letter?", J("No."), "Then you’re the best thing that’s happened all week. Sit on anything that isn’t paper."] }],
    topics: [
      { id: "fritz_hours", ask: "Who pays for the night work?", set: { so_hours: true, np_start: true, np_fritz: true }, q: "np", lines: [
        "It’s a standing authorisation. “Night hours. N. O’Body.” I sign it every Tuesday.", J("What’s it for?"),
        "I don’t read it. If I read it I’d have to have an opinion.", J("And the porters aren’t getting paid."), "Aren’t they? They never said!",
        N("One of the desk drawers is humming with the strain of being shut.")] },
      { id: "fritz_seal", ask: "Do you know this hare?", when: { so_hours: false }, set: { so_hours: true }, q: "so", lines: [
        "It’s on the night docket. Mr. N. O’Body. I sign for him.", J("Why don’t they sign for themselves?"), "I assumed he was shy."] },
      { id: "fritz_drawer", ask: "It’s about the drawer, Fritz.", when: { np_letters: true, np_done: false }, q: "np", quiet: true, lines: [
        "I was going to open them on a day I felt strong.", J("They’re from Niamh. She asked eleven times."), "…I filed them under Weather. It’s where I put things I can’t do anything about."] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["I read it this time. Every word. Then I didn’t sign it. I had to lie down, but I didn’t sign it."] },
      { when: { np_done: true }, lines: ["One letter a day, before breakfast. Yesterday’s was an invitation! To something in March! But still!"] },
      { when: { phase: 1 }, lines: ["I’m going home at six. It’s been six for ages."] },
      { lines: ["I read the driver the weight. He reads me the destination. Between us we catch most of the blots."] }
    ]
  },
  maeve: {
    beats: [{ id: "maeve_hello", title: "Carters’ Hall", lines: [
      "If you’re a porter, I’m not talking to you. If you’re not, take the other end of this.", N("Jack takes the other end of it. It’s extremely heavy. She talks for five minutes. He hears none of it."),
      "You’d have made a porter. Pity."] }],
    topics: [
      { id: "maeve_stop", ask: "Why has the yard stopped?", set: { np_start: true, np_maeve: true }, q: "np", lines: [
        "Niamh. I taught that girl to lift. One Wednesday she sat down on a crate, and she hasn’t got up since.", J("What does she want?"),
        "She never said! She never asked! She just stopped!", "And I’ve a cart gone missing every Tuesday, and back every Wednesday with mud on it. Nobody’ll tell me who has it."] },
      { id: "maeve_row", ask: "What’s up past the coach house?", when: { so_minute: true }, set: { maeve_road: true }, q: "so", quiet: true, lines: [
        "Nothing. A lane. It’s off the rota.", J("Off it since when?"), "Since before the rota. Whoever wrote the first one left a gap at the top, and we’ve all just copied the gap."] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["I’ve put the north lane back on the rota. Top line. There was a gap all ready for it.", "Whoever goes past that arch goes with a pass, a lamp and a second lamp. Your two friends have asked already. One of them asked about lunch."] },
      { when: { np_done: true }, lines: ["She’s coming for dinner. She’s bringing a pudding. I don’t know what to do with my face."] },
      { when: { phase: 1 }, lines: ["I count the crates every evening. Same number. It’s the worst game I’ve ever played."] },
      { lines: ["First cart over checks the stones. Last cart lights the lamp. Same poor devil most days."] }
    ]
  },
  niamh: {
    beats: [{ id: "niamh_hello", q: "np", title: "On strike", set: { np_start: true, np_niamh: true, ld_fritz: true }, lines: [
      "Don’t lean on that. That crate’s on strike.", J("The crate?"), "In solidarity.",
      "Every Tuesday, after dark, eight of us load a cart. And nobody pays us for it.", J("Nobody… or Nobody?"), "Is there two of them?",
      "I asked in writing. Eleven times. Fritz has the letters. Fritz signs for the work. Go and look at Fritz."] }],
    topics: [
      { id: "niamh_seal", ask: "Is this hare on the night crates?", set: { so_hours: true }, q: "so", lines: [
        "On every one. Here’s the chit. “Night hours, eight porters. Charge to N. O’Body.”", J("What’s in them?"),
        "Heavier than it says. And one of them hummed.", J("Hummed?"), "Not a tune."] },
      { id: "niamh_maeve", ask: "Maeve says you never asked.", when: { np_maeve: true, np_done: false }, q: "np", quiet: true, lines: [
        "Never ASKED?", N("Three crates away, a pigeon leaves."), "I asked eleven times. In my good writing. I didn’t ask HER, because I shouldn’t have to, because she’s Maeve."] },
      { id: "niamh_short", ask: "You’ve been paid light since spring.", when: { np_short: true }, set: { np_told_short: true }, q: "np", quiet: true, lines: [
        J("The scale was two ounces out in the pound. Nora only just found out."), "Two ounces. In the POUND.", N("Niamh does the sum on her fingers, and then on Jack’s."),
        "That’s a cow. That’s a whole cow I’ve been carrying for free."] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["Next Tuesday we load it in the open, with lamps, singing. Let him send a note about that."] },
      { when: { np_deal: 1 }, lines: ["Night book’s open on the desk. Every name, every hour. I’ve signed mine so hard it’s on the next page too."] },
      { when: { np_done: true }, lines: ["Mind your back! Isn’t that lovely? Nobody’s had to mind their back in a month."] },
      { when: { phase: 1 }, lines: ["Edda’s counting, and I’m trying to sleep, and she does it out loud when she gets past five."] },
      { lines: ["I’ve been sitting for a month. I’m stronger than I’ve ever been and it’s all going to waste."] }
    ]
  },
  // ------------------------------------------------------------ Coaches and paper
  dieter: {
    beats: [{ id: "dieter_hello", title: "No such place", lines: [
      "Where are you from, then?", J("Ireland."), "Ireland! And after lunch shall I hitch up the moon?", J("I was there last month."),
      "You were somewhere last month, I’ll give you that. Go easy on the mushrooms."] }],
    topics: [
      { id: "dieter_motion", ask: "What have you against Ireland?", set: { mo_start: true }, q: "mo", lines: [
        "Nothing! There’s nothing there to be against!", "If there was an Ireland, somebody would’ve sent a bill. That’s logic. I move it every year.",
        J("What if I brought you a man from Ballyvaughan?"), "Now you’re just making noises."] },
      { id: "dieter_luggage", ask: "Whose is all this luggage?", set: { dieter_lug: true }, lines: [
        "It’s… props. For a play.", J("What’s the play?"), "It’s about luggage.",
        N("There are eleven pieces. Somebody dusts them.")] },
      { id: "dieter_horse", ask: "Is the night horse one of yours?", when: { lh_seen: true }, set: { lh_dieter: true }, q: "lh", quiet: true, lines: [
        "Punctual. Her gran pulled the last coach. I never taught her the round. She just goes.",
        "I leave the gate on the latch and water in the bucket. And I don’t ask. You’d be amazed how long a man can not ask."] },
      { id: "dieter_night", ask: "What happened on Closing Night?", when: { so_minute: true, so_dieter: false }, keep: true, q: "so", lines: [
        "Nothing happened. It was a night. It closed.", { choices: [
          opt("You drove off and left eleven people.", ["…Get out of my coach house.", "No. Take this first.",
            N("He throws a key. It’s a very good throw. He’s had it in his hand a while."), "It’s the back door. Go and read it for yourself. I know what it says."], { set: { so_dieter: 2, so_hard: true, yard_open: true } }),
          opt("Edda’s mother kept her good shoes out.", ["…Seventeen years. I know. I walk the long way round so as not to pass the door.", ...LAST_COACH, "Here. The back door. It’s all still up there. I sweep it."], { when: { edda_tickets: true, so_tags: false }, set: { so_dieter: 1, yard_open: true } }),
          opt("There’s a peg up there with your name on.", ["…You went up.", J("You keep it very clean."), ...LAST_COACH, "I sweep it on Sundays. I tell people I’m at the races."], { when: { so_tags: true }, set: { so_dieter: 1, yard_open: true } }),
          opt("Another time.", ["Any time! Any time but then."])] }] },
      { id: "dieter_sorry", ask: "I read what’s on the wall.", when: { so_hard: true, yard_read: true, so_done: false }, set: { so_dieter: 1, so_mended: true }, q: "so", quiet: true, lines: [
        J("You didn’t shut the road. You were only the one driving on it."), ...LAST_COACH, J("You were nineteen."), "I was, wasn’t I? He’s looked older, all this time."] }
    ],
    idle: [
      { when: { so_done: true, phase: 0 }, lines: ["New lamp, old hook. She’ll need a wash and four wheels, the coach. Three, if you’re not fussy.", "Same time next year I’ll move that Ireland has terrible weather. That one’ll pass."] },
      { when: { so_done: true }, lines: ["I’ve nothing to move. I’ve been sitting here with nothing to move. It’s lovely."] },
      { when: { so_dieter: 1 }, lines: ["I’ll come tonight, if you’re telling them. I’d as soon be there as hear it through a wall."] },
      { when: { phase: 1 }, lines: ["Same motion as last year! Same motion as every year! Who’s buying?"] },
      { lines: ["No passengers. No passengers since I was a lad. I just like the smell of the leather."] }
    ]
  },
  anselm: {
    beats: [
      { id: "anselm_hello", title: "The Town Archive", lines: [
        "A visitor! Sit down. Not there, that’s the letter K.", "Nobody ever comes in here.", J("I keep hearing about him."), "Oh, I do hope that’s a joke. I haven’t had one since spring."] }
    ],
    topics: [
      { id: "anselm_orders", ask: "Can you lay these orders side by side?", when: { so_four: true, so_laid: false }, keep: true, q: "so", lines: has => [
        N("Anselm clears a table by moving one table’s worth of paper onto another table."),
        ...ORDERS.filter(o => has("so_" + o)).map(o => S("Anselm", ORDER_LINES[o])),
        ask("Six shops, one customer. What does a man want with all that?", [
          opt("He’s opening an inn.", ["With oats? I’ve eaten there."], { again: true }),
          opt("He’s keeping a horse.", ["On thin oats? That isn’t a horse. That’s a grudge."], { again: true }),
          opt("He’s keeping people.", [
            J("A bowl of thin oats. Five lamps, one kept dark. I know that room. It’s in the Labyrinth. I woke up in it."), "…You’re certain?", J("“Witnesses in custody.” It’s written on the wall."),
            "Then between us we’ve been catering a prison.", J("And none of ye noticed."), "Each of us noticed one sack.",
            "The account’s old. The first page will be in the guild strongbox: two keys, two guilds, and those two haven’t spoken in nine winters.",
            "Or there’s an address on it. Passenger Row. It isn’t on any map. Tell me which house it is now, and I can pull the drawer."], { set: { so_laid: true } })])] },
      { id: "anselm_row", ask: "About Passenger Row…", when: { so_laid: true, so_minute: false }, keep: true, q: "so", lines: [
        ask("Say which house stands there now, and I’ll find the drawer.", [
          opt("The Old Coach House.", ["Barm on one side, horses on the other. Of course. It’s been sitting there calling itself Old.", N("The drawer sticks. Then it doesn’t."), ...MINUTE], { set: { so_minute: true, so_via: 1 } }),
          opt("The Quay Office.", ["That drawer is knitting patterns. They’re very good, but no."], { again: true }),
          opt("The Barm House.", ["That drawer has a sandwich in it. Whose is… never mind. No."], { again: true }),
          opt("I’ll ask around.", ["Try somebody old. Or somebody’s mother."])])] },
      { id: "anselm_hand", ask: "Who wrote these orders?", when: { so_minute: true }, set: { so_hand: true }, q: "so", quiet: true, lines: [
        "The oats, the wicks and the casks: an old hand, every month for fifty-two years.", "The scale, the toll and the night work are new. This spring. Different hand. Better ink.",
        J("So somebody found an old kindness lying about, and kept using it."), "And improved it. I do dislike it when they’re organised."] },
      { id: "anselm_ireland", ask: "Do you think Ireland’s real?", when: { mo_start: true }, lines: [
        "I think it’s unfiled.", J("That’s not a no."), "It’s the strongest thing I’ve ever said in this building."] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["I’ve made a new drawer. “Ireland, see also: Real.” It’s mostly empty. I look at it a lot."] },
      { when: { phase: 2 }, lines: ["Open till somebody comes. And here you are! I can go to bed!"] },
      { lines: ["We keep the old street names in the margin. Otherwise half the town would’ve been born nowhere."] }
    ]
  },
  // ------------------------------------------------------------------ The lads
  farty: {
    beats: [{ id: "farty_hello", title: "Guild of the Flatus", lines: [
      "Jack! Come in! You’ll not notice a thing. That’s the beauty of a Barm House.", J("This is the guild hall?"), "We lost the last one.", J("Fire?"), "…In a manner of speaking. Ho ho!"] }],
    topics: [
      { id: "farty_business", ask: "How’s the guild business?", lines: [
        "I’m asking them to stand behind Granny’s house. Two seconders and a quiet evening.", J("Have you the seconders?"), "I’ve Hilda. She says I’m very good for the dough.", J("And the quiet evening?"), "One thing at a time, Jack."] },
      { id: "farty_hare", ask: "Somebody’s buying casks with your hare.", when: { so_casks: true, so_done: false }, set: { farty_hare: true }, lines: [
        "Not I. I’ve been drinking out of the same six since Granny.", "She only put that mark on a thing if she’d feed whoever carried it.", J("We’ll get it back."), "I’d sooner know who’s going hungry on the strength of it."] },
      { id: "farty_laid", ask: "It’s all going to the Labyrinth.", when: { so_laid: true, so_done: false }, lines: [
        "Thin porridge? On PURPOSE?", J("Five lamps, and a rule to keep one of them dark."), N("Mr. Farty Pants puts his pie down. Jack has never seen him do that."), "You find me the door, Jack. I’ll bring the gravy."] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["Every chair in the Taproom, and I’d still to borrow two. That’s a good evening."] },
      { when: { phase: 1 }, lines: ["This table rocks. And don’t tell me it’s the floor."] },
      { lines: ["The bread’s risen twice since I came in. I take no credit."] }
    ]
  },
  melvin: {
    beats: [{ id: "melvin_hello", title: "A list of names", lines: [
      "I’ve been very polite. Two of them have fainted.", J("It’s the face, Melvin."), "I did wonder. I thought it might be the list."] }],
    topics: [
      { id: "melvin_list", ask: "Any luck with your names?", set: { melvin_list: true }, lines: [
        "“Gone home.” It’s beside every one of them. The same two words, in the same hand.", J("And did they?"), "I asked what road they took. That’s where it goes quiet."] },
      { id: "melvin_hand", ask: "Would you know this handwriting?", when: { so_hand: true }, lines: [
        "The old hand, no. The new one’s using company ink. It doesn’t blot. I always rather resented that.", J("Blackmalt’s?"), "I said the ink, Jack. Ink gets about."] },
      { id: "melvin_eoin", ask: "I found a man who got out.", when: { ko_met: true }, set: { melvin_eoin: true }, lines: [
        "Would he mind being written down? I’ve kept a page for people who got home. It’s blank.", J("He’s not home yet."), "Then I’ll use pencil."] }
    ],
    idle: [
      { when: { so_done: true }, lines: ["I’ve put three chairs by the door. No names on them yet."] },
      { when: { phase: 1 }, lines: ["Mr. Pants is telling them the one about the hen. I’m the hen."] },
      { lines: ["Third cupboard, bottom shelf. …Sorry. It’s just something I say in offices."] }
    ]
  }
};

// ------------------------------------------------------------------ Shared scenes
export const SCENES = [
  { id: "sw_scene", q: "sw", title: "Sixteen to the pound", who: ["nora", "gert", "agnes"], when: { sw_gert: true, sw_done: false, phase: 0 },
    set: { sw_done: true, schnitzel_coin: { add: 6 }, garden_pretzels: { add: 2 } }, lines: has => [
      ...({
        1: [S("Gert", "The beam’s two ounces light. I did it. There was a work order. I should’ve said. I’m saying."), S("Nora", "Show me."),
          N("She reads the order. She reads it again. Then she climbs up and takes the thread off herself, and the beam lifts, like something waking."),
          S("Nora", "You signed it."), S("Gert", "I sign everything I do."), S("Nora", "…Yes. You do. Two o’clock tomorrow. Bring your tools, and no string.")],
        2: [J("The beam’s two ounces light, Nora. Gert was told to do it, and he did."), S("Nora", "Eight months."), S("Gert", "I was going to say."), S("Nora", "When?"), S("Gert", "Fridays."),
          N("She climbs up and takes the thread off. She doesn’t look at him. She does hold out the ladder for him to take, which is something.")],
        3: [S("Agnes", "TWO! OUNCES!"), N("Every window on the square opens."), S("Agnes", "MY LOAVES ARE SIXTEEN OUNCES AND SO IS EVERY WORD I’M SAYING!"),
          S("Nora", "…The beam is wrong."), N("It’s so quiet you can hear Gert wishing he was a smaller man."), S("Nora", "I was wrong. Agnes, I was wrong. Would you say it again, please, so it goes in the book?")]
      }[has.num("sw_told")] ?? []),
      N("Nora crosses the square and breaks the bakehouse seal with her own key."),
      S("Agnes", "Get in here, all of you. I’ve eight months of bread to do.")] },
  { id: "td_scene", q: "td", title: "Two sides of a door", who: ["greta", "klaus", "lotte"], when: { td_lotte: true, td_done: false, phase: 1 },
    set: { td_done: true, drink_stout: true, garden_foam: { add: 2 } }, lines: has => [
      ...(has.num("td_truth") === 1 ? [
        S("Lotte", "It was me. I bolted it. I was frightened, and then I was ashamed, and then you were both so busy."),
        S("Greta", "Nine winters."), S("Klaus", "Nine winters and four months."), S("Greta", "You kept count?"), S("Klaus", "I label things."),
        S("Lotte", "I’m sorry. I’d have told you, only you’d stopped being in the same room to tell."), N("Greta reaches over and pulls her sister’s hair, once, quite hard. That seems to settle it.")
      ] : [
        S("Lotte", "Jack’s been down to look. It was the frost. Shot the bolt straight across."), S("Greta", "Frost. Shot a bolt."), S("Klaus", "Sideways."), S("Greta", "…It was a very cold winter."), S("Klaus", "Exceptionally."),
        N("They both look at Lotte. Neither of them says it. Lotte finds a glass that needs a great deal of polishing.")
      ]),
      S("Klaus", "I still have two casks of the pear must."), S("Greta", "I still have the yeast."), S("Lotte", "…I still have the key."),
      N("There’s stout on the house, and something new on the slate by the time the glasses are dry.")] },
  { id: "td_strongbox", q: "so", title: "The guild strongbox", who: ["greta", "klaus"], when: { td_done: true, so_laid: true, so_minute: false },
    set: { so_minute: true, so_via: 2 }, lines: [
      S("Greta", "Two keys."), S("Klaus", "Two keys."), J("Ye’ve been practising that."),
      N("They turn them together. Inside: one ledger, one coin, one very old sandwich. Greta sends for Anselm to read it."), ...MINUTE] },
  { id: "np_scene", q: "np", title: "Eleven letters", who: ["maeve", "niamh", "fritz"], when: { np_heard: true, np_done: false },
    set: { np_done: true, schnitzel_coin: { add: 10 } }, lines: has => [
      N("Jack fetches the three of them to one crate, and puts eleven unopened letters on it."),
      S("Maeve", "What are those?"), S("Niamh", "That’s me asking."), S("Fritz", "I filed them."), S("Maeve", "Under what?"), S("Fritz", "…Weather."),
      ...(has("np_short") ? [J("And the scale’s been light since spring. The porters are owed two ounces in every pound."), S("Maeve", "On MY loads?")] : []),
      { speaker: "Maeve", text: "Well? You’ve the look of a man with a plan. Quick, before it goes.", choices: [
        opt("Write it down. Charge whoever ordered it.", [
          J("Mr. O’Body pays in advance. Bríd says he always has. There’s years of it sitting there."), S("Fritz", "There’s… oh. There is. I’ve been filing it under Miscellaneous."),
          S("Niamh", "A night book. Names, hours, what was in the crate."), S("Maeve", "On the desk. Open.")], { when: { np_prepaid: true }, set: { np_deal: 1 } }),
        opt("Carters pay half. The office pays half.", [S("Maeve", "Half!"), S("Niamh", "Half, and dinner."), S("Maeve", "…Half and dinner.")], { set: { np_deal: 2 } }),
        opt("No more night work. Daylight or nothing.", [S("Niamh", "I’d miss the quiet. I wouldn’t miss the crates."), S("Fritz", "I’d have to tell him. In a letter! …Oh, that’s quite exciting.")], { set: { np_deal: 3 } })] },
      S("Maeve", "You could have asked ME, you know."), S("Niamh", "You could have looked up."),
      N("Maeve picks up one end of a crate. After a moment, Niamh picks up the other.")] },
  { id: "meeting", q: "so", title: "The motion before the house", who: ["lotte", "dieter"], when: { meet_called: true, so_done: false, phase: 1 },
    set: has => ({ so_done: true, mo_start: true, mo_done: true, mo_carried: carries(has), mug_tier: Math.max(3, has.mug), schnitzel_coin: { add: 20 } }), lines: has => {
      const { against, forIt } = votes(has, true), carried = carries(has);
      return [
        S("Lotte", "Quiet! Nobody’s buying, and he’s asked for the floor. Dieter first. The usual motion."),
        S("Dieter", "That Ireland…"), N("He stops. It’s the first time anybody has heard him stop."),
        J("Before ye vote. Who here sells to Mr. O’Body?"),
        N("No hands. Then Bríd’s. Then the rest, one after another, like washing going up."),
        S("Bríd", "Oats."), S("Elsa", "Wicks."), S("Róisín", "Casks."), S("Gert", "…A scale."), S("Ida", "A wall."), S("Fritz", "I signed it. I signed all of it."),
        S("Mr. Farty Pants", "That’s Granny’s hare on those casks. It meant supper for whoever carried them. I’d like it back."),
        J("It’s all going to the Labyrinth. They put you in there for seeing the wrong cart. I was in it. And this town’s been sending the dinners for fifty-two years."),
        ...(has("ko_done") ? [S("Eoin", "The porridge was very thin, missus."), S("Bríd", "He ASKED for it thin."), S("Eoin", "I’d say he did, all right.")] : []),
        S("Anselm", "Three people went below to wait till the road reopened. This council paid their board. Nobody ever told them to stop waiting."),
        S("Melvin", "Would you have their names? I’ve a list, you see. Some of it’s missing."),
        ...(has("td_done") ? [S("Lotte", "I heard them knock. I bolted the door. I thought you should all know who runs the pub.")] : [N("Behind the bar, Lotte has gone very white. She doesn’t say why.")]),
        S("Maeve", "Then we stop the orders. Tonight."), S("Bríd", "And if there’s somebody down there now? What do they eat?"),
        { speaker: " ", text: "The whole town looks at Jack, which is a lot to ask of a man on holiday.", choices: [
          opt("Stop it all. Not one more sack.", [S("Bríd", "Then I’ll keep one by the back door. Thick. In case anybody comes up hungry."),
            S("Niamh", "And when he sends somebody to ask where his oats are, we’ll all be awake.")], { set: { so_choice: 1 } }),
          opt("Send better food, and a note inside.", [S("Agnes", has("sw_done") ? "A twist’ll hold a note. A twist’ll hold a crowbar, if you salt it." : "I’ll break that seal with my own teeth. Give me an hour and an oven."),
            S("Elsa", "Two blue threads on the right one. So they know which to open."), J("Write: six and an arrow. Keep at it.")], { set: { so_choice: 2 } }),
          opt("Send it as usual. Then follow it.", [S("Ida", "I shall write: loose horse."), S("Edda", "I’ll count."),
            S("Maeve", "And six of us will be taking the air, near that arch, by complete coincidence, with crowbars.")], { set: { so_choice: 3 } })] },
        S("Lotte", "There’s still a motion."),
        N("Dieter gets up. He looks at the slate for a long time. Then he licks his thumb and rubs out one word."),
        N("It says: “That Ireland does exist.”"), S("Dieter", has.num("so_dieter") === 1 ? "I’ve been as far as the door. I could smell the rain. Seconders?" : "I’ve been as far as the door. That’s all I’m saying. Seconders?"),
        S("Lotte", `For the motion, ${against.length}. Against, ${forIt.length}.`),
        ...(carried ? [S("Lotte", "Carried. …Carried! Somebody write down what day it is!"), N("Edda has gone to the door for a bit of air. She’s wearing very good shoes.")]
          : [S("Lotte", "Not carried."), N("But nobody laughs, and nobody asks for sausages. Next year it’ll be close.")]),
        S("Lotte", "Here, this was my gran’s. Pewter. She’d want it on the right table."),
        S("Mr. Farty Pants", "Granny put the pot on first, and found out who was coming when they came. Who’s hungry?"),
        S("Melvin", "I’ll sit by the door. For late arrivals.")];
    } }
];

function carries(has) { const { against, forIt } = votes(has, true); return against.length > forIt.length; }

// How each of them would vote tonight on “Ireland does not exist”, and why.
export const VOTERS = {
  edda: [() => true, "Always has"], roisin: [() => true, "Believes in everything"], greta: [() => true, has => (has("td_done") ? "Voting with Klaus" : "Klaus is for it")],
  klaus: [has => has("td_done"), "Voting with Greta"], lotte: null, dieter: null,
  nora: [has => has("sw_done"), "Weighed the evidence"], agnes: [has => has("sw_done"), "Her honest scale said so"],
  gert: [has => has("sw_done"), "Voting with Nora"], niamh: [has => has("np_done"), "Jack got it in writing"],
  maeve: [has => has("np_done"), "Whatever Niamh says. Don’t tell Niamh"], fritz: [has => has("np_done"), "Read the question this time"],
  ida: [has => has("lh_done"), "Prefers a true entry"], ernst: [has => has("row_ernst"), "Da rowed them over"],
  brid: [has => has("di_bread") || has("so_brid"), "It was the bread"], elsa: [has => has("di_sacks"), "Jack counts carefully"],
  anselm: [has => has("so_minute"), "It has been filed"], eoin: [() => true, "Is from there"]
};
export function votes(has, atMeeting = false) {
  const against = [], forIt = [];
  for (const [id, rule] of Object.entries(VOTERS)) {
    if (!rule || (id === "eoin" && !has("ko_done"))) continue;
    (rule[0](has) ? against : forIt).push(id);
  }
  // Lotte only counts. Dieter moves it every year, and on the last night he doesn't.
  (atMeeting ? against : forIt).push("dieter");
  return { against, forIt };
}

// ------------------------------------------------------------------- Neighbours
export const SMALLTALK = {
  otto: [[{ np_done: true }, ["It’s all come in! Bands, taps, the good staves! I’ve been stroking the taps."]], [{}, ["Three crates of my stock are out in that yard, on strike. I can see them from the door. I wave."]]],
  sean: [[{ td_done: true }, ["Greta AND Klaus were in for hops. Together. They argued the whole time. It was beautiful."]], [{}, ["Rub a cone between your palms. If it smells of hay, I’ll take the whole sack back."]]],
  finn: [[{}, ["Try a grain. If it crunches like toast, the malt’s ready. If it crunches like gravel, that’s the yard."]]],
  hilda: [[{ sw_done: true }, ["My pot’s come home, under a loaf the size of a child."]], [{}, ["I lend Agnes yeast in a little brown pot. It’s been sitting here looking at me since they sealed her.", "That lane behind me? Smells of barm on this side and horse on the other. Always has."]]],
  una: [[{}, ["Double seams down the sides. The cellar lads carry more in their aprons than most people carry in a sack."]]],
  klara: [[{}, ["See the red thread on the latch? It means don’t come in wearing white."]]],
  oisin: [[{}, ["I patch the awnings at dawn. By breakfast I can tell which stall sells hot pies by the smell of the cloth."]]],
  conor: [[{ so_done: true }, ["I’ve been down to listen, behind the back wall. I knocked. Three times. I’ll knock every night till somebody knocks back."]], [{}, ["Stout for the walk, water for the morning. You’ll be glad you bought both."]]],
  maire: [[{ sw_done: true }, ["Twists! Hot twists! I’ve been saying it to an empty table for a month to keep my hand in!"]], [{}, ["Bread seller, me. No bread. I’m mostly just a seller, at the moment. Would you like a table?"]]],
  lorenz: [[{ np_done: true }, ["Pears, Tuesday. Canvas, Wednesday. My back hurts. I’ve never been so happy."]], [{}, ["Nothing to carry till Maeve and Niamh make it up. I’ve washed the cart twice. I’ve started on the horse’s ears."]]],
  ute: [[{ so_done: true }, ["I’m not saying anything. For once. I’m just going to stand here and be proud of us."]], [{ sw_done: true }, ["Two o’clock. Every day. With his hair wet down. I’m knitting them something."]], [{}, ["Every Friday Gert oils that scale. It doesn’t need it. She doesn’t notice. I’m ageing.", "Lotte’s Greta’s sister, you know. You’d never think it. One’s all noise, and the other’s hiding something."]]]
};
export const SMALLTALK_SETS = { ute: { sw_ute: true } };
// Three sacks with a blue thread in them, and none of them holding flour.
export const SACK_TOPICS = {
  oisin: { id: "oisin_pillow", ask: "That’s a nice pillow.", when: { di_sacks_on: true }, set: { di_s1: true }, lines: ["Isn’t it? Soft as anything. It was “Best Oats” on one side.", J("There’s a blue thread in it."), "…Is she cross?"] },
  klara: { id: "klara_apron", ask: "Where did you get the apron?", when: { di_sacks_on: true }, set: { di_s2: true }, lines: ["Made it myself. Out of a… yes. All right. Out of a sack. Tell her I dyed round the thread. I’m not an animal."] },
  conor: { id: "conor_curtain", ask: "Why has a cellar got a curtain?", when: { di_sacks_on: true }, set: { di_s3: true }, lines: ["There’s a bit of wall there I don’t like the look of. There’s knocking.", J("Knocking?"), "Pipes.", J("Have you pipes?"), "…No."] }
};
