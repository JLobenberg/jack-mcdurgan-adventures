import { smashBackstory } from "../data/smashTalk.js";
import { lessonCursor, smashLessons } from "../data/smashLessons.js";
import { portrait } from "../data/smashFighters.js";
import { lessonIcon } from "./tutorialView.js";

const keys = { Enter:"next", Space:"next", KeyE:"next", ArrowRight:"next", ArrowLeft:"back", KeyK:"skip", Escape:"all" };
const buttons = { a:"next", lb:"back", b:"skip", start:"all" };

export function createSmashIntro(stage, fighter, job, pad) {
  let story = true;
  const pages = smashLessons(fighter, job, "keys");
  const controller = smashLessons(fighter, job, "pad");
  const cursor = lessonCursor(pages);
  const panel = document.createElement("section");
  panel.id = "smash-intro";
  panel.setAttribute("role","dialog");
  panel.setAttribute("aria-modal","true");
  panel.setAttribute("aria-label","Dungeon Smash tutorials");
  panel.innerHTML = `<article>
    <header>Dungeon Smash <span></span></header>
    <div class="steps"></div>
    <div class="lesson-body" aria-live="polite">
      <div class="emblem"></div>
      <div><h2></h2><p></p></div>
    </div>
    <nav>
      <button data-action="back">Back <kbd></kbd></button>
      <button data-action="skip">Skip this tutorial <kbd></kbd></button>
      <button data-action="next"><strong></strong> <kbd></kbd></button>
    </nav>
    <footer><small>Review anytime in Journal → Tutorials</small>
      <button data-action="all">Skip all tutorials <kbd></kbd></button></footer>
  </article>`;
  const find = selector => panel.querySelector(selector);
  const steps = pages.map(() => find(".steps").appendChild(document.createElement("i")));
  const back = find("[data-action=back]");
  const next = find("[data-action=next]");
  function draw(){
    const {index, step} = cursor;
    const page = (pad ? controller : pages)[index];
    find("header span").textContent = "Tutorial "+(index+1)+" / "+pages.length+"　·　Part "+(step+1)+" / "+page.lines.length;
    steps.forEach((bar,n)=>bar.className=n<index?"seen":n===index?"current":"");
    find("h2").textContent = page.title;
    find("p").textContent = page.lines[step];
    find(".emblem").innerHTML = page.id==="special" ? '<img alt="" src="'+portrait(fighter)+'">' : lessonIcon(page.item);
    back.disabled = !index && !step;
    const last = step+1===page.lines.length;
    next.querySelector("strong").textContent = last ? index+1===pages.length?"Play":"Next tutorial" : "Next";
    panel.classList.toggle("briefing",story);
    find("[data-action=skip]").disabled=story;
    if(story){
      find("header span").textContent="A note from Nell";
      find("h2").textContent=job.title;
      find("p").textContent=smashBackstory(job,fighter).join("\n\n");
      find(".emblem").innerHTML='<img alt="" src="'+portrait(fighter)+'">';
      next.querySelector("strong").textContent="Start tutorials";
    }
    const labels = pad ? ["LB","B","A","Start"] : ["←","K","Enter","Esc"];
    panel.querySelectorAll("kbd").forEach((k,i)=>k.textContent=labels[i]);
  }
  function act(action){
    if(!cursor.open || !action)return;
    if(story && action!=="all"){
      if(action==="next"){story=false;draw();}
      return;
    }
    cursor.act(action);
    if(cursor.open)draw();
    else {
      window.removeEventListener("keydown", key, true);
      panel.remove();
    }
  }
  function key(e){
    if(e.ctrlKey || e.metaKey || e.altKey || e.code==="KeyF")return;
    e.stopImmediatePropagation();
    if(e.code==="Tab"){
      e.preventDefault();
      const list=[...panel.querySelectorAll("button:enabled")];
      const i=list.indexOf(document.activeElement);
      list[(i+(e.shiftKey?-1:1)+list.length)%list.length].focus();
      return;
    }
    e.preventDefault();
    if(e.repeat)return;
    const focused=panel.contains(document.activeElement) && document.activeElement.dataset.action;
    act(focused && ["Enter","Space"].includes(e.code) ? focused : keys[e.code]);
  }
  panel.onclick=e=>{
    const button=e.target.closest("button");
    if(button){button.blur();act(button.dataset.action);}
  };
  stage.append(panel);
  window.addEventListener("keydown",key,true);
  draw();
  return {
    get open(){ return cursor.open; },
    input(isPad, presses){
      if(!cursor.open)return;
      if(isPad!==pad){pad=isPad;draw();}
      act(buttons[presses.find(b=>buttons[b])]);
    }
  };
}
