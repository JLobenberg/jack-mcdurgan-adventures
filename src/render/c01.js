import { getJson, decodeImage } from "../areaLoad.js";
import { artRoot, sheets, cells, marks, carry, walk, approach, contact, hand, add, sub, supplemental } from "./c01Art.js";

const clamp = t=>Math.min(1,Math.max(0,t));
const ease = u=>clamp(u)**2*(3-2*clamp(u));
const mix = (a,b,u)=>a.map((x,i)=>Math.round(x+(b[i]-x)*clamp(u)));
const cycle = (frames,t,ms)=>frames[Math.floor(t/ms)%frames.length];

function publican(i,t,still) {
  if (i===0 || (i===1 && t<560)) {
    const age = (i ? 1200 : 0)+t;
    const at = mix(marks.initial,marks.lower,still ? i : age/1760);
    return [still ? carry[0] : cycle(carry,age,150),at];
  }
  if (i===1 && t<890) return ["lower_barrel",marks.lower];
  if (i===1 && t<1670 && !still) return ["listen",mix(marks.lower,marks.stand,ease((t-890)/780))];
  if (i===14 && t>=500) return ["alarm",marks.stand];
  if ([2,4,8,11,12].includes(i)) return ["folded_arms",marks.stand];
  if (i===5 && t<400) return ["wipe_glass",marks.stand];
  return [i===10 || (i===3 && t<180) ? "nod" : "listen",marks.stand];
}

function stranger(i,t,still,aside) {
  if (i<7) return null;
  if (i===7 && t<1600 && !still) {
    const k=approach.findIndex(([ms])=>ms>t);
    const [start,x,y,s]=approach[k-1], [end,a,b,z]=approach[k];
    const u=(t-start)/(end-start);
    return [t<250 ? "listen" : cycle(walk,t-250,170),mix([x,y],[a,b],u),s+(z-s)*u];
  }
  if (i<9 || (i===9 && t<550)) return ["listen",marks.offer];
  if (i<12) return ["offer_grip",marks.offer];
  if (i===12 && t<1890)
    return ["offer_grip",mix(marks.offer,contact,still ? +(t>=1640) : ease((t-1250)/490))];
  if (i===12 && t<2140) return ["offer_release",contact];
  if (i===12 && t<2610 && !still) return ["retract",mix(contact,marks.offer,ease((t-2140)/470))];
  if (i===14 && t>=650) {
    const u=still ? 1 : ease((t-650)/650);
    return [aside ? "aside" : u<1 ? cycle(walk,t-650,170) : "listen",mix(marks.offer,[312,157],u)];
  }
  return ["retract",marks.offer];
}

function jack(i,t) {
  switch (i) {
    case 1:return t<850 ? "gesture_left" : "gesture_right";
    case 2:return "nod";
    case 3:case 9:return "boast";
    case 4:return t<420 ? "nod" : t<640 ? "reach" : t<950 ? "grasp" :
      t<1450 ? "raise_drink" : t<1580 ? "grasp" : t<1810 ? "reach" : "idle";
    case 6:return t<1150 ? "idle" : t<1520 ? "knot_prepare" : "knot_pull";
    case 7:case 10:return "nod";
    case 11:return "delight";
    case 12:return t<480 ? "boast" : t<720 ? "reach" : t<990 ? "grasp" :
      t<1510 ? "secure" : t<1890 ? "reach" : t<2370 ? "grasp" :
      t<3070 ? "raise_drink" : "grasp";
    case 13:return "grasp";
    case 14:return t<280 ? "grasp" : t<560 ? "reach" : "swallow_interrupt";
    default:return "idle";
  }
}

// A shot is a function of one beat and one clock. The two vessels have
// independent, mutually exclusive locations. The carry cels include the keg.
export function shot(i,t,still=false,aside=false) {
  const pub=publican(i,t,still), guest=stranger(i,t,still,aside), pose=jack(i,t);
  const ordinary = i<12 ? (i===4 && ["grasp","raise_drink"].includes(pose) ? "hand" : "bar") :
    i>12 || t>=1510 ? "belt" : t>=990 ? "secure" : t>=720 ? "hand" : "bar";
  const sample = i<9 || (i===9 && t<550) ? null :
    i<12 || (i===12 && t<1890) ? "stranger" : i===14 && t>=280 ? "bar" : "jack";
  return {pub,guest,pose,ordinary,sample,
    barrel:i>=2 || (i===1 && t>=890),
    flame:!still && t%490>=220 ? "hearth_b" : "hearth_a",
    dark:i===14 ? ease((t-200)/1300) : 0,
    fall:i===14 && !still ? clamp((t-1050)/1710) : 0,
    fade:i===14 ? ease((t-(still?1300:2540))/(still?1750:510)) : 0};
}

