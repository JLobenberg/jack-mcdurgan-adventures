// Release gate for the private Test Campaign 5 art package. The standard
// asset suite remains independent until the draft is promoted.
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { sheets, supplemental, artRoot } from "../src/render/c01Art.js";

const root=new URL(artRoot,new URL("../src/render/c01Art.js",import.meta.url));
const extra=supplemental(JSON.parse(await readFile(new URL("supplement.json",root),"utf8")));
for (const [file,w,h,sha] of Object.values({...sheets,...extra.files})) {
  const png=await readFile(new URL(file,root));
  assert.equal(png.subarray(0,8).toString("hex"),"89504e470d0a1a0a",file);
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[w,h],file);
  if(sha)assert.equal(createHash("sha256").update(png).digest("hex"),sha,file);
  else assert.equal(png[25],6,file+" requires RGBA");
  console.log("OK",file,w,h,sha?"SHA-256 verified":"supplement, inspect registration");
}
