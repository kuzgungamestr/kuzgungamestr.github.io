'use strict';
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),vm=require('vm'),d=path.join(__dirname,'../../kelime-bulmaca');
const E=require(d+'/engine.js'),V=require(d+'/rota-v2.js'),M=require(d+'/rota-v3.js'),R=require(d+'/rota-store-v3.js'),A=require(d+'/aktarma-store.js');
const P=vm.runInNewContext(['puzzles.js','puzzles-new.js','clues-v3.js'].map(f=>fs.readFileSync(d+'/'+f,'utf8')).join('\n')+';PUZZLES;');
const routes=vm.runInNewContext(fs.readFileSync(d+'/aktarma-routes.js','utf8')+';AKTARMA_ROUTES;');
const copy=x=>JSON.parse(JSON.stringify(x)),old=new Set(P.slice(0,14).flatMap(p=>p.entries.map(x=>x.answer+'|'+x.clue)));
const store=()=>{const box={};return{getItem:k=>box[k]??null,setItem:(k,v)=>box[k]=v,box}};
const S=store(),r=R.create(P,S),a=A.create(routes,S,r.sanitizeState);
assert.equal(routes.length,24);assert.equal(new Set(routes.map(p=>p.id)).size,24);assert.equal(P.length,104);
assert.deepEqual(Array.from(V.available('2026-12-26')),[0,1,2]);
const existing=JSON.stringify({normal:{},hard:{},legacy:{}});S.setItem(R.KEY,existing);
let checked=0,letters=0;
for(const p of routes){
 assert(p.w<=10&&p.h<=10&&p.entries.length===6);assert(new Set(p.entries.map(e=>e.answer)).size===6);
 for(const e of p.entries)assert(old.has(e.answer+'|'+e.clue),'future or changed clue');
 const cells=E.cells(p);assert(cells.size>12);
 for(const [k,c] of cells){assert(c.entries.length<=2);const seen=c.entries.map(id=>E.positions(p.entries.find(e=>e.id===id)).find(x=>x.key===k).c);assert(seen.every(v=>v===seen[0]))}
 let graph=new Map(p.entries.map(e=>[e.id,new Set()]));for(const c of cells.values())for(const id of c.entries)for(const j of c.entries)if(j!==id)graph.get(id).add(j);let vis=new Set([p.entries[0].id]);for(let k=0;k<6;k++)for(const id of [...vis])for(const j of graph.get(id))vis.add(j);assert.equal(vis.size,6);
 let s=M.initial(p,{seed:A.seed(p.id),steal:true}),n=0;
 while(!s.finished){
  const e=p.entries.find(x=>x.id===s.active);
  while(!M.ready(p,s)){let x=M.open(p,s).find(y=>!s.typed[y.key]),rack=M.bank(p,s);const i=rack.findIndex(r=>r?.letter===x.c);assert(i>=0);assert(M.take(p,s,i));n++}
  const x=M.check(p,s);assert(['correct','won'].includes(x.type));if(!s.finished)M.next(p,s);
 }
 assert.equal(M.score(s),900);assert.equal(a.length(p.id),n);assert(a.save(p,s,'2026-12-26'));assert.equal(a.share(p,s),'a1-900');assert.equal(a.target(String(p.id),'a1-900').id,p.id);assert.equal(a.target(String(p.id),'a1-901'),null);letters+=n;checked++;
}
assert.equal(a.all().length,24);assert.equal(S.getItem(R.KEY),existing,'daily changed');
let s0=a.begin(routes[0].id);let p0=routes[0],x=M.open(p0,s0)[0];M.put(p0,s0,x.c);assert(a.save(p0,s0,'2026-12-26'));let again=a.begin(p0.id);assert.equal(again.typed[x.key],x.c);
assert(a.choices().resume?.id===p0.id);
assert.equal(a.target('14','a1-800'),null);assert.equal(a.target('9999','a1-500'),null);
const S2=store(),r2=R.create(P,S2),a2=A.create(routes,S2,r2.sanitizeState);
for(let i=0;i<24;i++){let spots=a2.choices(),done=new Set(a2.all().map(x=>x.id)),p=[spots.short,spots.long].find(x=>x&&!done.has(x.id));assert(p,'unseen route not offered');let st=a2.begin(p.id);while(!st.finished){for(const y of M.open(p,st)){if(!st.typed[y.key])assert(M.put(p,st,y.c))}M.check(p,st);if(!st.finished)M.next(p,st)}a2.save(p,st,'2026-12-26')}
assert.equal(a2.all().length,24);
console.log('Aktarma: '+checked+' yeni bağlı hat, '+letters+' gerçek taş, 24 damga; eski günlük byte-koruma.');
