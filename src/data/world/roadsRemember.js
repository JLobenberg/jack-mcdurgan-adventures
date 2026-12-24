// Standalone after-supper pilot. Story flags are evidence, never inventory items.
import {cast} from "../company.js";
import {syncParty} from "../../sim/party.js";
import {furnishedRoom} from "../test5/cottages.js";

const say = speaker => text => ({speaker,text});
const jack=say("Jack"), melvin=say("Melvin"), pants=say("Mr. Farty Pants");
const flags = (...ids) => Object.fromEntries(ids.map(id=>["t5_p4_"+id,true]));
const done = (id,...lines) => ({lines,set:flags(id)});
const ready = (ids,content) => ({when:flags(...ids),...content});
const choice = (text,lines,onFinish) => ({text,lines,onFinish});
const retry = text => ({text,lines:["That doesn’t fit. Check the evidence again."],again:true});
const cases = ["weight","records","carter","warehouse"];
export const accessRequirements = flags("case",...cases);

function resident(room,name,...variants) {
  const actor = room.npcs.find(n=>n.name.startsWith(name+" ·"));
  const old = room.conversations[actor.dialogue];
  room.conversations[actor.dialogue]={variants:[...variants,old]};
}
function inspect(room,id,x,y,prompt,...variants) {
  room.interactables.push({id,x,y,w:1,d:.6,prompt,dialogue:id,name:prompt});
  room.conversations[id]={variants};
}
function furnish(room,...items) {
  const extra=furnishedRoom({items});
  room.cottage.standing.push(...extra.cottage.standing);
  room.cottage.ground.push(...extra.cottage.ground);
  room.barriers.push(...extra.barriers.slice(5));
}

