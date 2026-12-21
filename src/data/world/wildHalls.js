// Each passage is a union of half-open rectangles. The same plan drives
// masonry, blockers, encounter zones and survey discovery.
import {freightFloor} from "./freightFloor.js";
import {playlists} from "../music.js";

export const seals=["stone","flame","echo"];
const names={stone:"Stone",flame:"Flame",echo:"Echoes"};
function labyrinth(id,name,w,h,x,y,chambers,paths) {
  const floor=freightFloor(id==="wild_halls"?1:2,name,w,h,x,y,chambers,paths);
  const {r,plan,fixture,device}=floor;
  Object.assign(r,{id,cast:[],musicPlaylist:playlists.woods,
    dungeon:{id:"wild_halls",style:"cellar",completion:"wild_crossed"}});
  plan.wild=true;
  plan.survey="wl_survey";
  for(const area of [...plan.chambers,...plan.passages]) area.visit="wl_"+area.visit;
  const read=(key,x,y,prompt,lines,kind="note")=>{
    fixture(kind,x,y,key);
    r.barriers.push({kind:"fitting",x,y,w:1.2,h:.8});
    r.interactables.push({id:key,dialogue:key,name:"Jack",prompt,x,y:y+.5,w:1.5,d:1});
    r.conversations[key]={variants:[{lines:lines.map(text=>({speaker:"Jack",text})),set:{[key]:true}}]};
  };
  function seal(which,x,y,flag) {
    device("wl_"+which,x,y,"relic","take the Seal of "+names[which],
      {when:{[flag]:true},item:"wl_"+which,message:"Seal of "+names[which]+" recovered."});
  }
  return {...floor,read,seal};
}

