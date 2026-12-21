// Inventory screen DOM (the logic is in inventoryMenu.js). A centred panel inside the stage: title, the equipped weapon and drink mode,
// a five-column grid (icon, stack count), key items, a tooltip line and a hint line. Mouse: click a slot to pick / combine / use.
// One atlas cell as a CSS sprite (CSS picks the cell from --c / --r; pixelated). Falls back to the letter chip when there is no art.
import { marketHtml } from "./market.js";
function iconHtml(icon, color, mark) {
  if (icon?.file) return `<u class="ic" style="background:url(${icon.file}) center/contain no-repeat"></u>`;
  if (!icon) return `<i style="background:${color}">${mark}</i>`;
  return `<u class="ic" style="--c:${icon[0]};--r:${icon[1]}"></u>`;
}
export { iconHtml };
export function createInventoryView(stage, { onMarket, onStack, onSwap, onClickSlot, onClickChoice = () => {}, onClose, onHelp, onCancel }) {
  const el = document.createElement("div");
  el.id = "inventory";
  stage.append(el);
  let shown = false;
  el.addEventListener("click", (e) => {
    const market = e.target.closest("[data-market]");
    if (market) {
      const key = market.dataset.market;
      onMarket(/^\d+$/.test(key) ? Number(key) : key);
      return;
    }
    const stack = e.target.closest("[data-stack]");
    if (stack) { onStack(stack.dataset.stack); return; }
    if (e.target.closest("[data-swap]")) { onSwap(); return; }
    const help=e.target.closest("[data-help]");
    if(help){onHelp(help.dataset.help); return;}
    if(e.target.closest("[data-cancel]")){onCancel();return;}
    const ch = e.target.closest("[data-choice]");
    if (ch) { onClickChoice(Number(ch.dataset.choice)); return; }
    const slot = e.target.closest("[data-slot]");
    if (slot) { onClickSlot(Number(slot.dataset.slot)); return; }
    if (e.target.closest("[data-close]")) onClose();
  });
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  return {
    get open() { return shown; },
    show(v, header, keys, device) {
      shown = true; el.classList.add("show");
      if (v.market) {
        el.innerHTML = marketHtml(v.market,device,iconHtml);
        return;
      }
      const prefix = (key, pad) => device === "mouse" ? "" : (device === "pad" ? pad : key) + " · ";
      const m = v.manage;
      if (m) {
        const button = (action, text) => `<button data-stack="${action}" class="${m.active === action ? "cur" : ""}">${text}</button>`;
        const cancel = button("cancel", "Cancel");
        el.innerHTML = `<div class="panel stack" role="dialog" aria-label="Manage stack">
          <h3>${m.warning ? "Discard permanently?" : "Backpack"}</h3>
          <strong>${esc(m.name)} ×${m.qty}</strong>
          ${m.warning ? `<p>These items will be destroyed. You cannot recover them.</p>
            <div class="choice">${button("destroy",prefix("Delete","Y")+"Destroy ×"+m.qty)}${cancel}</div>`
          : `<div class="choice">${button("less","−")} Quantity ${m.qty} of ${m.max} ${button("more","+")}</div>
             <p>Drops stay in this room until collected. Walk over them to reclaim. Save to keep changes.</p>
             <div class="choice stack-actions">${button("drop","Drop ×"+m.qty)}${cancel}${button("discard","Discard…")}</div>
             <div class="hint">${device === "mouse" ? "" : "← → Amount · ↑ ↓ Action · " + (device === "pad" ? "A" : "Enter") + " Select"}</div>`}
          </div>`;
        return;
      }
      const cells = v.slots.map((s) => `<button class="slot${s.cursor ? " cur" : ""}${s.picked ? " picked" : ""}${s.partner ? " partner" : ""}${s.itemId ? "" : " empty"}" data-slot="${s.i}" title="${esc(s.name)}">`
        + (s.itemId ? `${iconHtml(s.icon, s.color, esc(s.mark))}${s.qty > 1 ? `<b>${s.qty}</b>` : ""}` : "") + `</button>`).join("");
      const kitems = v.keyItems.length ? v.keyItems.map((k) => `<span class="key" title="${esc(k.tip)}">${iconHtml(k.icon, k.color, esc(k.mark))} ${esc(k.name)}</span>`).join("") : '<span class="none">none yet</span>';
      const tip = v.tooltip ? `<b>${esc(v.tooltip.name)}</b>${v.tooltip.qty > 1 ? ` \u00d7${v.tooltip.qty}` : ""} \u2014 ${esc(v.tooltip.text)}` : "&nbsp;";
      el.innerHTML = `<div class="panel bag"><h3>Backpack <button class="link" data-help="pack">${device==="pad"?"Y · ":device==="mouse"?"":"H · "}Help</button>
        <button class="link" data-help="craft">${device==="pad"?"X · ":device==="mouse"?"":"C · "}Craft Help</button>
        <button class="x" data-close="1" title="Close">\u00d7</button></h3>`
        + (header.coins !== undefined ? `<div class="purse"><span class="coin">${header.coins} Schnitzel Coin</span> · ${v.slots.filter(s=>s.qty).length} / ${v.slots.length} slots used</div>` : "")
        + `<div class="eq">${header.weaponIcon ? iconHtml(header.weaponIcon) : ""}${esc(header.weapon)} \u00b7 ${header.drinkIcon ? iconHtml(header.drinkIcon) : "Drink: "}${esc(header.drink)} \u00b7 ${esc(header.fill)}<br>${esc(header.effect)}</div>`
        + (header.alternate ? `<div class="eq"><button class="link" data-swap>${device === "pad" ? "RB · " : device === "mouse" ? "" : "V · "}Equip ${esc(header.alternate)}</button>
          <br>Stein +1 guard, harder hits · Decanter +25% Blast range</div>` : "")
        + `<div class="grid" style="grid-template-columns:repeat(${v.cols},1fr)">${cells}</div>`
        + `<div class="keys">${v.releasable ? `<button class="link" data-stack="open">${prefix("G","LT")}Drop / Discard</button>` : v.tooltip && !v.choice ? "<em>Protected</em>" : ""}<em>Key items</em> ${kitems}</div>`
        + `${v.choice ? `<div class="choice"><em>Make which?</em>${v.choice.options.map((o, i) => `<button data-choice="${i}" class="${i === v.choice.index ? "cur" : ""}">${esc(o.name)}</button>`).join("")}</div>` : ""}`
        + `<div class="tip">${tip}</div><div class="msg">${v.slots.some(s=>s.picked)?'<button class="link" data-cancel>Clear pick</button> ':""}${v.message ? esc(v.message) : "&nbsp;"}</div>`
        + `<div class="hint">${esc(keys)}</div></div>`;
    },
    hide() { shown = false; el.classList.remove("show"); }
  };
}
