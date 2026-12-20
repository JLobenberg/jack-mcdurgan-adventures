// Instant two-ingredient crafting, done in the inventory screen. Data only. (A .js module rather than the .json the spec
// suggested, like the rest of src/data, so browser and tests import it the same way.)
//   inputs                exactly two entries { itemId, qty } (they may be the same item twice only with qty >= 2)
//   output                { itemId, qty }
//   requiresUnlockFlag    optional story flag that must be true before the recipe works
export const RECIPES = [
  { id: "fresh_brew", inputs: [{ itemId: "hops", qty: 1 }, { itemId: "water", qty: 1 }], output: { itemId: "fresh_brew", qty: 1 } },
  // Placeholder second recipe, gated on the IPA recipe Melvin hands over (flag drink_ipa); balance is a director call.
  { id: "bitter_brew", inputs: [{ itemId: "fresh_brew", qty: 1 }, { itemId: "hops", qty: 1 }], output: { itemId: "bitter_brew", qty: 1 }, requiresUnlockFlag: "drink_ipa" }
];
