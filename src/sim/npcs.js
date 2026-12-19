// NPCs (non-player characters) placed in a room. v1: they stand still and block movement.
// Pure data transforms; no sprites or DOM here. A placement is
//   { id, character, name, x, y, facing, footprint? }
// (x, y) is the character's feet = the middle of the south edge of its footprint, the same
// anchor rule as props. `character` names a sheet in assets/sprites/manifest.json; `name`
// is for dialogue later. `facing` is south | north | west | east.

export const NPC_FOOTPRINT = { w: 0.7, d: 0.5 }; // default collision box, in world units
export const FACINGS = ["south", "north", "west", "east"];

export function validateNpcs(room) {
  const seen = new Set();
  for (const n of room.npcs || []) {
    const where = `room "${room.id}", npc "${n.id}"`;
    if (!n.id || seen.has(n.id)) throw new Error(`${where}: id is missing or duplicated`);
    seen.add(n.id);
    if (!n.character) throw new Error(`${where}: needs a "character" (a sprite sheet id)`);
    if (!FACINGS.includes(n.facing)) throw new Error(`${where}: facing must be one of ${FACINGS.join(", ")}`);
    if (!Number.isFinite(n.x) || !Number.isFinite(n.y)) throw new Error(`${where}: needs numeric x and y`);
  }
}

export function buildNpcColliders(room) {
  validateNpcs(room);
  return (room.npcs || []).map((n) => {
    const { w, d } = n.footprint || NPC_FOOTPRINT;
    return { id: `npc:${n.id}`, kind: "npc", x: n.x, y: n.y - d / 2, w, h: d };
  });
}
