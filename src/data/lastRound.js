// Loaded only by the test3 development campaign. Keep local IDs for the
// existing cinematic, art and puzzle handlers, never share mutable rooms.
import {companyRooms, cast, places} from "./company.js";
import {underworks} from "./world/underworks.js";
import {companyObjective, nextScene} from "../story/company.js";
import {lines} from "./companyLines.js";

export function buildLastRound() {
  const ids=["wild_halls","wild_depths","dry_arrival","dry_crossing","dry_village",
    "dry_tap","dry_fields","dry_office","dry_forest"];
  const rooms=structuredClone(Object.fromEntries(ids.map(id=>[id,companyRooms[id]])));
  const [hall,works,vault]=structuredClone(underworks.rooms);
  for(const floor of [hall,works,vault]) {
    floor.cast=structuredClone(cast);
    rooms[floor.id]=floor;
  }
  const {dry_arrival:meadow,dry_crossing:road,dry_village:town,dry_forest:woods}=rooms;
  const exit=(room,id)=>room.exits.find(e=>e.id===id);
  const lock=(room,id,when,lockedMessage)=>Object.assign(exit(room,id),{when,lockedMessage});
  const close=(room,id,lockedMessage)=>Object.assign(exit(room,id),{to:undefined,blocked:true,when:undefined,lockedMessage});
  for(const room of Object.values(rooms)) Object.assign(room,{quiet:true,lastRound:true});
  for(const room of [meadow,road]) close(room,"west","The orchard path is overgrown. Follow Bridge Road north.");
  meadow.conversations={
    orchard_post:{lines:["West · Overgrown. North · Bridge Road to Schnitzelfritz."]},
    "dry-north-sign":{lines:["Bridge Road · North to the Dry Tap."]},
    "dry-stool":{lines:["One barstool. No bar."]}
  };
  lock(meadow,"north",{co_seal:true},"Check the bushes beside the bend for Melvin.");
  meadow.cues=[];
  road.cues=road.cues.filter(c=>c.id==="cooper");
  road.conversations={cart:{variants:[
    {when:{cart_open:false},lines:["The crate is still strapped down."]},
    {lines:["A cooper’s stamp. The same hare as the one on my tankard."]}
  ]}};
  const crate="Crate open · The cart bears the brewer’s mark.";
  road.targets.find(t=>t.id==="cargo").breakMessage=crate;
  road.interactables.find(i=>i.id==="cargo").device.message=crate;
  town.cues=town.cues.filter(c=>c.id==="market");
  town.npcs=town.npcs.filter(n=>n.id!=="garden_farmer");
  delete town.encounterWhen;
  town.triggers=[];town.enemies=[];town.waves=[];
  town.conversations={"dry-laundry":{lines:["Eastern Cottage · Please leave your boots outside."]}};
  lock(town,"east",{co_friends:true},"Ask at the Dry Tap, then visit the eastern cottage.");
  lock(town,"north",{co_route:true},"Get the delivery route from the Village Office.");
  for(const room of Object.values(rooms)) if(!room.plan) room.townExits=town.exits;

  woods.conversations={
    "forest-fork":{lines:["West to the logging camp. Follow the western trail north to the spring. East to brewery freight."]},
    "forest-hatch":{lines:["Old shaft closed. Freight entrance east."]},
    "forest-load":{variants:[
      {when:{round_hops:true},lines:["The wild hops are already wrapped in a damp cloth."]},
      {when:{forest_camp:true},lines:[
        {speaker:"Mr. Farty Pants",text:"Wild hops! Rub one between your fingers."},
        {speaker:"Jack",text:"Smells like Friday."},
        {speaker:"Melvin",text:"Wrap a handful for the brew. The spring is north of here."}
      ],set:{round_hops:true}},
      {lines:["Clear the camp before disturbing the load."]}
    ]},
    "forest-shrine":{variants:[
      {when:{round_offering:true},lines:["A warm light lingers in the empty bowl. Supper is waiting at the Dry Tap."]},
      {when:{co_brew:true},lines:[
        {speaker:"Jack",text:"First pour for the house. There you are."},
        {speaker:"Otherworld Custodian",text:"The spring accepts it. Pour the rest for the living."},
        {speaker:"Melvin",text:"Ah."},
        {speaker:"Otherworld Custodian",text:"And for the gentleman holding the jug. Save him a seat."}
      ],set:{round_offering:true}},
      {when:{round_water:true},lines:["Bring back the first pour in the serving jug. Remember your promise of supper."]},
      {lines:[
        {speaker:"Otherworld Custodian",text:"You may draw one bottle from my spring. Bring the old serving jug up from the freight lift."},
        {speaker:"Otherworld Custodian",text:"Return the first pour to me. Share supper with everyone who helped, even those who cannot eat."},
        {speaker:"Jack",text:"Agreed. Melvin, hold the bottle steady."},
        {speaker:"Melvin",text:"Full to the neck. The freight road runs east."}
      ],set:{round_water:true}}
    ]}
  };
  const station=(id,name,prompt)=>Object.assign(woods.interactables.find(i=>i.id===id),{name,prompt});
  station("forest-load","Logging camp","gather wild hops at the cart");
  station("forest-shrine","Otherworld Custodian","visit the spring");
  station("forest-hatch","Old shaft","read the freight sign");
  close(woods,"north","Shaft closed. The freight entrance is east.");
  lock(woods,"east",{co_route:true,round_hops:true,round_water:true},"Gather camp hops and ask at the spring northwest.");
  exit(woods,"east").to={room:hall.id,...hall.playerStart};
  const back={room:woods.id,...woods.spawns.east};
  hall.exits.push({id:"south",x:48,y:77,w:5,h:1.5,to:back});
  hall.plan.fixtures.push({kind:"inscription",x:48,y:76,label:"SOUTH · WOODS"});
  const socket=hall.interactables.find(i=>i.id==="uw_complete");
  socket.device.message="Lift online · A delivery slip is tucked inside the jug.";
  // The cargo travels only after the last page. The entrance remains a
  // retreat at any time, including before either wing has been solved.
  hall.exits.push({id:"freight",x:48,y:50,w:4,h:4,when:{co_manifest:true},to:back});
  return rooms;
}

