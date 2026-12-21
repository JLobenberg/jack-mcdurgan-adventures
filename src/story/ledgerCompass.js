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

// Only consider directed doorways between valley rooms. Never enter a
// dungeon to plan the route, or inspect objects inside the destination.
export function firstPassage(rooms, start, destination, story) {
  const queue = [{ room: start }];
  const seen = new Set([start.id]);
  for (const { room, first } of queue) {
    for (const passage of passages(room, story)) {
      const next = rooms[(passage.door || passage.to).room];
      if (!next || seen.has(next.id)) continue;
      if (next.id === destination) return first || passage;
      if (next.dungeon) continue;
      seen.add(next.id);
      queue.push({ room: next, first: first || passage });
    }
  }
  return null;
}

export function ledgerCue(rooms, room, story, objective) {
  if (!objective.trackLedger || !story.get("track_nell") || story.get("nell_ledger")) return null;
  if (room.dungeon?.id === "dry_root") return { search: true };
  const passage = (story.get("root_done") && firstPassage(rooms, room, "dry_vault", story)) ||
    firstPassage(rooms, room, "dry_root", story);
  if (!passage) return null;
  return { x: passage.x, y: passage.y, room: (passage.door || passage.to).room };
}
