// Quest journal: a small panel (toggle with Tab) showing each quest, its current objective, the
// discovery counter and whether the way out is open. Pure DOM; redraws only when the story changed.
import { fillText } from "../story/story.js";

export function createJournal(stage, quests, story, resources = () => ({ hops: 0, water: 0 })) {
  const el = document.createElement("div");
  el.id = "journal";
  stage.append(el);
  let shown = false, drawn = "", message = "";
  let resetUntil = 0, timer;
  const key = () => { const r = resources(); return `${story.version}/${r.hops}/${r.water}`; };

  function draw() {
    drawn = key();
    const { hops, water } = resources();
    const rows = quests.filter((q) => story.matches(q.started)).map((q) => {
      const done = story.matches(q.done);
      const obj = done ? "Done." : fillText((q.objective.find((o) => story.matches(o.when)) || {}).text || "", story);
      return `<div class="q ${done ? "done" : ""}"><b>${done ? "\u2713" : "\u2022"} ${q.title}</b><span>${obj}</span></div>`;
    });
    el.innerHTML = `<h3>Journal</h3>${rows.join("") || '<div class="q"><span>Nothing yet. Talk to people, read signs.</span></div>'}`
      + (message ? `<div class="meta">${message}</div>` : "")
      + `<div class="meta">Discoveries: ${Number(story.get("discoveries")) || 0}/3 \u00b7 Road north: ${story.get("exit_unlocked") ? "open" : "blocked"}</div>`
      + (hops || water ? `<div class="meta">Hops: ${hops} \u00b7 Water: ${water}</div>` : "");
  }
  return {
    toggle() {
      shown = !shown;
      el.classList.toggle("show", shown);
      if (shown) draw();
      else { clearTimeout(timer); resetUntil = 0; message = ""; }
    },
    confirmReset(now) {
      if (!shown) return false;
      if (now < resetUntil) return true;
      resetUntil = now + 3000;
      message = "Press N again to erase progress and start over";
      draw();
      clearTimeout(timer);
      timer = setTimeout(() => { message = ""; resetUntil = 0; draw(); }, 3000);
      return false;
    },
    update() { if (shown && drawn !== key()) draw(); },
    redraw() { if (shown) draw(); },
    get open() { return shown; }
  };
}