export function halls(meadow) {
  const {r,plan,group,posts,read,breakable,device,gate,stairs,fixture,seal,finish}=labyrinth(
    "wild_halls","Halls of Wandering",104,88,52,80,[
      ["wake","Awakening",39,71,65,86],["breach","Passage",44,65,56,70],
      ["bend","Bend",50,60,62,64],["watch","Watch",42,56,54,59],
      ["survey","Survey",15,69,33,84],["hub","Rotunda",35,31,69,55],
      ["arena","Guardian",34,4,70,28],["west","Stone Maze",3,20,31,65],
      ["stone","Stone Vault",4,4,29,17],["east","Gallery",73,20,101,65],
      ["flame","Flame Vault",75,4,100,17],["secret_cache","Reliquary",4,69,12,78],
      ["secret_gold","Treasury",75,69,99,84]
    ],[
      ["wake","breach",[50,69,54,72]],["breach","bend",[52,63,56,66]],
      ["bend","watch",[50,58,54,61]],["watch","hub",[48,54,52,57]],
      ["breach","survey",[30,66,45,67],[29,66,32,71]],
      ["hub","arena",[49,27,55,32]],["hub","west",[30,41,36,46]],
      ["hub","east",[68,41,74,46]],["west","stone",[13,16,19,21]],
      ["east","flame",[84,16,90,21]],["west","secret_cache",[7,64,10,70]],
      ["east","secret_gold",[85,64,88,70]],["stone","hub",[28,11,33,15],[30,11,33,37],[30,35,40,37]],
      ["flame","hub",[71,11,76,15],[71,11,74,37],[64,35,74,37]],
      ["hub","hub",[62,49,69,56]]
    ]);
  plan.finishes={wake:0,hub:3,arena:0,stone:3,flame:3,survey:1};
  r.lights=[[54,73],[46,68],[60,61],[44,57],[20,71],[30,80],[39,40],[65,40],[45,33],[59,33],
    [42,50],[62,50],[8,44],[26,23],[22,60],[6,8],[26,8],[78,8],[96,8],[98,57],[80,22],
    [39,14],[65,14],[47,6],[57,6],[9,72],[96,76]];
  posts("pillar",[44,76],[60,76],[43,82],[61,83],[42,38],[62,38],[42,47],[62,47],
    [45,35],[59,35],[40,11],[64,11],[40,22],[64,22],[22,74],[28,79],[8,10],[23,10],[79,11],[96,11]);
  read("wl_boots",45,80,"inspect the travelling sack",["Someone’s left their boots. I sincerely hope they’ve taken their feet."],"sack");
  read("wild_stone",55,74,"read the engraving",["‘Those who drink shall wander.’ That’s a fierce long way of saying ‘last orders’."],"bottle");
  breakable("wild_broken",52,71.5,"barrel","pub_pretzel");
  breakable("wl_cask1",51,71.5,"barrel",["hops","water"]);
  breakable("wl_cask2",53,71.5,"barrel",["water","hops"]);
  r.provision={enemy:"wl_first",id:"wl_bread"};
  group("breach",["shambler",50,67,{id:"wl_first",hp:2}]);
  group("bend",["swarmer",55,61],["swarmer",57,62]);
  group("watch",["grunt",47,57],["swarmer",49,57]);
  breakable("wl_boards",43.5,66.5);
  device("wl_survey",23,72,"desk","take the survey",{message:"Architectural survey · Both floors charted in your journal."});
  read("wl_watch",19,78,"read the traveller’s note",["Day twelve. The sun hasn’t moved. I’ve stopped winding my watch.",
    "Day thirteen. I’ve started winding it again. I missed the noise."]);
  device("wl_lunch",30,76,"chest","search the stores",{bundle:["pub_pretzel","fresh_foam_refill"]});
  fixture("engraving",52,43);
  posts("barrel",[18,72],[19,72],[94,79]);
  read("wl_west_hint",28,39,"read the divided stone",["One hand pulls what the casks conceal. One weight rests upon the plate. Only together shall the stone give way."]);
  fixture("signStone",36,42);
  fixture("signFlame",68,42);
  fixture("signEcho",65,51);
  fixture("fallen",43,67);
  fixture("brokenPillar",44,74);
  fixture("alcove",65,50);
  for(const [i,s] of seals.entries()) {
    fixture("socketWild",[47,52,57][i],34,"wl_"+s);
    r.barriers.push({kind:"fitting",x:[47,52,57][i],y:34,w:1.5,h:1});
  }
  stairs("Down",65,53,{room:"wild_depths",x:38,y:52});
  plan.checkpoint={flag:"wl_seen_hub",requires:"co_wake",x:52,y:46};
  gate("sentinel",52,29.5,6,1,"wl_bound","bars","boss");
  r.rules.push({flag:"wl_bound",when:{wl_stone:true,wl_flame:true,wl_echo:true},message:"Three seals answer. The Guardian stirs."});
  group("arena",["guardian",52,15,{id:"wild_keeper",hp:8,requires:"wl_bound",sight:14}]);
  r.bossReward={id:"wild_keeper",flag:"wild_guard",name:"Guardian"};
  device("wild_threshold",52,6,"portal","open the ancient gateway",{when:{wild_guard:true,wl_bound:true},
    lockedMessage:"Defeat the Guardian first.",to:{room:meadow.id,...meadow.playerStart,set:{wild_crossed:true,wild_restored:true}}});
  // The western vault has two independent locks. Either side can be solved first.
  for(const x of [9,10,11]) {
    breakable("wl_hide_"+x,x+.5,53.5,"barrel",["water","hops"]);
    r.rules.push({flag:"wl_exposed",when:{["wl_hide_"+x]:true},message:"A handle behind the staves."});
  }
  fixture("hint",10.5,53,"wl_exposed");
  device("wl_handle",10.5,52,"lever","pull the stone lever",{message:"The western wall recedes."},{revealWhen:"wl_exposed"});
  r.blocks=[{id:"wl_rail",x:15,y:33,dx:1,dy:0,steps:5}];
  r.plates=[{x:20,y:33,flag:"wl_weight",requires:"block"}];
  fixture("westMark",9,42,"wl_handle");
  gate("west_wall",9,42,4,1,"wl_handle");
  gate("west_plate",24,28,4,1,"wl_weight");
  r.rules.push({flag:"wl_divided",when:{wl_handle:true,wl_weight:true},message:"The divided stone slides apart."});
  gate("stoneVault",16,18.5,6,1,"wl_divided","bars","seal");
  gate("stoneReturn",31.5,18,3,1,"wl_stone");
  seal("stone",16,9,"wl_divided");
  group("west",["grunt",24,43],["swarmer",26,47],["shambler",8,59],["grunt",18,58],
    ["swarmer",6,33],["shambler",24,24],["grunt",15,24],["swarmer",17,26]);
  gate("cache",8.5,67,3,1,"wl_crack","crack","secret");
  r.interactables.push({id:"wl_crack",x:8.5,y:67.5,w:3,d:1,prompt:"pry the cracked stones",hideWhen:"wl_crack",device:{flag:"wl_crack"}});
  device("wl_cache",7,74,"chest","open the forgotten chest",{bundle:["oak_stave","pub_pretzel"],coins:6});
  device("wl_cache2",27,59,"chest","open the stone coffer",{bundle:["iron_band"],coins:4});
  read("wl_marker",6,24,"inspect a tally",["Six days scratched into the stone. Then somebody’s scratched out the seventh."]);
  const torches=[[76,49],[86,44],[76,33],[86,27]];
  torches.forEach(([x,y],i)=>device("wl_fire"+i,x,y,"brazier","light the ceremonial torch",{message:"An amber flame catches."}));
  r.rules.push({flag:"wl_lit",when:Object.fromEntries(torches.map((_,i)=>["wl_fire"+i,true])),message:"The Flame Vault opens."});
  read("wl_fire_hint",78,42,"read the scorched tablet",["‘Four flames to chase the dark.’"]);
  gate("flameVault",87,18.5,6,1,"wl_lit","bars","seal");
  gate("flameReturn",72.5,18,3,1,"wl_flame");
  seal("flame",87,9,"wl_lit");
  group("east",["grunt",80,47],["swarmer",94,53],["grunt",95,35],["shambler",82,25]);
  gate("library",86.5,67,3,1,"wl_book","crack");
  r.interactables.push({id:"wl_book",x:86.5,y:67.5,w:3,d:1,prompt:"pull the loose volume",hideWhen:"wl_book",device:{flag:"wl_book"}});
  device("wl_gold",87,77,"chest","search the treasury",{bundle:["iron_band","fresh_foam_refill"],coins:12});
  return finish([43,65,44,66],[43,67,44,69],[39,71,44,74],[61,71,65,73],[39,83,42,86],[62,83,65,86],[50,70,51,71],[30,20,31,34],[73,20,74,34],
    [35,31,41,35],[35,37,38,39],[63,31,69,35],[66,37,69,39],[35,49,39,55],[39,52,44,55],[60,51,63,55],
    [34,4,40,8],[64,4,70,8],[34,23,38,28],[66,23,70,28],
    [11,20,13,29],[5,28,10,30],[15,27,22,29],[26,27,31,29],[20,21,22,26],
    [8,31,10,39],[12,36,26,38],[3,41,7,43],[11,41,20,43],[18,42,20,51],
    [23,38,25,42],[23,48,31,50],[6,46,15,48],[7,50,9,54],[12,50,14,54],
    [14,54,17,61],[20,55,24,57],[22,56,24,65],[4,56,10,58],[25,54,27,61],
    [80,29,82,41],[73,37,77,39],[85,31,96,33],[92,23,94,31],[90,37,101,39],
    [82,46,84,57],[88,48,96,50],[76,54,81,56],[90,55,92,65],[96,41,98,46]);
}

