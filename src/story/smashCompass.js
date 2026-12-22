import { insideRect } from "../sim/freight.js";

export function smashTarget(room, story, player) {
  const {plan, dungeon, bossReward} = room;
  const job = plan.job;
  const cue = (target,label) => target && {x:target.x, y:target.y, label};
  const device = (id,label) => cue(room.interactables.find(t=>t.id===id),label);
  if (story.get(dungeon.completion)) return cue(room.exits.find(e=>e.id==="Down"),"Stairs down");
  if (!job.index && !story.get("smash_round") && insideRect(player,plan.chambers[0].rect)) {
    return cue(room.npcs[0],room.npcs[0].name);
  }
  if (job.gate && !story.get(job.gate)) {
    if (job.gate==="rail_song") return device("rail_score","Solve the siding");
    if (job.gate==="rail_clear") return device(job.flag,"Clear Stores");
    return device(job.gate,job.gate==="rail_off"?"Dispatch":job.gate==="cap_off"?"Cistern":"Boiler lever");
  }
  if (job.index<2 && !story.get(job.flag)) {
    return device(job.flag, {ransom:"Rescue",well:"Waterworks",yeast:"Live yeast",bell:"Abbey bell"}[job.id]);
  }
  const goals=plan.goals || [{flag:"uw_hook",label:"Hook"},{flag:"uw_wheel",label:"Wheel"}];
  const missing=goals.find(g=>!story.get(g.flag));
  if(missing)return device(missing.flag,missing.label);
  if(!story.get(bossReward.flag))return cue(room.enemies.find(e=>e.id===bossReward.id),bossReward.name || "Warden");
  return device(dungeon.completion,job.index===2?"Finish the job":"North chest");
}

// Flood from the objective only when its position changes. The next visible
// bend guides the player through the carved passages without revealing the map.
export function createSmashRoute(room,story) {
  const {rows} = room.plan, w=rows[0].length, size=w*rows.length;
  const next=new Int32Array(size), queue=new Int32Array(size);
  const tile=(x,y)=>Math.floor(y)*w+Math.floor(x);
  const open=i=>rows[Math.floor(i/w)]?.[i%w]===".";
  let end=-1, last=-1, version=-1, waypoint;
  function flood(to){
    end=to;
    next.fill(-1);
    next[to]=to;
    queue[0]=to;
    let count=1;
    for(let n=0;n<count;n++){
      const i=queue[n];
      for(const j of [i-w,i+w,i-1,i+1]){
        if(next[j]!==-1 || !open(j))continue;
        next[j]=i;
        queue[count++]=j;
      }
    }
  }
  function visible(p,x,y){
    const samples=Math.ceil(Math.hypot(x-p.x,y-p.y)*3);
    for(let i=1;i<samples;i++){
      if(!open(tile(p.x+(x-p.x)*i/samples,p.y+(y-p.y)*i/samples)))return false;
    }
    return true;
  }
  return player=>{
    const start=tile(player.x,player.y);
    if(last===start && version===story.version)return waypoint;
    last=start;
    version=story.version;
    const target=smashTarget(room,story,player);
    waypoint=target;
    if(!target)return;
    // The campaign's local marker leaves the room's puzzle for the player.
    // Keep pointing at the exit once all work on this floor is done.
    if(!story.get(room.dungeon.completion) && room.plan.chambers.some(c=>
      insideRect(target,c.rect) && insideRect(player,c.rect))){
      const device=room.interactables.find(t=>t.x===target.x && t.y===target.y);
      let task=target.label;
      if(target.label===room.npcs[0]?.name)task="Talk to "+task;
      else if(target.label==="Clear Stores")task="Defeat the guards";
      else if(target.label==="Solve the siding")task="Align the tracks";
      else if(device?.prompt)task=device.prompt[0].toUpperCase()+device.prompt.slice(1);
      else task="Defeat the "+task;
      return waypoint={...target,search:true,label:task};
    }
    if(visible(player,target.x,target.y))return target;
    const to=tile(target.x,target.y);
    if(to!==end)flood(to);
    for(let i=next[start];i>=0 && i!==end;i=next[i]){
      const x=i%w+.5,y=Math.floor(i/w)+.5;
      if(!visible(player,x,y))break;
      waypoint={label:target.label,x,y};
    }
    return waypoint;
  };
}
