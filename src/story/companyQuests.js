// Read the same flags that open doors and grant loot. Old slots need no
// second quest log to migrate, and reading the journal cannot grant anything.
export function rescueQuest(story, room) {
  const knocked = story.get("co_knocking");
  const requested = knocked || story.get("co_business");
  if (!requested && !story.get("co_publican")) return null;
  const title = "MAIN · Find Nell" + (requested ? " and the six" : "");
  const back = {
    dry_tap: "Leave the pub by the south door.",
    dry_office: "Leave the office by the south door.",
    dry_crossing: "Cross the bridge north to town.",
    dry_arrival: "Take the north road to town.",
    dry_orchard: story.get("orchard_gate") ? "North to Bridge Road." : "Return east to the meadow."
  }[room];
  if (knocked) {
    if (story.get("nell_trail")) return { title, text: "Story paused · Rescue still ahead.",
      task: "Someone answered from below. Six names on the sign, none of them Nell’s. The rescue isn’t playable yet." };
    const text = back || ({
      dry_fields: "West to town, then north to the woods.",
      dry_village: "Take the north gate to Timber Road.",
      dry_forest: "Read the sign at the southern fork."
    })[room] || "Check the fork on Timber Road.";
    return { title, text, task: "Someone answered beneath the farms. Follow the searchers’ mark to Timber Road in the Rotten Woods." };
  }
  if (requested) return { title,
    text: back || (room === "dry_fields" ? story.get("co_fields_clear") ? "Listen for Nell’s knock." : "Clear the hens from the fields." : "Follow the east road to the farms."),
    task: "Six searchers went after Nell. Check the eastern farms for their trail." };
  if (story.get("co_friends")) return { title,
    text: room === "dry_office" ? "Approach McWuzzle’s desk." : back || "Meet the mayor north of the pub.",
    task: "Ask the mayor who went looking for Nell." };
  return { title, text: back || "Follow Eastern Lane to the pies.",
    task: "Nell’s delivery is overdue. Ask her friend at the eastern cottage." };
}

export function sideQuests(story) {
  const quests = [];
  if (story.get("cart_note") || story.get("cart_open")) {
    const route = story.get("cart_route"), cache = story.get("cart_cache");
    const done = !!((route && story.get("forest_load")) || (cache && story.get("orchard_cache")));
    let text = "Check the overturned cart east of Bridge Road.";
    if (story.get("cart_note")) text = "Take Nell’s note to the publican at the Dry Tap.";
    if (story.get("co_delivery")) text = "Ask the publican at the bar about Nell’s rounds.";
    if (route) text = done ? "Slip checked. The publican might enjoy the story." : !story.get("co_knocking") ?
      "When the north gate opens, check the logging camp cart in the Rotten Woods." :
      "Read the slip on the cart at the west logging camp in the Rotten Woods.";
    if (cache) text = done ? "Stores recovered. Tell the publican what you found." :
      "West of the meadow, clear the hens and open the orchard chest.";
    if (story.get("cart_reported")) text = route ? "The publican recognized Nell’s repair." : "Melvin remembered the missing pretzel.";
    quests.push({title:"Nell’s Rounds", text, done});
  }
  if (story.get("farm_help") || story.get("farm_paid")) {
    const paid = !!story.get("farm_paid"), deal = story.get("farm_haggle");
    const reward = deal ? "two foam refills" : "two pretzels";
    const pending = story.get(deal ? "garden_foam" : "garden_pretzels") > 0;
    const text = paid ? (pending ? "Gift pending · Make room in the backpack." : "Kit gave you " + reward + ".") :
      story.get("farm_clear") ? "Return to Kit in the southwest garden." :
      "Drive the hens out of Kit’s southwest garden." + (deal ? " Fee · two foam refills." : "");
    quests.push({title:"Kit’s Seedlings", text, done:paid && !pending});
  }
  return quests;
}
