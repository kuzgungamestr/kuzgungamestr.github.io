'use strict';
const assert=require('node:assert/strict'), M=require('./fizik.js'), V=require('../v5/fizik.js'), A=require('../eserler.js'), S=require('./kayit.js');
let layouts=0;for(let k=0;k<400;k++)for(let cycle=0;cycle<3;cycle++)for(let pit=0;pit<5;pit++){
 const seed='test-'+k,m=M.layout(seed,pit,cycle);assert.deepEqual(m,M.layout(seed,pit,cycle));assert.equal(m.objects.length,15);assert.equal(m.objects.filter(o=>A.byId[o.id]).length,8);assert.equal(m.goals.length,3);assert(m.choices.every(x=>Number.isFinite(m.prices[x])));
 for(const o of m.objects){assert(o.x>=o.r+15&&o.x<=M.W-o.r-15&&o.y>=220&&o.y<=600);assert(Math.abs(M.pitch(o.x,o.y))<=M.SWING+.01,JSON.stringify(o));assert(Number.isFinite(o.z))}
 for(let i=0;i<m.objects.length;i++)for(let j=i+1;j<m.objects.length;j++){let a=m.objects[i],b=m.objects[j];assert(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>a.r+b.r, 'overlap '+seed+' '+cycle+' '+pit)}
 layouts++
}
function runTo(s,pred,timeout=60){for(let t=0;t<timeout*120&&!pred();t++)M.step(s,M.STEP);assert(pred(),JSON.stringify({phase:s.phase,status:s.status,elapsed:s.elapsed}));}
const fresh=M.game('first');M.step(fresh,1);assert.equal(fresh.remaining,M.MAXT);assert.notEqual(fresh.angle,0);assert(M.launch(fresh));M.step(fresh,.25);assert(fresh.remaining<M.MAXT);
function testCast(kind,mass,gear=null){
 const s=M.game('test',{upgrade:gear});s.birdTime=9999;for(const o of s.objects)o.removed=true;const o={...s.objects[0],uid:0,x:M.AX,y:410,z:0,r:30,kind,mass,removed:false,fragile:false,points:kind==='rock'?0:100,metal:true,id:kind==='rock'?'rock-8':'bonus-gold',name:kind};s.objects[0]=o;s.angle=0;s.az=0;s.objects[1].removed=false;s.objects[1].x=740;s.objects[1].y=530;
 assert(M.action(s));runTo(s,()=>s.phase==='pull');assert.equal(s.held.kind,kind);const at=s.elapsed;runTo(s,()=>s.phase==='settle');return {s,pull:s.elapsed-at}
}
let light=testCast('gold',.5),heavy=testCast('gold',3),oil=testCast('gold',3,'oil');assert(heavy.pull>light.pull*1.5);assert(oil.pull<heavy.pull);assert.equal(light.s.score,100);assert.equal(light.s.all.length,0);
let t=M.game('combo'),original=t.objects[0];M.find(t,original);const p=t.score;M.find(t,{id:'bonus-gold',points:100,name:'Altın',kind:'gold'});assert.equal(t.score-p,110);assert.equal(t.streak,2);assert.equal(t.all.length,1);
let rock=M.game('rock');rock.phase='pull';rock.held={kind:'rock',mass:4,cracked:false,payload:null};assert(M.shake(rock));assert(rock.held.mass<2);assert(!M.shake(rock));
let fragile=M.game('glass');fragile.phase='pull';fragile.held={kind:'glass',id:'glass',mass:1,fragile:true};assert(!M.action(fragile));assert(fragile.held);assert(M.shake(fragile));assert.equal(fragile.stats.broken,1);
let glove=M.game('glove',{upgrade:'glove'});glove.phase='pull';glove.held={kind:'glass',id:'glass',mass:1,fragile:true};assert(M.action(glove));assert(glove.held);assert.equal(glove.glove,false);
let rel=M.game('release');rel.started=true;rel.phase='pull';rel.held={...rel.objects[8]};rel.objects[8].removed=true;assert(M.release(rel));assert(!rel.objects[8].removed);assert.equal(rel.releases,0);assert(!M.release(rel));rel.phase='extend';assert(M.recall(rel));assert.equal(rel.phase,'pull');
let ca=M.game('cache');const dur=ca.duration;M.find(ca,{id:'bonus-cache',kind:'cache',points:130,reward:'time',name:'cache'});assert.equal(ca.duration,dur+4);assert.equal(ca.all.length,0);let c=ca.credit;M.find(ca,{id:'bonus-cache',kind:'cache',points:130,reward:'credits'});assert(ca.credit>=c+3);
let fail=M.game('fail',{mode:'arcade'});M.launch(fail);runTo(fail,()=>fail.status==='done');assert.equal(fail.reason,'quota');assert.equal(fail.results.length,1);
let shop=M.game('shop');M.launch(shop);runTo(shop,()=>shop.status==='upgrade');shop.credit=0;assert(!M.choose(shop,shop.choices[0]));assert(M.choose(shop,'skip'));assert.equal(shop.level,1);assert.equal(shop.credit,0);
let d1=M.game('det'),d2=M.game('det');M.launch(d1);M.launch(d2);for(let i=0;i<120;i++)M.step(d1,1/120);for(let i=0;i<30;i++)M.step(d2,1/30);assert.deepEqual(M.snapshot(d1),M.snapshot(d2));
function bot(E,seed,mode,noise=.035){
 let s=E.game(seed,{mode}),r=E.rng(seed+'bot'),n=0,nextAngle=null,first=null,lastPhase='',ticks=0;
 while(s.status!=='done'&&n++<120000){
  if(s.status==='upgrade'){let choices=s.choices.filter(id=>!E.cost||E.cost(s,id)<=s.credit);if(E.cost){assert(E.choose(s,choices.includes('oil')?'oil':choices.includes('magnet')?'magnet':choices[0]||'skip'));}else assert(E.choose(s,choices.includes('oil')?'oil':choices[0]));nextAngle=null;continue}
  if(s.phase==='swing'){
   if(nextAngle===null){let best=s.objects.filter(o=>!o.removed&&o.points>0).map(o=>{const a=E.pitch(o.x,o.y),l=Math.hypot(o.x-E.AX,o.y-E.AY);const blocked=s.objects.some(q=>!q.removed&&q.uid!==o.uid&&Math.hypot(q.x-E.AX,q.y-E.AY)<l-15&&Math.abs(E.pitch(q.x,q.y)-a)<Math.atan2(q.r+5,Math.hypot(q.x-E.AX,q.y-E.AY)));const v=o.points*(s.goals.includes(o.id)&&!s.found.includes(o.id)?2:1)/(1+l/450+o.mass*.4)*(blocked?.28:1);return {a,v}}).sort((a,b)=>b.v-a.v)[0];nextAngle=(best?.a??0)+(r()-.5)*noise*2}
   if(Math.abs(s.angle-nextAngle)<.021){E.action(s);nextAngle=null;ticks++}
  }else if(s.phase==='pull'&&s.held?.kind==='rock'&&!s.held.cracked){if(E.release&&s.releases&&s.held.mass>4.3&&!s.held.payload)E.release(s);else E.action(s)}
  E.step(s,1/60);
  if(first===null&&s.stats.finds)first=s.totalElapsed;
 }
 assert.equal(s.status,'done',JSON.stringify({mode,pit:s.pit,level:s.level,n}));assert(s.all.every(id=>A.byId[id]));return {score:s.score,casts:s.stats.casts,finds:s.stats.finds,clears:s.results.filter(x=>x.quotaPaid).length,levels:s.results.length,all:s.all.length,miss:s.stats.miss,first,breaks:s.stats.broken,time:s.totalElapsed}
}
const summarize=xs=>{const mean=k=>Math.round(xs.reduce((a,x)=>a+(x[k]||0),0)/xs.length*100)/100;return Object.fromEntries(['score','casts','finds','clears','levels','all','miss','first','time'].map(k=>[k,mean(k)]))}
const old=[],modern=[],arcade=[];for(let i=0;i<30;i++){old.push(bot(V,'compare-'+i,'practice'));modern.push(bot(M,'compare-'+i,'practice'));arcade.push(bot(M,'arcade-'+i,'arcade',.035))}assert(arcade.some(x=>x.levels===15));assert(modern.every(x=>x.levels===5));assert(modern.every(x=>x.score>0));
const storage=new Map(),mem={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};const old1=JSON.stringify({museum:[A.era(0)[0].id],best:450,drafts:{}}),old5=JSON.stringify({museum:[A.era(1)[0].id],drafts:{daily:{test:1}}});storage.set('kuzgun-kazi-var-v1',old1);storage.set('kuzgun-kazi-var-v5',old5);const x=M.game('save',{mode:'arcade'});x.all=[A.era(2)[0].id];assert(S.save(mem,'arcade','2026-12-28',x));assert.equal(S.read(mem).museum.length,3);assert.equal(storage.get('kuzgun-kazi-var-v1'),old1);assert.equal(storage.get('kuzgun-kazi-var-v5'),old5);assert.equal(S.draft(mem,'arcade','2026-12-28').state.seed,'save');
console.log(JSON.stringify({layouts,playthroughs:90,v5:summarize(old),v6:summarize(modern),arcade:summarize(arcade),arcadeCompleted:arcade.filter(a=>a.clears===15).length,pullSeconds:{light:light.pull,heavy:heavy.pull,oil:oil.pull},checks:'PASS'}))
