import test from "node:test";
import assert from "node:assert/strict";
import { createStory } from "../src/story/story.js";
import { createDialogue } from "../src/dialogue/dialogue.js";
import { lines } from "../src/data/test5/lines.js";
import { createPerformance } from "../src/data/test5/performance.js";
import { needsC01, openingLines, scriptVersion, migrateC01 } from "../src/data/test5/c01.js";
import { sheets, cells, marks, contact, hand, supplemental } from "../src/render/c01Art.js";
import { shot, createC01Painter } from "../src/render/c01.js";

test("C01 is confined to an explicit Test 5 opening even though Adventure shares the room",()=>{
  const room={id:"wild_halls",test5:true},story=createStory();
  assert.ok(needsC01("test5",room,story));
  for(const id of [null,"adventure","test4","test3","smash","sandbox"])assert.ok(!needsC01(id,room,story));
  assert.ok(!needsC01("test5",{...room,id:"dry_tap"},story));
  assert.ok(!needsC01("test5",{...room,test5:false},story));
  assert.ok(!needsC01("test5",room,createStory({co_pint:true})));
});

test("C01 has 15 lines while the original pub and wake remain intact",()=>{
  assert.equal(lines.wild_pint.length,14);
  assert.match(lines.wild_pint[0][1],/^In my place/);
  assert.match(lines.wild_pint[10][1],/horse/);
  assert.equal(openingLines.length,15);
  assert.equal(openingLines.map(([name])=>name[0]).join(""),"PJPJPPJSPJPSJSJ");
  assert.match(openingLines[6][1],/knot on it/);
  assert.match(openingLines[14][1],/under the—$/);
  assert.equal(lines.wild_wake.length,2);
});

test("C01 migrates all 14 old positions exactly once, retaining unrelated flags",()=>{
  for(const [i,next] of [0,1,1,5,5,5,6,6,7,7,7,11,12,14].entries()){
    const story=createStory({t5_scene_wild_pint:true,t5_beat:i,t5_page:1,t5_read:40,wl_seen_hub:true});
    assert.ok(migrateC01(story));
    assert.deepEqual(story.snapshot(),{t5_scene_wild_pint:true,t5_beat:next,t5_page:0,t5_read:0,wl_seen_hub:true,t5_c01_version:2});
    story.apply({t5_page:1,t5_read:24});
    assert.ok(!migrateC01(story));
    assert.equal(story.get("t5_read"),24);
  }
  const bad=createStory({t5_beat:127,co_seal:true});
  migrateC01(bad);
  assert.equal(bad.get("t5_beat"),0);
  assert.ok(bad.get("co_seal"));
});

test("C01 atlas cells are native and their hand overlays solve the full 36px transfer",()=>{
  assert.equal(Object.keys(sheets).length,7);
  assert.deepEqual(Object.values(cells).map(group=>Object.keys(group).length),[12,8,6,6,4]);
  for(const group of Object.values(cells))for(const {sheet,rect:[x,y,w,h]} of Object.values(group)){
    const [,width,height,hash]=sheets[sheet];
    assert.ok(x+w<=width&&y+h<=height);
    assert.match(hash,/^[0-9a-f]{64}$/);
  }
  assert.deepEqual(hand("stranger_grip",marks.offer),[232,69]);
  assert.deepEqual(hand("jack_grasp",marks.jack),[196,70]);
  assert.deepEqual(hand("jack_drink",marks.jack),[187,49]);
  assert.deepEqual(hand("stranger_grip",contact),hand("jack_grasp",marks.jack));
  assert.deepEqual(cells.props.pint_luminous.handle,[42,47]);
  assert.deepEqual(cells.props.pint_luminous_tilted.handle,[43,47]);
});

function actions(){
  const poses={};
  for(const name of ["secure","fall_a","fall_b","alarm"])
    poses[name]={file:"sheet.png",rect:[0,0,144,160],size:[144,160],anchor:[70,150],tankard:[55,108]};
  return {version:1,poses,handle:[41,49],belt:[-15,-42]};
}
test("C01 refuses missing, unregistered or out-of-bounds supplement cells",()=>{
  for(const damage of [a=>delete a.poses.secure,a=>delete a.poses.alarm,a=>delete a.poses.fall_a.tankard,
    a=>a.poses.fall_b.rect[1]++,a=>a.poses.secure.file="../old.png"]){
    const a=actions();damage(a);
    assert.throws(()=>supplemental(a),/C01/);
  }
  assert.ok(supplemental(actions()));
});

test("C01 never duplicates the carry barrel, never introduces a stranger through beat 6 and seats the pint on a single hand",()=>{
  for(const still of [true,false]){
    for(let i=0;i<15;i++)for(let t=0;t<=3600;t+=25){
      const f=shot(i,t,still);
      assert.equal(!!f.guest,i>=7);
      assert.equal(f.barrel,!/^(carry_|lower_)/.test(f.pub[0]));
      assert.equal(!!f.sample,i>9 || (i===9 && t>=550));
      if(f.sample==="jack")assert.equal(f.ordinary,"belt");
      if(f.sample==="stranger")assert.equal(f.guest[0],"offer_grip");
      if(f.fall)assert.equal(f.ordinary,"belt");
      if(still)assert.equal(f.fall,0);
    }
    assert.deepEqual(shot(12,1889,still).guest[1],contact);
    assert.equal(shot(12,1890,still).sample,"jack");
    assert.equal(shot(12,2600,still).pose,"raise_drink");
    assert.equal(shot(14,3450,still).fade,1);
  }
});

