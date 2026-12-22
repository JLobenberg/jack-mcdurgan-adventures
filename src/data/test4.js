// Only loaded for the full Test 4 run. Keep the comparison campaign's
// director, encounters, save format and checkpoint rules.
import * as base from "./bitterRivals.js";
export * from "./bitterRivals.js";

const underworks = {
  key: "underworks", name: "Underworks", x: 247, y: 14,
  from: "dry_forest", floors: ["uw_1", "uw_2", "uw_3"],
  visited: "visited_underworks"
};

export function buildWorld(save, characters, portraits) {
  const rooms = base.buildWorld(save, characters, portraits);
  // The transition applies this to the destination save. Unlocking the
  // road, inspecting the sign or walking up to it never reveals the site.
  const entrance = rooms[underworks.from].exits.find(e => e.to?.room === "uw_1");
  entrance.to.set = { ...entrance.to.set, [underworks.visited]: true };
  for (const room of Object.values(rooms)) {
    if (!room.plan?.wild) room.worldSite = underworks;
  }
  rooms.uw_2.hints.unshift(["uw_seal",
    "Carry the Warden’s Seal south to the stairs up to Floor I. Use it at the Great Freight Lift."]);
  return rooms;
}

export function roundGoal(story, room, pad) {
  const goal = base.roundGoal(story, room, pad);
  if (room.id === "uw_1" && story.get("uw_plate") && !story.get("uw_wheel") &&
      !story.get("uw_twin") && !story.get("uw_seal") && !story.get("co_manifest")) {
    goal.local = "The plate is set. Go through the eastern gate and turn the Wheel." +
      (story.get("uw_hook") ? "" : " Find the Hook behind the western casks.");
  }
  if (story.get("co_recipe") && !story.get("co_brew")) {
    const secured = [];
    if (story.get("round_hops")) secured.push("Wild hops");
    if (story.get("round_water")) secured.push("Spring water");
    if (secured.length) goal.protectedIngredients = secured.join(" · ");
  }
  return goal;
}

export const supplyLabel = "Backpack";
export const supplyTips = {
  hops: "Craft with water for foam. Wild hops stay safe.",
  water: "Hops for foam, yeast for pretzels. Spring water stays safe."
};
