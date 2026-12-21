import test from "node:test";
import assert from "node:assert/strict";
import { balance, settlePayments, trade, stock } from "../src/sim/market.js";
import { createMarket, marketHtml } from "../src/ui/market.js";
import { createInventoryMenu } from "../src/ui/inventoryMenu.js";
import { createInventory, sanitizeInventory, addItem, countOf, craft } from "../src/sim/inventory.js";
import { createState, restoreState, respawn } from "../src/sim/state.js";
import { ITEMS } from "../src/data/inventory_items.js";
import { makeSave, makeTransitionSave, sanitizeSave } from "../src/save/save.js";
import { createStory } from "../src/story/story.js";
import { stepPickups } from "../src/sim/pickups.js";
import { releaseStack } from "../src/sim/groundItems.js";
import { companyRooms } from "../src/data/company.js";
import { findInteractable } from "../src/sim/interact.js";

const room = { id:"market", bounds:{minX:0,minY:0,maxX:15,maxY:15},
  playerStart:{x:7,y:7}, enemies:[], props:[] };
function read(save, target=room) {
  const data = sanitizeSave(JSON.parse(JSON.stringify(save)),target,5);
  const story = createStory(), s = createState(target);
  story.load(data.story);
  restoreState(s,data);
  settlePayments(story);
  return { s, story, inv:s.player.inventory };
}

test("the pie table uses the village's existing solid footprint and interaction", () => {
  const village = companyRooms.dry_village;
  const table = village.props.find(p => p.id === "pie-table");
  const p = { x:table.x, y:table.y + .5, radius:.4, facing:{x:0,y:-1} };
  assert.ok(findInteractable({...village,player:p}).target.device.market);
  assert.equal(village.interactables.filter(i => i.device?.market).length,1);
});

test("old saves receive only earned coin, once per milestone and independently per run", () => {
  const original = createState(room);
  addItem(original.player.inventory,"iron_band");
  const raw = makeSave(original,createStory({co_assist:true,co_fields_clear:true,root_done:true}));
  delete raw.inventory.packTier;
  for (const v of [1,2]) {
    const {s,inv,story} = read({...raw,v});
    assert.equal(balance(story),32);
    assert.equal(inv.backpack.length,10);
    assert.equal(countOf(inv,"iron_band"),1);
    assert.deepEqual(inv.keyItems,[]);
    assert.equal(settlePayments(story),0);
    assert.ok(trade(inv,story,"Buy","water").ok);
    const restored = read(makeSave(s,story));
    assert.equal(balance(restored.story),30);
    assert.equal(countOf(restored.inv,"water"),1);
  }
  const fresh = createStory();
  assert.equal(settlePayments(fresh),12);
  fresh.apply({co_assist:true});
  assert.equal(settlePayments(fresh),8);
  assert.equal(settlePayments(fresh),0);
  assert.equal(balance(fresh),20);
  const legacy = {...raw,v:1};
  delete legacy.inventory;
  assert.deepEqual(read(legacy).inv,createInventory());
});

test("failed buys, sales, repeated upgrades and insufficient funds are atomic", () => {
  const inv=createInventory(), story=createStory({co_assist:true});
  settlePayments(story);
  addItem(inv,"hops",100);
  const before=structuredClone(inv);
  assert.equal(trade(inv,story,"Buy","water").ok,false);
  assert.equal(trade(inv,story,"Sell","spiced_peat").ok,false);
  assert.deepEqual(inv,before);
  assert.equal(balance(story),20);
  assert.ok(trade(inv,story,"Upgrade","reinforced").ok);
  assert.equal(inv.backpack.length,15);
  assert.deepEqual(inv.backpack.slice(0,10),before.backpack);
  assert.equal(trade(inv,story,"Upgrade","reinforced").ok,false);
  assert.equal(trade(inv,story,"Buy","pub_pretzel").ok,false);
  assert.equal(balance(story),2);
  assert.equal(countOf(inv,"pub_pretzel"),0);
  assert.ok(trade(inv,story,"Buy","water").ok);
  assert.equal(balance(story),0);
});

