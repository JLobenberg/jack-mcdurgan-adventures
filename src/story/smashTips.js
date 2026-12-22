import { insideRect } from "../sim/freight.js";
import { capacity } from "../sim/loadout.js";

const key="jack.smash.tutorials";
// A tab can still remember a choice if the browser blocks persistent storage.
export function tutorialPreference(browser) {
  let enabled=null;
  for(const name of ["localStorage","sessionStorage"]){
    try{
      const saved=browser[name]?.getItem(key);
      if(saved==="off" || saved==="on"){enabled=saved==="on";break;}
    }catch{/* Storage may be disabled. */}
  }
  return {
    get enabled(){return enabled;},
    set(value){
      enabled=!!value;
      for(const name of ["localStorage","sessionStorage"]){
        try{browser[name]?.setItem(key,enabled?"on":"off");}catch{/* Keep the current choice in memory. */}
      }
    }
  };
}

export const tipFlag=id=>"smash_tip_"+id;

// Check current conditions again after dismissing a card. Never queue a stale
// combat lesson behind a menu or carry it into the next encounter.
export function nextSmashTip(state,story,inventory=false){
  const p=state.player, room=state.room;
  const needs=id=>!story.get(tipFlag(id));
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
