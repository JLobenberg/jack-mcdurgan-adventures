// The world graph of the REAL campaign ("adventure"), kept apart from the test campaign's valley_graph.js so the sandbox rooms never
// change when the real map grows. Same format and rules as valley_graph.js (see the comment there and docs/WORLD.md).
// To add a region: build its room (copy room04.js), register it in rooms.js, give it `status: "active"` here with a portal back,
// and give the neighbouring room a matching `portalZones` doorway + the new room a `spawns` arrival point.
// Placeholder regions (names are not final; story side to confirm): they exist only as shut doorways until built.
export default {
  startingRegion: "schnitzelfritz_01",
  startingSpawn: "spawn_home",
  regions: {
    schnitzelfritz_01: {
      name: "Schnitzelfritz Village", status: "active", biome: "village_hub",
      portals: {
        east: { target: "bloopington_glade_01", spawnId: "from_village_west", unlockFlag: "adventure_east_open",
          lockedMessage: "The east road isn't open yet." },
        west: { target: "cinderbock_hollow_01", spawnId: "from_village_east", unlockFlag: "adventure_west_open",
          lockedMessage: "The west road isn't open yet." }
      }
    },
    bloopington_glade_01: { name: "Bloopington Glade", status: "stub", portals: {} },
    cinderbock_hollow_01: { name: "Cinderbock Hollow", status: "stub", portals: {} }
  }
};
