import { insideRect } from "../sim/freight.js";

const activeKey="jack.smash.player";
export const playerName=value=>Array.from(String(value||"").normalize("NFC").replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,"").trim().replace(/\s+/g," ")).slice(0,20).join("");
// Tab selection stays independent when two players have the game open.
const volatile=new Map();
export function tutorialPreference(browser) {
  function read(key,tabFirst=false){
    for(const name of tabFirst?["sessionStorage","localStorage"]:["localStorage","sessionStorage"]){
      try{
        const v=browser[name]?.getItem(key);
        if(v!=null)return v;
      }catch{/* Storage disabled. */}
    }
    return browser===globalThis.window ? volatile.get(key) : null;
  }
  function write(key,value){
    if(browser===globalThis.window)volatile.set(key,value);
    for(const name of ["localStorage","sessionStorage"]){
      try{browser[name]?.setItem(key,value);}catch{/* Use the available store. */}
    }
  }
  const name=playerName(read(activeKey,true));
  const prefix=name?"jack.smash.profile."+name.toLowerCase()+".":"jack.smash.";
  let choice=read(prefix+"tutorials");
  const learned=new Set((read(prefix+"learned")||"").split(",").filter(Boolean));
  return {
    name,
    get enabled(){return choice==="on"?true:choice==="off"?false:null;},
    set(value){choice=value?"on":"off";write(prefix+"tutorials",choice);},
    get count(){return learned.size;},
    has(id){return learned.has(id);},
    learn(id){
      const latest=read(prefix+"learned");
      if(latest)for(const key of latest.split(","))learned.add(key);
      learned.add(id);
      write(prefix+"learned",[...learned].join(","));
    },
    select(value){
      const next=playerName(value);
      if(!next)return false;
      const first=!read(activeKey);
      write(activeKey,next);
      if(first && choice==="off")tutorialPreference(browser).set(false);
      return true;
    }
  };
}

export const lessonKey=(id,fighter)=>id==="special"?id+"-"+fighter.id:id;

export const tipFlag=id=>"smash_tip_"+id;

const opening = [
  {title:"Combat basics", item:"oak_stave", ids:["move","attack","defense"]},
  {title:"Brew kit & weapons", item:"hops", ids:["modes","pack","craft","special"]}
];

export function landingGuide(story,profile,fighter){
  return opening.map(page=>({...page, ids:page.ids.filter(id=>
    !story.get(tipFlag(id)) && !profile.has(lessonKey(id,fighter))
  )})).filter(page=>page.ids.length);
}

// Re-evaluate after combat or a menu rather than queuing stale hints.
export function nextSmashTip(state,story,profile){
  const p=state.player, room=state.room;
  if(p.defeated || p.attack || p.dodge || state.projectiles.length ||
    state.hazards.some(h=>Math.hypot(p.x-h.x,p.y-h.y)<6) ||
    state.enemies.some(e=>e.hp>0 && !e.disabled &&
      (e.mode==="attack" || Math.hypot(p.x-e.x,p.y-e.y)<(e.mode==="chase"?10:6))))return;
  const needs=id=>!story.get(tipFlag(id)) && !profile?.has(id);
  if(needs("retry") && story.get("smash_deaths"))return "retry";
  if(needs("heal") && p.hp<p.maxHp)return "heal";
  const here=room.plan.chambers.find(c=>insideRect(p,c.rect))?.label;
  if(needs("gates") && ["Boiler","Hook","Wheel","Twin Gate","Tramway","Bog","Railyard"].includes(here))return "gates";
  if(needs("puzzles") && (story.get("smash_crack") || story.get("tab") || ["Reserve","Fairy Ring","Siding"].includes(here)))return "puzzles";
  if(needs("upgrade") && room.id!=="smash" && ["Canteen","Stores"].includes(here))return "upgrade";
  if(needs("job") && here!=="Landing")return "job";
}
