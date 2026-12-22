import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as game from "../src/data/test5/index.js";
import { sceneBook } from "../src/data/test5/scenes.js";
import { chapters } from "../src/data/test5/chapters.js";
import { chapterLaunchUrl,resolveChapter } from "../src/data/test4ChapterRouting.js";
import { createTitleMenu } from "../src/ui/titleMenu.js";
import { campaignById,CAMPAIGNS } from "../src/data/campaigns.js";
import { createStory } from "../src/story/story.js";
import { createDialogue } from "../src/dialogue/dialogue.js";
import { passageOpen } from "../src/story/ledgerCompass.js";
import { createSession } from "../src/save/session.js";
import { createSaveStore,makeSave,makeTransitionSave,sanitizeSave,saveKey,LAST_CAMPAIGN_KEY } from "../src/save/save.js";
import { createState,indexDefs,restoreState,wavesCleared,respawn } from "../src/sim/index.js";
import { restoreVictories } from "../src/sim/state.js";
import { stepWaves,WAVE_DELAY } from "../src/sim/waves.js";
import { installMechanisms,tickMechanisms,useDevice,checkpointBattle } from "../src/sim/mechanisms.js";
import { evaluateTriggers } from "../src/story/triggers.js";
import { createLoadout } from "../src/sim/loadout.js";
import { roomForCombatProfile } from "../src/sim/combatProfile.js";
import { recordVisit } from "../src/ui/maps.js";
import { findInteractable } from "../src/sim/interact.js";
import { walkable } from "./walkable.js";

const defs=Object.assign({},...["props","buildings"].map(k=>indexDefs(JSON.parse(readFileSync("assets/"+k+"/manifest.json")),k)));
const permutations=a=>a.length?a.flatMap((v,i)=>permutations(a.filter((_,j)=>i!==j)).map(t=>[v,...t])):[[]];
const initial=campaignById("test5").initial;
function run(seed,interrupt=false){
  const g=createStory(initial),has=g.get;
  const frozen=new Map([[LAST_CAMPAIGN_KEY,"test3"],...CAMPAIGNS.filter(c=>c.id!=="test5").map(c=>[saveKey(c.id),"untouched"])]);
  const data=new Map(frozen);
  const storage={getItem:k=>data.get(k)??null,setItem(k,v){if(failed)throw Error("quota");data.set(k,v)},removeItem:k=>data.delete(k)};
  const session=createSession("test5.0",undefined,storage),saves=createSaveStore({campaign:"test5",remember:false,storage});
  let s,d,c,rooms,failed=false;
  const log=[],sounds=[];
  function tick(){
    if(s.room.dungeon||s.room.mechanisms)tickMechanisms(s,g);
    for(const gate of s.gates)gate.open=!!has(gate.openWhen);
    evaluateTriggers(s.room.triggers,s.enemies,g,wavesCleared(s));
    game.syncReturnToSenderStations(s,g);
  }
  function enter(raw){
    rooms=game.buildWorld(raw);
    const room=roomForCombatProfile(rooms[raw?.room??"wild_halls"]);
    s=createState(room,defs);
    const saved=raw&&sanitizeSave(raw,room,5);
    if(raw){assert.ok(saved,room.id);g.load(saved.story);}
    game.upgradeTest3Health(g,rooms,room,saved);
    recordVisit(g,room.id);
    if(room.dungeon||room.mechanisms)installMechanisms(s,g);
    if(saved)restoreState(s,saved);else s.player.loadout=createLoadout(2);
    restoreVictories(s,g);
    const conversations={...room.conversations};
    d=createDialogue({story:g,conversations});
    c=game.createPerformance({state:s,story:g,conversations,dialogue:d,
      commit:()=>session.writeArrival(makeSave(s,g),saves),notify(){},music:null,
      stage:{visual:{},cue(){},pose(){},end(){},sound:k=>sounds.push(k),memory:()=>true,reveal(){}}});
    c.skipReveal();tick();
    assert.ok(game.roundGoal(g,room).text);
  }
  enter(seed);
  const reload=()=>enter(structuredClone(makeSave(s,g)));
  const target=id=>[...s.interactables,...s.npcs].find(i=>i.id===id);
  const travel=id=>{
    assert.ok(!c.active&&!d.isOpen,"pending scene "+c.scene);
    const exit=s.room.exits.find(e=>e.id===id)||target(id);
    assert.ok(id==="ride"?has("co_manifest"):passageOpen(exit,g),id);
    const to=id==="ride"?s.room.freightRide:exit.to||exit.door||exit.device.to;
    if(to.set)g.apply(to.set);
    if(to.room==="dry_tap")g.apply({t5_visit:{add:1}});
    const enemies=checkpointBattle(s,g,rooms[to.room]);
    enter({...makeTransitionSave(s,g,to),enemies});
  };
  const use=(...ids)=>ids.map(id=>{assert.ok(target(id),id);const message=useDevice(s,g,target(id));tick();return message;});
  function advance(choice){
    if(interrupt&&c.active){
      const old=[c.scene,c.beat];
      enter(saves.read());
      assert.deepEqual([c.scene,c.beat],old);
    }
    if(!d.isOpen){c.update(20,false);return;}
    c.update(4,false);
    d.update(60);const view=d.view();log.push(view.text);
    if(view.choices){
      const index=view.choices.options.findIndex(t=>t.startsWith(choice));
      assert.ok(index>=0,choice+" missing in "+view.choices.options);
      c.advance(index);
    }else c.advance();
  }
  function finish(...choices){
    for(let i=0;i<120&&c.active;i++){
      d.update(60);
      advance(d.choosing?choices.shift():undefined);
    }
    assert.ok(!c.active,"stuck in "+c.scene);
    assert.deepEqual(choices,[]);
    tick();
  }
  function begin(id){
    const t=target(id);assert.ok(t,id);
    const scene=game.stationScene(t,g);
    assert.ok(scene,id);
    assert.ok(c.begin(scene),scene);
  }
  function talk(id,...choices){begin(id);finish(...choices);}
  function auto(id,...choices){c.update(.1,false);assert.equal(c.scene,id,s.room.id);finish(...choices);}
  function at(x,y){Object.assign(s.player,{x,y});tick();}
  function defeat(...ids){for(const id of ids)s.enemies.find(e=>e.id===id).hp=0;tick();}
  function read(id,choice=0){d.open(id,"Jack");while(d.isOpen){d.update(60);c.advance(d.choosing?choice:undefined);}tick();}
  function isolated(){for(const [k,v] of frozen)assert.equal(data.get(k),v);}
  return {get s(){return s;},get c(){return c;},get d(){return d;},g,has,at,defeat,travel,use,begin,talk,finish,auto,reload,advance,read,tick,isolated,sounds,log,target,fail:v=>failed=v};
}

