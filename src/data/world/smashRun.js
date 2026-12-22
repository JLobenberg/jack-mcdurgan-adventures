import { dungeonSmash } from "./dungeonSmash.js";
import { freightFloor } from "./freightFloor.js";

// The first landing always has a host. The other five patrons are found
// throughout the run. Their jokes rotate via the normal dialogue visit count.
const regulars=[
  ["crumbs","Sir Crumbs of Cobh",[
    "I guarded a whole loaf of soda bread on the ferry to Cobh. Got it home safe. Every crumb of it. In me.",
    "I used to carry important messages. Then one day I read one. It just said ‘send pigeon back.’",
    "My shield is also a little plate. I’ve won two wars and a bake sale."]],
  ["pickle","Dill O’Brine",[
    "I can turn a man into a pickle. The other half of the spell is in my other trousers.",
    "Kissed the Blarney Stone in June. It’s still asking for a glass of water.",
    "This is a shillelagh, pal. Stir your tea with the other end."]],
  ["cap","Síofra Button",[
    "I put up a fairy ring in the Burren. Two days later there’s a lad charging for parking.",
    "If a mushroom offers you directions, ask a second mushroom. We all share one brain and it’s on holiday.",
    "I’m six feet tall underground. You’re talking to the tip of my hat."]],
  ["clank","Clank Ó Ceoil",[
    "They gave me a bodhrán at a session in Doolin. I’m still trying to find the off switch.",
    "I swallowed a whistle. I’d ask for help, but every time I do a train comes.",
    "I’ve got a heart of gold. If you see a man with a spanner, I’ve got a heart of turnip."]],
  ["moth","Bríd the Moth",[
    "Played the harp in a Galway pub till dawn. Standing ovation from every moth in the lampshade.",
    "Is that an Aran jumper? Ah, lovely. I’ll have a sleeve and a pot of tea.",
    "You’ve got something on your shoulder. Sorry, that’s my husband."]],
  ["goat","Paddy Puck",[
    "You owe three coins in stair tax. Going back up? That’s a refund. I ate the form.",
    "Three days I was king at the Puck Fair. On the fourth they gave me a clipboard and a desk in Kerry.",
    "I keep two sets of books. One for the King of Puck Fair and one for when I get peckish."]]
];

function patron(room,[sprite,name,jokes],x,y,roll,host=false) {
  const id="patron_"+sprite, start=roll(jokes.length);
  room.npcs.push({id,name,x,y,character:id,facing:"south",dialogue:id});
  const met={[id]:true};
  const cycle=jokes.map((_,i)=>[jokes[(i+start)%jokes.length]]);
  room.conversations[id]={variants:[
    ...(host?[{when:{smash_round:false},lines:[cycle[0][0],{
      text:"First round’s free. Pick one for the whole run.",
      choices:[
        {text:"Armagh cider · 25% faster",set:{smash_round:true,smash_speed:true,...met}},
        {text:"Cork stout · +2 guard",set:{smash_round:true,smash_guard:true,...met}}
      ]
    }]}]:[]),
    {cycle,set:met}
  ]};
}

export function smashScenery(room) {
  return Object.fromEntries(room.npcs.map(({character})=>[character,
    {url:"./assets/sprites/smash/"+character.slice(7)+".png",size:[32,36]}]));
}

