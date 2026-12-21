// Offline, pinned-source visual mockup only. Not imported by the game.
// Require @napi-rs/canvas; run with the pinned reference files in ../../refs
// (see README.md). Existing production assets are read, never overwritten.
const fs=require("fs"),path=require("path"),assert=require("assert/strict");
const {createCanvas,loadImage}=require("@napi-rs/canvas");
const pack=path.resolve(__dirname,".."),refs=path.resolve(pack,"../refs"),out=path.join(pack,"previews");
const read=name=>fs.readFileSync(path.join(refs,name),"utf8");
const clamp=t=>Math.min(1,Math.max(0,t));
const lerp=(a,b,t)=>a+(b-a)*clamp(t);
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const W=384,H=216;
function can(w=W,h=H){const c=createCanvas(w,h); c.getContext("2d").imageSmoothingEnabled=false;return c;}
function png(c,n){fs.writeFileSync(path.join(out,n),c.toBuffer("image/png"))}
function box(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function shape(ctx,pts,color){ctx.fillStyle=color;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}
(async()=>{
 const load=n=>loadImage(path.join(refs,n)); const [jack,mug,drink,arch,pillar,wall,floor]=await Promise.all(
 ['jack.png','beer-tankard-game.png','jack-drink.png','underkeep-arch.png','under-load-bearing-pillar.png','underkeep-wall-repeat.png','underkeep-floor-a.png'].map(load));
 const stranger=await loadImage(path.join(pack,"sprites/opening-stranger.png")),fall=await loadImage(path.join(pack,"sprites/jack-fall.png"));
 const sheet=JSON.parse(read("manifest.json")).sheets.find(s=>s.id==="jack-drink");
 const paintInterior=new Function(read("interior.js").replace("export function","function")+"\nreturn paintInterior")();
 const {drinkPose}=new Function("pieBanter",read("companyActions.js").replace(/^import .*\n/m,"").replaceAll("export function","function")+"\nreturn {drinkPose}")([]);
 const {handle,drawFist,pubGrip}=new Function(read("tankard.js").split("// Art pixels relative to the feet.")[0].replace(/^import .*\n/gm,"").replaceAll("export const","const").replaceAll("export function","function")+"\nreturn {handle,drawFist,pubGrip}")();
 const src=read("companyStage.js");
 let body=src.slice(src.indexOf("function pub(canvas, sheet)"),src.indexOf("export function createCompanyStage"));
 // Only replace asynchronicity of Image loading for the original comparison.
 const loadStart=body.indexOf("  const jack = new Image()"),loadEnd=body.indexOf("  return (beat",loadStart);
 assert(loadStart>=0&&loadEnd>loadStart);body=body.slice(0,loadStart)+body.slice(loadEnd);
 const vs=body.indexOf("      // A backlit hood."),ve=body.indexOf("    } else {",vs);
 assert(vs>=0&&ve>vs);
 const newBlock=`      ctx.save();
      ctx.translate(410-Math.round(148*arrival),57);
      ctx.drawImage(stranger,luminous ? 40 : 0,0,40,40,-50,-6,100,100);
      ctx.restore();
`;
 const draft=body.slice(0,vs)+newBlock+body.slice(ve);
 const args=["document","paintInterior","jack","mug","drink","stranger","lines","clamp","handle","drawFist","pubGrip","drinkPose"];
 const vals=[{createElement:()=>can(1,1)},paintInterior,jack,mug,drink,stranger,{wild_pint:new Array(6)},clamp,handle,drawFist,pubGrip,drinkPose];
 const make=b=>new Function(...args,b+"\nreturn pub")(...vals);
 const current=make(body),updated=make(draft);
 // Source-identical before/after normal scene frames. No new fade or fall here.
 for(const [k,b,t] of [["arrived",1,2],["offer",2,1.2],["sip",5,.7]]){
  const a=can(),z=can();current(a,sheet)(b,t,true);updated(z,sheet)(b,t,true);
  png(a,"before-"+k+".png");png(z,"after-"+k+".png");
  const A=a.getContext("2d").getImageData(0,0,W,H).data,Z=z.getContext("2d").getImageData(0,0,W,H).data;
  let n=0,minX=W,minY=H,maxX=0,maxY=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   let j=4*(y*W+x);if(A[j]!==Z[j]||A[j+1]!==Z[j+1]||A[j+2]!==Z[j+2]||A[j+3]!==Z[j+3]){
    n++;minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);
   }
  }
  assert(n>0&&minX>=212&&maxX<312&&minY>=51&&maxY<=151);
  console.log(k,"same-source diff only stranger bounds",n,minX,minY,maxX,maxY);
 }
 // One pre-painted pub background (exact current crop). Scene-only reusable layers.
 const backing=can(384,256);paintInterior(backing.getContext("2d"),"opening");
 const room=can();room.getContext("2d").drawImage(backing,64,0,256,144,0,0,W,H);
 function drawVisitor(g){g.drawImage(stranger,40,0,40,40,212,51,100,100)}
 function mugOnGrip(g,x,y,ang,s){
  g.save();g.translate(x,y);g.rotate(ang);g.scale(-1,1);
  g.drawImage(mug,-17.2*s*handle.x,-16.4*s*handle.y,17.2*s,16.4*s);
  g.scale(.8*s,.8*s);g.translate(-3,-3);drawFist(g);g.restore();
 }
 function jackPub(g,t,drop=0){
  const gr=drinkPose(sheet,1,t);
  g.save();g.translate(176,Math.round(drop));
  if(drop<2){
   box(g,-22,115,44,10,"#361d15");
   for(const x of [-18,11]){box(g,x,122,7,29,"#361d15");box(g,x,148,9,4,"#361d15")}
   box(g,-20,116,40,4,"#c47b39");
  }
  g.drawImage(drink,gr.frame*24,0,24,32,-30,51,60,80);
  // Reuse exact same mug/pivot/mirror. Reflection supplies the new light; the
  // old radial glow diminishes as the floor opens.
  g.save();g.translate(gr.x,gr.y);g.rotate(gr.angle);g.scale(-1,1);
  const q=1-clamp((t-.65)/.7);if(q>0){
   const glow=g.createRadialGradient(-21,0,2,-21,0,40);
   glow.addColorStop(0,"#ffed80");glow.addColorStop(1,"#ff9f0000");
   g.globalAlpha=q;g.fillStyle=glow;g.fillRect(-62,-40,82,80);g.globalAlpha=1;
  }
  g.drawImage(mug,-43*handle.x,-41*handle.y,43,41);g.scale(2,2);g.translate(-3,-3);drawFist(g);
  g.restore();g.restore()
 }
 // Pixel-stepped broken reflection: no new effect texture, no flash or blur.
 function ring(g,t,staticMode=false){
  let u=staticMode?.32:clamp((t-.16)/.98);
  const radius=9+54*ease(u),opacity=(1-clamp((t-1.02)/.35))*.74;
  if(opacity<=0)return;g.save();g.globalAlpha=opacity;
  for(const [r,col] of [[radius,"#d5a55b"],[radius*.64,"#9f693d"]]){
   let previous=null;
   for(let i=0;i<112;i++){
    let a=i*Math.PI*2/112;
    if((i%29)>23||i>48&&i<58){previous=null;continue;}
    const x=Math.round(204+Math.cos(a)*r),y=Math.round(142+Math.sin(a)*r*.29);
    if(previous){const [px,py]=previous;const n=Math.max(Math.abs(x-px),Math.abs(y-py),1);for(let j=0;j<=n;j++)box(g,lerp(px,x,j/n),lerp(py,y,j/n),2,1,col)}
    previous=[x,y];
   }
  }
  g.restore()
 }
 // Break only the floor region around the stool. Receding plank strips use
 // the existing floor crop; no room layout, collision or lore change.
 function floorBreak(g,u){
  u=ease(u);
  const left=176-52*u,right=176+64*u,top=124-10*u,bottom=150+20*u;
  shape(g,[[left,top+6],[left+8,top],[right-16,top-2],[right,top+9],[right-8,bottom-4],[right-22,bottom],[left+14,bottom+2],[left,bottom-9]],"#11131a");
  shape(g,[[left,top+6],[left+8,top],[right-16,top-2],[right,top+9],[right-12,top+12],[right-19,top+5],[left+9,top+8]],"#533525");
  shape(g,[[left,bottom-9],[left+14,bottom+2],[right-22,bottom],[right-8,bottom-4],[right-22,bottom+5],[left+11,bottom+8]],"#ad713f");
  for(let k=0;k<4;k++){
   const y=top+11+k*9,w=22-3*k,delta=Math.round(17*u);
   if(w>0){
    g.drawImage(room,Math.round(left),Math.round(y),w,7,Math.round(left-delta),Math.round(y+u*k),w,7);
    g.drawImage(room,Math.round(right-w),Math.round(y),w,7,Math.round(right-w+delta),Math.round(y+u*(k+1)),w,7);
   }
  }
 }
 function pubFall(t){
  let gcan=can(),g=gcan.getContext("2d");g.drawImage(room,0,0);drawVisitor(g);
  if(t<.82){jackPub(g,t);ring(g,t);return gcan}
  const u=clamp((t-.82)/.58);
  floorBreak(g,u);
  // Draw Jack last above the developing gap, not through the floor.
  g.save();g.beginPath();g.rect(0,0,W,Math.round(150+12*u));g.clip();jackPub(g,t,Math.round(75*u*u));g.restore();
  ring(g,t);box(g,0,0,W,H,"rgba(6,10,16,"+(.32*u)+")");
  const rotated=can(),r=rotated.getContext("2d");box(r,0,0,W,H,"#15141b");
  r.save();r.translate(192,108);r.rotate(-.078*ease(u));r.scale(1+.075*u,1+.075*u);r.drawImage(gcan,-192,-108);r.restore();
  return rotated;
 }
 // Draw masonry using shipped Labyrinth pieces. Tints are compositor-only.
 function tinted(im,c){const a=can(im.width,im.height),g=a.getContext("2d");g.drawImage(im,0,0);g.globalCompositeOperation="source-atop";box(g,0,0,im.width,im.height,c);return a}
 const farArch=tinted(arch,"rgba(10,16,24,.50)"),midArch=tinted(arch,"rgba(8,12,18,.18)"),nearPillar=tinted(pillar,"rgba(6,8,14,.31)"),nearWall=tinted(wall,"rgba(6,8,14,.35)");
 function drawArch(g,img,cx,y,s){const w=Math.round(img.width*s),h=Math.round(img.height*s);g.drawImage(img,Math.round(cx-w/2),Math.round(y),w,h)}
 const grips=[[26,15],[23,18],[28,13]];
 function fallingJack(g,frame,cx,cy,s,angle){
  g.save();g.translate(Math.round(cx),Math.round(cy));g.rotate(angle);g.scale(s,s);g.drawImage(fall,frame*32,0,32,32,-16,-16,32,32);
  const [gx,gy]=grips[frame]; mugOnGrip(g,gx-16,gy-16,-.20,1);g.restore();
 }
 function shaft(t){
  const a=can(),g=a.getContext("2d"),u=clamp((t-1.30)/1.65);
  box(g,0,0,W,H,"#101720");box(g,63,0,258,H,"#161f2a");box(g,126,0,132,H,"#10151e");
  // Three depth bands rising relative to falling Jack. Discrete shaded layers
  // preserve pixel clusters and clear hero silhouette.
  for(let i=-1;i<4;i++){
   const y=Math.round(i*82+146-u*129);
   drawArch(g,farArch,192,y,2.6);
  }
  for(let i=-1;i<3;i++){
   const y=Math.round(i*180+185-u*275);
   drawArch(g,midArch,192,y,5.5);
  }
  // Side wall and column silhouettes create foreground occlusion, but clear
  // central fall lane. Existing stone art; no new corridor asset.
  for(let i=-1;i<4;i++){
   const y=Math.round(i*96+118-u*365);
   g.drawImage(nearWall,0,y,56,112);g.drawImage(nearWall,328,y,56,112);
  }
  for(let i=-1;i<3;i++){
   const y=Math.round(i*228+215-u*430);
   g.drawImage(nearPillar,15,y,79,158);g.drawImage(nearPillar,290,y-44,79,158);
  }
  // A few restrained, square warm flecks recede and disappear; NOT attack FX.
  for(let i=0;i<7;i++){
   const q=clamp(u*1.6+i*.04);let x=146+((i*23)%86),y=151-i*16-q*105;
   if(y>0&&q<.92)box(g,x,y,2,2,i%2?"#9a733f":"#d0ab63")
  }
  const frame=u<.24?0:u<.67?1:2;
  const scale=lerp(2.3,1.32,u);
  fallingJack(g,frame,lerp(176,194,u)+Math.sin(u*Math.PI)*13,lerp(81,137,u),scale,lerp(-.17,-Math.PI*.92,ease(u)));
  box(g,0,0,W,H,"rgba(7,10,15,"+(.13*u)+")");
  return a
 }
 function scene(t,reduced=false){
  t=clamp(t/3.4)*3.4;
  if(reduced){
   const a=can(),g=a.getContext("2d");g.drawImage(room,0,0);drawVisitor(g);jackPub(g,.6);ring(g,.45,true);
   // Stationary composition, no tilt, tumble, panning or expanding ring.
   box(g,0,0,W,H,"rgba(0,0,0,"+ease((t-.75)/2.05)+")");return a;
  }
  if(t<1.30)return pubFall(t);
  if(t<1.55){
   const a=pubFall(t),g=a.getContext("2d");g.globalAlpha=ease((t-1.30)/.25);g.drawImage(shaft(t),0,0);g.globalAlpha=1;return a;
  }
  const a=shaft(t),g=a.getContext("2d");box(g,0,0,W,H,"rgba(0,0,0,"+ease((t-2.92)/.48)+")");return a;
 }
 for(const [label,t] of [["reflection",.74],["floor-split",1.27],["shaft-entry",1.55],["tumble",2.18],["recede",2.83],["black-match",3.4]])png(scene(t),"beat-"+label+".png");
 png(scene(1.4,true),"reduced-motion-sample.png");
 const frames=path.resolve(pack,"../gif-frames");fs.mkdirSync(frames,{recursive:true});
 for(let i=0;i<35;i++)fs.writeFileSync(path.join(frames,String(i).padStart(2,"0")+".png"),scene(i*.1).toBuffer("image/png"));
 console.log("Static storyboard and 3.4s sample sequence rendered; not a patched live game.");
})().catch(e=>{console.error(e);process.exitCode=1});
