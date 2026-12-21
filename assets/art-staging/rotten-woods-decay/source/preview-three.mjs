export * from "__VENDOR_THREE__";
import {Vector3, Color} from "__VENDOR_THREE__";
import {createCanvas} from "__NAPI_CANVAS__";
export class WebGLRenderer {
 constructor({canvas}){this.domElement=canvas;}
 setPixelRatio(){}
 setSize(w,h){this.domElement.width=w;this.domElement.height=h;}
 render(scene,camera){
  // Audit-only software adapter. Real Three transforms, meshes, material,
  // texture UVs, visibility and painter order are supplied by game renderer.
  scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
  const c=this.domElement,ctx=c.getContext("2d");
  ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle="#1c2b1c";ctx.fillRect(0,0,c.width,c.height);
  ctx.imageSmoothingEnabled=false;
  let objects=[];
  scene.traverseVisible(o=>{if(o.isMesh)objects.push(o)});
  objects.sort((a,b)=>a.renderOrder-b.renderOrder);
  const out=[];const debug=[];
  scene.traverse(o=>{if(o.isMesh&&o.renderOrder===99999)debug.push({visible:o.visible,width:o.material.map?.image?.width,height:o.material.map?.image?.height,pos:o.position.toArray(),count:o.geometry.attributes.position.count,uv:Array.from(o.geometry.attributes.uv?.array??[]),repeat:o.material.map?.repeat.toArray(),offset:o.material.map?.offset.toArray(),dataType:typeof o.material.map?.image?.data})});
  globalThis.auditDebug=debug;
  function pos(o,i){const a=o.geometry.attributes.position;const v=new Vector3().fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).project(camera);return [(v.x+1)*c.width/2,(1-v.y)*c.height/2];}
  for(let o of objects){
   const m=o.material;if(!m||Array.isArray(m)||m.visible===false)continue;
   const g=o.geometry,a=g.attributes.position,uv=g.attributes.uv;
   if(!a)continue;
   let image=m.map?.image;
   // Render-only preview layer: apply proposed decals to a COPY of the exact
   // ground canvas. The real scene/room/prop definitions remain unchanged.
   if(image?.width===1280&&image?.height===1024&&o.renderOrder===0&&globalThis.rotWoodDecals?.length){
    let overlay=globalThis.rotWoodGroundCopy;
    if(!overlay||overlay.original!==image){
      const composite=createCanvas(1280,1024);const c0=composite.getContext("2d");
      c0.imageSmoothingEnabled=false;c0.drawImage(image,0,0);
      for(const q of globalThis.rotWoodDecals)c0.drawImage(q.image,q.x*16-16,q.y*16-16);
      overlay={original:image,composite};globalThis.rotWoodGroundCopy=overlay;
    }
    image=overlay.composite;
   }
   const ppu=image&&image.width&&image.height;
   // All game sprite/effect/floor planes are four vertices with affine projection.
   if(ppu&&a.count===4&&uv&&(!image.data||typeof image.data==="function")){
    const [p0,p1,p2,p3]=[0,1,2,3].map(i=>pos(o,i));
    const trans=m.map;
    const u0=uv.getX(0)*trans.repeat.x+trans.offset.x,u1=uv.getX(1)*trans.repeat.x+trans.offset.x;
    const v0=uv.getY(0)*trans.repeat.y+trans.offset.y,v2=uv.getY(2)*trans.repeat.y+trans.offset.y;
    const sx=Math.round(u0*image.width),sy=Math.round((1-v0)*image.height),sw=Math.round((u1-u0)*image.width),sh=Math.round((v0-v2)*image.height);
    if(sw<=0||sh<=0)continue;
    if(o.renderOrder===99999){
     out.push({id:o.id,frame:sx/16,sourceRect:[sx,sy,sw,sh],corners:[p0,p1,p2,p3],position:o.position.toArray(),scale:o.scale.toArray(),layer:o.renderOrder,alphaTest:m.alphaTest,depthTest:m.depthTest});
    }
    // Use source texels and actual projected plane corners; no art substitutions.
    let tex=image, tx=sx,ty=sy,tw=sw,th=sh;
    const color=m.color?.getHexString();
    if(color&&color!=="ffffff"&&sw<=128&&sh<=128){
     tex=createCanvas(sw,sh);let tc=tex.getContext("2d");tc.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);
     tc.globalCompositeOperation="multiply";tc.fillStyle="#"+color;tc.fillRect(0,0,sw,sh);
     tc.globalCompositeOperation="destination-in";tc.drawImage(image,sx,sy,sw,sh,0,0,sw,sh);tx=ty=0;
    }
    ctx.save();ctx.imageSmoothingEnabled=false;
    ctx.setTransform((p1[0]-p0[0])/sw,(p1[1]-p0[1])/sw,(p2[0]-p0[0])/sh,(p2[1]-p0[1])/sh,Math.round(p0[0]),Math.round(p0[1]));
    ctx.globalAlpha=m.opacity??1;ctx.drawImage(tex,tx,ty,tw,th,0,0,sw,sh);ctx.restore();
   }else if(!m.map&&m.color&&a.count<500){
    // Approximate the untextured warning/active ring meshes with projected
    // triangles, using their real material colours. Not a GPU screenshot.
    let idx=g.index;const n=idx?idx.count:a.count;
    ctx.save();ctx.fillStyle="#"+m.color.getHexString();ctx.globalAlpha=m.opacity??1;ctx.beginPath();
    for(let i=0;i+2<n;i+=3){let p=[0,1,2].map(j=>pos(o,idx?idx.getX(i+j):i+j));ctx.moveTo(...p[0]);ctx.lineTo(...p[1]);ctx.lineTo(...p[2]);ctx.closePath()}
    ctx.fill();ctx.restore();
   }
  }
  globalThis.auditMeshes=out;
 }
}
