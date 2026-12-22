import {readPad} from "../input/gamepad.js";
import {fighters,portrait} from "../data/smashFighters.js";

export function chooseFighter(){
  const panel=document.createElement("section");
  panel.id="smash-pick";
  panel.setAttribute("aria-label","Choose your Dungeon Smash fighter");
  panel.innerHTML=`<style>
    #smash-pick{position:fixed;inset:0;z-index:1100;display:grid;place-content:center;text-align:center;
      font:800 min(2.65vh,1.56vw) var(--game-font);color:#fff1cc;
      background:radial-gradient(ellipse at 50% 35%,#245849,#0a241e 67%,#071410)}
    #smash-pick article{width:55em;padding:1.1em 2em;border:.19em double #d8a74e;outline:.18em solid #42261e;
      box-shadow:inset 0 0 0 .22em #361d16,inset 0 0 0 .31em #99662f,0 .8em 3em #0007}
    #smash-pick header{color:#ffd683;letter-spacing:.24em;font-size:.86em;text-transform:uppercase}
    #smash-pick h1{font:900 2.4em Georgia,serif;margin:.13em 0 .55em;text-shadow:0 .09em #452016}
    #smash-pick nav{display:flex;gap:.6em}
    #smash-pick button{color:inherit;font:inherit;background:#102a24;border:.13em solid #87673d;cursor:pointer}
    #smash-pick nav button{flex:1;padding:.65em 0 .6em;line-height:1.3}
    #smash-pick img{width:6.4em;display:block;margin:auto auto .5em;image-rendering:pixelated}
    #smash-pick small{display:block;color:#ffd789;font-size:.83em}
    #smash-pick [aria-pressed=true]{background:#74342c;border-color:#ffe18f;transform:translateY(-.3em);box-shadow:0 .3em #44201a}
    #smash-pick strong{display:block;margin:1em 0 .24em;color:#ffda81;font-size:1.24em}
    #smash-pick blockquote{font:italic 1.17em Georgia,serif;color:#c8f3cb;margin:.7em auto 1em}
    #smash-pick footer{display:flex;justify-content:center;gap:1em;align-items:center}
    #smash-pick footer button{padding:.42em 1.25em}
    #smash-pick #enter-smash{background:#f6c665;color:#321714;border-color:#ffe595;font-weight:1000}
    #smash-pick button:hover,#smash-pick button:focus-visible{outline:2px solid #ffe595}
  </style><article><header>◆　Dungeon Smash　◆</header><h1>Choose your fighter</h1>
    <nav>${fighters.map(f=>`<button><img src="${portrait(f)}" alt="">${f.id==="farty"?"Farty":f.name.split(" ")[0]}<small>${f.role}</small></button>`).join("")}</nav>
    <div aria-live="polite"><strong></strong><div class="detail"></div><blockquote></blockquote></div>
    <footer><button id="back-smash">Back</button> ← →　Choose <button id="enter-smash">Enter dungeon　▸</button></footer></article>`;
  document.body.append(panel);
  const cards=[...panel.querySelectorAll("nav button")];
  let index=0;
  function select(i){
    index=(i+cards.length)%cards.length;
    cards.forEach((b,j)=>b.setAttribute("aria-pressed",String(j===index)));
    const f=fighters[index];
    panel.querySelector("strong").textContent=f.name+"　·　"+f.hearts+" ♥　·　"+f.skill+" (C / RT)";
    panel.querySelector(".detail").textContent=f.detail;
    panel.querySelector("blockquote").textContent="“"+f.quote+"”";
  }
  select(0);
  return new Promise(resolve=>{
    let frame,previous=null;
    function finish(back=false){
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown",key);
      panel.remove();
      resolve(back?null:fighters[index].id);
    }
    function key(e){
      const code=e.code;
      if(["ArrowLeft","ArrowUp","KeyA","KeyW"].includes(code))select(index-1);
      else if(["ArrowRight","ArrowDown","KeyD","KeyS"].includes(code))select(index+1);
      else if(["Escape","Backspace"].includes(code))finish(true);
      else if(["Enter","Space","KeyE"].includes(code)){
        if(!e.repeat)finish(document.activeElement===panel.querySelector("#back-smash"));
      }else return;
      e.preventDefault();
    }
    cards.forEach((b,i)=>{b.onclick=()=>select(i);b.onfocus=()=>select(i)});
    panel.querySelector("#enter-smash").onclick=()=>finish();
    panel.querySelector("#back-smash").onclick=()=>finish(true);
    window.addEventListener("keydown",key);
    function pad(){
      const p=Array.from(navigator.getGamepads?.()||[]).find(Boolean);
      const input=p && readPad(p);
      const action=!input ? 0 : input.held.has("a") || input.held.has("start") ? "start" :
        input.held.has("b") ? "back" : input.moveX || input.moveY;
      if(action && previous===0){
        if(typeof action==="string")return finish(action==="back");
        select(index+action);
      }
      previous=action;
      frame=requestAnimationFrame(pad);
    }
    pad();
  });
}
