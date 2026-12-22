// Inventory screen logic (pure: no DOM). Five columns with one extra row when reinforced. Controls (keys, pad and mouse all land here):
//   move the cursor with the arrows / D-pad          confirm (Enter / E / Space / A) or click a slot
//   confirm on an item  = pick it; compatible partners light up
//   confirm on a partner = combine (instant)          confirm on the picked item again = use it (a brew tops the mug up)
//   a weapon part: confirm on it again to upgrade the equipped mug (data/recipes.js weapon_upgrade)
//   two recipes for one pair (yeast + water once both are unlocked): a 2-button choice, left / right + confirm (or click), cancel backs out
//   cancel (Esc / B / I): drops the choice, then the pick, then closes the screen
import { canRelease } from "../sim/groundItems.js";
import { ICON_FOR, iconCell } from "../data/inventory_icons.js";
import { itemDef } from "../data/inventory_items.js";
import { craft, useItem, partnersOf } from "../sim/inventory.js";

export const COLS = 5;

// inv: the live inventory object. ctx: { flagOn(flag), level(), mugFull(), topUp(n), equippedMug(), equipMug(id), mugName(id) } (the same context crafting / use take).
export function createInventoryMenu(inv, ctx) {
  let cursor = 0, picked = null, message = "", choice = null; // choice: { a, b, options: [recipe], index }
  // Keep the grid cursor in place while visiting the header and its list.
  let header = false, weapon = null;
  const slot = (i) => inv.backpack[i];
  const pickedId = () => (picked !== null && slot(picked) ? slot(picked).itemId : null);
  function craftResult(r) {
    message = r.message;
    if (!r.ok) return { sound: "no" };
    picked = null;
    if (r.output.itemId === "pub_pretzel") message += " · Select twice when hurt to eat.";
    return { sound: "craft", changed: true, crafted: r.output.itemId };
  }
  // Craft the chosen recipe of a pending two-recipe choice.
  function finishChoice(i) {
    const o = choice.options[i]; if (!o) return { sound: "no" };
    const r = craft(inv, choice.a, choice.b, ctx, o.id);
    choice = null;
    return craftResult(r);
  }
  let manage = null;
  const actions = ["drop", "cancel", "discard"];
  function stackAction(action) {
    const no = { sound: "no" };
    if (header) return no;
    if (action === "open") {
      const s = slot(cursor);
      if (choice || manage || !s || !canRelease(s.itemId)) return no;
      manage = { index:cursor, kind:s.itemId, max:s.qty, qty:1, focus:0, warning:false };
      picked = null;
      message = "";
      return { sound:"select" };
    }
    if (!manage) return no;
    if (action === "cancel") { api.cancel(); return { sound:"move" }; }
    if (manage.warning) {
      if (action !== "destroy") return no;
    } else {
      if (action === "less" || action === "more") {
        api.move(action === "less" ? -1 : 1, 0);
        return { sound:"move" };
      }
      if (action === "discard") {
        manage.warning = true;
        manage.focus = 1;
        return { sound:"select" };
      }
      if (action !== "drop") return no;
    }
    const { kind, qty, index } = manage;
    const error = ctx.release({ kind, qty, index }, manage.warning ? "discard" : "drop");
    manage = null;
    message = error || (action === "drop" ? "Dropped " : "Discarded ") + itemDef(kind).name + " ×" + qty;
    return error ? no : { sound:"select", changed:true };
  }
  const api = {
    stackAction,
    get weaponsOpen() { return weapon !== null; },
    get choosing() { return !!choice; },
    openWeapons() {
      if (!ctx.weapons || manage || choice || api.weaponsOpen) return;
      header = true;
      picked = null;
      message = "";
      weapon = ctx.equippedMug();
      return { sound:"select" };
    },
    selectWeapon(id) {
      if (!api.weaponsOpen || !ctx.ownsWeapon(id)) return;
      weapon = id;
      return { sound:"select", changed:ctx.selectWeapon(id) };
    },
    focusEquipped() { if (api.weaponsOpen) weapon = ctx.equippedMug(); },
    get managing() { return !!manage; },
    get warning() { return !!manage?.warning; },
    get cursor() { return cursor; },
    get picked() { return picked; },
    reset() { header = false; weapon = null; manage = null; cursor = 0; picked = null; message = ""; choice = null; },
    move(dx, dy) {
      if (manage) {
        if (!manage.warning) {
          manage.qty = Math.max(1, Math.min(manage.max, manage.qty + dx));
          manage.focus = Math.max(0, Math.min(actions.length - 1, manage.focus + dy));
        }
        return;
      }
      if (choice) { choice.index = Math.min(choice.options.length - 1, Math.max(0, choice.index + (dx || dy))); return; }
      if (api.weaponsOpen) {
        const list = ctx.weapons();
        const index = list.findIndex(m => m.id === weapon);
        weapon = list[Math.max(0,Math.min(list.length-1,index+(dy || dx)))].id;
        return;
      }
      if (header) { if (dy > 0) header = false; return; }
      if (ctx.weapons && dy < 0 && cursor < COLS && picked === null) { header = true; return; }
      const x = Math.min(COLS - 1, Math.max(0, (cursor % COLS) + dx)), y = Math.min(inv.backpack.length / COLS - 1, Math.max(0, Math.floor(cursor / COLS) + dy));
      cursor = y * COLS + x;
    },
    setCursor(i) { if (!api.weaponsOpen && i >= 0 && i < inv.backpack.length) { header = false; cursor = i; } },
    // Confirm on the cursor's slot. Returns { sound: "select"|"move"|"no"|"craft"|"use", changed } so the caller can play a blip.
    confirm() {
      if (api.weaponsOpen) return api.selectWeapon(weapon);
      if (header) return api.openWeapons();
      if (manage) return stackAction(actions[manage.focus]);
      if (choice) return finishChoice(choice.index);
      const here = slot(cursor);
      if (picked === null) {
        if (!here) { message = ""; return { sound: "no" }; }
        picked = cursor;
        const p = partnersOf(here.itemId, ctx);
        const hint = p.length ? `Combine with ${p.map((id) => itemDef(id).name).join(" or ")}` : "";
        const u = itemDef(here.itemId).use;
        const usable = u ? (u.upgrade ? "confirm again to upgrade your mug" : "confirm again to use it") : "";
        message = [hint, usable].filter(Boolean).join(" \u00b7 ") || "Nothing to do with this one";
        return { sound: "select" };
      }
      const first = pickedId();
      if (!first) { picked = null; return { sound: "no" }; } // the picked stack vanished
      if (cursor === picked) { // same slot again: use
        const r = useItem(inv, first, ctx);
        message = r.message;
        picked = null;
        return { sound: r.ok ? "use" : "no", changed: r.ok, used: r.ok ? first : null, restored: r.restored };
      }
      if (!here) { message = "Pick something to combine with."; return { sound: "no" }; }
      const r = craft(inv, first, here.itemId, ctx);
      if (r.choose) { message = ""; choice = { a: first, b: here.itemId, options: r.choose, index: 0 }; return { sound: "select" }; }
      return craftResult(r);
    },
    clickSlot(i) { if (manage || api.weaponsOpen) return { sound:"no" }; choice = null; api.setCursor(i); return api.confirm(); },
    clickChoice(i) { return choice ? finishChoice(i) : { sound: "no" }; },
    cancel() { // true if it only dropped the choice / the pick (the screen stays open)
      if (api.weaponsOpen) { weapon = null; return true; }
      if (manage) { manage = null; return true; }
      if (choice) { choice = null; message = ""; return true; }
      if (picked !== null) { picked = null; message = ""; return true; }
      return false;
    },
    // Everything the DOM needs, as plain data.
    view() {
      if (api.weaponsOpen) return {
        weapons: ctx.weapons(), equipped: ctx.equippedMug(), focus: weapon
      };
      const first = pickedId();
      const partners = first ? partnersOf(first, ctx) : [];
      const cur = !header && slot(cursor);
      const slots = inv.backpack.map((s, i) => {
        const def = s ? itemDef(s.itemId) : null;
        return { i, itemId: s ? s.itemId : null, qty: s ? s.qty : 0, name: def ? def.name : "", color: def ? def.color : null, mark: def ? def.mark : "", icon: s ? iconCell(ICON_FOR, s.itemId) : null,
          cursor: !header && i === cursor, picked: i === picked, partner: !!s && partners.includes(s.itemId) && i !== picked };
      });
      return {
        header, manage: manage && { ...manage, name:itemDef(manage.kind).name, active:actions[manage.focus] },
        releasable: !choice && !!cur && canRelease(cur.itemId),
        slots, cols: COLS, rows: inv.backpack.length / COLS,
        tooltip: cur ? { name: itemDef(cur.itemId).name, text: ctx?.supplyTips?.[cur.itemId] ?? itemDef(cur.itemId).tip, qty: cur.qty, usable: !!itemDef(cur.itemId).use } : null,
        message,
        choice: choice ? { options: choice.options.map((r) => ({ id: r.id, name: r.name })), index: choice.index } : null,
        keyItems: inv.keyItems.map((id) => ({ id, name: itemDef(id).name, tip: itemDef(id).tip, color: itemDef(id).color, mark: itemDef(id).mark, icon: iconCell(ICON_FOR, id) }))
      };
    }
  };
  return api;
}
