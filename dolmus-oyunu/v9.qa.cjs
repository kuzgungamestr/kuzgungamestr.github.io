'use strict';
const M=require('./surus-motoru.js'),A=require('node:assert/strict');
let trips=0,bills=0,twists=0;
const paid=new Set(),sizes=new Set();
for(const via of [false,true])for(const id of M.lines.keys())for(const event of [0,1,2,3]){
 const s=M.dispatch(M.prepare(M.create(id),()=>event/4+.01),event*5,via);
 for(let n=0;n<30000&&s.phase!=='done';n++){
  const r=M.road(s),a=M.current(s),d=a.mark-s.position,j=a.junction-s.position;
  const red=r.signal&&(r.red||r.amber)&&d>=3&&d<r.warn+5;
  const limit=r.bump&&d<24&&d>=0?4.25:j<32&&j>0?7.25:9;
  const lane=r.car!==null&&r.car>=s.position-3?1-a.lane:.76,align=a.angle&&!s.aligned&&j<26&&j>1;
  M.step(s,{right:align?a.angle>0:s.lane<lane-.01,left:align?a.angle<0:s.lane>lane+.01,door:r.can,
   brake:red||s.speed>limit+.4||r.delta<=r.warn+1&&s.speed>.25,gas:!red&&r.delta>r.warn+1&&r.delta>4&&s.speed<limit});
  const f=s.fare;
  if(f&&s.phase==='boarding'&&f.answer===null){
   bills++;paid.add(f.paid);sizes.add(f.count);
   A.equal(f.price,f.count*f.base-5*f.students);
   const stock=s.stock.slice();M.pickNote(s,0);M.pickNote(s,-1);A.deepEqual(stock,s.stock);
   for(const i of M.breakdown(f.due,s.stock))M.pickNote(s,i);
   A.equal(f.sum,f.due);A(M.settleFare(s));A(!M.settleFare(s));A(s.stock.every(v=>v>=0))
  }
  A(s.people.length<=8);A(Number.isFinite(M.locate(s,s.position).h))
 }
 A.equal(s.phase,'done');A.equal(s.missed,0);A.equal(s.wrong,0);A.equal(s.errors,0);A.equal(s.people.length,0);
 A.equal(M.stars(s),3);const a=M.account(),bill=M.settle(a,s);A.equal(a.cash,bill.net);A(!M.settle(a,s));twists+=s.turns;trips++;
}
for(const kind of ['late','short','over']){
 const s=M.dispatch(M.prepare(M.create(0)));s.position=80;s.lane=.8;M.step(s,{door:true});
 while(!s.fare)M.step(s);
 if(kind!=='late'){M.pickNote(s,kind==='short'?1:4);M.settleFare(s)}
 for(let i=0;i<1400&&s.phase==='boarding';i++)M.step(s);
 A.equal(s.errors,1);A.equal(s.adjust,kind==='late'?-5:kind==='short'?-2:s.fare.due-50);
 A.equal(s.revenue,s.people.length*s.fare.base-s.discount+s.adjust)
}
A(paid.has(200)&&paid.has(100)&&paid.has(50)&&sizes.has(3));
const a=M.account();a.cash=65;A(M.buy(a,'float'));A(!M.buy(a,'float'));A.equal(a.cash,0);
console.log({trips,bills,twists,paid,sizes});
// Check radio without external calls, including the real embedded fallback when available.
const vm=require('node:vm'),fs=require('node:fs'),ui={},events={},saved={};
let player,pending;
const ctx={window:{navigator:{onLine:true},addEventListener:(k,v)=>events[k]=v},
 document:{documentElement:{dataset:{startBand:'dance'}},getElementById:k=>ui[k]??={setAttribute(){}},addEventListener(){}},
 Audio:class{constructor(){player=this}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}},
 localStorage:{getItem:k=>saved[k],setItem:(k,v)=>saved[k]=v},setTimeout:(cb,ms)=>{if(ms===7000)pending=cb;else cb();return 1},clearTimeout(){pending=null}};
vm.runInNewContext(fs.readFileSync(__dirname+'/yedek.js','utf8'),ctx);
vm.runInNewContext(fs.readFileSync(__dirname+'/radyo.js','utf8'),ctx);
ctx.window.AnkaraFM.scene('play');
for(const name of ['kedi-music-v2','fidayda','misket','dolmus-music-v2','sut-ictim']){
 A(player.src.includes(name));ui.nextTrack.onclick()
}
ui.chNight.onclick();A(player.src.includes('nobet-music'));
const outdated=pending;ui.chDance.onclick();outdated();A(player.src.includes('kedi-music'));
pending();A(player.src.includes('misket'));player.onerror();A(player.src.startsWith('data:audio'));
ctx.window.navigator.onLine=false;
for(const ch of ['chDance','chNight','chAnkara','chHalk']){
 ui[ch].onclick();A(player.src.startsWith('data:audio'));A(!player.paused);
}
for(let i=0;i<3;i++){ui.nextTrack.onclick();A(player.src.startsWith('data:audio'))}
console.log('V9 radio PASS');