export function installRoads(world, saved={}) {
  for (const room of Object.values(world)) room.cast=cast.map(n=>({...n,joinedWhen:"t5_p4_present_"+n.id}));
  const {trade_square:s,trade_beer:beer,trade_weights:w,trade_records:r,trade_guild:g,
    trade_warehouse:h,trade_toll:t,trade_archive:a,trade_cellar:c,trade_coach:k,trade_porter:p}=world;
  s.conversations.trade_arrival.lines.push(jack("How many pubs has this place got?"),
    pants("Officially?"),jack("I'm going to like it here."));
  s.conversations.trade_arrival.set=flags("arrived");
  s.conversations.trade_square_notice_52_76.lines=["River Quay · South approach. We’ve a hearing to see through before we leave."];
  s.exits.push({id:"south",x:56,y:86.9,w:112,h:.7,dialogue:"south"});
  s.conversations.south={lines:[jack("I’m not leaving McGuffin to face that hearing on his own.")]};
  const problem=done("case","You came with McGuffin?",jack("I did."),
    "Then you might be able to help him. An independent shipment's gone missing. The carter hasn't come back either.",
    jack("What's that got to do with Farty?"),
    "They're arguing that independent houses can't be trusted with freight. His is the first they're reviewing.",
    jack("And the fellow driving the cart?"),"Apparently they're discussing the barrels first.",
    jack("Right. Where do I start?"),"Nora at the weighhouse. Fritz at dispatch. Maeve at Carters’ Hall. And Niamh in the warehouse. Ask about lot 17.");
  resident(beer,"Greta",
    {when:{t5_p4_farty_away:false},set:flags("farty_away","melvin_away"),lines:[
      "Mr. McGuffin. They're waiting for you upstairs.",pants("Splendid! These gentlemen are with me."),
      "The proceedings are restricted to accredited brewery representatives.",jack("I'm an exceptionally experienced customer."),
      "We have quite enough of those.",pants("Have a nose about, Jack. I'll find you when we've finished."),
      melvin("I might try the archive. I'd rather like to know who employed me."),jack("Aye. See if they owe you anything."),melvin("An excellent suggestion.")]},
    {when:{t5_p4_case:false},...problem});
  if(saved.t5_p4_melvin_away) {
    a.npcs.push({...cast[0],joinedWhen:null,id:"archive_clerk",dialogue:"reference",x:8,y:8});
    a.conversations.reference={lines:["Anselm’s found a list of employees. We’re up to the M’s. I do hope I’m a Melvin."]};
  }
  inspect(c,"cellar_book",7,6,"check cellar marks",{lines:["Three rings of chalk on the wood. One for each cask in lot 17. No receipt from the quay."]});

  // Move the standard and test loads with the same reversible freight rails.
  w.mechanisms=true;
  w.localScale={goal:40,flag:"t5_p4_level"};
  w.blocks=[12,8,16,20].map((weight,i)=>({id:"t5_p4_load"+i,x:4+2*i,y:12,dx:0,dy:-1,steps:1,weight}));
  w.plates=w.blocks.map(b=>({block:b.id,x:b.x,y:11,requires:"weight",flag:b.id}));
  w.conversations.trade_weights_notice_12_6.variants=[done("tally","Lot 17 · Empty cask. Beam reading 40 lb.",w.conversations.trade_weights_notice_12_6.lines[0])];
  furnish(w,["brewery-barrel",8,5.8]);
  inspect(w,"standard",8,5.8,"inspect standard cask",done("standard","Empty standard · 12 lb. Move the standard and test loads onto the brass pads. Move them again to unload."));
  resident(w,"Nora",
    {when:{...flags("case","standard","tally","level"),t5_p4_weight:false},
      ...done("weight","Twenty-eight pounds they didn't declare.",jack("And nobody noticed?"),"I noticed. That's why they've taken my good pen away.")},
    {when:{t5_p4_case:true,t5_p4_weight:false},lines:["Forty pounds, empty.",jack("That's a substantial amount of nothing."),
      "Exactly. An empty cask of that size weighs twelve.","Check the standard and the tally, then balance the four rails to match the load."]});

  const docs=[["release",6,5,"Warehouse release · Lot 17 · 7 o’clock. Released to the carter."],
    ["dispatch",17,8,"Dispatch · Lot 17 · 9 o’clock. Cart left for the main bridge."],
    ["return",18,5,"Return · Lot 17 · 8 o’clock, same morning. Received back in full."]];
  for(const [id,x,y,line] of docs) inspect(r,id,x,y,"read "+id,done(id,line));
  resident(r,"Fritz",
    {when:{...flags("case",...docs.map(d=>d[0])),t5_p4_records:false},lines:[
      "It was entered as a return.",jack("Returned to whom?"),"An excellent question. I was rather hoping you'd know.",
      {text:"Which entry puts the cart back before it left?",choices:[retry("Warehouse release"),retry("Outward dispatch"),
        choice("Return declaration",["Oh dear.",jack("How dear?"),"Somewhere between a disciplinary hearing and a very long holiday."],flags("records"))]}]},
    {when:{t5_p4_case:true,t5_p4_records:false},lines:["Read the release on the left shelf, dispatch on the desk and return on the right shelf. Look at the times."]});

  resident(s,"Lorenz",{when:{t5_p4_lorenz:false},...done("lorenz","Lot 17 rolled north past the scales. Never seen a team pull so hard on a cart of empty barrels.")});
  resident(t,"Ida",{when:{t5_p4_ida:false},...done("ida","I checked the register twice. Lot 17 never crossed the main bridge.")});
  const board=s.conversations.trade_square_notice_53_49;
  board.lines.push("Cart routes · Main bridge south. Stores east. Old Wayroad north, out of service.");
  board.set=flags("board");
  resident(g,"Maeve",
    {when:{...accessRequirements,t5_p4_access:false},...done("access",
      "Heavy empties. A false return. A quick-release hitch. And no toll entry.",
      jack("He took the old road. And someone’s gone to a lot of trouble to hide it."),
      "Take my pass for the north road. Find my brother.")},
    {when:{t5_p4_case:true,t5_p4_met:false},...done("met","He's a miserable, argumentative bastard who still owes me eleven pence.",
      jack("Friend of yours?"),"My brother.","Ask Lorenz by the scales and Ida at the quay. Check the road board in the square.")},
    {when:{...flags("case","lorenz","ida","board"),t5_p4_carter:false},lines:[{text:"Heavy cart going north, no toll. Where did he go?",choices:[
      retry("He crossed the main bridge."),retry("He returned to the warehouse."),
      choice("He took the old road.",["The Wayroad? That bridge hasn't carried a loaded cart in years.",jack("Somebody might want to tell the cart.")],flags("carter"))]}]},
    {when:{t5_p4_case:true,t5_p4_carter:false},lines:["Lorenz, Ida, and the Market Square board. Then tell me where he went."]});

  h.mechanisms=true;
  h.blocks=[{id:"t5_p4_roll",x:7,y:10,dx:1,dy:0,steps:2}];
  furnish(h,["shop-iron-floor-plate",7,10]);
  h.props.push({id:"rock-small-a",art:"brewery-lever",x:5,y:10,mechanismFlag:"t5_p4_lever"});
  h.interactables.push({id:"catch",x:5,y:10,w:1,d:1,prompt:"release platform lever",
    device:{when:{t5_p4_roll:2},flag:"t5_p4_lever",lockedMessage:"Push the cask to the far end of the rail.",message:"Platform loose. Look behind the sacks."}});
  inspect(h,"marks",7,5.7,"inspect floor grooves",ready(["lever"],done("marks","Fresh grooves run east from behind the sacks to the packing chest.")),
    {lines:["The loading boards are jammed tight."]});
  inspect(h,"rope",17,10,"inspect packing chest",ready(["marks"],done("rope","A cut rope. A loop that slips free with one pull.")),
    {lines:["Packing scraps. What am I looking for?"]});
  resident(h,"Niamh",
    {when:{...flags("case","rope"),t5_p4_store_intro:true,t5_p4_warehouse:false},...done("warehouse",
      jack("I've seen a load tied like this before."),"Where?",jack("Behind a pub. A very long way from here."))},
    {when:{t5_p4_case:true,t5_p4_store_intro:false},...done("store_intro",
      "I've three missing barrels, two broken shelves and a manager who thinks the problem is my attitude.",
      jack("How's your attitude?"),"Deteriorating.","Help me shift that rolling cask, then try the platform lever.")});

  resident(p,"Edda",
    {when:{t5_p4_trunk:true,t5_p4_passenger:false},...done("passenger","Mother packed those the night before.",jack("Before what?"),
      "They were going to see where her mother came from.",jack("Ireland?"),"That's what she called it. I used to think she'd made it up.",
      "Is it lovely?",jack("Aye. It is."))},
    {when:{t5_p4_ticket:false},lines:[{text:"Our trunk’s still at the Old Coach House. Would you ask Dieter for it?",choices:[
      choice("What am I looking for?",["Ticket 62. Mother mended the strap with blue thread."],flags("ticket")),choice("Another time.")]}]});
  if(saved.t5_p4_trunk) furnish(p,["cottage-storage-chest",8,10]);
  resident(k,"Dieter",{when:{t5_p4_ticket:true,t5_p4_trunk:false},lines:["Three labels, two old numbers. Check the repairs as well."]});
  inspect(k,"luggage",17,5,"inspect luggage",
    ready(["trunk"],{lines:["Collected for Porter’s Rest."]}),
    ready(["ticket"],{lines:[{text:"Which trunk was Edda’s?",choices:[
      retry("62 · Brass studs"),choice("62 · Blue stitching",["Neatly folded clothes. Two unused passenger tickets.",jack("I’ll take it to Edda.")],flags("trunk")),
      retry("26 · Blue stitching")]}]}),{lines:["Unclaimed luggage. Ask at Porter’s Rest."]});
}

