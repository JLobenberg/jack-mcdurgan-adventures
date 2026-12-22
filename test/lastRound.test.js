import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {buildLastRound,director,roundGoal,watchRoundCheckpoints,roundDialogue} from "../src/data/lastRound.js";
import {campaignById,CAMPAIGNS} from "../src/data/campaigns.js";
import {underworks} from "../src/data/world/underworks.js";
import {companyRooms} from "../src/data/company.js";
import {createTitleMenu} from "../src/ui/titleMenu.js";
import {createSession} from "../src/save/session.js";
import {createSaveStore,makeSave,makeTransitionSave,sanitizeSave,saveKey,listSaves,LAST_CAMPAIGN_KEY} from "../src/save/save.js";
import {createStory} from "../src/story/story.js";
import {createCompany} from "../src/story/company.js";
import {passageOpen} from "../src/story/ledgerCompass.js";
import {createDialogue} from "../src/dialogue/dialogue.js";
import {evaluateTriggers} from "../src/story/triggers.js";
import {createState,indexDefs,restoreState,wavesCleared,setMugTier,respawn} from "../src/sim/index.js";
import {restoreVictories} from "../src/sim/state.js";
import {stepWaves,WAVE_DELAY} from "../src/sim/waves.js";
import {installMechanisms,tickMechanisms,useDevice,checkpointBattle} from "../src/sim/mechanisms.js";
import {walkable} from "./walkable.js";
import {findInteractable} from "../src/sim/interact.js";
import {createMusic,startRegionMusic} from "../src/audio/music.js";
import {PUB_MUSIC} from "../src/data/music.js";
import * as test4 from "../src/data/test4.js";


const campaign=campaignById("test3");
const defs=Object.assign({},...["props","buildings"].map(k=>indexDefs(JSON.parse(readFileSync("assets/"+k+"/manifest.json")),k)));
test("draft graph and scripts have no production freight exits, quests or Dev kit",()=>{
  const rooms=buildLastRound();
  assert.ok(campaign.development && !campaign.template && !campaign.kit);
  assert.deepEqual(rooms.wild_halls.plan,companyRooms.wild_halls.plan);
  assert.notEqual(rooms.wild_halls.plan,companyRooms.wild_halls.plan);
  for(const r of Object.values(rooms)){
    for(const e of [...r.exits,...r.interactables]){
      const to=e.to || e.door || e.device?.to;
      if(to) assert.ok(rooms[to.room],r.id+" to "+to.room);
    }
  }
  assert.doesNotMatch(JSON.stringify(rooms),/nell_|track_nell|dry_root|dry_vault|dry_dock|root_done/);
  assert.equal(companyRooms.dry_forest.exits.find(e=>e.id==="east").to.room,"dry_root");
  assert.ok(!underworks.rooms[0].exits.some(e=>e.id==="freight"));
  rooms.uw_2.plan.circuit.initial.uw_b=false;
  assert.ok(underworks.rooms[1].plan.circuit.initial.uw_b);
});

test("draft save, Continue and confirmed reset leave paused Adventure and legacy bytes alone",()=>{
  const data=new Map([[LAST_CAMPAIGN_KEY,"adventure"],[saveKey("adventure"),"slot one"],
    [saveKey("adventure.2"),"paused"],[saveKey("adventure.3"),"third"],[saveKey("test"),"legacy"],
    ["jack-mcdurgan.save.v1","original"],["jack.play.adventure.2","active checkpoint"]]);
  const before=new Map(data);
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const saves=createSaveStore({campaign:"test3",storage,remember:false});
  const session=createSession("test3.0",undefined,storage);
  const save={v:2,room:"uw_2",story:{flags:{uw_twin:true}}};
  assert.ok(saves.write(save) && session.write(save,null));
  assert.deepEqual(session.read().save,save);
  assert.ok(saves.read().story.flags.uw_twin);
  const menu=createTitleMenu({campaigns:listSaves(CAMPAIGNS,storage),slotCampaign:"adventure"});
  menu.pick(2);
  menu.pick(menu.view().items.indexOf("Test Campaigns"));
  menu.pick(menu.view().items.indexOf("Test Campaign 3"));
  assert.equal(menu.pick(0),"continue:test3");
  menu.pick(1);
  assert.equal(menu.view().selected,0);
  assert.equal(menu.pick(1),"erase:test3");
  session.clear();saves.clear();
  assert.deepEqual(data,before);
});