const jack="Jack", mel="Melvin", pants="Mr. Farty Pants";
const scripts={
  ...structuredClone(Object.fromEntries(["wild_pint","wild_wake","wild_inscription",
    "chicken","gravy","leaf","affliction","walk","assist"].map(key=>[key,lines[key]]))),
  seal:[
    [mel,"There’s a bit of lead caught under the handle of your tankard."],
    [jack,"A hare running round in a circle. The Returning Hare."],
    [mel,"A brewer’s seal. Take it north over Bridge Road. The publican at the Dry Tap will know it."]
  ],
  tap:[[mel,"The tankard sign to the west. That’s the Dry Tap."],[jack,"I’m hoping that’s a surname."]],
  publican:[
    ["Publican","The Returning Hare? That brewery shut before I took this place. Where did you find its seal?"],
    [jack,"On the last pint I remember. I’d quite like to know the way back."],
    ["Publican","Ask Mr. Farty Pants at the eastern cottage. His family brewed it."]
  ],
  pies:[[pants,"Welcome! A pie each, gentlemen?"],[mel,"I’m quite full. Of soil, mostly."],[jack,"We’re after the Returning Hare."]],
  friends:[[pants,"Granny’s recipe! I left her book in the henhouse in the Common Fields."],
    [jack,"Why?"],[pants,"She said to keep it somewhere dry. Come along, I know the hens."]],
  recipe:[[pants,"Here it is, under the broody one. Wild hops, spring water, and a jug to serve it in."],
    [mel,"There’s a delivery number in the margin. Let’s check the Village Office."]],
  route:[["Mayor McWuzzle","That number’s in the old freight book. Take the north road to the Rotten Woods."],
    ["Mayor McWuzzle","Logging camp west, spring further north. The brewery received deliveries underground, to the east."]],
  manifest:[[mel,"One serving jug, delivered to the Returning Hare. Signed… Melvin."],
    [jack,"Is that your hand?"],[mel,"It is. Look at the little blot. I always turned the page too soon."],
    [pants,"I’ll carry the jug. You keep the slip. Up we go, then back to my cottage."]],
  brew:[[pants,"Spring water, the wild hops and Granny’s recipe. Give it time."],
    [mel,"The jug’s warm."],[jack,"That’s the same amber glow. First pour back at the spring, as promised."]],
  supper:[["Publican","Supper’s up. I’ve put another chair by the fire."],
    [mel,"You needn’t have. I can’t manage a bite."],
    ["Publican","It’s a chair, Melvin. You needn’t eat it."],
    [jack,"Well, the pint’s gone and I’m still in the valley. Shift over, will you?"],
    [mel,"I’ve saved you a place."]]
};