function seals(a,order,reverse,torches){
  const {use,travel,defeat,has,at,auto}=a;
  auto("wild_pint");auto("wild_wake");use("wild_broken");at(52,43);auto("wild_inscription");
  for(const id of order){
    if(id==="stone"){
      const lever=()=>use("wl_hide_10","wl_handle");
      if(!reverse)lever();
      use("wl_rail","wl_reset_rail",...Array(5).fill("wl_rail"),"wl_reset_rail");
      if(reverse)lever();
      assert.ok(has("wl_divided"));use("wl_stone");
    }else if(id==="flame"){
      use("wl_fire_west","wl_reset_fire",...torches.map(x=>"wl_fire_"+x),"wl_flame");
    }else{
      travel("Down");use("wl_chime_echo");assert.equal(has("wl_song_step"),0);
      use(...["vessel","flame","stone","echo"].map(k=>"wl_chime_"+k));assert.ok(has("wl_song"));
      defeat("wl_custodian");travel("Up");
    }
    assert.ok(has("wl_"+id));
  }
  use("wl_bound");assert.ok(has("wl_bound"));defeat("wild_keeper");assert.ok(!has("wild_crossed"));travel("wild_threshold");
}
for(const order of permutations(["stone","flame","echo"]))test("Test 5 seals • "+order,()=>{
  for(const reverse of [false,true])for(const pair of [["east","south"],["south","east"],["west","north"],["north","west"]]){
    const a=run();seals(a,order,reverse,pair);assert.ok(a.has("wild_crossed"));
  }
});