// Scenario test. Resolve fights by marking the authored enemies defeated,
// then use the actual triggers, dialogue, puzzle controls and travel saves.
test("The Last Round from the stranger's pint to Melvin's seat, with checkpoint reloads",()=>playRound());
test("Test 4 preserves the full route, supper and the optional table after Continue",()=>playRound(test4));

function playRound(profile){
  const campaignId=profile ? "test4" : "test3";
  const routeCampaign=campaignById(campaignId);
  const story=createStory(routeCampaign.initial);
  const data=new Map();
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const saves=createSaveStore({campaign:campaignId,storage,remember:false});
  const session=createSession(campaignId+".0",undefined,storage);
  const goal=profile?.roundGoal ?? roundGoal;
  let rooms=profile ? null : buildLastRound();
  let s,dialogue,company;
  function enter(id,raw){
    if(profile){
      if(raw){
        assert.ok(saves.write(raw) && session.write(raw,null));
        assert.deepEqual({...session.read().save,campaign:campaignId},saves.read());
        raw=saves.read();
      }
      rooms=profile.buildWorld(raw,{},new Map());
    }
    const room=rooms[id];
    s=createState(room,defs);
    if(raw) story.load(raw.story);
    profile?.upgradeTest3Health(story,rooms,room,raw);
    setMugTier(s.player.loadout,story.get("mug_tier"));
    if(room.dungeon || room.mechanisms) installMechanisms(s,story);
    if(raw) restoreState(s,sanitizeSave(raw,room,5));
    restoreVictories(s,story);
    const conversations={...room.conversations};
    dialogue=createDialogue({story,conversations});
    company=createCompany({state:s,story,conversations,dialogue,director:profile?.director ?? director,notify(){},
      stage:{cue(){},end(){},sound(){},pose(){},memory(){return true;},reveal(){}}});
    company.skipReveal();
    tick();
    assert.ok(goal(story,room).text);
    assert.ok(!s.player.loadout.ownedWeapons.includes("hopglass_decanter"));
  }
  function tick(){
    if(s.room.dungeon || s.room.mechanisms) tickMechanisms(s,story);
    for(const g of s.gates) g.open=!!story.get(g.openWhen);
    evaluateTriggers(s.room.triggers,s.enemies,story,wavesCleared(s));
  }
  const reload=()=>enter(s.room.id,JSON.parse(JSON.stringify(makeSave(s,story))));
  const interact=id=>s.interactables.find(i=>i.id===id);
  const edge=id=>s.room.exits.find(e=>e.id===id) || interact(id);
  function travel(id){
    const e=edge(id);
    assert.ok(passageOpen(e,story),id);
    const to=e.to || e.door || e.device.to;
    if(to.set) story.apply(to.set);
    const enemies=checkpointBattle(s,story,rooms[to.room]);
    enter(to.room,{...makeTransitionSave(s,story,to),enemies});
  }
  function use(...ids){
    for(const id of ids){assert.ok(interact(id),id);useDevice(s,story,interact(id));tick();}
  }
  function at(x,y){Object.assign(s.player,{x,y});tick();}
  function finish(flag){
    for(let i=0;i<160 && !story.get(flag);i++){
      company.update(3,false);
      if(dialogue.isOpen){dialogue.update(30);company.advance();}
    }
    assert.ok(story.get(flag),flag);
    company.update(.1,false);
  }
  function defeat(...ids){
    for(const id of ids) s.enemies.find(e=>e.id===id).hp=0;
    tick();
  }
  function talk(id,flag){
    assert.ok(dialogue.open(id,interact(id).name));finish(flag);
  }
  enter(routeCampaign.start);
  finish("co_wake");use("wild_broken");at(52,43);finish("wild_inscription");
  use("wl_hide_10","wl_handle",...Array(5).fill("wl_rail"),"wl_stone","wl_fire_east","wl_fire_south","wl_flame");
  travel("Down");use(...["vessel","flame","stone","echo"].map(k=>"wl_chime_"+k));
  defeat("wl_custodian");travel("Up");use("wl_bound");defeat("wild_keeper");travel("wild_threshold");
  at(16,15);finish("co_chicken");defeat("poultry");at(18,12);finish("co_seal");
  travel("north");finish("co_walk");defeat("bridge-hen","bridge-hen-2");finish("co_assist");travel("north");
  assert.ok(!passageOpen(edge("east"),story) && !passageOpen(edge("north"),story));
  travel("dry_tap");at(12,8);finish("co_publican");travel("door");at(37,27);finish("co_friends");
  assert.equal(s.party.length,2);
  travel("east");defeat("hen","pullet","speckle","bantam");
  assert.ok(!story.get("co_fields_clear"));
  for(let i=0;i<=WAVE_DELAY;i++) stepWaves(s);
  defeat("redcomb","pepper","ginger","pip");finish("co_recipe");travel("west");
  travel("dry_office");at(12,8);finish("co_route");travel("door");travel("north");
  defeat("camp0","camp1");talk("forest-load","round_hops");
  assert.ok(!passageOpen(edge("east"),story));
  talk("forest-shrine","round_water");travel("east");
  assert.equal(s.room.id,"uw_1");assert.ok(walkable(s)(48,77));
  travel("south");travel("east");
  use("uw_hook_26","uw_hook",...Array(4).fill("uw_cask"),"uw_wheel");
  assert.ok(!passageOpen(edge("freight"),story));
  travel("Down");use("uw_a","uw_b","uw_c","uw_drain","uw_load_1");reload();
  assert.ok(!passageOpen(edge("Down"),story));
  use("uw_load_2");at(56,30);reload();respawn(s);
  assert.equal(s.player.y,32);
  defeat("uw_foreman");travel("Down");
  use("oath_cask","oath_hook");reload();use("oath_wheel","oath_bell");
  assert.ok(story.get("uw_oath"));defeat("uw_warden");travel("uw_hoist");
  use("uw_complete");finish("co_manifest");reload();
  assert.ok(story.get("round_vessel"));travel("freight");travel("south");
  at(37,27);finish("co_brew");travel("north");talk("forest-shrine","round_offering");
  travel("south");travel("dry_tap");at(12,8);finish("co_supper");reload();
  if(profile){
    assert.ok(rooms.dry_tap.conversations.tc3_bitter_table);
    assert.ok(saves.read().story.flags.co_supper);
    assert.deepEqual([...data.keys()].sort(),[saveKey("test4"),"jack.play.test4.0"]);
  }
  assert.match(goal(story,s.room).title,/Complete/);
  for(const q of goal(story,s.room).sides) assert.equal(q.done,false);
  assert.ok(!story.get("round_tasting") && !story.get("round_missing"));
  assert.equal(s.party.length,2);
  assert.doesNotMatch(JSON.stringify(story.snapshot()),/nell_|track_nell|root_done|dock_trail/);
}

