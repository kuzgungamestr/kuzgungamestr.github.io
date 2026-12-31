const assert=require('node:assert/strict'),M=require('./surus-motoru.js');
const tick=(s,c,n)=>{for(let i=0;i<n;i++)M.step(s,c);return s};
let s=M.create();tick(s,{gas:true},120);assert(s.speed>0&&s.position>0);tick(s,{gas:true,right:true},90);assert(s.lane>.65&&s.lane<=.9);
s=M.create();s.position=79;s.lane=.8;s.speed=3;M.step(s,{door:true});assert.equal(s.phase,'drive');s.speed=0;s.accel=0;M.step(s,{door:true});assert.equal(s.phase,'boarding');const parked=s.position;tick(s,{gas:true},120);assert.equal(s.people.length,0);assert.equal(s.position,parked);tick(s,{},220);assert.equal(s.people.length,2);assert.equal(s.phase,'drive');
s.position=188;M.step(s,{accept:true,door:true});tick(s,{},700);assert.equal(s.delivered,1);assert.equal(s.people.length,4);
s.speed=12;tick(s,{brake:true},140);assert(s.comfort<100&&s.speed>=0);
let missed=M.create();missed.position=92;M.step(missed,{});assert.equal(missed.missed,1);assert.equal(missed.index,1);
for(const kind of ['S','I','T']){
 let z=M.create(2);z.index=kind==='S'?0:kind==='I'?2:1;let a=M.current(z);
 z.time=kind==='I'?4:0;z.lane=a.lane;z.speed=14;z.position=kind==='T'?a.start+17:kind==='I'?a.mark-3:a.mark-.1;
 M.step(z,{gas:true});assert(z.comfort<100,kind);
}
function drive(s,guest){
 const r=M.road(s),v=s.speed;
 return {right:s.lane<.76,accept:guest&&r.offer,door:r.can,brake:r.delta<=r.warn&&v>.3,gas:r.delta>r.warn&&v<10&&r.delta>5};
}
for(let i=0;i<8;i++)for(let guest of [false,true]){
 const s=M.create(i);
 for(let j=0;j<20000&&s.phase!=='done';j++){
  M.step(s,drive(s,guest));assert(s.people.length<=8&&s.speed>=0);
 }
 if(s.phase!=="done")console.log(i,s.elapsed,s.position,s.index,s.speed,s.lane,s.phase)
 assert.equal(s.phase,'done');assert.equal(s.missed,0);assert.equal(s.people.length,0);
 assert.equal(!!s.bonus,guest);assert.equal(s.served,M.lines[i].stops.length);
 console.log(i+1,guest?'Kuzgo':'normal',s.served,s.delivered,s.bonus,s.comfort,s.exact,M.finishedScore(s),Math.round(s.time)+'s');
}
// Şerit ve ışık kurallarına uyan sürücü, her hatta üç yıldız alabilmeli.
for(let id=0;id<8;id++){
 const s=M.create(id);
 for(let j=0;j<24000&&s.phase!=='done';j++){
  const a=M.current(s),r=M.road(s),d=a.mark-s.position;
  let lane=.76;
  if(a.kind==='S'&&d>=0||a.kind==='T'&&r.car!==null&&r.car>=s.position-3||a.kind==='B'&&r.car!==null&&r.car>=s.position-3)lane=1-a.lane;
  const stopLight=r.signal&&(r.red||r.amber)&&d>=3&&d-3<=r.warn+1;
  const slow=a.kind==='B'&&d<23&&d>=0;
  const c=drive(s,true);
  if(stopLight||slow){c.gas=!stopLight&&s.speed<4.4;c.brake=stopLight||s.speed>4.7}
  c.right=s.lane<lane-.01;c.left=s.lane>lane+.01;
  M.step(s,c);
 }
 console.log('Usta',id+1,s.phase,s.comfort,s.missed,M.stars(s),s.waiting,s.faults,s.exact);
 assert.equal(s.phase,'done');assert.equal(M.stars(s),3);assert.equal(s.comfort,100);
}
for(let id=0;id<8;id++){
 const s=M.create(id);let count=0;
 while(s.phase!=='done'&&count++<25000){
  M.step(s,drive(s,true));
  if(s.phase==='boarding'&&s.fare&&s.fare.answer===null){
   const before=s.change;
   M.pay(s,50-s.fare.price);M.pay(s,50-s.fare.price);
   assert.equal(s.change,before+1)
  }
  assert.equal(new Set(s.people.map(x=>x.seat)).size,s.people.length);
  assert(s.people.every(x=>x.seat>=0&&x.seat<8))
 }
 assert.equal(s.phase,'done');assert(s.change>0)
}
let stationary=M.create();tick(stationary,{},600);assert.equal(stationary.position,0);
assert(M.road({...M.create(2),speed:10}).warn>M.road({...M.create(0),speed:10}).warn);
console.log('Seats, change, rain and standstill PASS')