test("tier expands before slot readback, survives travel, crafting, drop, reclaim and retry", () => {
  const s=createState(room), story=createStory({co_assist:true});
  const inv=s.player.inventory, menu=createInventoryMenu(inv,{});
  settlePayments(story);
  addItem(inv,"hops",100);
  trade(inv,story,"Upgrade","reinforced");
  addItem(inv,"water",41);
  assert.equal(menu.view().rows,3);
  menu.setCursor(14);
  assert.equal(menu.cursor,14);
  assert.equal(releaseStack(s,{index:14,kind:"water",qty:1},"drop"),null);
  const next = {...room,id:"next"};
  const away=read(makeTransitionSave(s,story,{room:"next",x:5,y:5}),next);
  const back=read(makeTransitionSave(away.s,away.story,{room:"market",x:7,y:7}));
  respawn(back.s);
  const {x,y}=back.s.pickups[0];
  Object.assign(back.s.player,{x,y});
  stepPickups(back.s);
  const loaded=read(makeSave(back.s,back.story));
  assert.equal(balance(loaded.story),2);
  assert.equal(loaded.inv.backpack[14].itemId,"water");
  assert.equal(countOf(loaded.inv,"water"),41);
  assert.equal(loaded.s.ground.length,0);
  assert.ok(craft(loaded.inv,"water","hops",{}).ok);
  assert.equal(loaded.inv.backpack[14].itemId,"fresh_foam_refill");
  for (const tier of [undefined,0,true,"1",2,-1])
    assert.equal(sanitizeInventory({packTier:tier,backpack:inv.backpack}).backpack.length,10);
});

test("sell list excludes renewable drops, foam, tutorial reserves, gear and progression goods", () => {
  const story=createStory(), inv=createInventory();
  settlePayments(story);
  for (const {id} of ITEMS) {
    if (["spiced_peat","stout_charge_flask","yeast_clump"].includes(id)) continue;
    const bag=createInventory();
    addItem(bag,id);
    const before=structuredClone(bag);
    assert.equal(trade(bag,story,"Sell",id).ok,false,id);
    assert.deepEqual(bag,before);
  }
  assert.equal(balance(story),12);
  for (const buy of stock.Buy) {
    const sale=stock.Sell.find(row=>row.id===buy.id);
    if (sale) assert.ok(sale.price < buy.price);
  }
  addItem(inv,"yeast_clump");
  assert.equal(trade(inv,story,"Sell","yeast_clump").ok,false);
  trade(inv,story,"Buy","yeast_clump");
  assert.ok(trade(inv,story,"Sell","yeast_clump").ok);
  assert.equal(countOf(inv,"yeast_clump"),1);
  assert.equal(balance(story),10);
});

test("market confirmation starts on Cancel, rechecks stock and commits a sale once", () => {
  const story=createStory(), inv=createInventory();
  let saves=0;
  const menu=createMarket(inv,story,()=>{},()=>saves++);
  addItem(inv,"spiced_peat",2);
  menu.input("ArrowRight");
  menu.input("Enter");
  assert.equal(menu.view().yes,false);
  menu.input("Enter");
  assert.equal(balance(story),0);
  menu.select(0);
  menu.select("yes");
  menu.select("yes");
  assert.equal(balance(story),2);
  assert.equal(countOf(inv,"spiced_peat"),1);
  menu.select(0);
  inv.backpack[0]=null;
  menu.select("yes");
  assert.equal(saves,1);
  assert.equal(balance(story),2);
});

test("Schnitzelcoin labels reflect the existing balance, shortfall and price",()=>{
  const story=createStory({schnitzel_coin:1}),inv=createInventory();
  const menu=createMarket(inv,story,()=>{},()=>{});
  const html=()=>marketHtml(menu.view(),"keys",()=>"");
  assert.match(html(),/1 Schnitzelcoin</);
  assert.equal(menu.view().rows[0].error,"Need 1 more Schnitzelcoin.");
  assert.equal(menu.view().rows[1].error,"Need 2 more Schnitzelcoins.");
  story.apply({schnitzel_coin:12});
  menu.select(0);
  assert.match(html(),/12 Schnitzelcoins</);
  assert.match(html(),/Schnitzelcoins · 12 → 10/);
  assert.equal(balance(story),12);
  menu.select("yes");
  assert.equal(balance(story),10);
  assert.equal(countOf(inv,"water"),1);
});
