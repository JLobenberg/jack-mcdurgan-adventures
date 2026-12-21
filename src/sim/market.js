import { currencyName } from "../data/currency.js";
import { addItem, canAdd, countOf, removeItem } from "./inventory.js";
import { itemDef, BACKPACK_SLOTS, REINFORCED_SLOTS } from "../data/inventory_items.js";

// The wallet and payment receipts use the existing per-run story snapshot.
// Never replay a quest effect or pay for an enemy, pickup, drop or room visit.
const payments = [
  ["welcome", null, 12], ["bridge", "co_assist", 8],
  ["fields", "co_fields_clear", 6], ["cellar", "root_done", 6]
];
export function balance(story) {
  const n = story.get("schnitzel_coin");
  return Number.isInteger(n) && n >= 0 && n < 1e6 ? n : 0;
}
export function settlePayments(story) {
  let amount = 0;
  const receipts = {};
  for (const [name, flag, coins] of payments) {
    const receipt = "paid_" + name;
    if (!story.get(receipt) && (!flag || story.get(flag) === true)) {
      receipts[receipt] = true;
      amount += coins;
    }
  }
  if (amount) story.apply({ ...receipts, schnitzel_coin:Math.min(999999, balance(story) + amount) });
  return amount;
}

// Neither renewable ingredients nor their foam recipe can be sold. Stout
// requires finite peat. Keep the last yeast for baking and all tutorial food.
export const stock = {
  Buy: [
    { id:"water", price:2 }, { id:"pub_pretzel", price:3 },
    { id:"yeast_clump", price:3 }, { id:"fresh_foam_refill", price:4 }
  ],
  Sell: [
    { id:"spiced_peat", price:2 }, { id:"stout_charge_flask", price:2 },
    { id:"yeast_clump", price:1, reserve:1 }
  ],
  Upgrade: [{ id:"reinforced", price:18 }]
};

export function quote(inv, story, tab, id) {
  const row = Object.hasOwn(stock, tab) && stock[tab].find(r => r.id === id);
  if (!row) return { error:"Unavailable at this stall." };
  const coins = balance(story), capacity = inv.backpack.length;
  const upgrade = tab === "Upgrade", sale = tab === "Sell";
  const name = upgrade ? "Reinforced Backpack" : itemDef(id).name;
  const held = countOf(inv,id);
  const after = coins + (sale ? row.price : -row.price);
  let error = "";
  if (upgrade && capacity !== BACKPACK_SLOTS) error = "Already reinforced.";
  else if (sale && !held) error = "None to sell.";
  else if (sale && held <= (row.reserve ?? 0)) error = "Keep your last Yeast Clump for baking.";
  else if (after < 0) error = "Need " + (-after) + " more " + currencyName(-after) + ".";
  else if (after >= 1e6) error = "Your wallet is full.";
  else if (tab === "Buy" && !canAdd(inv,id)) error = "Backpack full. Free a slot first.";
  return { name, held, price:row.price, after, error };
}

export function trade(inv, story, tab, id) {
  const offer = quote(inv, story, tab, id);
  if (offer.error) return { ok:false, message:offer.error };
  if (tab === "Upgrade") {
    inv.backpack.push(...Array(REINFORCED_SLOTS - BACKPACK_SLOTS).fill(null));
  } else if (tab === "Buy" ? !addItem(inv,id).ok : !removeItem(inv,id)) {
    return { ok:false, message:"Your backpack changed. Try again." };
  }
  story.apply({ schnitzel_coin:offer.after });
  const message = tab === "Upgrade" ? `Reinforced Backpack fitted · ${REINFORCED_SLOTS} slots` :
    (tab === "Buy" ? "Bought " : "Sold ") + offer.name + " ×1";
  return { ok:true, message };
}