export function createC01Painter(ctx,images,extra,still) {
  ctx.imageSmoothingEnabled=false;
  const {poses,handle,belt}=extra;
  function draw(cell,at,scale=1,anchor=cell.anchor) {
    const [,,w,h]=cell.rect;
    ctx.drawImage(images[cell.sheet??cell.file],...cell.rect,
      Math.round(at[0]-anchor[0]*scale),Math.round(at[1]-anchor[1]*scale),Math.round(w*scale),Math.round(h*scale));
  }
  function held(grip,at,ordinary=false) {
    const tilted=grip==="jack_drink";
    const prop=ordinary ? cells.props.tankard_ordinary :
      cells.props[tilted ? "pint_luminous_tilted" : "pint_luminous"];
    const [x,y]=hand(grip,at);
    ctx.save();ctx.translate(x,y);
    if(ordinary && tilted)ctx.rotate(-.42);
    draw(prop,[0,0],1,ordinary ? handle : prop.handle);
    ctx.restore();
    draw(cells.grips[grip],at);
  }
  function body(pose,at) {
    const cell=poses[pose];
    draw(cell,at);
    if (cell.tankard!=="baked")
      draw(cells.props.tankard_ordinary,add(at,sub(cell.tankard,cell.anchor)),1,handle);
  }
  function darkness(u) {
    if(!u)return;
    ctx.fillStyle="rgba(9,8,19,"+u*.48+")";
    ctx.fillRect(0,0,384,216);
    const shade=ctx.createRadialGradient(164,151,0,164,151,145*u);
    shade.addColorStop(0,"#030206");shade.addColorStop(.48,"#050409ed");shade.addColorStop(1,"#07050c00");
    ctx.fillStyle=shade;ctx.fillRect(0,0,384,216);
  }
  function tumble(u) {
    const pose=u<.32 ? "fall_a" : u<.68 || !poses.fall_c ? "fall_b" : "fall_c";
    ctx.save();
    ctx.translate(164,Math.round(89+u*u*116));
    ctx.rotate(-u*1.45);
    const scale=1-.76*u;
    ctx.scale(scale,scale);
    ctx.globalAlpha=1-ease((u-.7)/.3);
    ctx.filter="brightness("+Math.max(.09,1-1.6*u)+")";
    body(pose,[0,68]);
    ctx.restore();
  }
  let prior;
  return (i,t)=>{
    const frame=shot(i,t,still,!!poses.aside);
    const {pub,guest,pose,ordinary,sample,barrel,flame,dark,fall,fade}=frame;
    const stamp=fade===1 ? "black" : JSON.stringify(frame);
    if(stamp===prior)return;
    prior=stamp;
    ctx.drawImage(images.background,0,0);
    draw(cells.props[flame],marks.hearth);
    ctx.drawImage(images.hearth_front,...marks.grate);
    if(ordinary==="bar")draw(cells.props.tankard_ordinary,marks.tankard);
    if(barrel)draw(cells.props.barrel_released,marks.barrel);
    const actors=[[pub[1][1],()=>draw(pub[0]==="alarm" ? poses.alarm : cells.publican[pub[0]],pub[1])]];
    if(guest)actors.push([guest[1][1],()=>draw(guest[0]==="aside" ? poses.aside : cells.stranger[guest[0]],guest[1],guest[2])]);
    if(!fall)actors.push([marks.jack[1],()=>{
      if(pose==="secure")body(pose,marks.jack);
      else draw(cells.jack[pose],marks.jack);
      if(ordinary==="belt")draw(cells.props.tankard_ordinary,add(marks.jack,belt),1,handle);
    }]);
    for(const [,paint] of actors.sort(([a],[b])=>a-b))paint();
    if(ordinary==="hand" || sample==="jack")
      held(pose==="raise_drink"?"jack_drink":"jack_grasp",marks.jack,ordinary==="hand");
    if(sample==="stranger")held("stranger_grip",guest[1]);
    if(sample==="bar")draw(cells.props.pint_luminous,marks.sample);
    if(pose==="reach" && !fall)draw(cells.grips.jack_reach,marks.jack);
    darkness(dark);
    if(fall)tumble(fall);
    if(fade){
      ctx.fillStyle="rgba(0,0,0,"+fade+")";
      ctx.fillRect(0,0,384,216);
    }
  };
}

// Keep the existing room loader in charge until every plate, cel and
// supplement decodes. No artist stand-ins or partial scene in the game.
export async function loadC01(root) {
  const url=file=>new URL(artRoot+file+new URL(import.meta.url).search,import.meta.url);
  const extra=supplemental(await getJson(url("supplement.json")));
  const images={};
  await Promise.all(Object.entries({...sheets,...extra.files}).map(async ([name,[file,w,h]])=>{
    const img=new Image();
    img.src=url(file).href;
    await decodeImage(img);
    if(img.naturalWidth!==w || img.naturalHeight!==h)throw Error("C01 size mismatch: "+file);
    images[name]=img;
  }));
  const canvas=document.createElement("canvas");
  canvas.width=384;canvas.height=216;canvas.className="opening c01";
  let falling=false;
  let paint=createC01Painter(canvas.getContext("2d",{alpha:false}),images,extra,
    matchMedia("(prefers-reduced-motion: reduce)").matches);
  return {
    paint(i,t) {
      // Once the last page has been acknowledged, clear the sightline
      // to the belt and the space beneath the stool. Do not move the box.
      if(i===14 && t>0 && !falling){falling=true;root.classList.add("c01-fall");}
      paint(i,t);
      if(!canvas.isConnected){root.classList.add("c01-active");root.append(canvas);}
    },
    close() {
      canvas.remove();root.classList.remove("c01-active","c01-fall");
      paint=null;canvas.width=canvas.height=0;
    }
  };
}
