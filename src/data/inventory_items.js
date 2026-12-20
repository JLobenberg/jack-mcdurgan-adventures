// Items that can sit in the backpack, and the key items that cannot. Data only (see src/sim/inventory.js for the rules).
//   maxStack   how many fit in one slot (1 = does not stack)
//   keyItem    true: goes to the separate keyItems list, never takes a backpack slot, cannot be dropped or sold
//   color/mark placeholder icon (no art yet): a coloured square with this letter; `art` can name a PNG in assets/ui/items/ later
//   use        what "use" does from the inventory: { topUp: n } adds n drink to the mug (blocked while the mug is full)
export const BACKPACK_SLOTS = 10;
export const DEFAULT_WEAPON = "chipped_pub_glass"; // the equipped weapon is the mug (ids in src/data/items.js MUGS)
export const DEFAULT_DRINK_MODE = "lager";

export const ITEMS = [
  { id: "hops", name: "Hops", maxStack: 10, color: "#6fae3a", mark: "H", tip: "Bitter green cones. Combine with water to brew." },
  { id: "water", name: "Water", maxStack: 10, color: "#4a90d9", mark: "W", tip: "Clean enough. Combine with hops to brew." },
  { id: "fresh_brew", name: "Fresh Brew", maxStack: 5, color: "#e8b630", mark: "B", tip: "A quick brew. Use it to top up the mug (+2).", use: { topUp: 2 } },
  { id: "bitter_brew", name: "Bitter Brew", maxStack: 5, color: "#c9772a", mark: "I", tip: "Strong and smug. Use it to top up the mug (+4).", use: { topUp: 4 } },
  { id: "master_tap_key", name: "Master Tap Key", keyItem: true, maxStack: 1, color: "#d8c24a", mark: "K", tip: "Unlocks every barrel in the valley and one very dramatic gate." }
];
export const itemDef = (id) => ITEMS.find((i) => i.id === id) || null;

// Enemy drops / world pickups that become backpack items: pickup kind -> item id. (Pickups not listed here, like the
// forgotten pint and the beer refill, act on the mug at once and never take a slot.)
export const PICKUP_ITEMS = { hops: "hops", water: "water" };

// Story counters that dialogue effects can still add to (the toppled cart gives hops and water): the game moves them into the
// backpack as room allows, so conversations did not have to change.
export const COUNTER_ITEMS = { hops: "hops", water: "water" };

// A story flag that hands over a key item (it appears in keyItems with a toast the first time the flag is true).
export const KEY_ITEM_FLAGS = { q_woods_key_found: "master_tap_key" };