export function roundScene(state,story) {
  const {room,player:p}=state, has=story.get;
  const near=(x,y,r=3.2)=>Math.hypot(p.x-x,p.y-y)<=r;
  if(room.plan?.wild || room.id==="dry_crossing") return nextScene(state,story);
  if(room.id==="dry_arrival"){
    if(!has("co_affliction")) return nextScene(state,story);
    if(!has("co_seal")) return "seal";
  }
  if(room.id==="dry_village"){
    if(!has("co_publican") && !has("co_tap") && near(14,14,5)) return "tap";
    if(has("co_publican") && near(38,27)){
      if(!has("co_pies")) return "pies";
      if(!has("co_friends")) return "friends";
      if(has("round_vessel") && !has("co_brew")) return "brew";
    }
  }
  if(room.id==="dry_tap" && near(12,6)){
    if(!has("co_publican")) return "publican";
    if(has("round_offering") && !has("co_supper")) return "supper";
  }
  if(room.id==="dry_fields" && has("co_fields_clear") && !has("co_recipe") && !p.attack && !p.knockTicks) return "recipe";
  if(room.id==="dry_office" && has("co_recipe") && !has("co_route") && near(12,6)) return "route";
  if(room.id==="uw_1" && has("uw_complete") && !has("co_manifest")) return "manifest";
  return null;
}
export const director={scripts,nextScene:roundScene,effects:{manifest:{round_vessel:true}}};

const steps=[
  ["co_first","Face the chicken at the bend in Barstool Meadow."],
  ["co_seal","Meet Melvin by the bushes just east of the bend. Examine the tankard together."],
  ["co_assist","Follow Bridge Road north and clear the crossing with Melvin."],
  ["co_publican","Cross into the village. Show the hare seal at the Dry Tap under the tankard sign."],
  ["co_friends","Follow Eastern Lane southeast to Mr. Farty Pants at the cottage."],
  ["co_recipe","Take the east road into the Common Fields. Clear both flocks to recover the family recipe."],
  ["co_route","Check the delivery number with the mayor at the Village Office north of the pub."],
  ["round_hops","North to the Rotten Woods. Clear the western logging camp and search its cart for wild hops."],
  ["round_water","Visit the shrine north of the logging camp. Ask the spring’s custodian for water."],
  ["co_manifest","Take the eastern freight road in the Woods. Recover the serving jug from the Great Freight Lift."],
  ["co_brew","Follow the woods road south to the village. Brew at the eastern cottage."],
  ["round_offering","Take the first pour north to the woodland shrine above the logging camp."],
  ["co_supper","Return south to the village. Bring the jug to the publican at the Dry Tap."]
];
export function roundGoal(story,room,padMode){
  if(room.plan?.wild) return companyObjective(story,room.id,padMode,room);
  const step=steps.find(([key])=>!story.get(key));
  let local;
  if(room.plan){
    local=room.hints.find(([key])=>story.get(key))?.[1] || room.hint;
    if(room.id==="uw_1" && !story.get("uw_twin")){
      local=story.get("uw_hook") ? "Push the eastern cask onto the plate to reach the Wheel." :
        story.get("uw_wheel") ? "Find the Hook behind the western casks." :
        "Hook behind the western casks. Wheel beyond the eastern pressure plate.";
    }
    if(room.id==="uw_3" && !story.get("uw_oath") && story.get("uw_oath_misses")>=2)
      local=room.plan.sequence.hint;
    if(story.get("co_manifest")) local="Return to the Woods via the lift or the south entrance on Floor I.";
  }
  // Story ingredients are kept apart from consumable crafting stocks.
  const clues=[
    ["co_seal","Returning Hare seal on Jack’s tankard."],
    ["co_recipe","Granny’s family recipe."],
    ["round_hops","Wild hops wrapped for the brew."],
    ["round_water","Spring water for a first pour and a shared supper."],
    ["co_manifest","Serving jug and delivery slip signed by Melvin."]
  ].filter(([key])=>story.get(key)).map(([,note])=>note);
  return {company:true,number:1,clues:story.get("co_brew")?[]:clues,title:step?"The Last Round":"The Last Round · Complete",
    location:room.name || places[room.id],local,
    text:step?.[1] || "Supper is served. Melvin has a place at the Dry Tap.",
    task:step ? "Recreate the Returning Hare brew and discover where it leads." : "Jack remains in Schnitzelfritz Valley. You can still explore."};
}
