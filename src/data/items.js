// STUB - NOT WIRED INTO THE GAME. Data contracts for the weapon / drink / resource system from the
// pilot handoff. Nothing imports this yet: integration (sim rules, HUD, drops, art) waits for the
// director's approval. Every `art` entry names a file that does not exist yet (ChatGPT / art side);
// until it does, `placeholder: true` things draw as flat shapes.
// Numbers here are first guesses for the director to tune, not decisions.

export const STATUS = "stub-awaiting-approval";

// Melee tiers (beer mugs), weakest to strongest. `damage` and `reach` multiply the base swing in
// sim/attacks.js. The starter exists in the game today under the name "tankard".
export const MUGS = [
  { id: "chipped_pub_glass", name: "Chipped Pub Glass", tier: 1, starter: true, damage: 1, reach: 1.0, art: "mug-chipped-pub-glass.png" },
  { id: "wooden_tankard", name: "Wooden Tankard", tier: 2, damage: 1.5, reach: 1.05, art: "mug-wooden-tankard.png" },
  { id: "pewter_stein", name: "Pewter Stein", tier: 3, damage: 2, reach: 1.1, art: "mug-pewter-stein.png" },
  { id: "copper_brewmaster_mug", name: "Copper Brewmaster Mug", tier: 4, damage: 2.5, reach: 1.15, art: "mug-copper-brewmaster.png" },
  { id: "royal_keg_mug", name: "Royal Keg Mug", tier: 5, damage: 3, reach: 1.25, art: "mug-royal-keg.png" }
];

// What is in the mug: how the swing behaves. `effect` is a name for the sim to implement later.
export const DRINKS = [
  { id: "lager", name: "Lager", default: true, effect: "foam_knockback", note: "default: foam knocks enemies back", icon: "drink-lager.png" },
  { id: "stout", name: "Stout", effect: "slow_puddle", note: "leaves a puddle that slows enemies", icon: "drink-stout.png" },
  { id: "ipa", name: "IPA", effect: "anti_curse_gas_pop", note: "bonus against curses and gas", icon: "drink-ipa.png" },
  { id: "shandy", name: "Shandy", effect: "heal_on_kill_less_damage", note: "slightly less damage, heals on a kill", icon: "drink-shandy.png" }
];

// Resources. `hops` and `water` are already counted as story counters by the pilot (the cart gives
// 3 and 2); they become real top-up ingredients when this system is approved.
export const RESOURCES = [
  { id: "hops", name: "Hops", source: "enemy drops, cart", art: "drop-hops.png" },
  { id: "water", name: "Water", source: "enemy drops, cart", art: "drop-water.png" },
  { id: "forgotten_pint", name: "Forgotten Pint", source: "world pickup", art: "pickup-forgotten-pint.png" },
  { id: "tavern_tap", name: "Tavern Tap", source: "full refill station", art: null }
];

// Deferred ranged attack: locked behind this story flag, which starts (and for now stays) false.
export const RANGED = { id: "jameson_shot", flag: "has_jameson_shots", unlocked: false, art: ["jameson-shot.png", "jameson-shot-flame.png"] };

// Effects art still to be drawn (names only).
export const EFFECT_ART = ["swing-arc", "foam-splash-cone", "stout-puddle-decal", "fart-attack-telegraph"];
