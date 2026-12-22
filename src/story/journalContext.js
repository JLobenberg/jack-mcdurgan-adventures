// Journal prose is a read-only projection. The main step stays independent
// of the compass pin, which can point to a different quest.
const round = {
  co_first: "Jack has made it to the valley. The welcoming committee has beaks.",
  co_seal: "Having survived the local poultry, Jack could use directions from someone who doesn’t peck.",
  co_assist: "Melvin spotted a brewer’s seal on Jack’s tankard. The publican might know the Returning Hare.",
  co_publican: "The Returning Hare is Jack’s first real lead. If anyone knows that beer, it’s the publican at the Dry Tap.",
  co_friends: "Mr. Farty Pants’ family brewed the Returning Hare. With luck, the same recipe might get Jack home.",
  co_recipe: "Farty left Granny’s recipe book somewhere dry. In his defence, the henhouse was dry.",
  co_route: "There’s a delivery number in Granny’s book. Melvin wonders what else the records might tell him.",
  round_hops: "Granny’s recipe calls for wild hops from the Rotten Woods. Ordinary hops won’t do.",
  round_water: "The hops are wrapped. Jack’s hopes of getting home now rest on a bottle of spring water.",
  co_manifest: "The Custodian wants the first pour in the old serving jug. The brewery took deliveries beneath the woods.",
  co_brew: "The jug came with a delivery slip signed by Melvin. He even recognised the ink blot.",
  round_offering: "The Returning Hare is ready. Jack owes the spring the first pour and his friends a supper.",
  co_supper: "The spring has had its share. Jack promised everyone a seat at supper, even those who can’t eat.",
  complete: "The pint is finished and Jack is still in the valley. At least somebody saved him a seat."
};

const letter = {
  mayor: "The Hare’s beer reached Jack’s pub somehow. Its outgoing records might point the way home.",
  sorting: "The freight records are a muddle. Luckily, Melvin knows his way around a docket.",
  shelf: "An empty jug from the Hare was left at the Dry Tap for collection. Its destination is still a mystery.",
  letter: "Jack hasn’t found a way home, but he might be able to send word that he’s alive.",
  complete: "Melvin registered Jack’s letter. Behind the bar, a little piece of home is still waiting."
};

export function journalContext(goal, room, {get}, side) {
  if (goal.number === 0 && room?.plan?.wild) {
    if (get("wild_guard")) return "The Guardian has fallen. Jack can finally find out where that peculiar pint took him.";
    if (get("wl_bound")) return "The seals are back in the altar. Something considerably larger than Jack stands between him and daylight.";
    if (get("wl_seen_hub")) return "Three seals bar the way out. Whatever was in that pint, it certainly wasn’t ordinary stout.";
    return "Jack took a pint from a stranger and woke in a labyrinth. He’d very much like to leave.";
  }
  if (!goal.roundStep) return "";
  if (side) {
    switch (side.id) {
      case "taste":
        if (side.done) return "Mike and Mark are brewing together again. The potato remains a matter of taste.";
        if (get("tc3_bitter_book")) return "Forty pages on potatoes, and the important bit was inside the cover. Jack has the notebook.";
        if (get("tc3_bitter_accepted")) return "Mike and Mark disagree about potatoes in beer. Their late master’s notebook might settle it.";
        return "Two brewers at the Dry Tap are having a remarkably serious disagreement about a potato.";
      case "linen":
        if (side.done) return "A familiar stitch brought back a memory of someone reading to Melvin while they mended. For now, that’s enough.";
        if (get("round_linen")) return "Melvin’s missing underwear turned up on a pillar, with a tear along the blue seam.";
        if (get("round_missing")) return "Melvin remembers blue stitches and his washing flying north. It’s a start.";
        return "Melvin is still looking for his underwear. He takes the matter very seriously.";
      case "cask":
        if(room?.test5 && get("round_tasting")&&!get("round_exposed"))return "";
        if (side.done) return "Jack earned his place in the Bottomless Cask by tasting water. He hopes it won’t become a habit.";
        if (get("round_exposed")) return "The seller promised refunds. Jack’s years of professional training have paid off.";
        if (!get("round_tasting")) return "The publican needs a discerning palate. Jack considers himself exceptionally qualified.";
        if (get("round_barrel") && get("round_porter") && get("round_cart"))
          return "Iron and cloves in the cart water, just like the ale. Jack has tasted enough.";
        return "The guild suspects someone’s watering the ale. Jack has volunteered his considerable expertise.";
      case "return_to_sender": return letter[side.stage] || "";
      default: return "";
    }
  }
  if (goal.roundStep === "round_hops" && get("round_water"))
    return "The Custodian let Jack draw spring water. Wild hops will complete the ingredients for Granny’s brew.";
  if (goal.roundStep === "co_manifest") {
    if (get("uw_complete")) return "The Great Freight Lift is running again. Jack hopes the jug was worth the trouble.";
    if (get("uw_seal")) return "The Warden’s seal is theirs. At last they can bring the Great Freight Lift back to life.";
    if (get("uw_regulator")) return "The Foreman’s key opens the way down. The old works go deeper than Jack had hoped.";
    if(room?.test5 && get("uw_twin"))return "Both weights dropped. The Twin Gate is open.";
    if (get("uw_twin")) return "The counterweights have risen, but the freight lift is still silent. The trouble lies deeper.";
    if (room?.id === "uw_1" || get("visited_uw_1"))
      return "The brewery took deliveries through these halls. Restoring the lift is Jack’s best chance of finding the jug.";
  }
  return round[goal.roundStep] || "";
}
