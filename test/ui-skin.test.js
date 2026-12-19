import test from "node:test";
import assert from "node:assert/strict";
import { skinVars, cssPadding, isSkinned } from "../src/ui/skin.js";
import { checkUiFrame } from "../tools/check-assets.mjs";

const url = (f) => `http://x/${f}`;
const manifest = {
  frames: { "dialogue-box": { file: "b.png", size: [24, 24], slice: 8, padding: { top: 6, right: 12, bottom: 6, left: 12 }, textColor: "#fff000" },
            "name-tab": { file: "t.png", size: [16, 16], slice: 5, padding: { top: 5, right: 6, bottom: 5, left: 6 }, textColor: "#000000", overlap: 2 } },
  icons: { more: { file: "m.png", size: [8, 8] } }
};

test("css padding subtracts the border and never goes negative", () => {
  assert.deepEqual(cssPadding({ top: 6, right: 12, bottom: 6, left: 12 }, 8), { top: 0, right: 4, bottom: 0, left: 4 });
});
test("skinVars builds frame, tab and icon variables", () => {
  const v = skinVars(manifest, url);
  assert.equal(v["--dlg-img"], 'url("http://x/b.png")');
  assert.equal(v["--dlg-slice"], "8");
  assert.equal(v["--dlg-pad-r"], "4");
  assert.equal(v["--dlg-color"], "#fff000");
  assert.equal(v["--tab-lift"], "3"); // slice 5 - overlap 2
  assert.equal(v["--icon-more"], 'url("http://x/m.png")');
  assert.ok(isSkinned(v));
});
test("no manifest means no skin (CSS fallback look)", () => {
  assert.deepEqual(skinVars(null, url), {});
  assert.equal(isSkinned(skinVars({ frames: {} }, url)), false);
});

const png = (w, h, a = 255) => ({ width: w, height: h, data: new Uint8Array(w * h * 4).fill(a) });
const def = { size: [24, 24], slice: 8, padding: { top: 6, right: 8, bottom: 6, left: 8 }, textColor: "#f2f7f2" };
test("checkUiFrame accepts a good frame", () => assert.deepEqual(checkUiFrame(png(24, 24), def, "f"), []));
test("checkUiFrame rejects bad frames", () => {
  assert.ok(checkUiFrame(png(16, 16), def, "f").length, "size mismatch");
  assert.ok(checkUiFrame(png(16, 16), { ...def, size: [16, 16] }, "f").some((e) => /too small/.test(e)), "slice too big");
  assert.ok(checkUiFrame(png(24, 24), { ...def, padding: { ...def.padding, top: -1 } }, "f").length, "bad padding");
  assert.ok(checkUiFrame(png(24, 24), { ...def, textColor: "red" }, "f").length, "bad colour");
  assert.ok(checkUiFrame(png(24, 24, 128), def, "f").length, "partial alpha");
});
