// Single geometry source for the immutable C01 PNGs. All coordinates are
// integer native pixels. Atlas rows are generated in the supplied cell order.
export const artRoot = "../../assets/art-staging/test5-opening/c01/";
export const sheets = {
  background:["c01-tavern-background.png",384,216,"58b6772cfd1825ba3230330a8f72538c4cc6f07cc76e1519996b5a34ac91e558"],
  hearth_front:["c01-hearth-front.png",34,28,"24ed591cc59775221578615b3c65981fe8a7e9fe1727a936d3b4a8c7c2d3bec4"],
  jack:["c01-jack-poses.png",576,480,"e92f35e0ae89f9df817ab1c2509b364e9292eb0993ed2da660e9a4871e0cb1f1"],
  publican:["c01-publican-poses.png",576,320,"1e1055f041858bce218d66e391549c2b154e77bfcf012687f8c8e9b987430576"],
  stranger:["c01-stranger-poses.png",360,320,"254f0474ce12f067b38bf3f425460b1328cb228913c9448a37a858b6efd45da4"],
  props:["c01-props.png",192,128,"bd05a9d7ed15bcc1002f7585446b4700156d157898849569f30695075f7ac0ae"],
  grips:["c01-hand-overlays.png",576,160,"87ccc6f70ae106505a9eccb9a1683b9fb1a17098b94bb2f28fae5b44d5cd25d6"]
};
function atlas(sheet,w,h,anchor,names) {
  const cols = sheets[sheet][1]/w;
  return Object.fromEntries(names.split(" ").map((id,i)=>[id,{
    sheet, rect:[i%cols*w,Math.floor(i/cols)*h,w,h],anchor
  }]));
}
export const cells = {
  jack:atlas("jack",144,160,[70,150],"idle nod gesture_left gesture_right boast knot_prepare knot_pull delight reach grasp raise_drink swallow_interrupt"),
  publican:atlas("publican",144,160,[76,153],"carry_stride_a carry_stride_b carry_stride_c lower_barrel listen nod wipe_glass folded_arms"),
  stranger:atlas("stranger",120,160,[66,151],"listen walk_a walk_b offer_grip offer_release retract"),
  props:atlas("props",64,64,[32,61],"tankard_ordinary pint_luminous pint_luminous_tilted hearth_a hearth_b barrel_released"),
  grips:atlas("grips",144,160,[70,150],"jack_grasp jack_drink stranger_grip jack_reach")
};
cells.grips.stranger_grip.anchor = [66,151];
Object.assign(cells.grips.jack_grasp,{hand:[102,63]});
Object.assign(cells.grips.jack_drink,{hand:[93,42]});
Object.assign(cells.grips.stranger_grip,{hand:[23,61]});
cells.props.pint_luminous.handle = [42,47];
cells.props.pint_luminous_tilted.handle = [43,47];

export const marks = {
  jack:[164,157], initial:[281,159], lower:[137,145], stand:[58,154], barrel:[97,145],
  tankard:[222,84], sample:[221,84], offer:[275,159], hearth:[14,114], grate:[0,101]
};
export const approach = [[0,354,116,.72],[250,344,127,.75],[800,327,159,.96],[1450,275,159,1],[1600,275,159,1]];
export const carry = ["carry_stride_a","carry_stride_c","carry_stride_b","carry_stride_c"];
export const walk = ["listen","walk_a","listen","walk_b"];

export const add = (a,b) => [a[0]+b[0],a[1]+b[1]];
export const sub = (a,b) => [a[0]-b[0],a[1]-b[1]];
export function hand(name,at) {
  const {anchor,hand} = cells.grips[name];
  return add(at,sub(hand,anchor));
}
// The stranger leans in with the glass, keeping it registered all the
// way from [232,69] to [196,70]. The prop never flies between hands.
export const contact = add(marks.offer,sub(hand("jack_grasp",marks.jack),hand("stranger_grip",marks.offer)));

const point = a => Array.isArray(a) && a.length === 2 && a.every(Number.isInteger);
const required = ["secure","fall_a","fall_b","alarm"];
export function supplemental(data) {
  const poses = data?.poses;
  if (data?.version !== 1 || !point(data.belt) || !point(data.handle) ||
      !poses || required.some(id=>!Object.hasOwn(poses,id))) throw Error("Missing C01 action art");
  const files = {};
  for (const [id,pose] of Object.entries(poses)) {
    const {file,rect,size,anchor,tankard} = pose;
    if (typeof file !== "string" || !/^[\w-]+\.png$/.test(file) || !point(anchor) ||
        !point(size) || !Array.isArray(rect) || rect.length!==4 || !rect.every(Number.isInteger) ||
        rect[0]<0 || rect[1]<0 || rect[2]<=0 || rect[3]<=0 ||
        rect[0]+rect[2]>size[0] || rect[1]+rect[3]>size[1] ||
        ((id==="secure" || id.startsWith("fall_")) && !point(tankard) && tankard!=="baked"))
      throw Error("Invalid C01 pose "+id);
    if (files[file] && (files[file][1]!==size[0] || files[file][2]!==size[1])) throw Error("C01 sheet size mismatch");
    files[file]=[file,...size];
  }
  return {files,poses,handle:data.handle,belt:data.belt};
}