test("draft village, woodland and lift landmarks have connected approaches",()=>{
  const rooms=buildLastRound();
  for(const [id,points] of Object.entries({
    dry_arrival:[[18,12],[16,1]],
    dry_crossing:[[16,1],[16,21]],
    dry_village:[[14,15],[15,8],[37,27],[24,1],[47,18],[24,31]],
    dry_tap:[[12,8],[12,15]],
    dry_office:[[12,8],[12,15]],
    dry_forest:[[21,46],[28,11],[79,18],[77,18],[40,63]],
    uw_1:[[48,77],[48,50],[48,51]]
  })){
    const s=createState(rooms[id],defs);
    const can=walkable(s);
    for(const [x,y] of points) assert.ok(can(x,y),id+" at "+x+","+y);
  }
});

test("Stage 2 landmarks can be reached and selected without passing through scenery",()=>{
  const rooms=buildLastRound();
  for(const [id,points] of Object.entries({
    dry_tap:[[12,8,"round_guild"],[4,6,"round_barrel"]],
    dry_village:[[43.5,26,"laundry"],[10,16.5,"porter"],[30,17,"visitor"],[22,11,"traveler"]],
    dry_forest:[[32,11,"round_linen"]],
    dry_crossing:[[25,13,"cart"]]
  })){
    const state=createState(rooms[id],defs),can=walkable(state);
    for(const [x,y,target] of points){
      assert.ok(can(x,y),target);
      Object.assign(state.player,{x,y,facing:{x:0,y:-1}});
      assert.equal(findInteractable(state)?.target.id,target);
    }
  }
  assert.equal(companyRooms.dry_village.npcs.find(n=>n.id==="porter").dialogue,null);
});