function random(seed) {
  let n=seed>>>0;
  return limit=>{
    n=(Math.imul(n,1664525)+1013904223)>>>0;
    return Math.floor(n*limit/4294967296);
  };
}
function shuffle(values,roll) {
  const result=[...values];
  for(let i=result.length-1;i>0;i--){
    const j=roll(i+1);
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}

// Carve a spanning tree between the eleven public rooms, then add two
// shortcuts. The boss has just one approach, directly north of the gate.
function layout(roll) {
  const pos=Array.from({length:12},(_,i)=>[13+i%4*25,14+Math.floor(i/4)*27]);
  const edges=[];
  for(let i=0;i<12;i++) {
    if(i%4!==3 && i!==1 && i!==2) edges.push([i,i+1]);
    if(i<8 && i!==2) edges.push([i,i+4]);
  }
  const groups=pos.map((_,i)=>i), tree=[],spare=[];
  for(const edge of shuffle(edges,roll)){
    const [a,b]=edge, from=groups[a],to=groups[b];
    if(from===to) {spare.push(edge);continue;}
    tree.push(edge);
    groups.forEach((v,i)=>{if(v===from)groups[i]=to;});
  }
  return {pos,edges:[...tree,...spare.slice(0,2),[2,6]]};
}

function lowerFloor(seed,depth,guests) {
  const iron=depth===2, prefix=iron?"rail_":"cap_", theme=iron?"foundry":"grove";
  const roll=random(seed^Math.imul(depth,0x9e3779b9));
  const {pos,edges}=layout(roll);
  const roles=shuffle(iron?
    ["Brake A","Brake B","Dispatch","Tramway","Depot","Railyard","Canteen","Bells","Stores"]:
    ["Amber","Violet","Jade","Cistern","Bog","Nursery","Canteen","Bells","Stores"],roll);
  const labels=pos.map((_,i)=>({2:iron?"Foreman":"Spore King",6:"Gate",9:"Landing"})[i]||roles.pop());
  const name=i=>prefix+i;
  const chambers=pos.map(([x,y],i)=>{
    const w=i===2?11:9+roll(2),h=i===2?10:9+roll(2);
    return labels[i]==="Stores" ? [name(i),labels[i],x-11,y-11,x+11,y+11] :
      [name(i),labels[i],x-w,y-h,x+w,y+h];
  });
  const paths=edges.map(([a,b])=>{
    const [x,y]=pos[a],[u,v]=pos[b], width=a===2?3:2+roll(2);
    return [name(a),name(b),x===u?[x-width,y,x+width,v]:[x,y-width,u,y+width]];
  });
  const title=iron?"II · Rattletrack":"III · Glowcap";
  const {r,plan,device,fixture,finish,stairs,posts,group,gate,breakable,vent}=
    freightFloor(depth,title,102,82,38,68,chambers,paths);
  const open=prefix+"open",won=prefix+"won",off=prefix+"off",done=prefix+"done";
  r.id=iron?"smash_rail":"smash_cap";
  r.dungeon={id:"smash",style:"cellar",completion:done};
  plan.title=iron?"Rattletrack Foundry":"Glowcap Grotto";
  plan.smashTheme=theme;
  plan.compactLabels=true;
  plan.survey=prefix+"survey";
  plan.finishes={};
  const cutouts=[];
  const boss=labels[2];
  stairs("Up",38,74,iron?{room:"smash",x:49,y:10}:{room:"smash_rail",x:70,y:12});
  if(iron) stairs("Down",70,8,{room:"smash_cap",x:38,y:68},{[done]:true},"Open the Foreman’s chest first.");
  device(plan.survey,34,65,"desk","read the floor survey",{message:"Floor map added to the Journal."});
  patron(r,guests[0],42,66,roll);
  const goals=iron?["Brake A","Brake B"]:["Amber","Violet","Jade"];
  plan.goals=goals.map((label,i)=>({label,flag:prefix+"key"+i}));
  const required=Object.fromEntries(goals.map((_,i)=>[prefix+"key"+i,true]));
  const tip=iron?"Pull Brake A and Brake B. Dispatch stops carts and steam.":"Collect Amber, Violet and Jade. Drain the poison at the Cistern.";
  r.hint=tip+" Read the landing desk for a map.";
  r.hints=[[won,"Open the chest at the north wall of the "+boss+" room."],
    [open,"The Gate is open. Head north from the Gate and defeat the "+boss+"."]];
  r.completeHint=iron?"Take the stairs beside the Foreman’s chest to Glowcap Grotto.":"Three floors cleared! Explore or roll a new dungeon from Pause.";
  r.rules.push({flag:open,when:required,message:"Gate open · Head north from the Gate room"});
  gate("oath",63,28,6,1,open);
  const order=shuffle(["bell","hook","wheel","cask"],roll);
  plan.sequence={flag:prefix+"song",prefix:prefix+"note_",order,hint:"Read the ledger in Bells for the order.",
    response:"The next socket lights.",miss:"Wrong note. Start again using the ledger.",sealed:"The music chest is unlocked."};
  const pick=items=>items[roll(items.length)];
  for(const [i,[x,y]] of pos.entries()) {
    const zone=name(i),role=labels[i],key=goals.indexOf(role);
    plan.finishes[zone]=iron?pick([0,1,3]):pick([2,3]);
    if(i===9 || i===2) continue;
    if(role==="Depot" || role==="Nursery"){
      // Carve a four-way gallery. Only generated passages lead out.
      const [l,t,r,b]=plan.chambers[i].rect;
      for(const [u,v] of [[l,x-3],[x+3,r]])for(const [a,bottom] of [[t,y-3],[y+3,b]])
        cutouts.push([u,a,v,bottom]);
      group(zone,["swarmer",x,y-5],["swarmer",x+4,y]);
      continue;
    }
    if(role==="Canteen"){
      patron(r,guests[1],x-4,y,roll);
      device(prefix+"well",x+4,y,"rest","take a breather",{control:"rest"});
      device(prefix+"lunch",x,y-5,"chest","open the lunchbox",{bundle:["pub_pretzel","fresh_foam_refill"]});
      continue;
    }
    if(role==="Bells"){
      device(prefix+"score",x-4,y+4,"note","read the tune",{message:"Play in order · "+order.join(" → ")});
      order.slice().sort().forEach((symbol,j)=>device(plan.sequence.prefix+symbol,x-6+4*j,y-4,symbol,"play "+symbol,{control:"sequence",symbol}));
      fixture("sockets",x,y-3,prefix+"song_step");
      device(prefix+"music",x+4,y+4,"chest","open the music chest",{when:{[prefix+"song"]:true},lockedMessage:"Play the tune from the ledger first.",bundle:["pub_pretzel","fresh_foam_refill","iron_band"]});
      continue;
    }
    if(key>=0)device(prefix+"key"+key,x,y-5,iron?"lever":"key",(iron?"pull ":"take ")+role,
      {message:role+(iron?" released.":" recovered.")});
    if(role==="Dispatch" || role==="Cistern")
      device(off,x,y-5,"crank",iron?"stop carts and steam":"drain the poison",{message:iron?"Carts stopped and boilers cold.":"Poison drained, even in the throne room."});
    if(role==="Stores"){
      const flag=prefix+"clear";
      group(zone,["brewhand",x+4,y+4],["lobber",x-4,y+3],["grunt",x,y-3]);
      plan.arena={zone,flag};
      device(prefix+"stash",x,y-5,"pot","claim the prize pot",{when:{[flag]:true},
        lockedMessage:"Clear the five guards to unlock the prize pot.",coins:8,bundle:["pub_pretzel","fresh_foam_refill"]});
    }
    if(role==="Railyard" || role==="Bog"){
      for(let j=-2;j<=2;j++){
        const spike={kind:"spike",x:x+j*2,y:y-4,r:1,period:145,delay:54,life:35,damage:1,offset:(j+2)*18,off};
        r.emitters.push(spike);
        fixture("spike",spike.x,spike.y,off);
      }
    }
    if(i!==6 && role!=="Stores") {
      if(iron)plan.carts.push({x:x-6,end:x+6,y:y+2,period:175+roll(40),offset:roll(140),off});
      else for(const dx of [-4,4])r.emitters.push({kind:"pool",x:x+dx,y:y+2,r:1.5,damage:1,off});
    }
    posts(pick(["pillar","vat","barrel"]),[x-6,y-5],[x+6,y+5]);
    breakable(zone+"_crate",x-5,y+5,"barrel",pick(["pub_pretzel","fresh_foam_refill","hops"]));
    group(zone,[pick(["shambler","grunt","brewhand"]),x-3,y-2],[pick(["swarmer","grunt","lobber"]),x+3,y-2]);
    if(key>=0 || i===6)group(zone,[pick(["lobber","swarmer"]),x+2,y+5]);
  }
  const arenaRect=plan.chambers.find(c=>c.id===plan.arena.zone).rect;
  plan.arena.guards=r.enemies.filter(e=>e.zone===arenaRect).map(e=>e.id);
  const bossId=prefix+"boss";
  group(name(2),[iron?"brewhand":"guardian",63,14,{id:bossId,boss:iron?"foreman":"warden",hp:iron?18:26,sight:16,requires:open}]);
  if(iron){
    // Dispatch shuts down both moving carts and fixed pressure outlets.
    for(const label of ["Tramway","Railyard"]){
      const [x,y]=pos[labels.indexOf(label)];
      vent(x,y-2,off);
      vent(x+4,y+5,off,85);
    }
    for(const x of [57,69])vent(x,14,off,x*7,{guardian:bossId});
  }
  if(iron)plan.carts.push({x:56,end:70,y:18,period:205,offset:40,off});
  else for(const x of [57,69])for(const y of [12,19])r.emitters.push({kind:"pool",x,y,r:1.6,damage:1,off});
  r.bossReward={id:bossId,flag:won,name:boss,message:boss+" down · Claim the north chest!"};
  device(done,63,7,"chest",iron?"claim the Foreman’s pay":"take the bottomless pint",
    {when:{[won]:true},lockedMessage:"Defeat the "+boss+" first.",message:iron?"Downstairs to the east!":"It’s bottomless. Somebody stole the bottom."});
  return finish(...cutouts);
}

export function smashRegistry(seed,fighter) {
  const roll=random(seed^0xcebaddad);
  const guests=shuffle(regulars,roll);
  const first=dungeonSmash(seed);
  first.interactables.find(i=>i.id==="smash_done").device.message="Tab settled! Take the stairs on the right to the Foundry.";
  first.name="I · Twin Cellars";
  first.completeHint="Take the stairs to the right of the Warden’s chest for Rattletrack Foundry.";
  first.plan.fixtures.push({kind:"stairs",x:49,y:7,label:"Down"});
  first.exits.push({id:"Down",x:49,y:7,w:3,h:2,to:{room:"smash_rail",x:38,y:68},when:{smash_done:true},lockedMessage:"Claim the Warden’s chest first."});
  patron(first,guests[0],42,65,roll,true);
  const stores=first.plan.chambers.filter(c=>c.label==="Stores")[roll(2)];
  patron(first,guests[1],(stores.rect[0]+stores.rect[2])/2+5,(stores.rect[1]+stores.rect[3])/2-4,roll);
  const floors=[first,lowerFloor(seed,2,guests.slice(2,4)),lowerFloor(seed,3,guests.slice(4))];
  let code=0;
  for(const r of floors){
    const {plan}=r;
    plan.discoveryOnly=true;
    r.hint=r.hint.replace("Read the landing desk for a map.","Explore to chart the floor.");
    delete plan.checkpoint;
    for(const c of plan.chambers){
      c.code=++code;
      c.type=["Depot","Nursery"].includes(c.label)?"Gallery":
        ["Boiler","Tramway","Railyard","Bog"].includes(c.label)?"Traps":
        ["Bells","Reserve","Dispatch","Cistern"].includes(c.label)?"Puzzle":
        ["Landing","Canteen"].includes(c.label)?"Rest":"Battle";
    }
    for(const d of r.interactables)if(d.id===plan.survey || d.id==="uw_survey"){
      d.prompt="read the survey notes";
      d.device.message="Journal maps only places you enter. Gold marks loot, red marks traps.";
    }
    for(const rule of r.rules)if(rule.flag==="uw_twin")rule.message="Twin Gate open · Head north from the central hall";
  }
  if(fighter) for(const r of floors){
    r.fighter=fighter;
    for(const npc of r.npcs){
      const variants=r.conversations[npc.id].variants;
      const reply={speaker:fighter.name,text:fighter.replies[npc.id.slice(7)]};
      // The opening exchange includes the round. Leave repeat visits short.
      if(variants[0].lines)variants[0].lines.splice(1,0,reply);
      else variants[0].cycle[0].push(reply);
    }
  }
  return Object.fromEntries(floors.map(r=>[r.id,r]));
}

export function smashResults(registry,story,player,seed) {
  const rooms=Object.values(registry).flatMap(r=>r.plan.chambers);
  const visited=rooms.filter(c=>story.get(c.visit)).length;
  const patrons=regulars.filter(([sprite])=>story.get("patron_"+sprite)).length;
  const tunes=["rail_song","cap_song"].filter(k=>story.get(k)).length;
  return ["The bottomless pint is yours!","Rooms   "+visited+" / "+rooms.length+"    ·    Regulars   "+patrons+" / 6",
    "Tunes solved   "+tunes+" / 2    ·    Hearts   "+player.hp+" / "+player.maxHp,
    "Dungeon   "+seed];
}
