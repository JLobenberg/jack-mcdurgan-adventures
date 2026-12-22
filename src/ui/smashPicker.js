import {tutorialPreference} from "../story/smashTips.js";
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
    #smash-pick [hidden]{display:none}
    #smash-pick form{width:36em;padding:2em;margin:auto;border:.18em double #e7bd6c;background:#112e26;box-shadow:0 1em 4em #0006}
    #smash-pick form h1{font-size:2em;margin:.4em auto .7em}
    #smash-pick form p{line-height:1.5;color:#e8e4cd}
    #smash-pick input{display:block;width:80%;margin:.6em auto 1em;font:inherit;font-size:1.3em;text-align:center;background:#fff1cc;color:#20160b;border:.14em solid #d8a74e;padding:.45em;user-select:text}
    #smash-pick form small{margin:1em auto}
    #smash-pick form button[type=submit]{background:#ffda81;color:#311f14}
    #smash-pick #profile-switch{padding:.3em 1em;max-width:38em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  </style><form hidden>
    <header>◆　The regulars’ book　◆</header>
    <h1>Welcome to Dungeon Smash</h1>
    <label>Please enter your name<input maxlength="20" autocomplete="off" placeholder="Your name" required></label>
    <p>We’ll remember your tutorial choices and completed lessons on this device. Use the same name for your next dungeon.</p>
    <small>Type a name or use the controller</small>
    <footer><button type="button">Back</button><button type="submit">Continue　▸</button></footer>
  </form><article><button id="profile-switch"></button><h1>Choose your fighter</h1>
    <nav>${fighters.map(f=>`<button><img src="${portrait(f)}" alt="">${f.id==="farty"?"Farty":f.name.split(" ")[0]}<small>${f.role}</small></button>`).join("")}</nav>
    <div aria-live="polite"><strong></strong><div class="detail"></div><blockquote></blockquote></div>
    <footer><button id="back-smash">Back</button> ← →　Choose <button id="enter-smash">Enter dungeon　▸</button></footer></article>`;
  document.body.append(panel);
  const form=panel.querySelector("form"),field=form.querySelector("input");
  const article=panel.querySelector("article"),change=panel.querySelector("#profile-switch");
  let profile=tutorialPreference(window),letter=0;
  const alphabet=Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ ÁÉÍÓÚ'-0123456789");
  function editName(edit){
    form.hidden=!edit;
    article.hidden=edit;
    if(edit){
      field.value=profile.name;
      field.focus();
      field.select();
      hint();
    }else{
      change.textContent=profile.name+"　·　"+profile.count+" learned　·　Switch profile (P / Y)";
      change.blur();
    }
  }
  function hint(){
    form.querySelector("small").textContent="◀ "+(alphabet[letter]===" "?"Space":alphabet[letter])+" ▶　 A Add　 X Erase　 Start Continue";
  }
  function submit(){
    if(!profile.select(field.value)){
      field.value="";
      field.reportValidity();
      return;
    }
    profile=tutorialPreference(window);
    editName(false);
  }
  form.onsubmit=e=>{e.preventDefault();submit();};
  change.onclick=()=>editName(true);
  editName(!profile.name);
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
    const cancel=()=>profile.name?editName(false):finish(true);
    form.querySelector("button").onclick=cancel;
    function key(e){
      if(!form.hidden){
        if(e.code==="Escape"){e.preventDefault();cancel();}
        return;
      }
      if(e.code==="KeyP" || (document.activeElement===change && ["Enter","Space"].includes(e.code))){
        e.preventDefault();editName(true);return;
      }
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
      const action=!input ? 0 : ["start","a","b","x","y"].find(b=>input.held.has(b)) || input.moveX || input.moveY;
      if(action && previous===0){
        if(!form.hidden){
          if(action==="start")submit();
          else if(action==="b")cancel();
          else if(action==="x")field.value=Array.from(field.value).slice(0,-1).join("");
          else if(action==="a"){
            if(field.selectionStart===0 && field.selectionEnd===field.value.length)field.value="";
            if(field.value.length<20)field.value+=alphabet[letter];
          }else if(typeof action==="number"){
            letter=(letter+Math.sign(action)+alphabet.length)%alphabet.length;
            hint();
          }
        }else if(action==="y")editName(true);
        else if(["start","a","b"].includes(action))return finish(action==="b");
        else if(typeof action==="number")select(index+action);
      }
      previous=action;
      frame=requestAnimationFrame(pad);
    }
    pad();
  });
}
