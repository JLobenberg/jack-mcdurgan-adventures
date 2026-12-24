import { counters } from "../../sim/market.js";
// Standalone development registry. No portals or flags in the story world.
import { playlists } from "../music.js";
import { furnishedRoom, recessedWindow } from "../test5/cottages.js";

const jack = text => ({speaker:"Jack",text});
const premises = [
  {key:"beer",name:"Beer Guild",x:27,y:17,role:"Greta · Cellar brewer",sheet:"market-woman",
    lines:["Try our Märzen. Brewed in March, kept cold all summer. First glass goes to the guest.",
      jack("In Ireland we give the guest the better beer. Irish beer."),"Then bring a cask. We’ll taste them blind. You can keep your eyes open."],
    record:"Cellar slate · Turn the ice. Rinse each glass cold. Leave room for two fingers of foam.",
    items:[["brewery-hearth",5,5.3],["brewery-barrel",17,6],["brewery-barrel",18.6,6],["cottage-recipe-table",7,10]]},
  {key:"weights",name:"Weighhouse",x:56,y:30,role:"Nora · Weigh clerk",sheet:"elder-woman",
    lines:["Watch the beam. Thirty pounds with the sack. Two for the sacking.",{text:"What goes in the public book?",choices:[
      {text:"Twenty-eight.",lines:["Right. Now call it loud enough for the carter to hear."]},
      {text:"Thirty.",lines:["Only if you’re planning to grind the sack into flour."]}]}],
    record:"Public tally · Rye, 28 lb. Sack returned. Both parties saw the beam settle.",
    items:[["home-bookcase",6,5],["shop-workbench",17,9],["cottage-sacks-basket",6,10],["cottage-storage-chest",18,5]]},
  {key:"spirits",name:"Spirits Guild",x:80,y:17,role:"Klaus · Cask keeper",sheet:"tradesman",
    lines:["Smell the pear? Same orchard, two casks. The older one smells of baked fruit.",
      "Write the grower and the filling date on both ends. A barrel rolls, a label falls off."],
    record:"Cooper’s book · Pear spirit. Two fills a year apart. Keep a sample of each.",
    items:[["home-bookcase",17,5],["brewery-barrel",5,6],["brewery-barrel",6.5,6],["brewery-barrel",8,6],["home-side-table",18,10]]},
  {key:"provisions",name:"General Goods",x:41,y:39,role:"Bríd · Grocer",sheet:"elder-woman",
    lines:["Provisions at the bench. If you’re taking the hill road, take water twice."],
    items:[["cottage-kitchen-dresser",5,5],["cottage-sacks-basket",8,6],["cottage-storage-chest",18,6]]},
  {key:"fittings",name:"Fittings",x:71,y:39,role:"Otto · Tinker",sheet:"tradesman",
    lines:["Band for a cask, tap for a barrel, stitching for your pack. Try the bench."],
    items:[["shop-tool-rack",6,3.8],["shop-damaged-brewing-pipe",6,6],["shop-cellar-pump-sketch",17,3.8],["shop-workbench",18,7]]},
  {key:"pub",name:"Taproom",x:46,y:55,role:"Lotte · Innkeeper",sheet:"market-woman",
    lines:["When the weighhouse shuts, the shouting moves here. At least here it’s set to music."],
    items:[["brewery-hearth",5,5.4],["brewery-barrel",17,6],["cottage-recipe-table",18,10],["cottage-wooden-chair",18,11.5]]},
  {key:"malt",name:"Brew Supplies",x:32,y:29,role:"Seán · Hop factor",sheet:"tradesman",
    lines:["Rub a cone between your palms. If it smells of hay, I’ll take the whole sack back."],
    items:[["cottage-sacks-basket",5,6],["cottage-sacks-basket",7,6],["brewery-barrel",16,6],["cottage-kitchen-dresser",19,5]]},
  {key:"lane",name:"Loom Lane",x:16,y:41,role:"Elsa · Weaver",sheet:"elder-woman",
    lines:["I weave a blue thread through every flour sack. When one turns up as a pillowcase, I know."],
    items:[["cottage-bed-teal",6,7],["home-knot-rug",12,10],["home-theatrical-chair",17,9],["home-bookcase",17,5]]},
  {key:"court",name:"Coopers’ Court",x:40,y:67,role:"Róisín · Cooper",sheet:"market-woman",
    lines:["We leave a saucer of milk by the staves for the kobold. Never seen him.", "The cat’s put on a fair bit of weight, mind."],
    items:[["cottage-bed-teal",18,7],["brewery-barrel",5,7],["home-side-table",8,9],["home-copper-kettle",8,8.25,9],["brewery-hearth",7,5.2]]}
];

