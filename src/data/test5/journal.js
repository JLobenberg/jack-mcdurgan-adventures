// A read-only companion to roundGoal. Never infer the main story from a
// compass destination (it may be untracked, a side quest, or a shared road).
const chapters = {
  co_first: "Jack escaped the Labyrinth and landed in Barstool Meadow. The entire welcoming committee is one particularly disagreeable chicken.",
  co_seal: "Jack needs directions, a drink and preferably an explanation. Somebody rummaging in the bushes might manage one of the three.",
  co_assist: "Melvin, a remarkably civil dead man, recognised the seal on Jack’s tankard. He thinks the publican at the Dry Tap can identify the brew.",
  co_publican: "Melvin got Jack across the bridge. The mark on the tankard is still Jack’s only link to that last pint in Ireland.",
  co_friends: "The roads home are closed. The publican recognised the Returning Hare, and Mr. Farty Pants’ family brewed it. Could another pint take Jack back?",
  co_recipe: "Granny left Farty the recipe for the Returning Hare. He entrusted its safekeeping to a flock of increasingly militant chickens.",
  co_route: "There’s a freight number in Granny’s recipe book. Melvin knows where to look it up, although he can’t remember how he knows.",
  round_hops: "Granny’s recipe calls for wild hops, woodland spring water and the family jug. Brewing it could get Jack home and save Farty’s collection house.",
  round_water: "Farty’s got the wild hops. Granny specified water from a spring deep in the Rotten Woods. Apparently, ordinary water would be taking liberties.",
  co_manifest: "Farty has both ingredients. The last record of Granny’s serving jug puts it on the old freight lift beneath the woods.",
  co_brew: "The serving jug has been recovered, along with an old receipt bearing Melvin’s signature. He even recognised the little ink blot beside his name.",
  round_offering: "The Returning Hare is ready. Jack is desperate for a taste, but he gave the spring’s Custodian his word about the first pour.",
  co_supper: "The spring has had its share. A public delivery and supper for the bearers could keep Granny’s collection house in business.",
  complete: "Disposal is suspended for now. Granny’s table is full again and Melvin has a place of his own. Jack hasn’t found his way home yet. He’s found two good men to help him look."
};
const register = [
  "Mayor McWuzzle found the old freight register. Melvin seems considerably more familiar with the filing system than the mayor.",
  "The register links Granny’s jug to the Great Freight Lift. Its receiver is listed as deceased. Melvin wants to see the signature.",
  "Granny supplied the Dry Tap and fed the people who carried her deliveries. Keeping that custom alive could save the family business.",
  "Commercial freight can leave by special warrant. The mayor has confirmed that Jack does not qualify as freight.",
  "The commissioner declared the Great Freight Lift permanently inoperable. Something about the paperwork bothers Jack.",
  "The lift was declared broken before its inspection even took place. The mayor is keeping the original. Farty has grounds to object."
];

function labyrinth(g, room, x) {
  if (g("wild_guard")) return "The Guardian has fallen. Jack can finally find out where that extraordinary pint took him.";
  if (g("wl_bound")) return "The barrier has fallen. An enormous Guardian has taken personal offence.";
  if (g("wl_stone") && g("wl_flame") && g("wl_echo")) return "All three seals are Jack’s. With any luck the altar is easier to operate than everything leading up to it.";
  if (room.id === "wild_depths") {
    if (g("wl_echo")) return "The Seal of Echoes is safe. Even the upper halls are beginning to look inviting.";
    return g("wl_song") ? "The Sentinel Chamber is open. Unfortunately, somebody appears to have been left in charge." :
      "Somewhere in the depths lies the Seal of Echoes. Jack’s beginning to miss the noise of the pub.";
  }
  const west = g("wl_seen_west") && !g("wl_stone"), east = g("wl_seen_east") && !g("wl_flame");
  if (west && (!east || x < 52)) return "Whoever built the Stone Vault went to considerable trouble to keep its seal locked away. Jack would rather they hadn’t.";
  if (east) return "The Flame Gallery has seen better days. Jack would dearly like to leave it with the Flame Seal and both eyebrows.";
  if (g("wl_seen_hub")) return "The Rotunda altar bars the way out. Every missing seal is another delay in getting back to the bar.";
  return "A stranger offered Jack a magnificent pint in his local pub. He’s woken up in a decidedly less comfortable establishment.";
}

function freight(g) {
  if (g("uw_complete")) return g("t5_examined") ? "There’s a folded slip inside Granny’s jug. Melvin has been hoping for a signature." :
    "The lift has brought up Granny’s delivery. After all that trouble, Jack hopes the jug survived the journey.";
  if (g("uw_seal")) return "The Warden’s seal is theirs. At last they can bring the Great Freight Lift back to life.";
  if (g("uw_oath")) return "The vault stands open. The Freight Warden is the last official between Jack and Granny’s delivery.";
  if (g("uw_regulator")) return "The Foreman’s key opens the way down. The old works go deeper than Jack had hoped.";
  if (g("uw_pressure")) return "The works can run without fouling the stream. The Shift Foreman still has objections.";
  if (g("t5_joint")) return "Starting the works as they stand would foul the stream. Farty asked who’d put it right if Jack’s pint worked. Jack took the wet end.";
  if (g("uw_twin")) return "The Twin Gate is open, but the lift is silent. The trouble goes deeper than the Receiving Halls.";
  if (g("visited_underworks") || g("visited_uw_1")) return "Granny’s last delivery is stranded here. Every hour the lift stands idle helps the commissioner’s case.";
  return chapters.co_manifest;
}

