import { insideRect } from "../sim/freight.js";
import { capacity } from "../sim/loadout.js";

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

// Check current conditions again after dismissing a card. Never queue a stale
// combat lesson behind a menu or carry it into the next encounter.
export function nextSmashTip(state,story,inventory=false,profile,fighter){
  const p=state.player, room=state.room;
  const needs=id=>!story.get(tipFlag(id)) && !profile?.has(lessonKey(id,fighter));
  if(p.defeated)return;
  if(inventory)return needs("pack")?"pack":null;
  if(needs("retry") && story.get("smash_deaths"))return "retry";
  if(needs("move") && room.id==="smash" && !story.get("smash_round") && state.tick<60)return "move";
  if(needs("heal") && p.hp<p.maxHp)return "heal";
  const near=state.enemies.filter(e=>e.hp>0 && !e.disabled && Math.hypot(p.x-e.x,p.y-e.y)<6);
  if(near.length && needs("attack"))return "attack";
  if(needs("defense") && near.some(e=>e.mode==="attack" || Math.hypot(p.x-e.x,p.y-e.y)<2.5))return "defense";
  if(needs("special") && p.loadout.fill>=2 && (near.length>=2 || near.some(e=>e.boss)))return "special";
  if(needs("craft") && p.loadout.fill<capacity(p.loadout))return "craft";
  if(needs("modes") && (p.loadout.drink!=="lager" || near.some(e=>e.kind==="shambler")))return "modes";
  const here=room.plan.chambers.find(c=>insideRect(p,c.rect))?.label;
  if(needs("gates") && ["Boiler","Hook","Wheel","Twin Gate","Tramway","Bog","Railyard"].includes(here))return "gates";
  if(needs("puzzles") && (story.get("smash_crack") || story.get("tab") || ["Reserve","Fairy Ring","Siding"].includes(here)))return "puzzles";
  if(needs("upgrade") && room.id!=="smash" && ["Canteen","Stores"].includes(here))return "upgrade";
  if(needs("job") && here!=="Landing")return "job";
}
