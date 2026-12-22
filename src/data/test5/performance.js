import { nextScene, safe, sceneBook } from "./scenes.js";
import { syncParty } from "../../sim/party.js";
import { buildEnemies } from "../../sim/enemies.js";
import { DROP_SECONDS, pieBanter } from "../companyLines.js";
import { PUB_MUSIC } from "../music.js";
import { startRegionMusic } from "../../audio/music.js";
import { director } from "../test4.js";

const duration={blast:2.3,quiet:1,wait:2.3,door:1.65,table:2.1,pause:2,hood:2.2,chain:1.8,blot:2,close:1.4};
const sceneFlag=k=>"t5_scene_"+k;
function pose(key,i){
  if(key==="wild_pint")return [key,Math.max(0,i-8)];
  if(key==="meeting")return director.staging.tc4_meeting.pose(i);
  if(key==="entrance")return ["pies",i===2?17+pieBanter.length:i===5?4:0];
  if(key==="pies")return [key,Math.min(9,i)];
  if(key==="walk")return [key,Math.min(2,i)];
  return [key,i];
}

// One node at a time through the normal page layout and choice UI. Story
// mutations and the next unfinished node share one serialized snapshot.
export function createPerformance({state,story,conversations,dialogue,stage,music,commit,notify,draw=()=>{}}){
  const g=story.get, room=state.room;
  const pending=Object.keys(story.snapshot()).find(k=>k.startsWith("t5_scene_")&&g(k));
  let key=null,index=0,scene,row,age=0,confirmed=false;
  let reveal=room.id==="dry_arrival"&&g("wild_crossed")&&!g("wild_reveal")?0:null;
  const waiting=room.id==="dry_arrival"?"co_chicken":room.id==="dry_crossing"?"co_walk":null;
  if(waiting&&!g(waiting))state.enemies=[];
  syncParty(state,story);
  function persist(required=false){
    let ok=false;
    try{ok=commit()===true;}catch{}
    if(!ok&&!required)notify("Checkpoint unavailable. Check browser storage.",3500);
    return ok;
  }
  function renderBeat(resuming){
    age=0;confirmed=false;
    row=scene.rows[index];
    const [name,text]=row;
    state.t5Burping=text==="burp"||text==="BRAAAAAAP";
    const last=index===scene.rows.length-1;
    const choices=last&&scene.choices;
    if(row.length>1){
      conversations.t5_performance={lines:[{speaker:name,text,...(choices?{choices:choices.map(c=>({text:c.text}))}:{})}]};
      dialogue.open("t5_performance");
    }
    if(key==="mend"&&(!index||resuming))music?.play(PUB_MUSIC);
    const [action,frame]=pose(key,index);
    if(!resuming){
      if(key!=="wild_pint"||index>=8)stage.cue(action,frame);
      if(name==="bell")stage.sound("resonance");
      if(name==="chain")stage.sound("slide");
      if(text==="BRAAAAAAP"||text==="burp")stage.sound(text==="burp"?"burp":"belch");
    }
    stage.pose(action,frame,0,{framePair:key==="meeting"});
  }
  function move(next,beat=0,set={},registration=false){
    const old=key;
    const before=registration&&story.toJSON();
    story.apply({...(old?{[sceneFlag(old)]:false}:{}),...set,
      ...(next?{[sceneFlag(next)]:true}:{}),t5_beat:beat,t5_page:0});
    if(registration&&!persist(true)){
      story.load(before);
      story.apply({[sceneFlag(old)]:false,t5_beat:0,t5_page:0});
      key=null;stage.end(old);draw(null);
      notify("Letter still unsent. Check browser storage and try again.",4200);
      return "closed";
    }
    if(old&&old!==next){
      stage.end(old);
      if(old==="mend"&&music)startRegionMusic(music,room);
      if(old==="publican")state.player.facing={x:0,y:-1};
      const join=old==="meeting"?"affliction":old;
      syncParty(state,story,join);
      if(join==="affliction"||join==="friends"){
        notify((join==="friends"?"Mr. Farty Pants":"Melvin")+" has joined your party!",2800);
        stage.sound("join");
      }
      if(old==="walk"||old==="chicken"){
        state.player.attack=null;state.projectiles=[];state.enemies=buildEnemies(room);
      }
      if(old==="supper")notify("The Last Round • Complete",1900);
    }
    key=next;index=beat;
    if(key){
      if(old!==key||beat===0)scene=sceneBook(story)[key];
      renderBeat(false);
    }else draw(null);
    if(!registration)persist();
    return key?"next":"closed";
  }
  function finishBeat(choice){
    if(index+1<scene.rows.length)return move(key,index+1);
    const option=scene.choices?.[choice];
    return move(option?option.next:scene.next,0,{...scene.set,...option?.set},option?.next==="deposit");
  }
  const api={
    signal(flag){draw({signal:flag});},
    get active(){return !!key||reveal!==null;},
    get scene(){return key;},
    get beat(){return index;},
    get burping(){return !!key&&["BRAAAAAAP","burp"].includes(row[1]);},
    get revealing(){return reveal!==null;},
    skipReveal(){if(reveal!==null){reveal=null;stage.end("reveal");story.apply({wild_reveal:true});persist();}},
    begin(id){
      if(key||dialogue.isOpen||!safe(state))return false;
      move(id);return true;
    },
    cancel(){
      if(!key||!scene.cancel)return false;
      dialogue.close();move(null);return true;
    },
    advance(choice){
      if(!key)return choice===undefined?dialogue.advance():dialogue.chooseIndex(choice);
      if(!dialogue.isOpen)return "idle";
      const page=dialogue.view(), selected=choice??page.choices?.selected;
      if(key==="wild_pint"&&index===13&&page.complete&&!page.hasMore&&age<DROP_SECONDS){
        confirmed=true;return "idle";
      }
      const result=choice===undefined?dialogue.advance():dialogue.chooseIndex(choice);
      if(result==="closed")return finishBeat(selected);
      if(result==="next"){story.apply({t5_page:dialogue.view().index});persist();}
      return result;
    },
    update(dt,blocked){
      if(blocked)return;
      if(reveal!==null){
        reveal+=dt;stage.reveal(reveal,api.skipReveal);
        if(reveal>=4.6)api.skipReveal();
        return;
      }
      if(!key&&!dialogue.isOpen){
        const auto=nextScene(state,story);
        if(auto)move(auto);
      }
      if(!key){stage.pose(null,0,0);draw(null);return;}
      age+=dt;
      const [action,frame]=pose(key,index);
      if(row[0]==="memory"){
        if(stage.memory(age)){stage.visual.memory=null;finishBeat();}
        return;
      }
      stage.pose(action,frame,age,{framePair:key==="meeting"});
      draw({key,index,age,row});
      if(confirmed&&age>=DROP_SECONDS)api.advance();
      else if(row.length===1&&age>=(duration[row[0]]??1.35))finishBeat();
    }
  };
  if(pending){
    key=pending.slice(9);
    scene=sceneBook(story)[key];
    index=Number(g("t5_beat"));
    if(scene?.rows[index]){
      renderBeat(true);
      for(let i=0;i<g("t5_page")&&dialogue.view().hasMore;i++){dialogue.update(60);dialogue.advance();}
    }else key=null;
  }
  return api;
}