const facades = {beer:"beer-guild",weights:"weighhouse",spirits:"spirits-guild",
  provisions:"general-goods",fittings:"fittings",pub:"taproom",malt:"brew-supplies",
  lane:"loom-house",court:"cooper-house"};
const elder="elder-woman", trader="tradesman", seller="market-woman";
const barrels="brewery-barrel", fire="brewery-hearth", books="home-bookcase", bed="cottage-bed-teal",
  chest="cottage-storage-chest", bench="shop-workbench", sacks="cottage-sacks-basket",
  rug="home-knot-rug", chair="cottage-wooden-chair", table="cottage-recipe-table";
function house(key,name,x,y,front,role,sheet,line,items,record) {
  premises.push({key,name,x,y,front,role,sheet,lines:[line],items,record});
}
// Brewers’ Row and Guild Walk
house("kiln","Malt Kiln",17,29,"brew-supplies","Finn · Kilner",trader,
  "Try a grain. If it crunches like toast, the malt’s ready. If it crunches like gravel, that’s the yard.",
  [[fire,5,6],[fire,18,6],[sacks,17,10],[sacks,19,10]]);
house("yeast","Barm House",41,17,"cooper-house","Hilda · Brewer",elder,
  "I lend the baker yeast in a little brown pot. Comes home under a warm loaf.",
  [[barrels,6,6],[barrels,8,6],[table,17,8],[chair,17,9.5],[bed,5,11]]);
house("archive","Town Archive",68,29,"loom-house","Anselm · Archivist",trader,
  "We keep the old street names in the margin. Otherwise half the town would have been born nowhere.",
  [[books,5,5],[books,7,5],[books,17,5],[books,19,5],[chest,17,10]],
  "Street index · Loom Lane. See also Weavers’ Quarter. For the old toll books ask at the bridge.");
house("guild","Carters’ Hall",93,29,"fittings","Maeve · Carter",seller,
  "First cart over the bridge checks the stones. Last cart lights the lamp. Same poor devil most days.",
  [[bench,6,6],["shop-tool-rack",6,3.9],[table,17,9],[chair,17,10.6]],
  "Chalk rota · Empty carts wait on the east side. Give the flour wagons room.");
house("coach","Old Coach House",56,15,"taproom","Dieter · Ostler",trader,
  "Ireland? Aye, and after that shall I hitch up the moon? You’ve been reading fairy tales.",
  [[sacks,5,6],[sacks,7,6],[chest,17,5],[bed,18,11],[rug,12,11]]);
// Loom Lane
house("cloth","Canvas Works",29,41,"general-goods","Una · Tailor",seller,
  "Double seams down the sides. The cellar lads carry more on their aprons than most folk carry in a sack.",
  [[rug,12,11],[chest,5,6],[chest,7,6],[bench,18,8]]);
house("dyer","Dyer’s House",10,55,"cooper-house","Klara · Dyer",elder,
  "See the red thread round the door latch? It means don’t come in wearing white.",
  [[bed,6,7],[barrels,18,6],[barrels,16,6],[fire,5,11],[rug,17,10]]);
house("mender","Mender’s Loft",24,55,"loom-house","Oisín · Mender",trader,
  "I patch the awnings at dawn. By breakfast I can tell which stall sells hot pies by the smell of the cloth.",
  [[bed,18,7],[rug,12,11],[table,6,8],[chair,6,9.6],[books,5,5]]);
house("bakery","Bakehouse",35,55,"general-goods","Agnes · Baker",seller,
  "Little twists for market day. A carter can eat one with a finger still through the reins.",
  [[fire,5,6],[sacks,8,6],[table,18,8],[sacks,17,11]]);
// Freight Exchange
house("records","Freight Office",85,41,"loom-house","Fritz · Clerk",trader,
  "I read the weight back to the driver. He reads me the destination. Between us we catch most of the blots.",
  [[books,6,5],[bench,17,8],[chair,17,9.5],[books,18,5]],
  "Dispatch book · Three bolts of canvas for the coach house. Collect the patched awnings on return.");
house("warehouse","Warehouse",99,41,"brew-supplies","Niamh · Porter",seller,
  "We stack grain on boards. A dry floor today says nothing about tomorrow’s river.",
  [[sacks,5,7],[sacks,7,7],[sacks,9,7],[chest,17,10],[barrels,18,6],[barrels,16,6]]);