function readTalk(dialogue,id,choice=0){
  assert.ok(dialogue.open(id),id);
  const pages=[];
  while(dialogue.isOpen){
    assert.ok(pages.length<30);
    dialogue.update(60);
    pages.push(dialogue.view().text);
    if(dialogue.choosing) dialogue.chooseIndex(choice);
    else dialogue.advance();
  }
  return pages.join(" ");
}

test("Stage 1 supper checkpoint can decline, resume, investigate in any order and collect only once",()=>{
  const rooms=buildLastRound(),pub=rooms.dry_tap;
  const story=createStory();
  const old={v:2,room:pub.id,player:{x:12,y:8,hp:5},story:{flags:{
    co_publican:true,co_friends:true,co_supper:true,schnitzel_coin:14,co_manifest:true
  }}};
  story.load(sanitizeSave(old,pub,5).story);
  const checkpoint=watchRoundCheckpoints(story);
  assert.equal(checkpoint(),undefined);
  const dialogue=createDialogue({story,conversations:{...pub.conversations,
    ...rooms.dry_village.conversations,...rooms.dry_crossing.conversations}});
  const say=(id,choice)=>readTalk(dialogue,id,choice);
  say("round_guild",1);
  say("round_porter");
  assert.ok(!story.get("round_tasting") && !story.get("round_porter"));
  say("round_guild");
  say("cart");say("cart");say("round_porter");say("round_seller");
  assert.ok(!story.get("round_exposed"));
  const note=roundGoal(story,pub).sides.find(q=>q.title.includes("Cask"));
  assert.match(note.text,/west cask.*iron|iron.*west cask/);
  story.load(JSON.parse(JSON.stringify(story)));
  say("round_barrel");say("round_guild");
  assert.equal(story.get("schnitzel_coin"),14);
  dialogue.open("round_seller");dialogue.close();
  assert.ok(!story.get("round_exposed"));
  say("round_seller");
  dialogue.open("round_guild");dialogue.close();
  assert.equal(story.get("schnitzel_coin"),14);
  say("round_guild");
  assert.equal(checkpoint(),"The Bottomless Cask");
  story.load(JSON.parse(JSON.stringify(story)));
  say("round_seller");say("round_guild");
  assert.equal(checkpoint(),undefined);
  assert.equal(story.get("schnitzel_coin"),18);
  assert.ok(story.get("round_cask_member") && story.get("co_supper"));
});

