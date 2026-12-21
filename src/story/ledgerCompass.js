// The same locks apply to travel and guidance. Door targets are the
// interaction points in this room, never spawn coordinates in the next.
export function passageOpen(passage, story) {
  return !passage.blocked && story.matches(passage.when) &&
    !(passage.door && passage.id === "dry_office" && !story.get("co_friends"));
}

function passages(room, story) {
  const doors = (room.interactables || []).filter(i => i.door &&
    (!i.revealWhen || story.get(i.revealWhen)) && !(i.hideWhen && story.get(i.hideWhen)));
  return [...(room.exits || []), ...doors].filter(p =>
    (p.to || p.door) && passageOpen(p, story) &&
    !room.gates?.some(g => g.id === p.id && g.openWhen && !story.get(g.openWhen)));
}

// Ledger search ends at the cellar. After reading it, follow unlocked
// cellar doors to the dock without targeting individual clues.
export function firstPassage(rooms, start, destination, story) {
  // Prefer the surveyed interior route over a shorter detour out through
  // the woods. Fall back to the hoist if an older save lacks a cellar key.
  if (start.dungeon?.id === "dry_root" && destination === "dry_dock") {
    const interior = findPassage(rooms, start, destination, story, true);
    if (interior) return interior;
  }
  return findPassage(rooms, start, destination, story, false);
}

function findPassage(rooms, start, destination, story, insideOnly) {
  const queue = [{ room: start }];
  const seen = new Set([start.id]);
  for (const { room, first } of queue) {
    for (const passage of passages(room, story)) {
      const next = rooms[(passage.door || passage.to).room];
      if (!next || seen.has(next.id) || (insideOnly && next.dungeon?.id !== "dry_root")) continue;
      if (next.id === destination) return first || passage;
      if (next.dungeon && !(destination === "dry_dock" && next.dungeon.id === "dry_root")) continue;
      seen.add(next.id);
      queue.push({ room: next, first: first || passage });
    }
  }
  return null;
}

export function ledgerCue(rooms, room, story, objective) {
  if(room.plan?.wild) {
    const echo=story.get("wl_echo");
    const path=echo && room.id==="wild_depths" ? room.interactables.find(i=>i.id==="wl_arch") : null;
    if(path) return {x:path.x,y:path.y,room:path.device.to.room};
    if(!echo && room.id==="wild_halls" && story.get("wl_seen_hub") && story.get("wl_stone") && story.get("wl_flame")) {
      const stair=room.exits.find(e=>e.id==="Down");
      if(stair && passageOpen(stair,story)) return {x:stair.x,y:stair.y,room:stair.to.room};
    }
    return null;
  }
  if (!story.get("track_nell")) return null;
  const cellar=rooms.dry_root_v2 || rooms.dev_root_cellar_v2;
  if(cellar && room.id==="dry_forest" && (objective.trackDock || objective.trackLedger)) {
    const exit=room.exits.find(e=>e.id===(story.get("root_done")?"north":"east"));
    return exit && passageOpen(exit,story) ? {x:exit.x,y:exit.y,room:cellar.id} : null;
  }
  if (objective.trackDock) {
    if (room.id === "dry_dock") return {search:true};
    const exit = firstPassage(rooms, room, "dry_dock", story);
    return exit ? {x:exit.x, y:exit.y, room:(exit.door || exit.to).room} : null;
  }
  if (!objective.trackLedger || story.get("nell_ledger")) return null;
  if (room.dungeon?.id === "dry_root") return { search: true };
  const passage = (story.get("root_done") && firstPassage(rooms, room, "dry_vault", story)) ||
    firstPassage(rooms, room, cellar?.id || "dry_root", story);
  if (!passage) return null;
  return { x: passage.x, y: passage.y, room: (passage.door || passage.to).room };
}
