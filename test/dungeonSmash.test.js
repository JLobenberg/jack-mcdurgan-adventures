import {roomForCombatProfile} from "../src/sim/combatProfile.js";
import test from "node:test";
import assert from "node:assert/strict";
import {dungeonSmash,smashCampaign} from "../src/data/world/dungeonSmash.js";
import {createState,createLoadout,step} from "../src/sim/index.js";
import {createStory} from "../src/story/story.js";
import {installMechanisms,tickMechanisms,useDevice} from "../src/sim/mechanisms.js";
import {walkable} from "./walkable.js";

test("Smash layouts reproduce by seed and vary their routes",()=>{
  assert.deepEqual(dungeonSmash(13),dungeonSmash(13));
  const routes=new Set(Array.from({length:1000},(_,i)=>
    dungeonSmash(i).plan.passages.map(p=>p.a+p.b).join(",")));
  assert.equal(routes.size,48);
});

test("Jack can beat the Warden with the Smash kit and both boilers running",()=>{
  const s=createState(roomForCombatProfile(dungeonSmash(320))), story=createStory(smashCampaign.initial);
  installMechanisms(s,story);
  story.apply({uw_hook:true,uw_wheel:true});
  const boss=s.enemies.find(e=>e.boss);
  Object.assign(s.player,{x:boss.x,y:boss.y+1.52,facing:{x:0,y:-1},loadout:createLoadout(3)});
  for(let i=0;i<3600 && boss.hp>0 && !s.player.defeated;i++){
    tickMechanisms(s,story);
    const block=boss.mode==="attack" && boss.t>18 && boss.t<48;
    const threat=s.hazards.some(h=>h.bolt && h.delay-h.t<32 && Math.hypot(h.x-s.player.x,h.y-s.player.y)<1.6);
    const dodge=threat && s.hazards.some(h=>h.delay-h.t<6);
    step(s,{attack:!block && !threat && i%2===0,block,dodge,moveY:dodge?-1:0},1/60);
  }
  tickMechanisms(s,story);
  assert.ok(!s.player.defeated,"remaining hp "+boss.hp);
  assert.ok(story.get("smash_win"));
});

test("Both wings are accessible before the gate and the Warden guards the prize",()=>{
  for(let seed=0;seed<100;seed++) {
    const room=dungeonSmash(seed);
    const state=createState(room), story=createStory(smashCampaign.initial);
    installMechanisms(state,story);
    function tick() {
      tickMechanisms(state,story);
      for(const g of state.gates) g.open=!!story.get(g.openWhen);
    }
    function use(id) {
      useDevice(state,story,state.interactables.find(t=>t.id===id));
      tick();
    }
    tick();
    const reach=walkable(state);
    for(const t of room.interactables.filter(t=>!t.hideWhen && !["smash_done","smash_apron"].includes(t.id)))
      assert.ok(reach(t.x,t.y+1),seed+" "+t.id);
    for(const e of room.enemies) if(e.id!=="smash_warden") assert.ok(reach(e.x,e.y),seed+" "+e.id);
    assert.ok(!reach(42,13));
    const cask=state.blocks[0], apron=room.interactables.find(t=>t.id==="smash_apron");
    assert.ok(!reach(apron.x,apron.y+.5));
    assert.ok(reach(room.gates.find(g=>g.id==="seam").x,77));
    use("seam");
    const reserve=walkable(state);
    assert.ok(reserve(apron.x,apron.y+.5));
    assert.ok(reserve(cask.x-cask.dx,cask.y));
    use("smash_apron");
    assert.ok(!story.get("smash_apron"));
    for(let i=0;i<4;i++) use("smash_cask");
    use("smash_apron");
    assert.ok(story.get("smash_apron"));
    const [a,b]=seed%2?["uw_hook","uw_wheel"]:["uw_wheel","uw_hook"];
    use(a);
    assert.ok(!story.get("uw_twin"));
    use(b);
    assert.ok(story.get("uw_twin"));
    assert.ok(walkable(state)(42,7.5));
    use("smash_done");
    assert.ok(!story.get("smash_done"));
    state.enemies.find(e=>e.id==="smash_warden").hp=0;
    tick();
    use("smash_done");
    assert.ok(story.get("smash_done"));
  }
});