// Provisional echo trial pending the rest of the World Building brief.
export function depths() {
  const {r,plan,stairs,group,device,posts,read,seal,gate,finish}=labyrinth(
    "wild_depths","Forgotten Depths",76,60,38,52,[
      ["landing","Landing",28,44,48,58],["cross","Crossing",27,23,49,40],
      ["tombs","Crypt",4,11,22,49],["belfry","Belfry",54,11,72,49],
      ["echo","Echo Chamber",24,3,52,18],["secret_rest","Rest",6,52,19,58]
    ],[
      ["landing","cross",[36,39,40,45]],["cross","tombs",[21,29,28,33]],
      ["cross","belfry",[48,29,55,33]],["cross","echo",[35,17,41,24]],
      ["landing","tombs",[20,45,30,49]],["landing","belfry",[46,45,56,49]],
      ["tombs","secret_rest",[11,48,14,53]]
    ]);
  plan.bridge={x:36,y:40,w:4,h:4};
  stairs("Up",38,56,{room:"wild_halls",x:65,y:50});
  posts("pillar",[30,48],[46,48],[30,35],[46,35],[30,27],[46,27],[28,8],[48,8],
    [9,16],[18,16],[58,16],[67,16],[10,42],[65,42]);
  read("wl_bell_clue",38,34,"read the echo inscription",["Dusk speaks first. Dawn replies. At noon the whole hall sings.",
    "West, east, then the middle. I’ve never liked an early start."]);
  plan.sequence={flag:"wl_song",prefix:"wl_bell_",order:["dusk","dawn","noon"],hint:"West, east, then the middle.",
    miss:"The echoes fade. Begin again at dusk."};
  for(const [symbol,x,y] of [["dusk",13,20],["dawn",63,20],["noon",38,27]])
    device("wl_bell_"+symbol,x,y,"bell","ring the "+symbol+" bell",{control:"sequence",symbol});
  gate("echoVault",38,20,6,1,"wl_song","bars","seal");
  seal("echo",38,9,"wl_song");
  group("tombs",["shambler",9,30],["swarmer",19,34],["grunt",14,15]);
  group("belfry",["swarmer",63,33],["grunt",58,25],["shambler",67,15]);
  device("wl_supper",16,54,"chest","search the forgotten pack",{bundle:["pub_pretzel","fresh_foam_refill"]});

  gate("crypt",12.5,50,3,1,"wl_crypt","crack","secret");
  r.interactables.push({id:"wl_crypt",x:12.5,y:49.5,w:3,d:1,prompt:"pry the cracked stones",hideWhen:"wl_crypt",device:{flag:"wl_crypt"}});
  return finish([28,44,32,45],[44,44,48,45],[27,23,31,26],[45,23,49,26],
    [4,24,14,26],[13,31,16,39],[9,35,14,37],[18,22,22,24],[5,44,9,49],
    [54,34,63,36],[60,25,62,34],[65,24,72,26],[65,37,68,46],
    [24,3,30,6],[46,3,52,6],[24,15,28,18],[48,15,52,18]);
}
