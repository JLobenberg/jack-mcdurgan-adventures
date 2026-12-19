// Pure sprite-animation helpers (no Three.js, no DOM) so they can be unit-tested.
// Sheet layout is defined in assets/sprites/manifest.json / docs/SPRITE_SPEC.md:
//   columns: idle, walk1..walk4    rows: south, north, west, east

export const COLS = 5;
export const ROWS = 4;
export const ROW = { south: 0, north: 1, west: 2, east: 3 };
export const WALK_FPS = 8;

// Facing is an 8-way unit vector but the art has 4 directions.
// Dominant axis wins; on an exact diagonal keep the previous row so the sprite
// doesn't flicker between two directions.
export function facingToRow(facing, prevRow = ROW.south) {
  const ax = Math.abs(facing.x);
  const ay = Math.abs(facing.y);
  const EPS = 1e-6;
  if (ax > ay + EPS) return facing.x < 0 ? ROW.west : ROW.east;
  if (ay > ax + EPS) return facing.y < 0 ? ROW.north : ROW.south;
  // Exact diagonal: keep the previous row if it is one of the two valid choices.
  const horiz = facing.x < 0 ? ROW.west : ROW.east;
  const vert = facing.y < 0 ? ROW.north : ROW.south;
  return prevRow === horiz || prevRow === vert ? prevRow : horiz;
}

// Column to show: 0 = idle, 1..4 = walk cycle. `walkTime` is seconds spent walking.
export function frameColumn(moving, walkTime) {
  if (!moving) return 0;
  return 1 + (Math.floor(walkTime * WALK_FPS) % 4);
}

// Turn assets/sprites/manifest.json into { sheet, characters } for the renderer.
// Throws if the manifest's grid disagrees with the layout the renderer assumes.
export function indexCharacters(manifest, baseUrl = "./assets/sprites") {
  const cols = manifest.columns ? manifest.columns.length : 0;
  const rows = manifest.rows ? manifest.rows.length : 0;
  if (cols !== COLS || rows !== ROWS) {
    throw new Error(`sprites manifest grid is ${cols}x${rows}, renderer expects ${COLS}x${ROWS}`);
  }
  const characters = {};
  for (const c of manifest.characters || []) characters[c.id] = `${baseUrl}/${c.file}`;
  return { sheet: { frameW: manifest.frameWidth, frameH: manifest.frameHeight }, characters };
}
