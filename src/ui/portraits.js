import { decodeImage } from "../areaLoad.js";
// A single row of square portraits. Decode once before showing any speaker
// so a missing or malformed sheet falls back to the original individual PNGs.
export async function loadPortraits(manifest, root) {
  const sheet = manifest?.highResolution;
  if (sheet) {
    const image = new Image();
    image.src = `${root}/${sheet.file}`;
    try {
      await decodeImage(image, 4000);
      if (image.naturalWidth === image.naturalHeight * sheet.columns.length) {
        return indexPortraits(manifest, root, image.src);
      }
    } catch { /* Keep the native portraits available offline. */ }
  }
  return indexPortraits(manifest, root);
}

export function indexPortraits(manifest, root, sheetUrl) {
  const portraits = new Map();
  const columns = manifest?.highResolution?.columns || [];
  for (const { id, speakerNames, file } of manifest?.portraits || []) {
    const column = columns.indexOf(id);
    const portrait = sheetUrl && column >= 0
      ? { src: sheetUrl, position: 100 * column / Math.max(1, columns.length - 1) + "%" }
      : { src: `${root}/${file}` };
    for (const name of speakerNames) portraits.set(name, portrait);
  }
  return portraits;
}

export function setPortrait(image, portrait) {
  image.style.objectPosition = portrait.position || "center";
  image.style.imageRendering = portrait.position ? "auto" : "pixelated";
  if (image.src !== portrait.src) image.src = portrait.src;
}
