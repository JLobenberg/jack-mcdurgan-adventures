import { currencyName } from "../data/currency.js";
import { balance, quote, stock, trade } from "../sim/market.js";
import { BACKPACK_SLOTS, REINFORCED_SLOTS } from "../data/inventory_items.js";
import { ICON_FOR, iconCell } from "../data/inventory_icons.js";

const tabs = Object.keys(stock);
export function createMarket(inv, story, close, save) {
  let page = 0, cursor = 0, pending = false, yes = false, message = "";
  function select(action) {
    const tab = tabs[page];
    if (action === "back") {
      if (!pending) return close();
      pending = false;
      message = "";
      return;
    }
    if (pending) {
      if (action === "yes") {
        const result = trade(inv,story,tab,stock[tab][cursor].id);
        message = result.message;
        pending = false;
        if (result.ok) save();
      }
      return;
    }
    if (tabs.includes(action)) {
      page = tabs.indexOf(action);
      cursor = 0;
      message = "";
    } else if (Number.isInteger(action) && stock[tab][action]) {
      cursor = action;
      message = quote(inv,story,tab,stock[tab][cursor].id).error;
      pending = !message;
      yes = false;
    }
  }
  return {
    select,
    input(code) {
      if (["Escape","Tab","KeyI","KeyM"].includes(code)) return select("back");
      if (["Enter","KeyE","Space"].includes(code)) return select(pending ? (yes ? "yes" : "back") : cursor);
      const dx = Number(code === "ArrowRight") - Number(code === "ArrowLeft");
      const dy = Number(code === "ArrowDown") - Number(code === "ArrowUp");
      if (pending) {
        if (dx || dy) yes = (dx || dy) > 0;
      } else if (dx) select(tabs[(page + dx + tabs.length) % tabs.length]);
      else if (dy) {
        const n = stock[tabs[page]].length;
        cursor = (cursor + dy + n) % n;
        message = "";
      }
    },
    view() {
      const tab = tabs[page];
      const rows = stock[tab].map(({id}) => ({ id, ...quote(inv,story,tab,id) }));
      return { tab, rows, cursor, pending, yes, message, coins:balance(story),
        slots:inv.backpack.length, used:inv.backpack.filter(Boolean).length };
    }
  };
}

export function marketHtml(v, device, iconHtml) {
  const {tab, rows, cursor, coins, pending, yes} = v;
  const upgrade = tab === "Upgrade";
  const current = rows[cursor];
  const button = (key,label,active) =>
    `<button data-market="${key}" class="${active ? "cur" : ""}">${label}</button>`;
  const preview = `Permanent · ${BACKPACK_SLOTS} → ${REINFORCED_SLOTS} slots · Keeps every item`;
  const pad = device === "pad";
  const hint = device === "mouse" ? "" : (pending ? "← → Choose" : "← → Tabs · ↑ ↓ Items") +
    (pad ? " · A Select · B Back" : " · Enter Select · Esc Back");
  const content = pending ? `
    <strong>${current.name}${upgrade ? "" : " ×1"}</strong>
    <p>${upgrade ? preview : "In pack " + current.held + " → " + (current.held + (tab === "Sell" ? -1 : 1))}</p>
    <p>Schnitzelcoins · ${coins} → ${current.after}</p>
    <div class="choice">${button("back","Cancel",!yes)}${button("yes",tab + " · " + current.price,yes)}</div>`
    : `<div class="choice tabs">${tabs.map(t=>button(t,t,t===tab)).join("")}</div>
    <div class="goods">${rows.map((r,i) => button(i, upgrade ? r.name + " · " + r.price :
      iconHtml(iconCell(ICON_FOR,r.id)) + r.name + " <small>Held " + r.held + "</small><b>" + r.price + "</b>", i===cursor)).join("")}</div>
    <div class="msg">${v.message || (upgrade ? current.error || preview : tab === "Sell" ?
      "Only surplus stock · Keep one yeast for baking" : "Prices per item · Select to review")}</div>`;
  return `<div class="panel market" role="dialog" aria-label="Village Market">
    <h3>Village Market <span class="coin">${coins} ${currencyName(coins)}</span>
    <button class="x" data-market="back" aria-label="Back">×</button></h3>
    <div class="eq">${v.slots === REINFORCED_SLOTS ? "Reinforced " : ""}Backpack · ${v.used} / ${v.slots} slots used</div>
    ${content}<div class="hint">${hint}</div></div>`;
}
