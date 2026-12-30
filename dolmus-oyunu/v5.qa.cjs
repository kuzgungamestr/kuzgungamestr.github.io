const assert=require('node:assert/strict'),M=require('./surus-motoru.js'),fs=require('fs'),vm=require('vm');
const a=M.account({},'A');
const s=M.create(5);
for(let i=0;s.phase!=='done'&&i<25000;i++){
 const r=M.road(s),v=s.speed;
 M.step(s,{right:s.lane<.76,door:r.can,brake:r.delta<=r.warn&&v>.3,gas:r.delta>r.warn&&v<10&&r.delta>5});
 if(s.phase==='boarding'){
  if(s.queue.some(p=>p.out&&!p.done)){assert.equal(s.fare,null);M.pay(s,25)}
  if(s.fare)M.pay(s,50-s.fare.price)
 }
 assert(s.people.length<=8);
}
assert.equal(s.phase,'done');assert.equal(s.change,5);assert.equal(s.delivered,16);
assert.equal(s.discount,10);assert.equal(s.revenue+s.discount,3*25+4*15+2*20+4*25+3*15);
const bill=M.settle(a,s,'A');assert.equal(bill.bonus,65);assert.equal(bill.net,s.revenue-bill.cost+65);
assert.equal(a.cash,bill.net);assert.equal(a.comfort[5],s.comfort);
assert.equal(M.settle(a,s,'A'),undefined);
assert.equal(M.settle(a,{...s,settled:false},'A').bonus,0);
const b=M.account(a,'B');assert.deepEqual(b.day.count,[0,0,0]);assert.equal(b.cash,a.cash);
assert.equal(b.day.gross,0);assert.equal(b.open,true);
for(const type of ['signal','following']){
 const z=M.create(2);z.index=type==='signal'?2:1;const stop=M.current(z);
 z.time=z.index===2?4:0;z.lane=stop.lane;z.speed=14;z.position=z.index===2?stop.mark-3:stop.start+17;
 assert(M.step(z,{gas:true}).includes(type));assert.equal(z.faults[type],1);
}
const z=M.create();z.speed=13;M.step(z,{brake:true});assert.equal(z.comfort,100);
for(let i=0;i<22;i++)M.step(z,{brake:true});assert.equal(z.faults.brake,1);
let savedV7=false,store={career:7,taught:true,best:[500]},last;
const els={},el=k=>els[k]??={style:{},classList:{toggle(k,v){this[k]=v}},hidden:false,append(){},replaceChildren(...c){this.children=c}};
let clock=0,frame;
const ctx={DolmusAday:M,location:{protocol:'file:',hash:''},matchMedia:()=>({matches:false}),window:{},
 document:{getElementById:el,querySelector:el,querySelectorAll:q=>q==='#paints button'?[el('a'),el('b'),el('c')]:[],createElement:()=>({append(){}}),addEventListener(){}},
 localStorage:{getItem:k=>k.endsWith(savedV7?'v7':'v5')?JSON.stringify(store):null,setItem:(k,v)=>{assert(k.endsWith("v7"));savedV7=true;store=JSON.parse(v)}},
 MaviSes:{hiss(){},stop(){},run(){}},mahalle:()=>s=>last=s,addEventListener(){},requestAnimationFrame:f=>frame=f};
const load=()=>vm.runInNewContext(fs.readFileSync(__dirname+'/mahalle.js','utf8'),ctx);
load();el('routes').onclick();assert(el('list').children[5].disabled);
el('back').onclick();el('guide').onclick();el('go').onclick();frame(clock+=100);assert(el('play').classList.icons);last.time=11;frame(clock+=100);assert(!el('play').classList.icons);
Object.assign(last,{phase:'closing',elapsed:.47,index:3,served:4,delivered:8,revenue:180,safe:3,exact:4});
frame(clock+=100);
assert.equal(store.career,10);assert(store.best[0]>=500);assert(store.taught);assert(store.book.open);
el('menu').onclick();el('garageBtn').onclick();const balance=store.book.cash;
el('b').onclick();assert.equal(store.book.cash,balance);el('applyPaint').onclick();el('b').onclick();el('applyPaint').onclick();assert.equal(store.book.cash,balance-100);
load();frame(clock+=100);assert.equal(last.paint,'#02857e');
el('routes').onclick();assert(!el('list').children[5].disabled);
console.log('V5 PASS · Yeni hat, biniş sırası, bilet, görev, tarih, ceza, V5 aktarımı, garaj ve kayıt',bill);
