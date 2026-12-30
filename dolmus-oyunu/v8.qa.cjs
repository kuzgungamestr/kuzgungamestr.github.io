const M=require('./surus-motoru.js'),A=require('node:assert/strict');
A.equal(M.lines.reduce((n,l)=>n+l.stops.length,0),46);
for(const id of M.lines.keys())for(const event of [0,1,2,3]){
 const s=M.prepare(M.create(id),()=>event/4+.01);
 for(let n=0;n<27000&&s.phase!=='done';n++){
  const r=M.road(s),a=M.current(s),d=a.mark-s.position,j=a.junction-s.position;
  const red=r.signal&&(r.red||r.amber)&&d>=3&&d<r.warn+5;
  const slow=r.bump&&d<24&&d>=0;
  const limit=slow?4.25:j<32&&j>0?7.25:9;
  let lane=r.car!==null&&r.car>=s.position-3?1-a.lane:.76;
  const align=a.angle&&!s.aligned&&j<26&&j>1;
  const c={right:align?a.angle>0:s.lane<lane-.01,left:align?a.angle<0:s.lane>lane+.01,door:r.can,
   brake:red||s.speed>limit+.4||r.delta<=r.warn+1&&s.speed>.25,
   gas:!red&&r.delta>r.warn+1&&r.delta>4&&s.speed<limit};
  M.step(s,c);
  if(s.fare&&s.phase==='boarding'&&s.fare.answer==null)M.pay(s,50-s.fare.price);
  if(M.respond(s))A(!M.respond(s));
  A(s.people.length<=8);A(Number.isFinite(s.speed));A(Number.isFinite(M.pos(id,s.position).h));
 }
 console.log(id,event,s.phase,s.missed,s.turns,s.wrong,s.comfort,s.won,s.tips,s.requests);
 A.equal(s.phase,'done');A.equal(s.comfort,100);A.equal(s.wrong,0);A.equal(M.stars(s),3);A.equal(s.missed,0);A.equal(s.turns+s.wrong,M.lines[id].stops.filter(a=>a.angle).length);A.equal(s.people.length,0);
 let b=M.account(),res=M.settle(b,s);A.equal(b.cash,s.revenue+s.tips-res.cost+res.bonus);A.equal(s.tips,b.day.tips)
}
for(const speed of [6,12])for(const right of [false,true]){
 const s=M.prepare(M.create(7));s.position=M.current(s).junction-.03;s.speed=speed;M.step(s,{right});
 A.equal(s.turns,Number(speed===6&&right));A.equal(s.wrong,1-s.turns)
}
for(const time of [5,55]){
 let s=M.prepare(M.create(7));s.index=1;s.event=1;s.elapsed=time;s.position=M.current(s).at;s.lane=.76;M.step(s,{door:true});
 A.equal(s.queue.length,M.current(s).board+Number(time===5));A.equal(s.tips,time===5?12:0)
}
console.log('V8 PASS · 32 trips, 46 stops, assistance, rival passenger, tips')
