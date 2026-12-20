import { site, join, inspect, battle, gate, link } from "./sites.js";
import { playlists } from "../music.js";
import { prop } from "../dryValley.js";

export function rootCellar(woods) {
  const dungeon = { id: "dry_root", style: "cellar", completion: "root_done" };
  const chamber = (id, name, openings, entry) => {
    const r = site(id,24,18,playlists.brewery,openings,entry,dungeon);
    r.name = name;
    for (const x of [6,18]) for (const y of [5,13])
      r.obstacles.push({ kind:"pillar", x,y,w:1,h:1 });
    return r;
  };
  const hall = chamber("dry_root","Root Cellar",{west:9,north:12,east:9},"west");
  const pump = chamber("dry_pump","Pump House",{south:12,west:9},"south");
  const pantry = chamber("dry_stores","Bonded Stores",{east:9},"east");
  const vat = chamber("dry_vats","Vat Floor",{west:9,north:12},"west");
  const vault = chamber("dry_vault","Deep Vault",{south:12,north:12},"south");
  join(woods,"east",hall,"west");
  join(hall,"north",pump,"south");
  join(pump,"west",pantry,"east","root_key","A little brass lock. The keeper left a key by the stairs.");
  join(hall,"east",vat,"west","root_drain","Flooded. Check the pumps to the north.");
  join(vat,"north",vault,"south","root_waves","Clear the vat floor first.");
  link(woods,"north",vault,"north",dungeon.completion,"The hoist is barred from below.");
  link(vault,"north",woods,"north",dungeon.completion,"The Guardian blocks the hoist.");
  gate(hall,"east","root_drain");
  gate(pump,"west","root_key");
  gate(vat,"north","root_waves");
  gate(vault,"north",dungeon.completion);
  inspect(hall,prop("rock-small-a",7,7,"stump-with-key"),"root-key","Keeper’s stump","search the stump",[
    {when:{root_key:true},lines:["The spare is nailed down."]},
    {lines:["A brass key marked ‘Bonded Stores’. The tag reads ‘West of pumps. Kindly leave it here.’"],set:{root_key:true}}]);
  inspect(hall,prop("sign-a",14,6),"root-board","Cellar plan","read the plan",[
    {lines:["North to the pumps. East to the vat floor and the Guardian’s vault. If the floor floods, bleed the west pipe before opening the east drain."],set:{root_plan:true}}]);
  for (const x of [8,16]) pump.obstacles.push({kind:"vat",x,y:5,w:2.5,h:1.5});
  inspect(pump,prop("rock-small-a",8,8,"jammed-fence-latch"),"root-vent","West vent","pull the vent lever",[
    {when:{root_air:true},lines:["Only a faint hiss now."]},
    {lines:["Air whistles out of the west pipe. The east handle drops into reach."],set:{root_air:true}}]);
  inspect(pump,prop("rock-small-a",16,8,"jammed-fence-latch"),"root-drain","East drain","turn the drain handle",[
    {when:{root_drain:true},lines:["The vat floor is dry."]},
    {when:{root_air:true},lines:["Water roars down the grate. Back in the entrance hall, the east sluice lifts."],set:{root_drain:true}},
    {lines:["Too much pressure. A warning is scratched into the brass. ‘VENT WEST FIRST.’"]}]);
  for (const x of [5,9,13,17]) for (const y of [4,14])
    pantry.obstacles.push({kind:"barrel",x,y,w:1.25,h:1});
  pantry.pickups = ["brass_tap","pub_pretzel","yeast_clump"].map((kind,i)=>({kind,x:8+i*3,y:9,id:"root_cache_"+i}));
  for (const x of [9,15]) for (const y of [6,12])
    vat.obstacles.push({kind:"vat",x,y,w:2.5,h:1.5});
  battle(vat,"root_waves",[{id:"scurry",kind:"swarmer",x:10,y:9},{id:"rush",kind:"swarmer",x:13,y:10}],
    [{id:"porter",kind:"brewhand",x:12,y:7},{id:"keg",kind:"lobber",x:18,y:9}]);
  vat.clearMessage = "Vat floor clear · The north grate lifts";
  vault.pickups = [{id:"root_ration",kind:"pub_pretzel",x:10,y:15}];
  battle(vault,dungeon.completion,[{id:"keeper",kind:"guardian",x:12,y:7}]);
  vault.clearMessage = "Root Cellar clear · North hoist to the woods";
  return [hall,pump,pantry,vat,vault];
}
