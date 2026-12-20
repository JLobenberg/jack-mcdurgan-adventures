// Small brass-bound chest for sites without a supplied treasure sprite.
// Draw once per lid state at native pixel size and use the prop texture cache.
export function treasureArt(open) {
  const tile = document.createElement("canvas");
  tile.width=32;
  tile.height=24;
  const ctx=tile.getContext("2d");
  function rect(x,y,w,h,color) {
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  const ink="#2b1b19", wood="#894423", light="#ce7838", brass="#d89939", shine="#ffe18a";
  rect(1,9,30,15,ink);
  rect(2,10,28,12,wood);
  for (const y of [11,15,19]) {
    rect(2,y,28,1,light);
    rect(2,y+2,28,1,"#58291f");
  }
  const top=open ? 0 : 3;
  rect(3,top,26,9,ink);
  rect(1,top+2,30,8,ink);
  rect(4,top+1,24,6,light);
  rect(2,top+3,28,6,wood);
  rect(2,top+4,28,1,light);
  for (const x of [5,23]) {
    rect(x-1,top,6,23-top,ink);
    rect(x,top+1,4,21-top,brass);
    rect(x,top+1,1,21-top,shine);
    for (const y of [top+3,18]) rect(x+2,y,1,2,ink);
  }
  rect(1,10,30,3,ink);
  if (open) {
    rect(2,6,28,7,ink);
    rect(4,7,24,2,"#502822");
    rect(3,12,26,1,brass);
  } else {
    rect(2,11,28,1,brass);
    rect(12,9,8,8,ink);
    rect(13,10,6,6,brass);
    rect(13,10,6,1,shine);
    rect(15,12,2,3,ink);
  }
  return {id:open?"chest-open":"chest-shut",size:[32,24],url:tile.toDataURL()};
}
