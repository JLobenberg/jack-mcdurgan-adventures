// Inventory screen logic (pure: no DOM). A 2 x 5 grid over the backpack's 10 slots. Controls (keys, pad and mouse all land here):
//   move the cursor with the arrows / D-pad          confirm (Enter / E / Space / A) or click a slot
//   confirm on an item  = pick it; compatible partners light up
//   confirm on a partner = combine (instant)          confirm on the picked item again = use it (a brew tops the mug up)
//   cancel (Esc / B / I): drops the pick first, then closes the screen
import { ICON_FOR, iconCell } from "../data/inventory_icons.js";
import { itemDef } from "../data/inventory_items.js";
import { countOf, craft, useItem, partnersOf, findRecipe } from "../sim/inventory.js";

export const COLS = 5, ROWS = 2;

// inv: the live inventory object. ctx: { flagOn(flag), mugFull(), topUp(n) } (the same context crafting / use take).
export function createInventoryMenu(inv, ctx) {
  let cursor = 0, picked = null, message = "";
  const slot = (i) => inv.backpack[i];
  const pickedId = () => (picked !== null && slot(picked) ? slot(picked).itemId : null);
  const api = {
    get cursor() { return cursor; },
    get picked() { return picked; },
    reset() { cursor = 0; picked = null; message = ""; },
    move(dx, dy) {
      const x = Math.min(COLS - 1, Math.max(0, (cursor % COLS) + dx)), y = Math.min(ROWS - 1, Math.max(0, Math.floor(cursor / COLS) + dy));
      cursor = y * COLS + x;
    },
    setCursor(i) { if (i >= 0 && i < COLS * ROWS) cursor = i; },
    // Confirm on the cursor's slot. Returns { sound: "select"|"move"|"no"|"craft"|"use", changed } so the caller can play a blip.
    confirm() {
      const here = slot(cursor);
      if (picked === null) {
        if (!here) { message = ""; return { sound: "no" }; }
        picked = cursor;
        const p = partnersOf(here.itemId, ctx.flagOn);
        const hint = p.length ? `Combine with ${p.map((id) => itemDef(id).name).join(" or ")}` : "";
        const usable = itemDef(here.itemId).use ? "confirm again to use it" : "";
        message = [hint, usable].filter(Boolean).join(" \u00b7 ") || "Nothing to do with this one";
        return { sound: "select" };
      }
      const first = pickedId();
      if (!first) { picked = null; return { sound: "no" }; } // the picked stack vanished
      if (cursor === picked) { // same slot again: use
        const r = useItem(inv, first, ctx);
        message = r.message; if (!slot(picked)) picked = null; else if (!r.ok) picked = null;
        if (r.ok) picked = null;
        return { sound: r.ok ? "use" : "no", changed: r.ok };
      }
      if (!here) { message = "Pick something to combine with."; return { sound: "no" }; }
      const r = craft(inv, first, here.itemId, ctx.flagOn);
      message = r.message;
      if (r.ok) { picked = null; return { sound: "craft", changed: true }; }
      return { sound: "no" };
    },
    clickSlot(i) { api.setCursor(i); return api.confirm(); },
    cancel() { // true if it only dropped the pick (the screen stays open)
      if (picked !== null) { picked = null; message = ""; return true; }
      return false;
    },
    // Everything the DOM needs, as plain data.
    view() {
      const first = pickedId();
      const partners = first ? partnersOf(first, ctx.flagOn) : [];
      const cur = slot(cursor);
      const slots = inv.backpack.map((s, i) => {
        const def = s ? itemDef(s.itemId) : null;
        return { i, itemId: s ? s.itemId : null, qty: s ? s.qty : 0, name: def ? def.name : "", color: def ? def.color : null, mark: def ? def.mark : "", icon: s ? iconCell(ICON_FOR, s.itemId) : null,
          cursor: i === cursor, picked: i === picked, partner: !!s && partners.includes(s.itemId) && i !== picked };
      });
      return {
        slots, cols: COLS, rows: ROWS,
        tooltip: cur ? { name: itemDef(cur.itemId).name, text: itemDef(cur.itemId).tip, qty: cur.qty, usable: !!itemDef(cur.itemId).use } : null,
        message,
        keyItems: inv.keyItems.map((id) => ({ id, name: itemDef(id).name, tip: itemDef(id).tip, color: itemDef(id).color, mark: itemDef(id).mark, icon: iconCell(ICON_FOR, id) }))
      };
    }
  };
  return api;
}
export { countOf, findRecipe };