test("C01 native compositor orders the grate, actor and single prop with the right grip, then sleeps on holds",()=>{
  const images=Object.fromEntries([...Object.keys(sheets),"sheet.png"].map(k=>[k,k]));
  const draws=[];
  const ctx={drawImage:(...a)=>draws.push(a),translate:(...a)=>draws.push(["at",...a]),
    rotate(){},save(){},restore(){},scale(){},fillRect(){},createRadialGradient:()=>({addColorStop(){}})};
  const render=createC01Painter(ctx,images,supplemental(actions()),false);
  const draw=(i,t)=>{render(i,t);return draws.splice(0);};
  for(const [t,owner,x,y] of [[900,"stranger_grip",232,69],[1800,"stranger_grip",196,70],[1890,"jack_grasp",196,70],[2500,"jack_drink",187,49]]){
    const list=draw(12,t);
    assert.deepEqual(list.slice(0,3).map(row=>row[0]),["background","props","hearth_front"]);
    assert.equal(list.filter(([id])=>id==="stranger").length,1);
    const pint=list.filter(([id,sx,sy])=>id==="props"&&sx>0&&sy===0);
    assert.equal(pint.length,1);
    assert.ok(list.some(([id,a,b])=>id==="at"&&a===x&&b===y));
    assert.ok(list.some(([id,a])=>id==="grips"&&a===cells.grips[owner].rect[0]));
    assert.deepEqual(draw(12,t),[]);
  }
  assert.equal(draw(14,1700).filter(([id])=>id==="sheet.png").length,2);
});

function run(draft,initial={},paginate=null){
  const story=createStory(initial),conversations={},dialogue=createDialogue({story,conversations,paginate});
  const state={room:{id:"wild_halls",test5:true,interactables:[]},player:{},enemies:[],hazards:[],projectiles:[]};
  const old=[],events=[],shots=[],checkpoints=[];
  const c=createPerformance({state,story,conversations,dialogue,
    stage:{pose:k=>old.push(k),end:k=>old.push(k),cue:k=>old.push(k),sound:k=>events.push(k)},
    music:{playlist:()=>events.push("playlist")},openingThud:()=>events.push("thud"),
    openingView:draft?{paint:(i,t)=>shots.push([i,t]),close:()=>events.push("close")}:null,
    commit:()=>{checkpoints.push(story.snapshot());return true;},draw:b=>{if(b)old.push(b.key);}});
  return {c,dialogue,story,old,events,shots,checkpoints};
}

for(const draft of [false,true])test((draft?"Test 5":"Adventure")+" • full pub, fast advance, held final line and wake",()=>{
  const {c,dialogue,story,old,events,shots,checkpoints}=run(draft);
  c.update(0,false);
  for(const [i,[name,text]] of (draft?openingLines:lines.wild_pint).entries()){
    assert.equal(c.scene,"wild_pint");
    assert.equal(c.beat,i);
    assert.equal(c.advance(),"typed");
    assert.equal(dialogue.view().speaker,name);
    assert.equal(dialogue.view().text,text);
    if(draft && i===14){
      c.update(90,false);
      assert.deepEqual(shots.at(-1),[14,0]);
    }
    if(c.advance()==="idle"){
      for(let n=0;n<10;n++)assert.equal(c.advance(),"idle");
      const size=shots.length;
      c.update(20,true);
      assert.equal(shots.length,size);
      for(let n=0;n<45&&c.scene&&c.beat===i;n++)c.update(.1,false);
    }
  }
  if(draft){
    assert.deepEqual(old,["wild_wake"]);
    assert.deepEqual(events,["thud","clink","clink","thud","close","playlist"]);
    assert.ok(checkpoints.every(s=>s.t5_c01_version===scriptVersion));
  }else{
    assert.ok(old.includes("wild_pint"));
    assert.deepEqual(shots,[]);
    assert.ok(checkpoints.every(s=>!("t5_c01_version" in s)));
  }
  assert.ok(story.get("co_pint")&&story.get("wild_pint")&&!story.get("t5_scene_wild_pint"));
  c.update(.1,false);
  assert.equal(c.scene,"wild_wake");
});

test("C01 split pages preserve script position and cannot start a fall from page one",()=>{
  const flags={t5_scene_wild_pint:true,t5_beat:14,t5_c01_version:2};
  const pages=text=>[text.slice(0,24),text.slice(24)];
  const a=run(true,flags,pages);
  a.dialogue.update(2);assert.equal(a.c.advance(),"next");
  a.c.update(10,false);assert.deepEqual(a.shots.at(-1),[14,0]);
  const b=run(true,a.checkpoints.at(-1),pages);
  assert.equal(b.dialogue.view().index,1);
  b.dialogue.update(2);b.c.advance();b.c.update(4,false);
  assert.ok(b.story.get("co_pint"));
  assert.deepEqual(b.events,["thud","close","playlist"]);
});
