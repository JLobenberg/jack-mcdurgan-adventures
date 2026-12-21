import {insideRect,cartPose} from "../sim/freight.js";
import {cellHash} from "./terrain.js";

function image(url) {
  const img=new Image();
  img.src=url;
  return img;
}
const underkeep=name=>"./assets/art-staging/dark-dungeon-starter/underkeep-"+name+".png";
const trap=name=>"./assets/art-staging/dungeon-trap-kit/"+name+".png";

export async function paintMasonry(ctx,plan) {
  const tiles=["floor-a","floor-b","floor-c","wall-repeat","wall-left-end","wall-right-end"].map(n=>image(underkeep(n)));
  const atlas=image("./assets/art-staging/environmental-batch-5/tiles/cellar-atlas.png");
  await Promise.all([...tiles,atlas].map(i=>i.decode()));
  const {rows}=plan;
  ctx.fillStyle="#111217";
  ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
  rows.forEach((row,y)=>{
    for(let x=0;x<row.length;x++){
      const seed=cellHash(x,y);
      if(row[x]===".") {
        const chamber=plan.chambers.find(c=>insideRect({x,y},c.rect));
        const band=plan.finishes?.[chamber?.id];
        const border=chamber && (x===chamber.rect[0]+1 || x===chamber.rect[2]-2 ||
          y===chamber.rect[1]+1 || y===chamber.rect[3]-2);
        if(!chamber || (band!==undefined && !border) || seed%29===1){
          ctx.drawImage(atlas,(seed%4)*16,16*(band??3),16,16,x*16,y*16,16,16);
          ctx.fillStyle="#15152755";ctx.fillRect(x*16,y*16,16,16);
        } else ctx.drawImage(tiles[seed%3],x*16,y*16);
        if(border && seed%4===1) {
          ctx.fillStyle="#a88458";ctx.fillRect(x*16+7,y*16+7,2,2);
        }
        if(row[x-1]==="#" || row[x+1]==="#" || rows[y-1]?.[x]==="#"){
          ctx.fillStyle="#080a104f";ctx.fillRect(x*16,y*16,16,16);
        }
      } else if(rows[y+1]?.[x]==="."){
        const index=row[x-1]==="."?4:row[x+1]==="."?5:3;
        ctx.drawImage(tiles[index],x*16,y*16-16);
      } else if(row[x-1]==="." || row[x+1]==="." || rows[y-1]?.[x]==="."){
        ctx.fillStyle="#37393e";ctx.fillRect(x*16,y*16,16,16);
        ctx.fillStyle="#555554";ctx.fillRect(x*16+1,y*16+1,14,2);
        ctx.fillStyle="#262832";ctx.fillRect(x*16,y*16+14,16,2);
      }
    }
  });
  for(const c of plan.chambers) {
    const [l,t,r,b]=c.rect;
    const light=ctx.createRadialGradient((l+r)*8,(t+b)*8,4,(l+r)*8,(t+b)*8,Math.max(r-l,b-t)*9);
    light.addColorStop(0,plan.number===2?"#32938926":"#ffbf6726");
    light.addColorStop(1,"#0a07142e");
    ctx.fillStyle=light;
    for(let y=t;y<b;y++) for(let x=l;x<r;x++) if(rows[y][x]===".") ctx.fillRect(x*16,y*16,16,16);
  }
  for(const cart of plan.carts) {
    const rail=image(trap("trap-rail")); await rail.decode();
    for(let x=cart.x-1;x<cart.end;x+=2) ctx.drawImage(rail,x*16,cart.y*16-8);
  }
}

