// Campaigns: each has its own save file (one slot per campaign, see save/save.js). The real campaign is "adventure".
import { START_ROOM } from "./rooms.js";

export const CAMPAIGNS = [
  // THE REAL GAME (first on the title screen). Starts at Jack's cottage in Schnitzelfritz Valley; rooms: src/data/room04.js, guide: docs/WORLD.md.
  { id: "adventure", label: "Begin the Adventure", start: "schnitzelfritz_01" },
  { id: "test", label: "Test Campaign", start: START_ROOM },
  // Dev shortcut: jump straight into the Brewery cellar combat test with a decent kit (own save slot, so it never
  // touches the Test Campaign). `initial` = story flags set on a fresh start: a pewter stein, stout and IPA unlocked, a little hops and water.
  { id: "combat", label: "Combat Test", start: "brewery_dungeon_01",
    initial: { mug_tier: 3, drink_stout: true, drink_ipa: true, hops: 3, water: 3 } }
];
export const DEFAULT_CAMPAIGN = "test";
export const campaignById = (id) => CAMPAIGNS.find((c) => c.id === id) || null;