function sideStory(q, g) {
  switch (q.id) {
    case "taste":
      if (q.done) return (["Jack settled the dispute.", "Jack sided with Mike. Mark’s back at the mash.", "Jack sided with Mark. Mike’s measuring the potato.", "Jack asked them to brew together. Their master’s chair still gets the best light."][g("tc3_bitter_verdict") || 0] || "The brewers have made peace.") + " Thursday’s brew gets half a potato.";
      if (g("tc3_bitter_book")) return "Forty pages on potatoes, and the important bit was inside the cover. Their master wanted Mike and Mark back at the same table.";
      if (!g("tc3_bitter_met") && !g("tc3_bitter_accepted")) return "Two voices carry across the Dry Tap. Whatever the brewers disagree about, neither is running short of breath.";
      if (!g("tc3_bitter_accepted")) return "Mike wants four ingredients. Mark wants a fifth. The fifth is a potato. Their late master’s notebook might settle it if Jack takes the job.";
      if (g("tc3_bitter_fight")) return "With the steward beaten, Jack can finally collect the notebook for Mike and Mark.";
      if (g("tc3_bitter_calibrated")) return "The tasting gallery is open. Its steward takes the protection of old recipes very seriously.";
      if (g("tc3_bitter_clue") || g("tc3_bitter_seen_gauge")) return "The brewers’ master left his mark on the Survey Office. Getting to his locker may take more than a discerning palate.";
      return "Mike McGurk insists on four ingredients. Mark McFlurp wants to add a potato. Jack promised to fetch their late master’s notebook to settle it.";
    case "linen":
      if (q.done) return "Mending the seam brought back the sound of someone reading to Melvin, pausing to pull the thread through. He remembers feeling safe.";
      if (g("round_linen")) return "Melvin’s washing turned up on a pillar. There’s a tear along the blue seam, and something about that stitch is familiar.";
      if (g("round_missing")) return "The wind took Melvin’s unmentionables north. He remembers the blue stitching rather better than most of his life.";
      return "Melvin’s still looking for his missing washing. He takes the matter very seriously.";
    case "cask":
      if (q.done) return "The seller is paying his customers back. Jack earned four Schnitzelcoins and a place in the Bottomless Cask by drinking water.";
      if (g("round_exposed")) return "The seller blamed the rinse water. Melvin pointed out he’d left the rinse in. Refunds have been promised.";
      if (!g("round_tasting")) return g("t5_declined") ? "The publican kept the sample of suspiciously thin ale in case Jack reconsiders." : "The publican needs a discerning palate. Jack considers himself exceptionally qualified.";
      if (g("round_barrel") && g("round_porter") && g("round_cart")) return "Jack’s tasted all three waters. The guild needs his verdict before it can demand refunds.";
      return "The guild suspects the seller is watering his ale. Jack’s comparing local waters to get the customers their money back.";
    case "return_to_sender":
      if (q.done) return "Melvin registered Jack’s letter home. It’s still waiting behind the bar. Nobody knows when it’ll be collected.";
      if (q.stage === "letter") return "Jack can’t leave the valley, but perhaps a letter can. He’s written home. Whether to send it is still up to him.";
      if (q.stage === "shelf") return "An empty jug waited at the Dry Tap for collection. The paperwork doesn’t say where it went.";
      if (q.stage === "sorting") return g("tc4_rts_outgoing") ? "They’ve found a shipment out of the Hare. Water took the address, but the office kept the stubs." : "The mayor produced the old records. Melvin knows freight paperwork better than he knows his own past.";
      return "Beer from the Returning Hare reached Jack’s pub somehow. Outgoing records might point the way home.";
    default: return "";
  }
}

export function context(goal, {room, player}, {get:g}, side) {
  if (side) return sideStory(side,g);
  if (goal.number === 0) return labyrinth(g,room,player.x);
  const step = goal.roundStep;
  if (step === "co_recipe" && g("co_fields_clear")) return "The hens have reconsidered their authority over the property. Granny’s recipe book should be somewhere nearby.";
  if (step === "co_route" && g("t5_search")) return register[Number(g("t5_leaf"))] || register[0];
  if (step === "round_hops") {
    if (g("forest_camp")) return "The logging camp is clear. Farty’s wild hops are somewhere among the abandoned cargo.";
    if (g("round_water")) return "The Custodian supplied the water in exchange for the first pour and supper for everyone. Farty still needs the hops.";
  }
  if (step === "co_manifest") return freight(g);
  return chapters[step];
}
