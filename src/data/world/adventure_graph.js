// The Dry Valley, a playable story draft. Only Adventure owns these regions.
const hub = "schnitzelfritz_01";
const link = (target, spawnId, unlockFlag, lockedMessage) => ({ target, spawnId, unlockFlag, lockedMessage });
const region = (name, portals) => ({ name, status: "active", portals });
export default {
  startingRegion: "dry_meadow", startingSpawn: "west",
  regions: {
    dry_meadow: region("Barstool Meadow", {
      east: link(hub, "west", "dry_guide", "Speak to Melvin by the east road first.")
    }),
    [hub]: region("Schnitzelfritz Village", {
      west: link("dry_meadow", "east"),
      east: link("dry_farm", "west", "dry_job", "Talk to the mayor and his new adviser outside the pub."),
      north: link("dry_graves", "south", "dry_sample", "Follow the leak at the farm first."),
      south: link("dry_woods", "north", "dry_map", "Flushmore knows the way through the woods.")
    }),
    dry_farm: region("The Common Fields", { west: link(hub, "east") }),
    dry_graves: region("Old Parish Cemetery", { south: link(hub, "north") }),
    dry_woods: region("Rotten Woods", {
      north: link(hub, "south"),
      east: link("dry_hollow", "west", "dry_trail", "Examine the overturned cart and the eastern trail sign.")
    }),
    dry_hollow: region("The Root Cellar", { west: link("dry_woods", "east") })
  }
};