house("scales","Scale Repair",85,55,"fittings","Gert · Mechanic",trader,
  "A good beam swings freely. Even a bit of string caught at the pivot can cost a baker his breakfast.",
  [[bench,6,8],["shop-tool-rack",6,3.9],["shop-damaged-brewing-pipe",18,7],[chest,17,11]]);
house("porter","Porter’s Rest",99,55,"cooper-house","Edda · Porter",elder,
  "My father counted carts to get to sleep. Trouble was, he’d wake up to count them back.",
  [[bed,6,7],[bed,18,7],[rug,12,10],[table,17,11],[chair,15,11]]);
// Coopers’ Court and quay
house("cellar","Bridge Cellar",68,67,"taproom","Conor · Cellarman",trader,
  "Stout for the walk. Water for the morning. Trust me, you’ll be glad you bought both.",
  [[barrels,5,6],[barrels,7,6],[barrels,9,6],[fire,18,6],[table,18,11]]);
house("toll","Quay Office",92,67,"loom-house","Ida · Toll keeper",elder,
  "The river gave us a new high-water mark last spring. I had to stand on the desk to draw it.",
  [[books,6,5],[bench,18,9],[chest,6,10],[chair,18,10.5]],
  "Bridge book · Before sunrise, one bell for a laden wagon, two for a loose horse.");

