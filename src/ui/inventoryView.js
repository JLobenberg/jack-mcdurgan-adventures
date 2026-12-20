// Inventory screen DOM (the logic is in inventoryMenu.js). A centred panel inside the stage: title, the equipped weapon and drink mode,
// a 2 x 5 grid (icon, stack count), key items, a tooltip line and a hint line. Mouse: click a slot to pick / combine / use.
export function createInventoryView(stage, { onClickSlot, onClose }) {
  const el = document.createElement("div");
  el.id = "inventory";
  stage.append(el);
  let shown = false;
  el.addEventListener("click", (e) => {
    const slot = e.target.closest("[data-slot]");
    if (slot) { onClickSlot(Number(slot.dataset.slot)); return; }
    if (e.target.closest("[data-close]")) onClose();
  });
  const esc = (t) => String(t).replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
  return {
    get open() { return shown; },
    show(v, header, keys) {
      shown = true; el.classList.add("show");
      const cells = v.slots.map((s) => `<button class="slot${s.cursor ? " cur" : ""}${s.picked ? " picked" : ""}${s.partner ? " partner" : ""}${s.itemId ? "" : " empty"}" data-slot="${s.i}" title="${esc(s.name)}">`
        + (s.itemId ? `<i style="background:${s.color}">${esc(s.mark)}</i>${s.qty > 1 ? `<b>${s.qty}</b>` : ""}` : "") + `</button>`).join("");
      const kitems = v.keyItems.length ? v.keyItems.map((k) => `<span class="key" title="${esc(k.tip)}"><i style="background:${k.color}">${esc(k.mark)}</i> ${esc(k.name)}</span>`).join("") : '<span class="none">none yet</span>';
      const tip = v.tooltip ? `<b>${esc(v.tooltip.name)}</b>${v.tooltip.qty > 1 ? ` \u00d7${v.tooltip.qty}` : ""} \u2014 ${esc(v.tooltip.text)}` : "&nbsp;";
      el.innerHTML = `<div class="panel"><h3>Backpack <button class="x" data-close="1" title="Close">\u00d7</button></h3>`
        + `<div class="eq">${esc(header.weapon)} \u00b7 Drink: ${esc(header.drink)} \u00b7 ${esc(header.fill)}</div>`
        + `<div class="grid" style="grid-template-columns:repeat(${v.cols},1fr)">${cells}</div>`
        + `<div class="keys"><em>Key items</em> ${kitems}</div>`
        + `<div class="tip">${tip}</div><div class="msg">${v.message ? esc(v.message) : "&nbsp;"}</div>`
        + `<div class="hint">${esc(keys)}</div></div>`;
    },
    hide() { shown = false; el.classList.remove("show"); }
  };
}
