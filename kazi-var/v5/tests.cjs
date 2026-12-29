const assert=require('node:assert/strict'), M=require('./fizik.js'), A=require('../eserler.js'), S=require('./kayit.js');
let layouts=0,casts=0,collected=0,maxScore=0,lowest=Infinity;
for(let k=0;k<500;k++)for(let pit=0;pit<5;pit++){
 const seed='test-'+k, m=M.layout(seed,pit);
 assert.deepEqual(m,M.layout(seed,pit));assert.equal(m.objects.length,14);assert.equal(m.objects.filter(o=>A.byId[o.id]).length,8);assert.equal(m.goals.length,3);
 for(const o of m.objects){assert(o.x>=20&&o.x<=820&&o.y>=190&&o.y<=600);assert(Math.abs(M.pitch(o.x,o.y))<=M.SWING+.04,JSON.stringify(o));assert(Number.isFinite(o.z))}
 for(let i=0;i<m.objects.length;i++)for(let j=i+1;j<m.objects.length;j++){let a=m.objects[i],b=m.objects[j];assert(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)>a.r+b.r, 'overlap')}
 layouts++
}
function runTo(s,pred,timeout=20){for(let t=0;t<timeout*120&&!pred();t++)M.step(s,M.STEP);assert(pred(),JSON.stringify({phase:s.phase,elapsed:s.elapsed}));}
function testCast(kind,mass,gear=null){
 const s=M.game('test',{upgrade:gear});s.birdTime=9999;for(const o of s.objects)o.removed=true;const o={...s.objects[0],uid:0,x:M.AX,y:410,z:0,r:30,kind,mass,removed:false,fragile:false,points:kind==='rock'?0:100,metal:true,id:kind==='rock'?'rock-8':'bonus-gold',name:kind};s.objects[0]=o;s.angle=0;s.az=0; // keep other artifact for early-finish rule
 s.objects[1].removed=false;s.objects[1].x=740;s.objects[1].y=530;
 assert(M.action(s));runTo(s,()=>s.phase==='pull');assert.equal(s.held.kind,kind);const at=s.elapsed;runTo(s,()=>s.phase==='settle');return {s,pull:s.elapsed-at}
}
let light=testCast('gold',.5),heavy=testCast('gold',3),oil=testCast('gold',3,'oil');assert(heavy.pull>light.pull*1.5);assert(oil.pull<heavy.pull);assert.equal(light.s.score,100);assert.equal(light.s.all.length,0);
let t=M.game('combo'),original=t.objects[0];M.find(t,original);const p=t.score;M.find(t,{id:'bonus-gold',points:100,name:'Altın',kind:'gold'});assert.equal(t.score-p,110);assert.equal(t.streak,2);assert.equal(t.all.length,1);
let rock=M.game('rock');rock.phase='pull';rock.held={kind:'rock',mass:4,cracked:false,payload:null};assert(M.shake(rock));assert(rock.held.mass<2);assert(!M.shake(rock));
let fragile=M.game('glass');fragile.phase='pull';fragile.held={kind:'glass',id:'glass',mass:1,fragile:true};assert(M.shake(fragile));assert.equal(fragile.held,null);assert.equal(fragile.stats.broken,1);
let glove=M.game('glove',{upgrade:'glove'});glove.phase='pull';glove.held={kind:'glass',id:'glass',mass:1,fragile:true};assert(M.shake(glove));assert(glove.held);assert.equal(glove.glove,false);
for(let i=0;i<30;i++){
 let s=M.game('run-'+i),n=0;while(s.status!=='done'&&n++<35000){if(s.status==='upgrade'){assert(M.choose(s,s.choices[0]));continue}if(s.phase==='swing'){
 const candidates=s.objects.filter(o=>!o.removed&&o.points>0).map(o=>({o,a:M.pitch(o.x,o.y)}));const eligible=candidates.find(q=>Math.abs(q.a-s.angle)<.035);if(eligible)M.action(s)
 }else if(s.phase==='pull'&&s.held?.kind==='rock'&&!s.held.cracked)M.action(s);M.step(s,.025)}
 assert.equal(s.status,'done');assert.equal(s.results.length,5);assert(s.score>0);assert(s.all.every(id=>A.byId[id]));casts+=s.stats.casts;collected+=s.stats.finds;maxScore=Math.max(maxScore,s.score);lowest=Math.min(lowest,s.score)
}
const store=new Map(),mem={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};const old=JSON.stringify({museum:[A.era(0)[0].id],best:450,drafts:{}});store.set('kuzgun-kazi-var-v1',old);store.set('kuzgun-kazi-var-v4',JSON.stringify({museum:[A.era(1)[0].id]}));const x=M.game('save');x.all=[A.era(2)[0].id];assert(S.save(mem,'practice','2026-12-28',x));assert.equal(S.read(mem).museum.length,3);assert.equal(store.get('kuzgun-kazi-var-v1'),old);assert.equal(S.draft(mem,'practice','2026-12-28').state.seed,'save');
console.log(JSON.stringify({layouts,fullRuns:30,casts,collected,scoreRange:[lowest,maxScore],pullSeconds:{light:light.pull,heavy:heavy.pull,oil:oil.pull},saveUnion:3,checks:'PASS'}))