export function buildTown(characters) {
  const rows = Array.from({length:88},()=>Array(112).fill("g"));
  function pave(x,y,w,h,tile="s") {
    for (let i=y;i<y+h;i++) rows[i].fill(tile,x,x+w);
  }
  for(const y of [17,29,41,55,67,73]) pave(y===17?14:6,y,y===17?82:100,3,"p");
  for(const x of [12,21,36,48,62,74,89,103]) pave(x,11,3,65,"p");
  pave(53,8,6,80);
  pave(38,30,36,26);
  pave(77,39,26,6,"d");
  pave(80,54,23,5,"d");
  pave(6,73,100,4);
  for(const {x,y} of premises) pave(x-2,y,4,3);
  const square = {id:"trade_square",name:"Trade Town",bounds:{minX:0,minY:0,maxX:112,maxY:88},
    tradePlaza:true,playerStart:{x:56,y:46},musicPlaylist:playlists.valley,quiet:true,
    terrain:{legend:{g:"grass",d:"dirt",p:"path",s:"stone"}, rows:rows.map(r=>r.join(""))},
    enemies:[],props:[],obstacles:[],barriers:[],standing:[],signs:[],gates:[],triggers:[],targets:[],
    npcs:[],interactables:[],conversations:{},exits:[]};
  const world = {[square.id]:square};
  function person(room,name,sheet,x,y,lines) {
    const character="villager-"+sheet, id=room.id+"_"+sheet+"_"+x;
    characters[character]="./assets/cottages/"+character+".png";
    room.npcs.push({id,name,character,x,y,facing:"south",dialogue:id});
    room.conversations[id]={lines};
  }
  function record(room,name,x,y,text) {
    const id=room.id+"_notice_"+x+"_"+y;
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
    const id="trade_"+key, front=site.front??facades[key];
    const home=["loom-house","cooper-house","taproom"].includes(front);
    const shop=Object.hasOwn(counters,key);
    const [w,h]=key==="weights"?[6,7]:[4,5];
    place("trade-town/buildings/trade-"+front,x,y,[16*w,16*h],w,h);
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
    if(key==="weights") Object.assign(room.cottage.standing.find(i=>i.id===bench),
      {url:"./assets/trade-town/props/trade-weighhouse-counter.png",size:[64,56]});
    if(key==="bakery") room.cottage.standing.push({id:"bread",url:"./assets/trade-town/props/trade-bread-display.png",size:[32,16],x:8,y:9.2,order:10});
    person(room,role,sheet,12,9,lines);
    if(shop) room.signs=[{x:8,y:10,name:"Trade"}];
    if(note) record(room,"ledger",12,6,note);
    if(shop) room.interactables.push({id:"counter",x:8,y:10,w:3.75,d:1.5,prompt:"trade · "+name,device:{market:key}});
  }
  const kit="trade-town/props/trade-";
  function board(x,y,name,text) {
    place(kit+"market-board",x,y,[16,24],.8,.5);
    record(square,name,x,y,text);
    square.signs.push({x,y,name});
  }
  board(56,44,"Market Square","North · Public scales. Northwest · Brewers’ Row. Northeast · Guild Walk. West · Weavers. East · Freight. South · Coopers and bridge.");
  board(27,30,"Brewers’ Row","North for the Beer Guild. East past the barm house for coaches. West for kiln malt.");
  board(80,30,"Guild Walk","North for spirits. West for the archive. East for the carters.");
  board(21,47,"Weavers’ Quarter","Canvas and looms to the north. Repairs, dyes and hot bread to the south.");
  board(92,47,"Freight Exchange","North for dispatch and stores. Southwest for beam repairs. Weigh goods in the square first.");
  board(48,69,"Coopers’ Court","Casks to the west. Bridge Cellar to the east. Take the quay for tolls.");
  board(52,76,"River Quay","Cross south for the approach road. This town trial ends at the far bank.");
  // Open-air counters use the same stock, prices and sell rules as their shops.
  for(const [y,left,right] of [[36,"kiln","provisions"],[44,"fittings","bakery"],[52,"cloth","pub"]]) {
    place(kit+"market-stall-green",50,y,[64,48],3.75,1.5);
    if(y===44) place("cottages/shop-rejected-fittings",50,y-.8,[32,16]);
    else place(y===36?"cottages/cottage-sacks-basket":"cottages/cottage-storage-chest",50,y-.55,[32,24]);
    square.standing.at(-1).order=y;
    place(kit+"market-stall-rust-stocked",62,y,[48,48],2.8,.85);
    place(batch+"props/brewery-barrel-a",47,y,[24,32],1.3,.8);
    place("cottages/cottage-sacks-basket",65,y,[32,24],1.7,1);
    for(const [key,x,w,d] of [[left,50,3.75,1.5],[right,62,2.8,.85]])
      square.interactables.push({id:"stall_"+key,x,y,w,d,prompt:"trade · "+counters[key].name,device:{market:key}});
  }
  place(batch+"props/brewery-copper-vat-a",22,17,[48,48],2.5,1.3);
  place(batch+"props/brewery-bottle-rack-a",85,17,[48,48],2.6,1);
  for(const [type,x,y] of [["beer",30,17],["spirits",77,17],["weighhouse",52,30]])
    place(kit+"sign-"+type,x,y,[16,32],.8,.5);
  for(const [x,y] of [[17,17],[36,29],[43,28],[42,55],[45,67],[64,67],[72,67],[33,74],[69,75],[15,60],[98,74]])
    place(kit+"cask-cradle",x,y,[32,24],1.8,.9);
  for(const [x,y] of [[81,41],[95,41],[103,41],[81,55],[94,55],[97,67],[86,75],[25,75],[61,15],[36,41],[30,55],[77,68]]) {
    place(kit+"crate-stack",x,y,[32,32],1.75,1);
    place(kit+"cargo-crate",x+1.7,y,[24,24],1.3,.9);
  }
  person(square,"Lorenz · Carter",trader,81,44,["I take the west lane with a full cart. Fewer cobbles. Fewer bruises on the pears."]);
  person(square,"Máire · Bread seller",seller,64,45,["The first loaf goes to the carter. If he gets here at noon, we call it lunch."]);
  person(square,"Ute · Spinner",elder,19,43,["Hear the loom? When it stops for tea the whole lane comes round."]);
  person(square,"Ernst · Boatman",trader,61,75,["The stone bridge cost me half my fares. Now I row folk out to see it."]);
  for(const x of [4,10,17,26,35,44,50,63,72,79,88,96,107]) {
    for(const y of [6,86]) square.props.push({id:"tree-oak-a",x,y});
    for(const y of [22,48,62,72]) {
      if(y===48 && x>=38 && x<=74) continue;
      square.props.push({id:y===72?"bush-flowering-a":"tree-oak-a",x,y});
      square.props.push({id:"bush-flowering-a",x:x+1.7,y:y-.5});
    }
  }
  for(const y of [12,19,28,35,42,55,68,75])
    for(const x of [3,109]) square.props.push({id:"tree-oak-a",x,y});
  // The six-tile stone road is the only crossing.
  square.barriers.push({x:26.5,y:80,w:53,h:6},{x:85.5,y:80,w:53,h:6});
  return world;
}

// The original 42×36 square used a different street grid. Return loose stacks to
// the open central aisle before restoreState builds pickups, even for indoor saves.
export function restoreTownLayout(room,story,loaded) {
  if (story.get("trade_layout2")) return;
  if (loaded && room.id==="trade_square") Object.assign(loaded.player,room.playerStart);
  let i=0;
  for (const stack of loaded?.ground ?? []) {
    if (stack.room!=="trade_square") continue;
    stack.x=53+i%7;
    stack.y=48+Math.floor(i/7);
    i++;
  }
  story.apply({trade_layout2:true});
}
