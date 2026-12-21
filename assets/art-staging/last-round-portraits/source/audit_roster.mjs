// Offline audit against pinned source; never writes or imports modified game code.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const repo=path.resolve(process.argv[2]);
const pkg=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const {buildWorld,director}=await import(pathToFileURL(path.join(repo,'src/data/bitterRivals.js')));
const {indexPortraits}=await import(pathToFileURL(path.join(repo,'src/ui/portraits.js')));
const old=JSON.parse(fs.readFileSync(path.join(repo,'assets/art-staging/dialogue-portraits/manifest.json'),'utf8'));
const plan=JSON.parse(fs.readFileSync(path.join(pkg,'handoff.json'),'utf8'));
const portraits=indexPortraits(old,'./assets/art-staging/dialogue-portraits','approved.jpg');
const chars={};
const rooms=buildWorld({story:{flags:{co_friends:true,tc3_bitter_accepted:true}}},chars,portraits);
assert.equal(Object.keys(rooms).length,12);
const speaking=new Set();
function scan(node) {
  if(node&&typeof node==='object'){
    if(node.speaker) speaking.add(node.speaker);
    for(const n of Object.values(node))scan(n);
  }
}
for(const room of Object.values(rooms)){
  scan(room.conversations);
  for(const npc of room.npcs||[])if(npc.dialogue)speaking.add(npc.name);
}
for(const script of Object.values(director.scripts))for(const [speaker] of script)speaking.add(speaker);
const planned=new Set([...plan.reuseExisting,...plan.proposedManifestRows].map(x=>x.speakerNames[0]));
assert.deepEqual([...speaking].sort(),[...planned].sort());
for(const e of plan.reuseExisting)for(const n of e.speakerNames)assert(portraits.has(n),n);
for(const e of plan.proposedManifestRows)for(const n of e.speakerNames)assert(!portraits.has(n),n);
const map=indexPortraits({...old,portraits:[...old.portraits,...plan.proposedManifestRows]},'./assets/art-staging/dialogue-portraits','approved.jpg');
buildWorld({story:{flags:{co_friends:true,tc3_bitter_accepted:true}}},chars,map);
for(const n of speaking)assert(map.has(n),n);
for(const n of ['Nell','Chicken','Echo Custodian','Tasting Steward','Doug','Wimblydumf','Swiggity Swoggity','Mr. Doofy','Stagblat Ongadonx',''])assert(!map.has(n),n);
console.log(JSON.stringify({rooms:Object.keys(rooms),speakerNames:[...speaking].sort(),existingMapped:plan.reuseExisting.length,proposed:plan.proposedManifestRows.length,result:'PASS: all 12 primary speaker names resolve in candidate in-memory map without a runtime edit'},null,2));