function village(a,side){
  const {at,auto,defeat,travel,talk,has,reload}=a;
  at(16,15);auto("chicken");defeat("poultry");auto("gravy");at(18,12);auto("meeting");
  travel("north");auto("walk");defeat("bridge-hen","bridge-hen-2");auto("assist");travel("north");
  at(14,15);auto("tap");travel("dry_tap");at(12,8);auto("publican");travel("door");at(37,27);auto("entrance");
  if(side){
    travel("dry_tap");talk("mike-mcgurk","Another");talk("mark-mcflurp","Why","I’ll");
    talk("round_guild","Ask","I’ll");talk("round_barrel");travel("door");talk("porter");talk("laundry");
    travel("south");a.use("cargo");talk("cart","Inspect");talk("cart","Taste");travel("north");
    talk("visitor","Review","West","Porter","Bridge");travel("dry_tap");talk("round_guild","Ask");travel("door");
  }
  travel("east");auto("fields");defeat("hen","pullet","speckle","bantam");
  for(let i=0;i<=WAVE_DELAY;i++)stepWaves(a.s);auto("flock");defeat("redcomb","pepper","ginger","pip");
  assert.ok(has("co_fields_clear")&&!has("co_recipe"));talk("nest");travel("west");travel("dry_office");
  talk("search","Match","Turn","Close");reload();assert.equal(has("t5_leaf"),2);assert.ok(!has("co_route"));
  talk("search","Read the warrant","Examine","Compare","Finish");assert.ok(has("co_route"));
  travel("door");travel("north");
}
function freight(a,mask,side=false){
  const {at,auto,defeat,travel,talk,has,reload,use,read}=a;
  const water=()=>talk("forest-shrine"),hops=()=>{defeat("camp0","camp1");talk("forest-load");};
  if(mask&1){water();hops();}else{hops();water();}
  if(side)talk("round_linen");
  at(75,18);auto("offer");travel("east");assert.ok(has("visited_underworks"));
  if(side){
    read("tc3_bitter_docket");read("tc3_bitter_cask",0);assert.ok(!has("tc3_bitter_calibrated"));
    read("tc3_bitter_cask",1);defeat("tc3_bitter_steward");
    a.s.player.inventory.backpack.fill({itemId:"water",qty:1});
    talk("tc3_bitter_locker");auto("exchange");read("tc3_bitter_release");reload();
    assert.ok(has("tc3_bitter_bolt")&&a.s.player.inventory.backpack.every(Boolean));
  }
  const hook=()=>use("uw_hook_26","uw_hook"),wheel=()=>use(...Array(4).fill("uw_cask"),"uw_wheel");
  (mask&2?wheel:hook)();assert.ok(!has("uw_twin"));reload();(mask&2?hook:wheel)();assert.ok(has("uw_twin"));
  travel("Down");auto("joint");
  const drain=()=>use("uw_a","uw_reset","uw_c","uw_b","uw_a","uw_drain");
  const balance=()=>use("uw_load_3","uw_unload","uw_load_1","uw_load_2");
  use("uw_foundry_off");assert.ok(!has("uw_trap_off"));use("uw_trap_off");assert.ok(!has("uw_pressure"));
  (mask&4?balance:drain)();assert.ok(!has("uw_pressure"));reload();(mask&4?drain:balance)();assert.ok(has("uw_pressure"));
  at(56,30);reload();respawn(a.s);assert.equal(a.s.player.y,32);defeat("uw_foreman");travel("Down");auto("provisions");
  use("oath_hook","oath_cask","oath_hook");reload();use("oath_wheel","oath_bell");assert.ok(has("uw_oath"));
  if(mask&8)use("uw_west");if(mask&16)use("uw_maintenance","uw_east");reload();
  assert.equal(!!has("uw_west"),!!(mask&8));assert.equal(!!has("uw_east"),!!(mask&16));
  defeat("uw_warden");if(mask&32){travel("Up");travel("Up");}else travel("uw_hoist");
  at(48,50);use("uw_complete");auto("lift");reload();assert.ok(!has("co_manifest"));
  talk("uw_complete");assert.ok(!has("round_vessel"));talk("uw_complete");reload();
  assert.ok(has("round_vessel")&&has("co_manifest"));
  assert.ok(!a.s.room.exits.some(e=>e.id==="freight"));assert.equal(game.stationScene(a.target("uw_complete"),a.g),"ride");
  travel("ride");travel("south");at(37,27);auto("plan");assert.ok(!has("co_brew"));
  if(side)talk("laundry");
  talk("cottage");travel("north");talk("forest-shrine");travel("south");travel("dry_tap");
  assert.ok(!has("t5_received"));talk("round_guild","Present");reload();assert.ok(has("t5_register_seen")&&!has("t5_register_pending"));
  a.isolated();
}
test("Test 5 • 64 freight routes with cold saves and both returns",()=>{
  for(let i=0;i<64;i++){const a=run(chapters.woods.save);freight(a,i);}
});
for(const side of [false,true])test("Test 5 • reload every performance beat, optional work "+side,()=>{
  const a=run(null,true);
  seals(a,["stone","flame","echo"],false,["east","south"]);village(a,side);freight(a,0,side);
  assert.equal(a.sounds.filter(k=>k==="resonance").length,1);
  assert.equal(a.has("co_supper"),true);assert.equal(a.has("tc4_rts_complete"),false);
  if(!side)return;
  a.talk("mike-mcgurk","Brew it");a.talk("jake-mcburp","I'll leave");
  a.talk("tc4_rts_hare_mark","Look");a.travel("door");a.travel("dry_office");
  a.talk("tc4_rts_mayor");a.talk("tc4_rts_records","Look","Compare","184","Hint","185","186","185");
  a.travel("door");a.travel("dry_tap");a.talk("tc4_rts_shelf","Not yet");a.reload();
  a.talk("tc4_rts_shelf","Leave my");a.reload();a.talk("tc4_rts_shelf");
  assert.ok(a.has("round_mended")&&a.has("tc4_rts_complete")&&a.has("round_cask_member"));
  assert.equal(a.has("schnitzel_coin"),11);a.isolated();
});

