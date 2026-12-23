// The cursor counts demonstrated moves. Only a new current campaign writes
// the opt-in flag. Old saves and chapter seeds retain their existing kit.
const moves = [
  ["attack","Smack","Z","X","Face the zombie and land a hit."],
  ["ranged","Beer Blast","X","RB","Face it and fire."],
  ["splash","Foam Splash","C","RT","Burst close to the zombie."],
  ["dodge","Dodge","Space","B","Dodge just as the blow lands."],
  ["block","Block","Shift","LB","Face it and hold to block a blow."]
];
export function createFirstFight(state, story, current, savedHp) {
  const g=story.get;
  const enabled=()=>current && state.room.id==="wild_halls" && g("t5_lessons");
  const breached=()=>g("wild_broken") || g("wl_cask1") || g("wl_cask2");
  const cursor=()=>Number(g("t5_moves"));
  const spoken=()=>g("t5_c01_first_spoken") && !g("t5_scene_c01_tankard");
  const allowed=action=>{
    if(!enabled())return true;
    if(action==="Backpack")return g("t5_pack_open");
    if(action==="Journal")return g("t5_notes_known") || g("t5_c01_first_resolved");
    if(action==="Brew")return g("t5_brew_open");
    const index=moves.findIndex(([key])=>key===action);
    return index<0 || (spoken() && index<=cursor());
  };
  let target;
  function prepare(intent){
    if(!enabled())return intent;
    if(!target || !state.enemies.includes(target))target=state.enemies.find(e=>e.id==="wl_first");
    if(target && target.hp>0 && cursor()<moves.length){
      target.disabled=!breached();
      target.lessonFloor=1;
      if(!target.lessonReady){
        target.lessonReady=true;
        target.maxHp=5;
        target.hp=Math.max(1,savedHp ?? (5-cursor()));
        savedHp=undefined;
      }
    }
    state.practiceFoam=spoken() && cursor()===2;
    if(cursor()===moves.length)return intent;
    const filtered={...intent};
    for(const [key] of moves)if(!allowed(key))filtered[key]=false;
    if(intent.press && !allowed(intent.press.action))filtered.press=null;
    return filtered;
  }
  function events(list){
    if(!enabled() || !spoken() || !target || cursor()>=moves.length)return;
    const n=cursor();
    const success=list.some(e=>e.id===target.id && !e.dummy && (
      n===4 ? e.type==="block" && e.broke===false :
      n===3 ? e.type==="evade" :
      e.type==="hit" && (n===2 ? e.splash : n===1 ? e.ranged : !e.ranged && e.splash===false)));
    if(!success)return;
    if(n===2)state.player.loadout.fill=Math.max(0,state.player.loadout.fill-2);
    if(n===4)delete target.lessonFloor;
    story.apply({t5_moves:n+1,...(n===0 && {lesson_t5_threat:-1}),
      ...(n===1 && {lesson_wild_aim:-1}),...(n===2 && {lesson_wild_foam:-1}),
      ...(n===4 && {wild_raised:true,lesson_wl_arrival:-1,lesson_wild_guarding:-1})});
  }
  let tipTime=0;
  function hint(pad,dt=0){
    if(!enabled() || !g("co_wake"))return null;
    if(!spoken() || g("t5_c01_first_resolved")){
      const tip=breached() && !g("t5_pack_tip") ? ["pack","Backpack",pad?"Click RS":"I","Check your supplies."] :
        g("t5_c01_first_resolved") && !g("t5_brew_tip") ? ["brew","Brew",pad?"LT":"R","One Hops and one Water refill two charges."] : null;
      if(!tip)return null;
      const flag="t5_"+tip[0]+"_open";
      if(!g(flag))story.apply({[flag]:true,...(tip[0]==="brew" && {lesson_refill:-1})});
      tipTime+=dt;
      if(tipTime>=4){
        story.apply({["t5_"+tip[0]+"_tip"]:true});
        tipTime=0;
      }
      return {id:tip[0],field:true,brief:true,required:true,title:tip[1],text:tip[2]+" · "+tip[3]};
    }
    const row=moves[cursor()];
    return {id:"first_"+cursor(),field:true,brief:true,required:true,title:row?row[1]:"Finish the fight",
      text:row ? row[pad?3:2]+" · "+row[4] : (pad?"X":"Z")+" · Smack the zombie."};
  }
  return {allowed,prepare,events,hint,enabled,visible:i=>allowed(moves[i][0])};
}
