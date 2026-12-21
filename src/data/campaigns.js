// Adventure has three named slots. Each test campaign has its own save.
import { START_ROOM } from "./rooms.js";

export const CAMPAIGNS = [
  // THE REAL GAME (first on the title screen). The title uses the legacy fallback here. New named runs start in world/prologue.js.
  { id: "adventure", label: "Start the Adventure", start: "dry_meadow" },
  { id: "test", development: true, label: "Test Campaign", start: START_ROOM },
  // Dev shortcut: jump straight into the Brewery cellar combat test with a decent kit (own save slot, so it never
  // touches the Test Campaign). `initial` = story flags set on a fresh start: a pewter stein, stout and IPA unlocked, a little hops and water.
  { id: "combat", development: true, label: "Combat Test", start: "brewery_dungeon_01",
    initial: { mug_tier: 3, drink_stout: true, drink_ipa: true, hops: 3, water: 3 } },
  { id: "sandbox", development: true, label: "Dungeon Sandbox", start: "lab_prep",
    initial: { mug_tier: 3, drink_stout: true, drink_ipa: true, drink_shandy: true } },
];
export const DEFAULT_CAMPAIGN = "adventure";
export const campaignById = (id) => CAMPAIGNS.find((c) => c.id === id) || null;
