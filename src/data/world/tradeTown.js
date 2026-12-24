// Standalone development registry. No portals or flags in the story world.
import { playlists } from "../music.js";
import { furnishedRoom, recessedWindow } from "../test5/cottages.js";

const jack = text => ({speaker:"Jack",text});
const premises = [
  {key:"beer",name:"Beer Guild",x:9,y:9, role:"Cellar brewer",sheet:"market-woman",
    lines:["Try our Märzen. Brewed in March, kept cold all summer. First glass goes to the guest.",
      jack("In Ireland we give the guest the better beer. Irish beer."),"Then bring a cask. We’ll taste them blind. You can keep your eyes open."],
    record:"Cellar slate · Turn the ice. Rinse each glass cold. Leave room for two fingers of foam.",
    items:[["brewery-hearth",5,5.3],["brewery-barrel",17,6],["brewery-barrel",18.6,6],["cottage-recipe-table",7,10]]},
  {key:"weights",name:"Weighhouse",x:21,y:9, role:"Weigh clerk",sheet:"elder-woman",
    lines:["Watch the beam. Thirty pounds with the sack. Two for the sacking.",{text:"What goes in the public book?",choices:[
      {text:"Twenty-eight.",lines:["Right. Now call it loud enough for the carter to hear."]},
      {text:"Thirty.",lines:["Only if you’re planning to grind the sack into flour."]}]}],
    record:"Public tally · Rye, 28 lb. Sack returned. Both parties saw the beam settle.",
    items:[["home-bookcase",6,5],["shop-workbench",17,9],["cottage-sacks-basket",6,10],["cottage-storage-chest",18,5]]},
  {key:"spirits",name:"Spirits Guild",x:33,y:9,role:"Cask keeper",sheet:"tradesman",
    lines:["Smell the pear? Same orchard, two casks. The older one smells of baked fruit.",
      "Write the grower and the filling date on both ends. A barrel rolls, a label falls off."],
    record:"Cooper’s book · Pear spirit. Two fills a year apart. Keep a sample of each.",
    items:[["home-bookcase",17,5],["brewery-barrel",5,6],["brewery-barrel",6.5,6],["brewery-barrel",8,6],["home-side-table",18,10]]},
  {key:"provisions",name:"General Goods",x:6,y:20,role:"Grocer",sheet:"elder-woman",
    lines:["Provisions at the bench. If you’re taking the hill road, take water twice."],
    items:[["cottage-kitchen-dresser",5,5],["cottage-sacks-basket",8,6],["cottage-storage-chest",18,6]]},
  {key:"fittings",name:"Fittings",x:36,y:20,role:"Tinker",sheet:"tradesman",
    lines:["Band for a cask, tap for a barrel, stitching for your pack. Try the bench."],
    items:[["shop-tool-rack",6,3.8],["shop-damaged-brewing-pipe",6,6],["shop-cellar-pump-sketch",17,3.8],["shop-workbench",18,7]]},
  {key:"pub",name:"Taproom",x:15,y:30,role:"Innkeeper",sheet:"market-woman",
    lines:["When the weighhouse shuts, the shouting moves here. At least here it’s set to music."],
    items:[["brewery-hearth",5,5.4],["brewery-barrel",17,6],["cottage-recipe-table",18,10],["cottage-wooden-chair",18,11.5]]},
  {key:"malt",name:"Brew Supplies",x:27,y:30,role:"Hop factor",sheet:"tradesman",
    lines:["Rub a cone between your palms. If it smells of hay, I’ll take the whole sack back."],
    items:[["cottage-sacks-basket",5,6],["cottage-sacks-basket",7,6],["brewery-barrel",16,6],["cottage-kitchen-dresser",19,5]]},
  {key:"lane",name:"Loom Lane",x:5,y:30,role:"Weaver",sheet:"elder-woman",
    lines:["I weave a blue thread through every flour sack. When one turns up as a pillowcase, I know."],
    items:[["cottage-bed-teal",6,7],["home-knot-rug",12,10],["home-theatrical-chair",17,9],["home-bookcase",17,5]]},
  {key:"court",name:"Coopers’ Court",x:37,y:30,role:"Cooper",sheet:"market-woman",
    lines:["We leave a saucer of milk by the staves for the kobold. Never seen him.", "The cat’s put on a fair bit of weight, mind."],
    items:[["cottage-bed-teal",18,7],["brewery-barrel",5,7],["home-side-table",8,9],["home-copper-kettle",8,8.25,9],["brewery-hearth",7,5.2]]}
];

