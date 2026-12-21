import { passageOpen } from "./ledgerCompass.js";
import { objectBox } from "../sim/interact.js";
import { rayHitsBox } from "../sim/collision.js";

// Only visible travel surfaces. Cracks, false walls, loot and breakables
// share collision data with gates but are never announced.
function passages(room) {
  const exits = (room.exits || []).filter(z => z.blocked || z.when && (z.to || z.summary));
  const result = [];
  for (const g of room.gates || []) {
    if (g.art && !["bars","water","crack"].includes(g.art)) continue;
    const exit = exits.find(z => z.id === g.id ||
      (g.openWhen && z.when?.[g.openWhen] && Math.hypot(g.x-z.x,g.y-z.y) < 4));
    if (exit) exits.splice(exits.indexOf(exit),1);
    if (g.seam || g.concealed || g.art === "crack") continue;
    // Flooded crossings can block a route well before the exit itself.
    if (g.water && !["channel","dock-channel","crawl_channel","dev_pumps_channel","rc2_sluice","mill_sluice"].includes(g.id)) continue;
    result.push({box:g, gate:g, exit});
  }
  for (const exit of exits) {
    // The socket, not the large return zone, tells Jack about the lift.
    if (room.id === "uw_1" && exit.id === "freight") continue;
    result.push({box:exit, exit});
  }
  for (const item of room.interactables || []) {
    if (item.door || item.device?.to || item.id === "uw_complete")
      result.push({box:objectBox(item), item});
  }
  return result;
}

function remark({gate,exit,item}, room, story, player) {
  if (item) {
    if (item.door) return "That door’s locked. I’ll have to come back.";
    if (item.id === "uw_complete") return "Lift’s dead. I’ll need to get it running.";
    if (item.id === "uw_hoist") return "Hoist won’t budge. There’ll be a way up.";
    return item.id === "wl_arch" ? "Passage is sealed. I’ll find a way through." :
      "Gateway’s sealed. I’ll have to come back.";
  }
  if (exit?.blocked) {
    if (room.id === "dry_forest" && exit.id === "north") return "Shaft’s shut for good. Freight entrance is east.";
    if (room.id === "rotten_woods_01") return "Bridge is out. I’m not swimming that.";
    if (room.id === "dry_village") return "Parish road’s closed. No getting through here.";
    if (gate) return "That gate’s shut for good. No getting through here.";
    return "Road’s blocked. No getting through here.";
  }
  if (gate?.openWhen !== "dev_loop_bolt" && (exit?.to?.hoist || exit?.lockedMessage?.includes("hoist")))
    return exit.to?.hoist === "Down" ? "Hoist’s barred from below. I’ll have to go round." :
      "Hoist’s barred. There’ll be a way up.";
  if (gate) {
    if (gate.water) return "Flooded. I’ll need to get that water down.";
    switch (gate.id) {
      case "stoneGrille": return "Solid grate. I’m not getting through that.";
      case "north-barricade": return "Road’s barred. I’d best check with Melvin.";
      case "woods-thicket": return "Thicket’s blocking the way. I’ll have to clear it.";
      case "roots": return "Roots across the path. I’ll have to clear them.";
      case "rc2_shutter": return player.x < gate.x ?
        "Shutter’s bolted from the far side. I’ll go round." : "Shutter’s down. The bolt’s on my side.";
    }
    if (gate.openWhen === "dev_loop_bolt") return room.id === "dev_loop_entry" ?
      "Lift’s bolted on the far side. I’ll go round." : "Lift’s bolted. I can free it from here.";
    if (gate.openWhen === "dev_guard_door") return "Door’s locked. I’ll need a key.";
    if (gate.openWhen === "orchard_gate" || gate.openWhen === "lab_cut" || gate.openWhen === "root_return")
      return /far side|orchard side|Settling Chamber/.test(exit?.lockedMessage || "") ?
        "Gate’s bolted on the far side. I’ll go round." : "Gate’s stuck. I can free it from here.";
    return gate.openWhen ? "That gate’s locked. There’ll be a way through." :
      "That gate’s barred. No getting through here.";
  }
  if (exit.id === "Down") return "Stairs are barred. There’ll be a way down.";
  if (room.id === "dry_arrival" && !story.get("co_first") && !room.lastRound)
    return "There’s a chicken guarding the bend in the road.";
  return exit.lockedMessage || "Way’s shut. I’ll have to come back.";
}

function locked({gate,exit,item},state,story) {
  if (gate && state.gates.some(g => g.id === gate.id && !g.open)) return true;
  if (exit) return !passageOpen(exit,story);
  if (!item || !state.interactables.includes(item)) return false;
  if (item.revealWhen && !story.get(item.revealWhen) || item.hideWhen && story.get(item.hideWhen)) return false;
  return item.door ? !passageOpen(item,story) : !story.matches(item.device.when);
}

// Per-room presentation state only. A wider release distance absorbs bumps
// and controller jitter. Retry after combat only if Jack is still nearby.
export function passageRemarks(room) {
  const entries = passages(room);
  let spoken = null;
  function update(state,story,quiet = false) {
    const p = state.player;
    let line = null;
    for (const entry of entries) {
      const b = entry.box;
      const dx = Math.max(0,Math.abs(b.x-p.x)-b.w/2) * Math.sign(b.x-p.x);
      const dy = Math.max(0,Math.abs(b.y-p.y)-b.h/2) * Math.sign(b.y-p.y);
      const d = Math.hypot(dx,dy);
      if (d > p.radius+2.2 || !locked(entry,state,story)) {
        if (spoken === entry) spoken = null;
        continue;
      }
      if (quiet || line || spoken || d > p.radius+1.1) continue;
      if (d > .05) {
        const between = w => rayHitsBox(p.x,p.y,dx/d,dy/d,w,0,0,d-.05);
        if (state.colliders.some(between) || state.gates.some(g =>
          !g.open && g.id !== entry.gate?.id && between(g))) continue;
      }
      spoken = entry;
      line = remark(entry,room,story,p);
    }
    return line;
  }
  update.active = () => !!spoken;
  return update;
}
