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
  if (i===14 && t>=1040) return ["startled_reach",marks.stand];
  if ([2,4,8,11,12].includes(i)) return ["folded_arms",marks.stand];
  if (i===5 && t<400) return ["wipe_glass",marks.stand];
  return [i===10 || (i===3 && t<180) ? "nod" : "listen",marks.stand];
}

// Keep the offered glass clear of the mug on the bar until Jack lifts it.
const present=[309,159];
function stranger(i,t,still) {
  if (i<7) return null;
  if (i===7 && t<1600 && !still) {
    const k=approach.findIndex(([ms])=>ms>t);
    const [start,x,y,s]=approach[k-1], [end,a,b,z]=approach[k];
    const u=(t-start)/(end-start);
    return [t<250 ? "listen" : cycle(walk,t-250,170),mix([x,y],[a,b],u),s+(z-s)*u];
  }
  if (i===8 && t>=90 && t<330) return ["offer_grip",[274,160]];
  if (i<9) return ["listen",marks.offer];
  if (i===9 && t<550) return ["listen",still ? present : mix(marks.offer,present,ease(t/550))];
  if (i<12) return ["offer_grip",present];
  if (i===12 && t<1250) return ["offer_grip",mix(present,marks.offer,still ? +(t>=820) : ease((t-660)/420))];
  if (i===12 && t<1890) return ["offer_grip",mix(marks.offer,contact,still ? +(t>=1640) : ease((t-1250)/490))];
  if (i===12 && t<2140) return ["offer_release",contact];
  if (i===12 && t<2610 && !still) return ["retract",mix(contact,marks.offer,ease((t-2140)/470))];
  // Hold the same facing as he backs away. The publican reacts only
  // after the stranger is stationary again.
  if (i===14 && t>=800) return ["retract",[300,159]];
  if (i===14 && t>=650) return ["walk_b",[286,159]];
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
    case 12:return t<480 ? "boast" : t<660 ? "reach" : t<820 ? "grasp" :
      t<1080 ? "stow_tankard" : t<1250 ? "delight" : t<1890 ? "reach" : t<2370 ? "grasp" :
      t<3070 ? "raise_drink" : "grasp";
    case 13:return "grasp";
    case 14:return t<280 ? "grasp" : t<560 ? "reach" : t<1040 ? "swallow_interrupt" :
      t<1180 ? "loss_of_support" : t<1640 ? "fall_feet_first" : "fall_flail";
    default:return "idle";
  }
}

// A shot is a function of one beat and one clock. The two vessels have
// independent, mutually exclusive locations. The carry cels include the keg.
export function shot(i,t,still=false) {
  const pub=publican(i,t,still), guest=stranger(i,t,still), pose=jack(i,t);
  const ordinary = i<12 ? (i===4 && ["grasp","raise_drink"].includes(pose) ? "hand" : "bar") :
    i>12 || t>=820 ? "belt" : t>=660 ? "hand" : "bar";
  const sample = i<9 || (i===9 && t<550) ? null :
    i<12 || (i===12 && t<1890) ? "stranger" : i===14 && t>=280 ? "bar" : "jack";
  return {pub,guest,pose,ordinary,sample,
    barrel:i>=2 || (i===1 && t>=890),
    flame:!still && t%490>=220 ? "hearth_b" : "hearth_a",
    steady:i===8 && guest[0]==="offer_grip",
    gap:i===14 && t>=1040,
    dark:i===14 ? ease((t-1040)/600) : 0,
    fall:i===14 && !still ? clamp((t-1180)/240) : 0,
    drop:i===14 && !still ? clamp((t-1970)/960) : 0,
    fade:i===14 ? ease((t-(still?1970:2540))/(still?1080:510)) : 0};
}

export function createC01Painter(ctx,images,extra,still) {
  ctx.imageSmoothingEnabled=false;
  const {poses,handle,waist,stowHand}=extra;
  function draw(cell,at,scale=1,anchor=cell.anchor) {
    const [,,w,h]=cell.rect;
    ctx.drawImage(images[cell.sheet],...cell.rect,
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
  function body(pose,at,belt) {
    const cell=poses[pose]??cells.jack[pose];
    draw(cell,at);
    if(!belt)return;
    const origin=sub(at,cell.anchor);
    draw(poses.belt_tankard,add(origin,waist[pose]));
    if(pose==="stow_tankard")draw(poses.stow_grip_front,add(origin,stowHand),1,[0,0]);
  }
  function floorGap() {
    ctx.fillStyle="#07050c";
    ctx.beginPath();
    ctx.ellipse(164,154,64,12,0,0,Math.PI*2);
    ctx.fill();
  }
  function room(frame) {
    const {pub,guest,pose,ordinary,sample,barrel,flame,steady,gap,dark,fall}=frame;
    ctx.drawImage(images.background,0,0);
    draw(cells.props[flame],marks.hearth);
    ctx.drawImage(images.hearth_front,...marks.grate);
    if(barrel)draw(cells.props.barrel_released,marks.barrel);
    if(gap)floorGap();
    const actors=[[pub[1][1],()=>draw(poses[pub[0]]??cells.publican[pub[0]],pub[1])]];
    if(guest)actors.push([guest[1][1],()=>draw(cells.stranger[guest[0]],guest[1],guest[2])]);
    actors.push([marks.jack[1],()=>{
      if(!gap)return body(pose,marks.jack,ordinary==="belt");
      // A single floor lip masks the entire dressed actor.
      ctx.save();
      ctx.beginPath();
      ctx.rect(0,0,384,166);
      ctx.clip();
      const y=still ? (pose==="loss_of_support"?157:190) : 157+Math.round(33*fall*fall);
      body(pose,[164,y],true);
      ctx.restore();
    }]);
    for(const [,paint] of actors.sort(([a],[b])=>a-b))paint();
    if(ordinary==="bar")draw(cells.props.tankard_ordinary,marks.tankard);
    if(steady)draw(cells.grips.stranger_grip,guest[1]);
    if(ordinary==="hand" || sample==="jack")
      held(pose==="raise_drink"?"jack_drink":"jack_grasp",marks.jack,ordinary==="hand");
    if(sample==="stranger")held("stranger_grip",guest[1]);
    if(sample==="bar")draw(cells.props.pint_luminous,marks.sample);
    if(pose==="reach")draw(cells.grips.jack_reach,marks.jack);
    if(dark){
      ctx.fillStyle="rgba(9,8,19,"+dark*.88+")";
      ctx.fillRect(0,0,384,216);
    }
  }
  let prior;
  return (i,t)=>{
    const frame=shot(i,t,still);
    const {pose,drop,fade}=frame;
    const stamp=fade===1 ? "black" : JSON.stringify(frame);
    if(stamp===prior)return;
    prior=stamp;
    if(pose==="fall_flail"){
      ctx.fillStyle="#383349";
      ctx.fillRect(0,0,384,216);
      ctx.save();
      ctx.filter="brightness(0.09)";
      body(pose,[164,184+Math.round(154*drop*drop)],true);
      ctx.restore();
    }else room(frame);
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