// Only upload the nearby animated machinery, never a whole floor per tick.
export function freightLayer(room,ctx) {
  const {plan}=room;
  const art=Object.fromEntries(["trap-carriage-idle","trap-carriage-armed-a","trap-carriage-armed-b",
    "trap-carriage-reset","trap-shutoff-off","trap-shutoff-on","barred-gate-closed","barred-gate-open"].map(n=>[n,image(trap(n))]));
  const ink="#1b191e",brass="#d78a38",shine="#ffe09a",live="#71ffe1",wood="#734228";
  const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
  function line(x,y,X,Y,c,w=2) {
    const n=Math.max(Math.abs(X-x),Math.abs(Y-y),1);
    for(let i=0;i<=n;i++) box(x+(X-x)*i/n-w/2,y+(Y-y)*i/n-w/2,w,w,c);
  }
  function ring(x,y,r,c,w=2) {
    for(let i=0;i<r*7;i++) box(x+r*Math.sin(i/r),y+r*Math.cos(i/r),w,w,c);
  }
  function stamp(name,x,y) {
    const img=art[name];
    if(img.naturalWidth) ctx.drawImage(img,x-img.width/2,y-img.height);
  }
  function label(s,x,y) {
    ctx.font="bold 10px monospace";ctx.textAlign="center";
    box(x-s.length*3-3,y-10,s.length*6+6,13,ink);
    ctx.fillStyle=shine;ctx.fillText(s,x,y);
  }
  function emblem(kind,x,y,on,frame,size=2) {
    const metal=on?live:shine;
    if(kind==="wheel" || kind==="valve") {
      const r=size*6;
      for(let i=0;i<8;i++) {
        const a=i*Math.PI/4+(on?frame*.09:0);
        line(x,y,x+r*Math.cos(a),y+r*Math.sin(a),wood,4);
        line(x,y,x+r*Math.cos(a),y+r*Math.sin(a),brass,1);
        box(x+(r+1)*Math.cos(a)-2,y+(r+1)*Math.sin(a)-2,6,6,ink);
      }
      ring(x,y,r-1,wood,4);ring(x,y,r,metal);
      box(x-3,y-3,6,6,brass);
      if(kind==="valve") line(x,y,x+(on?8:-8),y-8,metal,4);
    } else if(kind==="bell") {
      ring(x,y-8,3,brass);
      box(x-5,y-6,11,3,metal);box(x-7,y-3,15,8,brass);
      box(x-5,y-3,3,8,metal);box(x-10,y+5,21,3,metal);box(x-2,y+8,5,3,brass);
    } else if(kind==="cask") {
      box(x-8,y-9,17,19,wood);
      for(let i=-6;i<=6;i+=4) box(x+i,y-8,2,18,brass);
      for(let i of [-6,5]) box(x-9,y+i,19,3,metal);
    } else if(kind==="hook") {
      line(x,y-9,x,y+7,metal,3);line(x,y+7,x-7,y+4,metal,3);box(x-8,y,3,5,metal);
      ring(x,y-8,3,metal);
    } else if(kind==="balance") {
      box(x-1,y-9,3,18,brass);line(x-10,y+(on?0:-4),x+10,y+(on?0:4),metal);
      for(const i of [-1,1]) box(x+i*10-4,y+(on?0:i*4)+3,9,3,metal);
    } else if(kind==="key") {
      ring(x-5,y-5,4,metal,3);line(x-2,y-2,x+7,y+7,metal,3);box(x+7,y+2,4,3,metal);
    } else {
      ring(x,y,8,metal);ring(x,y,5,brass);box(x-2,y-2,5,5,on?live:ink);
    }
  }
  let last=-1;
  return (snap,mesh)=>{
    const frame=Math.floor(snap.tick/4);
    const crossing=plan.carts.some(c=>Math.abs(snap.player.y-c.y)<10 && Math.abs(snap.player.x-c.x)<27);
    const sample=crossing?snap.tick:frame*4;
    if(last===sample) return;
    last=sample;
    const f=snap.mechanisms, W=ctx.canvas.width,H=ctx.canvas.height;
    const cx=Math.round(snap.player.x),cy=Math.round(snap.player.y);
    mesh.position.set(cx,.04,cy);
    ctx.setTransform(1,0,0,1,W/2-cx*16,H/2-cy*16);
    ctx.clearRect(cx*16-W/2,cy*16-H/2,W,H);
    const near=(x,y)=>Math.abs(x-cx)<W/32+5 && Math.abs(y-cy)<H/32+5;
    for(const [path,points] of plan.pipes) {
      const active=path.every((n,i)=>Number(f[plan.circuit.nodes[i]]||0)===n);
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i-1].map(v=>v*16),[X,Y]=points[i].map(v=>v*16);
        line(x,y,X,Y,ink,8);line(x,y,X,Y,brass,6);line(x,y,X,Y,active?"#198885":wood,4);
        const d=Math.hypot(X-x,Y-y);
        for(let k=0;k<d;k+=16) box(x+k*(X-x)/d-3,y+k*(Y-y)/d-3,7,7,wood);
        if(active) for(let k=frame*2%16;k<d;k+=16) box(x+k*(X-x)/d-1,y+k*(Y-y)/d-1,3,3,live);
      }
    }
    for(const g of snap.gates) if(near(g.x,g.y)) {
      const x=g.x*16,y=g.y*16;
      if(g.art==="bars") {
        if(g.w>g.h) for(let n=-g.w/2+1;n<g.w/2;n+=2) stamp(g.open?"barred-gate-open":"barred-gate-closed",x+16*n,y+8);
        else if(!g.open) for(let n=-g.h*8;n<g.h*8;n+=8) {
          box(x-6,y+n,12,8,ink);box(x-4,y+n,8,6,"#737889");box(x-1,y+n,2,4,brass);
        }
      }
      if(g.art==="crack" && !g.open) {
        box(x-24,y-12,48,20,"#53525a");
        for(let i=0;i<3;i++) box(x-23+i*16,y-11,14,8,"#34353b");
        line(x-3,y-12,x+3,y-3,shine);line(x+3,y-3,x-4,y+7,brass);
      }
    }
    for(const o of plan.fixtures) {
      if(!near(o.x,o.y) || (o.revealWhen && !f[o.revealWhen])) continue;
      const x=o.x*16,y=o.y*16,k=o.kind,on=f[o.flag];
      if(k==="chest") continue;
      if(k==="weight") {
        const drop=on?30:0;
        for(let j=-42;j<drop;j+=6) ring(x,y+j,3,brass);
        box(x-17,y+drop,34,37,ink);box(x-14,y+drop+2,28,32,"#555760");
        for(const i of [4,29]) box(x-16,y+drop+i,32,4,brass);
        box(x-4,y+drop+13,8,8,on?live:wood);
      } else if(k==="sockets") {
        for(let i=0;i<plan.sequence.order.length;i++) {
          const dx=x-24+16*i;
          box(dx-5,y-38,11,10,ink);box(dx-3,y-36,7,6,i<on?live:wood);
        }
      } else if(k==="stairs") {
        for(let i=0;i<6;i++) {box(x-23,y-16+i*5,46,5,ink);box(x-22,y-16+i*5,44,2,"#ae9a7b");}
        if(o.label) label(o.label,x,y-19);
      } else if(k==="chain") {
        for(let i=0;i<4;i++) ring(x,y-8+i*4,2,brass,1);
        for(let i=-1;i<=1;i++) line(x+i*9,y+27,x+i*9+5,y+24,"#c1a380",1);
      } else if(k==="lift" || k==="bridge") {
        const w=k==="bridge"?25:o.flag===room.dungeon.completion?64:23,h=k==="bridge"?144:w;
        box(x-w,y-h,2*w,2*h,ink);
        for(let n=-h+2;n<h-2;n+=8) {
          const offset=on && k==="lift"?frame%8:0;
          box(x-w+2,y+n+offset,2*w-4,7,wood);box(x-w+3,y+n+offset,2*w-6,1,"#aa7741");
          for(const i of [-1,1]) box(x+i*(w-6),y+n+2,2,2,brass);
        }
        if(k==="bridge") {if(!on) box(x-w,y-h,w*2,h*2,"#1a597dcc");continue;}
        for(const i of [-1,1]) {
          box(x+i*(w-8)-5,y-h,12,2*h,ink);
          for(let j=-h;j<h;j+=8) ring(x+i*(w-8),y+j+(on?frame%8:0),3,brass);
        }
        emblem("socket",x,y,on,frame);
      } else if(k==="vent") {
        box(x-10,y-6,20,12,ink);
        for(let n=-8;n<10;n+=4) box(x+n,y-5,2,10,on?"#686961":brass);
      } else if(k==="note" || k==="desk") {
        box(x-13,y-10,26,19,ink);box(x-12,y-9,24,14,wood);box(x-6,y-10,13,12,shine);
        for(let i=0;i<3;i++) box(x-4,y-8+i*3,8-i,1,wood);
      } else if(k==="lever") stamp(on?"trap-shutoff-off":"trap-shutoff-on",x,y+8);
      else {
        if(k==="key" && on) continue;
        if(o.scene) {
          if(k==="hook") emblem("cask",x,y+12,false,frame);
          if(k==="bell") stamp("barred-gate-open",x+22,y+7);
          if(k==="wheel") for(let i=-20;i<=16;i+=4) ring(x-12,y+i,2,brass,1);
          if(k==="cask") box(x-19,y+10,39,5,brass);
        }
        if(k==="balance" && o.control==="weigh") {
          const load=snap.blocks.reduce((v,b)=>v+(b.n===b.steps?b.weight:0),0);
          label(load+" / "+plan.scale.goal,x,y-21);
          line(x-15,y+13,x+15,y+13,ink,4);
          box(x,y+10,2,6,shine);
          box(x+Math.max(-15,Math.min(15,(load-plan.scale.goal)*3)),y+11,3,5,load>plan.scale.goal?"#ff7661":live);
        }
        box(x-12,y-13,25,24,ink);box(x-11,y+8,23,2,on?live:brass);
        if(k!=="cargo") emblem(k,x,y-3,on,frame,o.size);
        if(o.label) label(o.label,x,k==="cargo"?y+1:y-21);
      }
    }
    for(const b of snap.blocks || []) if(b.weight) {
      const x=b.x*16,y=b.y*16,w=7+b.weight;
      box(x-w,y-10,2*w,18,ink);box(x-w+1,y-9,2*w-2,16,wood);
      for(const n of [-1,1]) box(x+n*(w-3),y-8,2,15,b.weight===6?"#96a7b7":brass);
      label(String(b.weight),x,y+3);
    }
    for(const cart of plan.carts) {
      const at=cartPose(cart,Math.max(0,snap.tick-1),f[cart.off]);
      if(at.warning) for(let i=cart.x;i<=cart.end;i++) box(i*16,cart.y*16-1,7,3,frame%4<2?shine:brass);
      stamp("trap-carriage-"+at.frame,Math.round(at.x*16),at.y*16+8);
    }
    mesh.material.map.needsUpdate=true;
  };
}
