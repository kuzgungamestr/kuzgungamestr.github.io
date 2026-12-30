import {frameForScreen} from '../frames.js'
import {football} from '../football.js'
import {coop} from '../games.js'
import assert from 'node:assert/strict'
let bytes=0,packed=0
for(let i=0;i<20;i++){
 const m=coop(i)
 for(let step=0;step<150;step++){
  m.play(0,{op:'input',n:step%20===0?6:2});m.tick()
  const s=m.view(),w=frameForScreen(s);
  bytes+=Buffer.byteLength(JSON.stringify(s));packed+=Buffer.byteLength(JSON.stringify(w))
  if(w.devices){
   w.by=Object.fromEntries(w.tiles.map(t=>[t.id,t]))
   for(const d of w.devices)for(const k of ['from','to','other'])d[k]=w.by[d[k]]||null;
   for(const [j,d] of w.devices.entries())for(const k of ['from','to','other'])assert.equal(d[k]?.id,s.devices[j][k]?.id)
  }
 }
}
console.log('Fener',bytes,packed,100-100*packed/bytes)
let done=0
assert.equal(packed<bytes,true)
for(let j=0;j<100;j++){
 let m=football()
 for(let k=0;k<3300&&!m.over();k++){
  const s=m.view()
  m.play(0,{n:8+(s.b.x>s.p[0].x?2:1)+(k%20===1?4:0)})
  if(k===90)m=football(JSON.parse(JSON.stringify(s)))
  m.tick()
 }
 if(m.over()){done++;assert.equal(m.view().score[m.view().winner],Math.max(...m.view().score))}
}
console.log('football',done)
assert.equal(done,100)
