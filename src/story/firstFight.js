// HUD indices and saves from the original drill use attack-first order.
const original=["attack","ranged","splash","dodge","block"];
const moves=[
  ["dodge","Dodge","Space","B","Dodge back when it winds up. Return if you lose sight of it."],
  ["block","Block","Shift","LB","Turn to face the zombie, then hold guard until it hits."],
  ["attack","Smack","Z","X","Release guard. Face the zombie and hit it up close."],
  ["ranged","Beer Blast","X","RB","Face the zombie. Press and release to land a shot."],
  ["splash","Foam Splash","C","RT","Get close and hit it with Foam. Practice misses cost nothing."]
];
export function createFirstFight(state, story, current, savedHp) {
  const g=story.get;
  const opted=()=>current && g("t5_lessons");
  const enabled=()=>opted() && state.room.id==="wild_halls";
  const breached=()=>g("wild_broken") || g("wl_cask1") || g("wl_cask2");
  const cursor=()=>Number(g("t5_moves"));
  // Keep demonstrated moves on mid-fight upgrades. Persist the old prefix
  // once, so a subsequent reload never reinterprets new progress as old.
  const prior=g("t5_prior_moves") ? g("t5_prior_moves")-1 : cursor();
  const remaining=moves.filter(([key])=>original.indexOf(key)>=prior);
  const lesson=()=>remaining[cursor()-prior];
  const spoken=()=>g("t5_c01_first_spoken") && !g("t5_scene_c01_tankard");
  const fighting=()=>enabled() && spoken() && !g("t5_c01_first_resolved");
  const allowed=action=>{
    if(!opted())return true;
    if(action==="Backpack")return g("t5_pack_open") || !!g("lesson_heal");
    if(action==="Brew")return g("t5_brew_open") || !!g("lesson_refill");
    if(!enabled())return true;
    if(action==="Journal")return g("t5_notes_known") || g("t5_c01_first_resolved");
    const index=remaining.findIndex(([key])=>key===action);
    return index<0 || g("t5_c01_first_resolved") || (spoken() && index+prior<=cursor());
  };
  let target, acknowledged=-1, supply=null, releaseGuard=false;
  const needsPractice=()=>fighting() && !!lesson() && acknowledged!==cursor();
  const paused=()=>!state.player.defeated && (!!supply || needsPractice());
  function resume(){
    if(!paused())return;
    const action=supply;
    if(action)supply=null;
    else acknowledged=cursor();
    return action;
  }
  function prepare(intent){
    if(!enabled())return intent;
    if(!target || !state.enemies.includes(target))target=state.enemies.find(e=>e.id==="wl_first");
    if(target && target.hp>0 && lesson() && !g("t5_c01_first_resolved")){
      target.disabled=!breached();
      target.lessonFloor=1;
      if(!target.lessonReady){
        target.lessonReady=true;
        target.maxHp=5;
        target.hp=Math.max(1,savedHp ?? (5-cursor()));
        savedHp=undefined;
      }
    } else if(target)delete target.lessonFloor;
    state.practiceFoam=fighting() && lesson()?.[0]==="splash";
    if(!lesson())return intent;
    const filtered={...intent};
    for(const [key] of moves)if(!allowed(key))filtered[key]=false;
    if(intent.press && !allowed(intent.press.action))filtered.press=null;
    if(!intent.block)releaseGuard=false;
    if(releaseGuard)filtered.block=false;
    return filtered;
  }
  function events(list){
    if(!fighting() || paused() || !target || !lesson())return;
    const n=cursor(), key=lesson()[0];
    const success=list.some(e=>e.id===target.id && !e.dummy && (
      key==="block" ? e.type==="block" && e.broke===false :
      key==="dodge" ? e.type==="evade" :
      e.type==="hit" && (key==="splash" ? e.splash : key==="ranged" ? e.ranged : !e.ranged && e.splash===false)));
    if(!success)return;
    releaseGuard=key==="block";
    if(key==="splash"){
      state.player.loadout.fill=Math.max(0,state.player.loadout.fill-2);
      state.practiceFoam=false;
    }
    if(n===4)delete target.lessonFloor;
    story.apply({t5_prior_moves:prior+1,t5_moves:n+1,lesson_t5_threat:-1,
      ...(key==="ranged" && {lesson_wild_aim:-1}),...(key==="splash" && {lesson_wild_foam:-1}),
      ...(n===4 && {wild_raised:true,lesson_wl_arrival:-1,lesson_wild_guarding:-1})});
  }
  function hint(pad){
    if(!opted() || !g("co_wake"))return null;
    const p=state.player;
    const brief={field:true,brief:true,required:true};
    if(!needsPractice() && !supply){
      if(p.hp>0 && p.hp<=p.maxHp/2 && !g("lesson_heal")){
        supply="heal";
        story.apply({t5_pack_open:true,lesson_heal:-1});
      }else if(cursor()>=5 && p.loadout.fill<2 && !g("lesson_refill")){
        supply="refill";
        story.apply({t5_brew_open:true,lesson_refill:-1});
      }
    }
    if(supply==="heal")return {...brief,id:supply,paused:true,title:"Low hearts · Backpack",
      text:(pad?"Click RS":"I")+" opens your Backpack. Select a Pub Pretzel and press "+(pad?"A":"Enter")+" twice to restore up to two hearts.",
      button:"Open Backpack"};
    if(supply==="refill")return {...brief,id:supply,paused:true,title:"Foam needs two charges",
      text:(pad?"LT":"R")+" · Brew two charges with one Hops and one Water.",button:"Continue"};
    if(!fighting())return null;
    const row=lesson();
    return {...brief,id:"first_"+cursor(),paused:paused(),button:"Practice",
      title:row?(paused()? (cursor()+1)+"/5 · ":"")+row[1]:"Finish the fight",
      text:row ? row[pad?3:2]+" · "+row[4] : (pad?"X":"Z")+" · Smack the zombie."};
  }
  return {allowed,prepare,events,hint,enabled,paused,resume,get supply(){return supply;},visible:i=>allowed(original[i])};
}
