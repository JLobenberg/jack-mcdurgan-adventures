import { freightFloor } from "./freightFloor.js";

// Stage A. These are safe centre points, not portal zones. Nothing here
// connects to Adventure until the legacy continuation policy is in place.
export const cellarAnchors = {
  woods: [7, 61], hall: [41, 62], survey: [42, 79], pumps: [41, 41],
  stores: [17, 35], vats: [70, 62], settling: [68, 38], vault: [80, 17],
  dock: [94, 12], hoist: [80, 7]
};

function cellar() {
  const {r, plan, posts, fixture, device, gate, finish} = freightFloor(
    1, "Root Cellar V2", 104, 88, ...cellarAnchors.woods, [
      ["entry","Entrance Hall",28,52,56,71], ["office","Survey Office",32,73,53,86],
      ["stores","Bonded Stores",4,24,26,48], ["pumps","Pump House",30,24,56,48],
      ["vats","Vat Floor",60,51,100,81], ["settling","Settling Chamber",60,25,97,47],
      ["vault","Deep Vault",62,3,98,22]
    ], [
      ["entry","entry",[3,57,14,65],[12,59,20,63],[17,55,21,63],[18,55,30,59]],
      ["entry","office",[39,69,44,75]],
      ["entry","pumps",[37,46,42,54],[40,48,47,52],[44,46,48,52]],
      ["pumps","stores",[24,33,32,38]],
      ["entry","vats",[54,60,59,65],[56,62,63,67]],
      ["vats","settling",[83,45,88,54],[78,47,86,50],[77,48,81,53]],
      ["settling","pumps",[54,33,62,37]],
      ["settling","vault",[77,20,83,27]],
      ["vault","vault",[96,10,102,15]]
    ]);
  r.id = "dev_root_cellar_v2";
  r.dungeon = {id:r.id, style:"cellar"};
  r.hint = "Survey Office south of the hall. East through the vats leads to the Settling Chamber. The Woods, Dock and hoist are sealed.";
  r.hints = [["rc2_return","The Settling Chamber now connects to the pumps. The Deep Vault lies north."]];
  plan.title = r.name;
  plan.compactLabels = true;
  plan.survey = "rc2_survey";
  plan.finishes = {entry:3, office:1, stores:1, pumps:0, settling:3, vault:0};
  for (const area of [...plan.chambers,...plan.passages]) area.visit = "rc2_"+area.visit;
  const [x,y] = cellarAnchors.settling;
  plan.checkpoint = {flag:"rc2_seen_settling", x, y};

  // The barred western return can only be released from the settling side.
  gate("rc2_shutter",58,35,1,4,"rc2_return");
  plan.reinforcedBars = true;
  device("rc2_return",63,32,"lever","unbar the pump passage",
    {message:"The bar lifts. The Pump House is open to the west."});
  device(plan.survey,46,77,"desk","study the cellar survey",
    {message:"Cellar survey copied to the journal."});

  function solid(kind,x,y,w,h,extra) {
    fixture(kind,x,y,null,extra);
    r.barriers.push({kind:"fitting",x,y,w,h});
  }
  solid("lift",80,4,4,1.6);
  solid("bell",42,57,2,1);
  solid("wheel",43,32,6,3,{size:7});
  solid("wheel",34,40,3,2,{size:4});
  solid("wheel",90,34,3,2,{size:4});
  solid("books",36,76,2,1);
  solid("books",39,76,2,1);
  fixture("engraving",80,12);
  fixture("engraving",42,62);
  for (const [text,x,y] of [["WOODS · SEALED",4,61],["DOCK · SEALED",100,12],["HOIST · SEALED",80,5]])
    fixture("inscription",x,y,null,{label:text});
  posts("pillar",[10,59],[10,63],[32,61],[36,56],[48,56],[36,66],[48,66],
    [35,29],[51,29],[51,43],[10,35],[21,35],[65,55],[65,74],[93,74],
    [68,30],[86,30],[86,42],[69,9],[69,16],[91,9],[91,16],[75,6],[85,6]);
  posts("barrel",[8,29],[9,29],[10,29],[8,30],[9,30],[18,28],[19,28],
    [20,28],[21,28],[8,42],[9,42],[10,42],[19,43],[20,43],[21,43],
    [31,66],[32,66],[51,58],[52,58],[64,70],[65,70],[66,70],[91,61],[92,61]);
  posts("vat",[69,56],[74,56],[85,56],[90,56],[76,65],[81,65],[86,65],
    [70,73],[75,73],[86,73],[91,73],[72,34],[79,34],[72,39],[79,39]);
  // Root fans are decorative surface detail. Their bases are on stone
  // edges. The shafts and tanks above use separate solid footprints.
  plan.roots = [[6,57],[13,57],[22,55],[37,52],[50,52],[11,24],[17,24],
    [35,73],[52,78],[64,58],[75,51],[92,51],[70,25],[87,25],[73,3],[86,3],[95,8]];
  r.lights = [[5,59],[13,61],[21,57],[31,56],[41,55],[53,63],[39,69],[44,75],[49,82],
    [7,33],[15,26],[14,45],[24,37],[32,35],[40,26],[47,34],[49,45],
    [62,64],[70,53],[83,53],[96,64],[82,77],[67,75],[75,62],
    [65,34],[74,28],[83,43],[91,38],[79,21],[66,12],[76,6],[84,6],[95,12]];
  return finish(
    // Stepped corners, alternating buttresses and staggered service aisles.
    [28,52,34,55],[50,52,56,55],[28,68,36,71],[49,67,56,71],[28,61,31,64],
    [32,73,35,76],[49,73,53,78],[32,82,38,86],[48,84,53,86],[41,81,47,82],
    [4,24,9,28],[21,24,26,27],[4,45,12,48],[22,40,26,48],
    [13,24,15,32],[12,38,14,44],[17,38,22,40],[4,36,8,38],
    [30,24,37,27],[49,24,56,28],[30,44,36,48],[50,39,56,48],
    [37,31,38,37],[48,31,49,38],[40,36,46,37],[30,30,33,31],
    [60,51,68,54],[60,54,64,58],[94,51,100,59],[60,76,69,81],
    [92,76,100,81],[96,70,100,76],[71,59,77,60],[82,59,89,60],
    [68,65,72,67],[90,66,96,68],[73,69,84,70],[79,74,81,81],
    [60,25,67,30],[92,25,97,31],[60,41,66,47],[93,40,97,47],
    [70,31,82,32],[70,41,82,42],[75,33,76,40],[84,34,85,39],
    [62,3,70,8],[70,3,73,5],[90,3,98,8],[87,3,90,5],[62,17,68,22],
    [68,20,73,22],[88,20,98,22],[93,17,98,20],[62,10,65,15]
  );
}

const room = cellar();
export const rootCellarV2 = {id:"root-cellar-v2",label:room.name,start:room.id,rooms:[room]};
