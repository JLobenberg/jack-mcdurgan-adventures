import { places } from "../data/company.js";
import { SLOT_IDS, adventureSlot } from "../save/slots.js";
import graph from "../data/world/adventure_graph.js";

export function createSlotMenu({ freshSave, input, defaultName = () => "", storage }) {
  let slots, slot, selected, screen, error;
  function go(next, index = 0) {
    screen = next;
    selected = index;
    error = "";
    if (next === "slots") slots = SLOT_IDS.map(id => adventureSlot(id, storage));
  }
  go("slots");
  function rows() {
    switch (screen) {
      case "slots": return [...slots.map(s => `${s.id}    ${s.occupied ? s.name : "Empty slot"}`), "Back"];
      case "manage": return ["Continue", "Rename", "Delete", "Back"];
      case "delete": return ["Keep save", "Yes, delete"];
      default: return [screen === "rename" ? "Save name" : "Start adventure", "Cancel"];
    }
  }
  function back() {
    if (screen === "slots") return "title";
    if (screen === "rename" || screen === "delete") go("manage");
    else go("slots", slot.id-1);
  }
  return {
    back,
    move(delta) { selected = (selected + delta + rows().length) % rows().length; },
    select(index) { if (index >= 0 && index < rows().length) selected = index; },
    pick(i = selected) {
      if (i === rows().length-1 && screen !== "delete") return back();
      if (screen === "slots") {
        slot = slots[i];
        go(slot.occupied ? "manage" : "create");
      } else if (screen === "manage") {
        if (i === 0) return "slot:" + slot.id;
        go(i === 1 ? "rename" : "delete");
      } else if (screen === "delete") {
        if (i === 0) return back();
        if (slot.remove()) go("slots", slot.id-1);
        else error = "Could not delete. Reopen the slot list.";
      } else {
        const name = input().trim();
        if (!name) { error = "Enter a player name."; return; }
        if (screen === "create" ? slot.create(name, freshSave()) : slot.rename(name)) {
          if (screen === "create") return "slot:" + slot.id;
          go("slots", slot.id-1);
        } else error = "Save failed. Check storage and reopen the slot list.";
      }
    },
    view() {
      const entry = screen === "slots" ? slots[selected] : slot;
      const location = graph.regions[entry?.room]?.name || places[entry?.room] || "";
      const heading = { slots: entry?.occupied ? location : entry ? "New adventure" : "",
        manage: location, create: "Enter your name", rename: "Edit your name",
        delete: `Are you sure you want to delete ${slot?.name}'s save?\nThis cannot be undone.` };
      return { screen, selected, items: rows(), small: entry?.occupied && !places[entry.room] ? "The Dry Valley" : "Act I · The Unlikely Company",
        big: screen === "slots" ? "Choose a save" : screen === "delete" ? "Delete slot " + slot.id + "?" : "Slot " + slot.id,
        heading: error || (screen === "manage" ? slot.name + " · " : "") + heading[screen],
        nameInput: screen === "create" ? defaultName(slot.id) : screen === "rename" ? slot.name : undefined };
    }
  };
}
