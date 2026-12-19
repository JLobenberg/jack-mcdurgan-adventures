// Quest journal: a small panel (toggle with Q) showing each quest, its current objective, the
// discovery counter and whether the way out is open. Pure DOM; redraws only when the story changed.
import { fillText } from "../story/story.js";

export function createJournal(stage, quests, story) {
  const el = document.createElement("div");
  el.id = "journal";
  stage.append(el);
  let shown = false, drawn = -1, message = "";

  function draw() {
    drawn = story.version;
    const hops = Number(story.get("hops")) || 0, water = Number(story.get("water")) || 0;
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
    toggle() { shown = !shown; el.classList.toggle("show", shown); if (shown) draw(); },
    note(text) { message = text; if (shown) draw(); setTimeout(() => { message = ""; if (shown) draw(); }, 3000); },
    update() { if (shown && drawn !== story.version) draw(); },
    get open() { return shown; }
  };
}
