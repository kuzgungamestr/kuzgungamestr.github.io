// Run with Node from a clean worktree after applying the candidate patch.
// No network, browser storage or tracking. A small DOM substitute exercises the input loop.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const M=require('./surus-motoru.js'),events={},els={},keys=['gas','brake','left','right','door','accept'];
function el(id){return els[id]??={hidden:false,textContent:'',style:{},classList:{toggle(){},remove(){}},dataset:{key:id},setPointerCapture(){}}}
const buttons=keys.map(el);
let frame,state,now=0;
const ctx={DolmusAday:M,document:{getElementById:el,querySelector:el,querySelectorAll:q=>q==='[data-key]'?buttons:[],addEventListener(){}},
location:{protocol:'https:',hash:''},matchMedia:()=>({matches:false}),window:{},
mahalle:()=>s=>state=s,localStorage:{getItem:()=>null,setItem(){}},
MaviSes:{hiss(){},stop(){},run(){}},addEventListener:(k,f)=>events[k]=f,requestAnimationFrame:f=>frame=f};
vm.runInNewContext(fs.readFileSync(__dirname+'/mahalle.js','utf8'),ctx);
function key(k,on){events[on?'keydown':'keyup']({code:'Key'+k,preventDefault(){}})}
function advance(n){while(n--)frame(now+=1000/60)}
advance(1);el('go').onclick();key('D',true);advance(100);assert(state.lane>=.65&&state.speed>0,'Derste yalnız sağ düğmesi de dolmuşu yürütür');
key('W',true);advance(900);assert.equal(state.speed,0);assert(M.road(state).can);assert.equal(state.index,0);
console.log('Ders duruşu',M.road(state).delta.toFixed(2),'m');
key('W',false);key('D',false);
state.position=74.8;advance(2);assert(el('stop').textContent.endsWith('5,2 m'));assert.equal(el('hint').textContent,'Biraz daha ilerle');
state.position=75;advance(2);assert(el('stop').textContent.endsWith('5,0 m'));assert(M.road(state).can);
state.position=81;advance(2);assert(el('stop').textContent.endsWith('+1,0 m'));
key('E',true);key('E',false);advance(3);assert.equal(state.phase,'boarding');
// V9 cash drawer: settle during the original boarding window.
function payGroup(ticks){
 let left=ticks;while(left>0&&!state.fare){advance(1);left--}
 assert(state.fare);const f=state.fare;
 for(const i of M.breakdown(f.due,state.stock))events.keydown({code:'Digit'+(i+1),preventDefault(){}});
 events.keydown({code:'Enter',preventDefault(){}});assert.equal(f.answer,f.due);advance(left)
}
payGroup(340);assert.equal(state.people.length,2);assert.equal(state.index,1);
state.position=140;key('Q',true);key('Q',false);advance(3);assert(state.optional);
state.position=190;const b=el('door'),p={pointerId:6,button:0,preventDefault(){}};
b.onpointerdown(p);b.onpointerup(p);advance(3);assert.equal(state.phase,'boarding');
payGroup(620);assert.equal(state.people.length,4);assert.equal(state.delivered,1);
state.position=280;key('E',true);key('E',false);events.blur();el('resume').onclick();advance(3);assert.equal(state.phase,'drive');
console.log('Giriş, ders, mesafe, kısa E/Q, işaretçi ve odak kontrolleri geçti.');
const reference=[[851,74,7,0],[930,74,8,0],[1359,65,16,0],[1517,65,18,0],[1860,66,28,0],[2044,66,30,1]];
for(const id of [0,2,4])for(const guest of [false,true]){
 const s=M.create(id);let ticks=0,stopped=0,stop=[];
 while(s.phase!=='done'&&ticks++<25000){
  const r=M.road(s),v=s.speed;
  if(s.phase!=='drive'){stopped++;stop[s.index]=(stop[s.index]||0)+1}
  M.step(s,{right:s.lane<.76,accept:guest&&r.offer,door:r.can,brake:r.delta<=r.warn&&v>.3,gas:r.delta>r.warn&&v<10&&r.delta>5});
  if(s.phase==='boarding'&&s.fare&&s.fare.answer===null)M.pay(s,50-s.fare.price);
  assert(s.people.length<=8);assert.equal(s.people.length,new Set(s.people.map(p=>p.seat)).size);
 }
 assert.equal(s.phase,'done');assert.equal(s.people.length,0);assert.equal(s.missed,0);
 assert.deepEqual([M.finishedScore(s),s.comfort,s.delivered,s.waiting],reference[id+Number(guest)]);
 assert.equal(M.stars(s),2);assert(Math.abs(ticks/60-(s.time-s.skipped))<.001);
 assert(Math.max(...stop)/60<9);
 console.log(M.lines[id].name,guest?'Kuzgo':'normal',Math.round(ticks/60),'sn',Math.round(stopped/60),'sn durak',M.finishedScore(s),'puan');
}
// Structural draw checks only. No pixel validation.
const noop=()=>{},grad={addColorStop:noop};
const canvasContext=new Proxy({measureText:t=>({width:String(t).length*8}),createLinearGradient:()=>grad,createRadialGradient:()=>grad},{get:(o,k)=>o[k]??noop});
const scene={window:{},Image:class{},devicePixelRatio:2,document:{getElementById:el}};
vm.runInNewContext(fs.readFileSync(__dirname+'/sahne.js','utf8'),scene);
const render=scene.window.mahalle({getContext:()=>canvasContext},M);
for(const [w,h] of [[320,640],[390,760],[740,390],[1363,936]]){
 scene.innerWidth=w;scene.innerHeight=h;
 const s=M.create(2);
 render(s,1,'home',false,0);
 s.lane=.9;s.position=85;
 render(s,1,'play',false,0);
 M.step(s,{door:true});
 for(let i=0;i<340;i++){M.step(s);if(i%20===0)render(s,s.time,'play',false,0)}
 render(s,1,'end',false,0)
}
console.log('Canvas çağrıları 4 ölçüde tamamlandı. Görsel kabul yapılmadı.');
