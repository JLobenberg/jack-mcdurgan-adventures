// Actual game renderer and exact shipped dry_forest with an in-memory art-only
// overlay. CPU adapter is NOT WebGL or a live browser. Usage in README.
import fs from "node:fs";
import path from "node:path";
import {pathToFileURL,fileURLToPath} from "node:url";
import {createRequire} from "node:module";
import assert from "node:assert/strict";
const repo=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]),pkg=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const require=createRequire(path.join(repo,"package.json"));
const {Image:NativeImage,createCanvas}=require("@napi-rs/canvas");
process.chdir(repo);
const plan=JSON.parse(fs.readFileSync(path.join(pkg,"placement-plan.json"),"utf8"));
const missing=new Set();
class ImageAdapter extends NativeImage {
 get src(){return this._source;}
 set src(v){this._source=v;let file=String(v).replace(/^file:\/\//,"").split("?")[0];try{super.src=String(v).startsWith("data:")?Buffer.from(String(v).split(",")[1],"base64"):fs.readFileSync(file)}catch(e){missing.add(file);this.onerror?.(e);}}
 addEventListener(k,fn){this["on"+k]=fn.bind(this)}
 removeEventListener(k,fn){}
}
function canvas(){const c=createCanvas(1,1);c.style={};c.parentElement={style:{setProperty(){}}};return c}
globalThis.Image=ImageAdapter;globalThis.window={innerWidth:384,innerHeight:216,devicePixelRatio:1,addEventListener(){}};
globalThis.document={createElement(tag){return tag==="canvas"?canvas():new ImageAdapter()},createElementNS(ns,tag){return this.createElement(tag)}};
globalThis.fetch=async url=>{try{return {ok:true,json:async()=>JSON.parse(fs.readFileSync(String(url),"utf8"))}}catch{return {ok:false,status:404}}};
const src=async p=>import(pathToFileURL(path.join(repo,p)));
const {buildWorld,practiceStart}=await src("src/data/bitterRivals.js");
const {loadAssetDefs}=await src("src/loader.js");
const {createRenderer}=await src("src/render/renderer.js");
const {roomForCombatProfile}=await src("src/sim/combatProfile.js");
const {createState,snapshot}=await src("src/sim/index.js");
const {createStory}=await src("src/story/story.js");
const {syncParty}=await src("src/sim/party.js");
const {buildColliders}=await src("src/sim/props.js");
const {installMechanisms,tickMechanisms}=await src("src/sim/mechanisms.js");
const assets=await loadAssetDefs();
const original=roomForCombatProfile(buildWorld({story:{flags:practiceStart}},assets.characters,assets.portraits).dry_forest);
assert.equal(original.props.length,plan.sourcePropCount);
const painted=structuredClone(original);
const scenery={...assets.scenery};
for(const q of plan.replaceArtOnly){
 const p=painted.props[q.index];
 assert.equal(p.id,q.id);assert.equal(p.x,q.x);assert.equal(p.y,q.y);assert(!p.art);
 p.art="rotten-review-"+q.art; // replace only on local clone, no repo edits
 const u=path.join(pkg,"props",q.art+".png"),i=new ImageAdapter();i.src=u;
 scenery[p.art]={id:p.art,size:[i.width,i.height],anchor:[i.width/2,i.height],url:u};
}
assert.deepEqual(buildColliders(original,assets.propDefs),buildColliders(painted,assets.propDefs));
assert.deepEqual(original.terrain,painted.terrain);
assert.deepEqual(original.exits,painted.exits);
assert.deepEqual(original.interactables,painted.interactables);
assert.deepEqual(original.enemies,painted.enemies);
const others=plan.groundDecals.map(q=>{let i=new ImageAdapter();i.src=path.join(pkg,"decals",q.art+".png");assert.equal(i.width,32);assert.equal(i.height,32);return {...q,image:i}});
const shots=[
 {id:"south-fringe",x:40,y:60.25,face:{x:0,y:-1}},
 {id:"logging-camp",x:18.5,y:47.5,face:{x:1,y:0}},
 {id:"heart-approach",x:60.5,y:31.5,face:{x:0,y:-1}},
 {id:"heart-return",x:49,y:26.25,face:{x:1,y:0}},
 {id:"spring-refuge",x:28,y:12.75,face:{x:0,y:-1}},
 {id:"east-freight",x:69,y:18,face:{x:1,y:0}},
];
fs.mkdirSync(out,{recursive:true});
for(const version of ["before","after"]){
 const room=version==="before"?original:painted;
 globalThis.rotWoodDecals=version==="before"?[]:others;globalThis.rotWoodGroundCopy=null;
 const surface=canvas();const renderer=createRenderer(surface,room,{...assets,scenery:version==="before"?assets.scenery:scenery,view:"tilted",jackEightWay:"./assets/sprites/jack-eight-way.png"});
 await renderer.ready;
 for(const shot of shots){
  const state=createState(room,assets.propDefs);
  const story=createStory({...practiceStart,co_friends:true,round_water:true,round_hops:true});
  installMechanisms(state,story);
  Object.assign(state.player,{x:shot.x,y:shot.y,prevX:shot.x,prevY:shot.y,facing:shot.face});
  syncParty(state,story);tickMechanisms(state,story);
  const snap=snapshot(state);snap.mechanisms=story.snapshot();snap.mechanismVersion=story.version;
  // Fresh camera target settles exactly; no simulation step or fight changes.
  renderer.draw(snap,0,1);
  await new Promise(r=>setTimeout(r,100));
  renderer.draw(snap,0,0);
  const filename=path.join(out,version+"-"+shot.id+".png");
  fs.writeFileSync(filename,surface.toBuffer("image/png")); console.log(version,shot.id,surface.width,surface.height);
 }
}
fs.writeFileSync(path.join(out,"mockup-metadata.json"),JSON.stringify({method:"actual game renderer + software Canvas adapter; not live WebGL",shots,missing:[...missing],collidersUnchanged:true,propCount:original.props.length,sourceRoom:"dry_forest"},null,2));
console.log("missing",Array.from(missing));