test("Laundry memory restores village player on interruption and completion and never replays after reload",()=>{
  const rooms=buildLastRound(),room=rooms.dry_village,story=createStory({co_friends:true});
  const audio=[];
  const music=createMusic({storage:null,tracks:[PUB_MUSIC,...room.musicPlaylist].map(id=>({id,file:id,volume:.38})),
    audioFactory:()=>{const a={paused:true,play(){this.paused=false;},pause(){this.paused=true;}};
      audio.push(a);return a;}});
  startRegionMusic(music,room);music.update(2);
  const d=roundDialogue(createDialogue({story,conversations:room.conversations}),story,room,music);
  const wash="dry-laundry";
  readTalk(d,wash);
  assert.equal(audio.length,1);
  const woods=createDialogue({story,conversations:rooms.dry_forest.conversations});
  readTalk(woods,"round_linen");
  assert.match(roundGoal(story,room).sides[0].text,/Mend/);
  d.open(wash);music.update(2);
  assert.equal(music.currentId,PUB_MUSIC);
  assert.equal(audio.at(-1).volume,.38);
  music.setMuted(true);d.close();music.update(2);
  assert.ok(!story.get("round_mended") && music.isPlaylist && music.muted);
  assert.ok(audio.every(a=>a.paused));
  music.setMuted(false);
  assert.equal(music.currentId,room.musicPlaylist[0]);
  d.open(wash);d.open("round_traveler");d.close();
  assert.ok(music.isPlaylist);
  const checkpoint=watchRoundCheckpoints(story);
  assert.match(readTalk(d,wash),/read to me/);music.update(2);
  assert.equal(checkpoint(),"Lost Unmentionables");
  assert.equal(music.currentId,room.musicPlaylist[0]);
  assert.equal(audio.filter(a=>!a.paused).length,1);
  const count=audio.length;
  story.load(JSON.parse(JSON.stringify(story)));
  assert.doesNotMatch(readTalk(d,wash),/read to me/);
  assert.equal(audio.length,count);
  assert.equal(watchRoundCheckpoints(story)(),undefined);
});

test("Spring first gives a camp lead, then points east when both ingredients are held",()=>{
  const room=buildLastRound().dry_forest,story=createStory({co_route:true,forest_camp:true});
  const d=createDialogue({story,conversations:room.conversations});
  assert.match(readTalk(d,"forest-shrine"),/logging cart/);
  assert.match(readTalk(d,"forest-load"),/East/);
  assert.ok(passageOpen(room.exits.find(e=>e.id==="east"),story));
});

test("Test 4 Continue and confirmed reset only touch their own durable and tab keys",()=>{
  const data=new Map([[LAST_CAMPAIGN_KEY,"adventure"],["jack.play.test3.taste","practice"]]);
  for(const id of ["adventure","adventure.2","adventure.3","test","test2","test3","smash"]){
    data.set(saveKey(id),JSON.stringify({v:2,campaign:id,room:"dry_tap"}));
    data.set("jack.play."+id+".0","other run");
  }
  const before=new Map(data);
  const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const saves=createSaveStore({campaign:"test4",storage,remember:false});
  const session=createSession("test4.0",undefined,storage);
  const menu=createTitleMenu({campaigns:listSaves(CAMPAIGNS,storage),slotCampaign:"adventure"});
  const pick=(m,label)=>m.pick(m.view().items.indexOf(label));
  function launch(m){
    pick(m,"Development");pick(m,"Test Campaigns");
    return pick(m,"Test Campaign 4");
  }
  assert.equal(launch(menu),"new:test4");
  const save={v:2,room:"uw_2",story:{flags:{uw_seal:true}}};
  assert.ok(saves.write(save) && session.write(save,null));
  const again=createTitleMenu({campaigns:listSaves(CAMPAIGNS,storage),slotCampaign:"adventure"});
  launch(again);
  assert.equal(pick(again,"Continue"),"continue:test4");
  pick(again,"New Game");
  assert.equal(again.view().items[again.view().selected],"Keep my progress");
  assert.equal(pick(again,"Erase and start over"),"erase:test4");
  session.clear();saves.clear();
  assert.deepEqual(data,before);
});