test("Test 5 • chapter launcher verifies seeds and namespaces disposable runs",()=>{
  const menu=createTitleMenu({campaigns:CAMPAIGNS,test5Chapters:Object.entries(chapters).map(([id,{label}])=>({id,label}))});
  for(const name of ["Development","Test Campaigns","Test Campaign 5"])menu.pick(menu.view().items.indexOf(name));
  assert.equal(menu.pick(0),"new:test5");
  for(const [id,{save,label}] of Object.entries(chapters)){
    assert.equal(menu.pick(menu.view().items.indexOf(label)),"chapter:test5:"+id);
    const params=new URL(chapterLaunchUrl("https://example.org/",chapters,id,"unique55","test5")).searchParams;
    assert.ok(!resolveChapter(params,chapters));
    const resolved=resolveChapter(params,chapters,"test5");
    assert.match(resolved.sessionId,/^test5\.chapter\./);
    const a=run(resolved.seed);
    assert.equal(a.s.room.id,save.room);assert.ok(!a.has("tc3_bitter_paid"));
    assert.ok(!a.has("tc4_rts_complete"));a.isolated();
  }
});
test("Test 5 • station footprints can actually receive focus",()=>{
  const world=game.buildWorld(chapters.letter.save);
  const missing=[];
  for(const room of Object.values(world)){
    const s=createState(room,defs),g=createStory({...chapters.letter.save.story.flags,tc4_rts_started:true,tc4_rts_requested:true});
    if(room.dungeon||room.mechanisms)installMechanisms(s,g);
    game.syncReturnToSenderStations(s,g);
    for(const gate of s.gates)gate.open=!!g.get(gate.openWhen);
    if(![...s.interactables,...s.npcs].some(t=>t.t5||t.dialogue))continue;
    const can=walkable(s);
    for(const t of [...s.interactables,...s.npcs]){
      if(!t.t5&&!["uw_complete","mike-mcgurk","mark-mcflurp","jake-mcburp","laundry","round_linen","round_guild","cart"].includes(t.id))continue;
      let found=false;
      for(let x=Math.floor(t.x)-2;x<=t.x+2&&!found;x+=.5)for(let y=Math.floor(t.y)-2;y<=t.y+2&&!found;y+=.5){
        if(!can(x,y))continue;
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
          Object.assign(s.player,{x,y,facing:{x:dx,y:dy}});
          if(findInteractable(s)?.target===t)found=true;
        }
      }
      if(!found)missing.push(t.id);
    }
  }
  assert.deepEqual(missing,[]);
});
test("Test 5 • letter failure restores the tracked quest and keeps the shelf empty",()=>{
  const a=run(chapters.letter.save);
  a.g.apply({tc4_rts_started:true,tc4_rts_requested:true,tc4_rts_sorted:true,tracked_side:1});
  a.talk("tc4_rts_shelf","Not yet");
  a.begin("tc4_rts_shelf");
  while(!a.d.view().choices){a.d.update(60);if(!a.d.choosing)a.advance();}
  assert.equal(a.d.view().choices.selected,0);
  a.fail(true);a.advance("Leave my");a.fail(false);
  assert.ok(!a.c.active&&!game.returnToSenderLetterVisible(a.g));
  assert.equal(a.has("tracked_side"),1);assert.ok(a.has("tc4_rts_letter_ready"));
  a.talk("tc4_rts_shelf","Leave my");a.reload();assert.ok(game.returnToSenderLetterVisible(a.g));
  assert.equal(a.has("tracked_side"),0);
});
for(const [i,verdict] of ["Mike’s","Mark’s","Brew it"].entries())test("Test 5 • independent Jake topics, later visits and verdict "+(i+1),()=>{
  const a=run(chapters.letter.save),j="jake-mcburp",table="mike-mcgurk";
  const another=()=>{a.travel("door");a.travel("dry_tap");};
  a.talk(table,"I’ll");assert.ok(a.has("tc3_bitter_accepted"));
  a.g.apply({tc3_bitter_book:true,tc3_bitter_spoken:true});
  a.talk(table,"Leave");assert.ok(!a.has("tc3_bitter_paid"));
  a.talk(table,verdict);a.reload();a.talk(table);a.talk(table);
  assert.equal(a.has("schnitzel_coin"),7);assert.equal(a.has("tc3_bitter_verdict"),i+1);
  assert.ok(!a.has("t5_jake_met"));a.talk(j,"Give","Who","What","Known","I'll");
  assert.ok(a.has("t5_jake_ack"));a.reload();a.begin(j);a.d.update(60);
  assert.ok(!a.d.view().choices.options.some(t=>t.startsWith("Give")));a.c.cancel();
  for(let i=0;i<5;i++){another();a.talk(j,"Give","I'll");}
  assert.ok(a.has("t5_jake_samples")&&a.has("t5_jake_quiet"));
  assert.deepEqual(a.sounds.filter(k=>["belch","burp"].includes(k)),["belch","burp"]);
  assert.equal(a.has("schnitzel_coin"),7);
});
for(const order of permutations(["cart","round_barrel","porter"]))test("Test 5 • evidence order "+order,()=>{
  const a=run(chapters.letter.save);
  a.talk("round_guild","Ask","I’ll");
  for(const id of order){
    if(id==="round_barrel")a.talk(id);
    else{
      a.travel("door");
      if(id==="cart"){
        a.travel("south");a.use("cargo");a.talk(id,"Inspect");a.talk(id,"Taste");a.travel("north");
      }else a.talk(id);
      a.travel("dry_tap");
    }
    a.reload();
  }
  a.talk("round_guild","Ask");assert.match(a.log.at(-1),/notes/);
  const quest=game.roundGoal(a.g,a.s.room).sides.find(q=>q.id==="cask");
  assert.match(quest.text,/Question the seller/);assert.doesNotMatch(quest.text,/matches|just like/);
  a.travel("door");a.talk("visitor","Review","West","Porter","Leave");assert.ok(!a.has("round_exposed"));
  a.talk("visitor","Bridge");a.travel("dry_tap");a.talk("round_guild","Ask");a.reload();a.talk("round_guild","Ask");
  assert.equal(a.has("schnitzel_coin"),4);
});
for(const early of [true,false])test("Test 5 • seam cancellation and recovery, laundry first "+early,()=>{
  const a=run(chapters.letter.save);a.travel("door");
  if(early)a.talk("laundry");
  a.travel("north");a.talk("round_linen");a.travel("south");
  a.begin("laundry");a.advance();a.c.cancel();a.reload();assert.ok(!a.has("round_mended"));
  a.talk("laundry");a.reload();assert.ok(a.has("round_mended"));
});
