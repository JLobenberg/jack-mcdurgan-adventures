// Only explicit manifest aliases get a portrait. Both layout and rendering
// use this same lookup, including when the skin or portrait batch is absent.
export function indexPortraits(manifest, root) {
  const portraits = new Map();
  for (const { speakerNames, file } of manifest?.portraits || []) {
    for (const name of speakerNames) portraits.set(name, `${root}/${file}`);
  }
  return portraits;
}
