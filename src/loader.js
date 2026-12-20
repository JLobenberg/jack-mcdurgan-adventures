// Loads asset manifests (JSON) in the browser. Lives beside main.js because it does I/O;
// the parsing itself is the pure indexDefs() in sim/props.js (unit-tested).
import { indexDefs } from "./sim/props.js";
import { indexCharacters } from "./render/anim.js";

async function getJson(url, optional = false) {
  const res = await fetch(url);
  if (!res.ok) {
    if (optional) return null;
    throw new Error(`${url}: HTTP ${res.status}`);
  }
  return res.json();
}

export async function loadAssetDefs(base = "./assets") {
  const valley = `${base}/art-staging/valley-batches-1-2`;
  const [props, buildings, terrain, art] = await Promise.all([
    getJson(`${base}/props/manifest.json`),
    getJson(`${base}/buildings/manifest.json`, true),
    getJson(`${base}/tiles/terrain.json`, true),
    getJson(`${valley}/manifest.json`)
  ]);
  const dialogue = await getJson(`${base}/dialogue/dialogue.json`, true); // dialogue is optional
  const sprites = await getJson(`${base}/sprites/manifest.json`, true);
  const music = await getJson(`${base}/audio/music/manifest.json`, true); // music is optional
  const ui = await getJson(`${base}/ui/dialogue-ui.json`, true); // UI art is optional
  const quests = await getJson(`${base}/story/quests.json`, true); // story/journal data is optional
  return {
    uiManifest: ui,
    quests: (quests && quests.quests) || [],
    ...(sprites ? indexCharacters(sprites, `${base}/sprites`) : { sheet: null, characters: {} }),
    conversations: (dialogue && dialogue.conversations) || {},
    musicTracks: (music && music.tracks) || [],
    scenery: Object.fromEntries([...art.props, ...art.characters].map(p => [p.id, { ...p, url: `${valley}/${p.file}` }])),
    propDefs: { ...indexDefs(props, "props", base), ...indexDefs(buildings || {}, "buildings", base) },
    terrainDef: terrain,
    atlasUrl: `${base}/tiles/${(terrain && terrain.image) || "terrain.png"}`
  };
}
