// For local mockups only: route "three" to the original bundled Three exports
// with a Canvas-backed WebGLRenderer substitute. No source files are patched.
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import {pathToFileURL} from "node:url";
const repo=process.env.ROTWOOD_REPO;
if(!repo)throw Error("Set ROTWOOD_REPO to the absolute pinned repo path");
const req=createRequire(path.join(repo,"package.json"));
const adapterURL=new URL("./preview-three.mjs",import.meta.url).href;
export async function resolve(specifier,context,nextResolve){
 if(specifier==="three")return {url:adapterURL,shortCircuit:true};
 return nextResolve(specifier,context);
}
export async function load(url,context,nextLoad){
 if(url!==adapterURL)return nextLoad(url,context);
 const source=fs.readFileSync(new URL(url),"utf8")
  .replaceAll("__VENDOR_THREE__",pathToFileURL(path.join(repo,"vendor/three.module.js")).href)
  .replaceAll("__NAPI_CANVAS__",pathToFileURL(req.resolve("@napi-rs/canvas")).href);
 return {format:"module",source,shortCircuit:true};
}
