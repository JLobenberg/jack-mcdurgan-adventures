// Offline map export using actual shipped campaign and ground renderer. No changes to repo runtime.
// ROTWOOD_REPO=/path/to/repo node --experimental-loader ./source/preview-loader.mjs ./source/export-map.mjs /path/to/repo /path/to/output
import fs from "node:fs";
import path from "node:path";
import {pathToFileURL} from "node:url";
import {createRequire} from "node:module";
const repo=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);
const require=createRequire(path.join(repo,"package.json"));
const {Image:NativeImage,createCanvas}=require("@napi-rs/canvas");
process.chdir(repo);
const missing=new Set();
class ImageAdapter extends NativeImage {
 get src(){return this._source}
 set src(v){this._source=v;let file=String(v).replace(/^file:\/\//,"").split("?")[0];try{super.src=String(v).startsWith("data:")?Buffer.from(String(v).split(",")[1],"base64"):fs.readFileSync(file)}catch(e){missing.add(file);this.onerror?.(e)}}
 addEventListener(k,fn){this["on"+k]=fn.bind(this)}
 removeEventListener(k,fn){}
}
globalThis.Image=ImageAdapter;
globalThis.document={createElement(tag){return tag==="canvas"?createCanvas(1,1):new ImageAdapter()},createElementNS(ns,tag){return this.createElement(tag)}};
globalThis.fetch=async url=>{try{return {ok:true,json:async()=>JSON.parse(fs.readFileSync(String(url),"utf8"))}}catch{return {ok:false,status:404}}};
const src=async p=>import(pathToFileURL(path.join(repo,p)));
const {buildWorld}=await src("src/data/bitterRivals.js");
const {loadAssetDefs}=await src("src/loader.js");
const {createGround}=await src("src/render/ground.js");
const {buildColliders}=await src("src/sim/props.js");
const {sortOrder}=await src("src/render/layers.js");
const assets=await loadAssetDefs();
const room=buildWorld({story:{flags:{co_friends:true}}},assets.characters,assets.portraits).dry_forest;
const base=assets.propDefs;
const ground=createGround(room,assets.terrainDef,assets.atlasUrl,base,assets.environment);
await ground.ready;
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,"ground.png"),ground.mesh.material.map.image.toBuffer("image/png"));
const sceneryFor={"vat":"fermentation-vat","pillar":"celtic-pillar","barrel":"barrel-pair","house-small-a":"irish-cottage","sign-a":"crooked-signpost"};
const props=room.props.map((p,index)=>{
 const def=base[p.id];
 const staged=def.placeholder&&assets.environment.replacements[p.id];
 const art=assets.scenery[p.art||sceneryFor[p.id]]||assets.environment.cellar?.[p.art]||base[staged]||def;
 return {...p,index,artFile:art.url,artSize:art.size,footprint:def.footprint,blocks:def.blocks,renderOrder:sortOrder(p.y)}
});
fs.writeFileSync(path.join(out,"map.json"),JSON.stringify({id:room.id,bounds:room.bounds,terrain:room.terrain,props,pickups:room.pickups,interactables:room.interactables,enemies:room.enemies,edges:room.edges,exits:room.exits,spawns:room.spawns,colliders:buildColliders(room,base),ordinary:room.ordinary,rescuePocket:room.rescuePocket,sourceMissing:[...missing]},null,2));
console.log("Exported",room.id,room.terrain.rows[0].length,room.terrain.rows.length,props.length,"props; missing",Array.from(missing));