export function refreshParty(state,story) {
  const present=state.room.cast.filter(n=>!story.get(n.id==="pants"?"t5_p4_farty_away":"t5_p4_melvin_away"));
  const changes={};
  for(const n of state.room.cast) if(!!story.get(n.joinedWhen)!==present.includes(n)) changes[n.joinedWhen]=present.includes(n);
  if(Object.keys(changes).length) story.apply(changes);
  state.party=(state.party||[]).filter(c=>present.some(n=>n.id===c.id));
  syncParty(state,story);
}

const jobNames=["A Little Overweight","The Wrong Way Round","One Carter Short","An Empty Warehouse"];
// A step is shared by the pin and journal. Never overwrite an unrelated pin.
export function investigation(story) {
  const has=id=>story.get("t5_p4_"+id);
  const todo=(title,trackingId,room,text,x=12,y=9)=>({title,trackingId,room:"trade_"+room,text,x,y,objective:trackingId!==5});
  const leads=[];
  const finished=[];
  const main=(...args)=>leads.push(todo("A Weighty Discrepancy",0,...args));
  let text="Farty’s been summoned over Granny’s collection house. Melvin wants to check his employment records.";
  if(!has("case")) main("beer","Meet Greta at the Beer Guild on Brewers’ Row.");
  else {
    text="The hearing may cost Farty his livelihood. Find out what happened to lot 17 and its missing carter.";
    const steps=[
      !has("standard")?["weights","Inspect the standard cask at the Weighhouse.",8,5.8]:
      !has("tally")?["weights","Read the tally on the Weighhouse table.",12,6]:
      !has("level")?["weights","Match the tally with the rail loads. Push again to unload.",6,12]:["weights","Show Nora the balance."],
      !has("release")?["records","Read the release on the Freight Office’s left shelf.",6,5]:
      !has("dispatch")?["records","Read dispatch at the desk.",17,8]:
      !has("return")?["records","Read the return on the right shelf.",18,5]:["records","Tell Fritz which time conflicts."],
      !has("met")?["guild","Meet Maeve at Carters’ Hall."]:
      !has("lorenz")?["square","Ask Lorenz by the public scales.",51,43]:
      !has("ida")?["toll","Ask Ida at the Quay Office."]:
      !has("board")?["square","Compare the routes on the Market Square board.",53,49]:["guild","Reconstruct the route with Maeve."],
      !has("store_intro")?["warehouse","Ask Niamh about the Warehouse."]:
      has("roll")!==2?["warehouse","Push the rolling cask clear of the platform.",7+Number(has("roll")),10]:
      !has("lever")?["warehouse","Release the platform lever.",5,10]:
      !has("marks")?["warehouse","Look behind the sacks.",7,5.7]:
      !has("rope")?["warehouse","Examine the packing chest.",17,10]:["warehouse","Show Niamh the rope."]
    ];
    cases.forEach((id,i)=>{
      if(has(id)) finished.push(jobNames[i]+" · "+["28 lb undeclared","Return predates dispatch","No bridge toll","Quick-release hitch"][i]);
      else leads.push(todo(jobNames[i],i+1,...steps[i]));
    });
    if(!leads.length) {
      if(has("access")) text="Maeve issued the north road pass. Town pilot complete. The Wayroad is awaiting integration.";
      else main("guild","Present all four findings to Maeve at Carters’ Hall.");
    }
  }
  if(has("ticket")&&!has("passenger")) leads.push(has("trunk")?
    todo("The Last Passenger",5,"porter","Return the trunk to Edda at Porter’s Rest."):
    todo("The Last Passenger",5,"coach","Compare the luggage labels at the Old Coach House. Ticket 62, blue stitching.",17,5));
  if(has("passenger")) finished.push("The Last Passenger · Edda has the family trunk.");
  const pin=story.get("tracked_side");
  const active=leads.some(q=>q.trackingId===pin)?pin:pin===-1?-1:leads[0]?.trackingId;
  return {test:true,title:"A Weighty Discrepancy",text,finished,questPicker:{choices:leads,active}};
}

export function guide(world,room,story) {
  let version=-1,cue;
  return ()=>{
    if(version===story.version)return cue;
    version=story.version;
    const {choices,active}=investigation(story).questPicker;
    const job=choices.find(q=>q.trackingId===active);
    if(!job)return cue=null;
    const local=job.room===room.id;
    const target=local?job:room.tradePlaza?world[job.room].cottage:room.exits[0];
    return cue={x:target.x,y:target.y,label:local?job.text:room.tradePlaza?world[job.room].name:"Return to town",
      stage:(active===5?"side:":"job:")+active+job.text};
  };
}
export function marker(npc,story) {
  const name=npc.name.split(" ·")[0], has=id=>story.get("t5_p4_"+id);
  if(name==="Edda"&&(!has("ticket")||has("trunk")&&!has("passenger"))||
     name==="Dieter"&&has("ticket")&&!has("trunk"))return "side";
  if(!has("case"))return name==="Greta"?"main":null;
  const needed={Nora:!has("weight"),Fritz:!has("records"),Niamh:!has("warehouse"),Lorenz:!has("lorenz"),Ida:!has("ida"),
    Maeve:!has("carter")||story.matches(accessRequirements)&&!has("access")};
  return needed[name]?"main":null;
}