export function buildTown(characters) {
  const rows = Array.from({length:36},()=>Array(42).fill("g"));
  function pave(x,y,w,h,tile="s") {
    for (let i=y;i<y+h;i++) rows[i].fill(tile,x,x+w);
  }
  // Two side streets meet the guild walk and the residential lane.
  pave(4,10,34,3); pave(4,31,34,2,"p");
  for(const x of [10,30]) pave(x,10,2,22,"p");
  pave(13,14,16,10,"d"); pave(14,15,14,8);
  pave(20,9,2,26); pave(4,20,34,2);
  const square = {id:"trade_square",name:"Trade Town",bounds:{minX:0,minY:0,maxX:42,maxY:36},
    playerStart:{x:21,y:21},musicPlaylist:playlists.valley,quiet:true,
    terrain:{legend:{g:"grass",d:"dirt",p:"path",s:"stone"}, rows:rows.map(r=>r.join(""))},
    enemies:[],props:[],obstacles:[],barriers:[],standing:[],signs:[],gates:[],triggers:[],targets:[],
    npcs:[],interactables:[],conversations:{},exits:[]};
  const world = {[square.id]:square};
  function person(room,name,sheet,x,y,lines) {
    const character="villager-"+sheet, id=room.id+"_"+sheet;
    characters[character]="./assets/cottages/"+character+".png";
    room.npcs.push({id,name,character,x,y,facing:"south",dialogue:id});
    room.conversations[id]={lines};
  }
  function record(room,name,x,y,text) {
    const id=room.id+"_notice";
    room.interactables.push({id,name,x,y,w:1.2,d:.7,prompt:"read "+name,dialogue:id});
    room.conversations[id]={lines:[text]};
  }
  function place(file,x,y,size,w,h) {
    square.standing.push({id:file,url:"./assets/"+file+".png",x,y,size});
    if(w) square.barriers.push({x,y:y-h/2,w,h});
  }
  const batch="art-staging/environmental-batch-5/";
  for(const site of premises) {
    const {key,name,x,y,role,sheet,lines,record:note}=site;
    const id="trade_"+key, home=["lane","court"].includes(key);
    const shop=["provisions","fittings","pub","malt"].includes(key);
    if(key==="weights") place(batch+"buildings/brewery-front-a",x,y,[96,112],6,7);
    else if(home || key==="pub") place("art-staging/valley-batches-1-2/props/irish-cottage",x,y,[64,80],4,5);
    else place(batch+"buildings/cottage-thatch-a",x,y,[64,80],4,5);
    square.signs.push({x,y:y-1,name});
    square.interactables.push({id,x,y:y+.45,w:1.6,d:.7,door:{room:id,x:12,y:12.5},dialogue:id,prompt:"enter "+name});
    const items=[...site.items,[recessedWindow,12,3.9]];
    if(shop) {
      items.push(["shop-workbench",8,10]);
      if(key==="fittings") items.push(["shop-rejected-fittings",8,9,10]);
      if(key==="pub") items.push(["home-copper-kettle",8,9,10]);
    }
    if(note) items.push(["cottage-recipe-table",12,6]);
    const room=world[id]=furnishedRoom({id,name,parent:square.id,x,y,style:home||key==="pub"?"home":"shop",items},playlists.valley);
    person(room,role,sheet,12,9,lines);
    if(shop) room.signs=[{x:8,y:10,name:"Trade"}];
    if(note) record(room,"ledger",12,6,note);
    if(shop) room.interactables.push({id:"counter",x:8,y:10,w:3.75,d:1.5,prompt:"trade · "+name,device:{market:key}});
  }
  for(const x of [16,26]) {
    if(x===16) place("cottages/shop-workbench",x,18,[64,32],3.75,1.5);
    else place("props/pie-table",x,18,[48,32],2.8,.85);
    place(batch+"props/brewery-barrel-a",x-2.8,18,[24,32],1.3,.8);
    place("cottages/cottage-sacks-basket",x+2.8,18,[32,24],1.7,1);
  }
  place("cottages/shop-rejected-fittings",16,17.2,[32,16]);
  square.standing.at(-1).order=18;
  place(batch+"props/brewery-copper-vat-a",6,9,[48,48],2.5,1.3);
  place(batch+"props/brewery-bottle-rack-a",36,9,[48,48],2.6,1);
  place("cottages/cottage-sacks-basket",17,9,[32,24],1.7,1);
  place("cottages/cottage-sacks-basket",25,9,[32,24],1.7,1);
  place("props/sign-a",21,18,[16,24],.8,.5);
  record(square,"market board",21,18,"North · Weighhouse between the guilds. West · Goods. East · Fittings. South · Taproom and hops.");
  person(square,"Carter","tradesman",14,15,["I take the west lane with a full cart. Fewer cobbles. Fewer bruises on the pears."]);
  person(square,"Bread seller","market-woman",28,15,["The first loaf goes to the carter. If he gets here at noon, we call it lunch."]);
  person(square,"Mender","elder-woman",8,32,["Hear the loom? When it stops for tea the whole lane comes round."]);
  for(const x of [2,13,29,40]) for(const y of [9,17,29]) {
    if(y===17 && (x===13||x===29)) continue;
    square.props.push({id:"tree-oak-a",x,y});
  }
  for(const x of [3,9,15,27,33,39]) square.props.push({id:"bush-flowering-a",x,y:35});
  return world;
}
