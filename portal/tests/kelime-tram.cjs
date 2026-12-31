'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict'),path=require('path');const base=path.resolve(__dirname,'../../kelime-bulmaca'); const E=require(base+'/engine.js'),V=require(base+'/rota-v2.js'),M=require(base+'/rota-v3.js'),S=require(base+'/rota-store-v3.js');
let ctx=vm.createContext({});vm.runInContext(['puzzles.js','puzzles-new.js','clues-v3.js'].map(x=>fs.readFileSync(base+'/'+x,'utf8')).join('\n')+';globalThis.P=PUZZLES;',ctx);const P=ctx.P;
let boards=0,rounds=0,taps=0,bonus=0,paid=0,wrong=0,loss=0;
const seed='2026-12-26';
function play(p,n,variant){let s=M.initial(p,{seed:'hat-'+p.id+'-'+n,hard:variant===2,steal:true});const map=E.cells(p);
 assert.equal(Object.keys(s.stolen).length,3);assert.ok(Object.entries(s.stolen).every(([id,k])=>map.get(k).entries.length===1&&map.get(k).entries.includes(id)));
 while(M.status(s)==='playing'){
  let e=p.entries.find(x=>x.id===s.active);if(variant===1&&M.blockedKey(s,e.id)){assert.ok(M.recover(p,s));paid++}
  if(variant===3&&s.solved.length===0&&s.mistakes===0){let c=M.open(p,s)[0];if(c){let w=M.ALPHABET.find(x=>x!==c.c);assert.ok(M.put(p,s,w));}}
  if(variant===4&&s.mistakes<3&&s.solved.length===0){let c=M.open(p,s)[0];if(c){let w=M.ALPHABET.find(x=>x!==c.c);assert.ok(M.put(p,s,w));}}
  while(!M.ready(p,s)){const at=M.cursor(p,s),x=M.open(p,s).find(v=>v.key===at);if(!x){console.error({p:p.id,n,variant,s,open:M.open(p,s),ready:M.ready(p,s)});throw Error('cursor')};if(s.hard){assert.ok(M.physical(p,s,x.c));}else{let rack=M.bank(p,s),i=rack.findIndex(t=>t?.letter===x.c);if(i<0){ assert.equal(variant,3,"correct rack should always include needed letter");
      M.put(p,s,x.c);s.rack=null;
    }else M.take(p,s,i)}taps++}
  const r=M.check(p,s);assert.notEqual(r.type,'ignored');if(r.type==='wrong'||r.type==='lost'){wrong++;if(r.type==='lost')loss++;continue;}if(r.bonus)bonus++;if(r.type==='correct')M.next(p,s);
 }
 if(variant===0||variant===2)assert.equal(M.score(s),900);
 if(variant===1)assert.equal(M.score(s),690);
 if(variant===3)assert.equal(M.score(s),890);
 rounds++;return s;
}
for(const p of P){boards++;assert.equal(p.entries.length,6);let c=E.cells(p);for(const e of p.entries){assert.ok(e.clue.length>7&&e.clue.length<=64);assert.ok(e.answer.length>=3&&e.answer.length<=10);for(const x of E.positions(e))assert.equal(c.get(x.key).c,x.c)}
 for(let n=0;n<4;n++)for(let v=0;v<4;v++)play(p,n,v);
 // 3 wrong attempts lose without score and without completing.
 const hard=M.initial(p,{seed:'hard'+p.id,hard:true,steal:true});for(let j=0;j<3;j++){let a=M.open(p,hard)[0];M.put(p,hard,M.ALPHABET.find(x=>x!==a.c));for(const x of M.open(p,hard))if(!hard.typed[x.key])M.put(p,hard,x.c);const r=M.check(p,hard);assert.equal(r.type,j===2?'lost':'wrong')}assert.equal(M.score(hard),0);loss++;rounds++;
}
const fake=new Map(),st={getItem:k=>fake.get(k)||null,setItem:(k,v)=>fake.set(k,v)};
const d='2026-12-26',p=P[V.dailyId(d)],old=V.initial(p);for(const e of p.entries){old.solved.push(e.id)}old.finished=true;
fake.set(S.OLD,JSON.stringify({[d]:old}));const oldBytes=fake.get(S.OLD),store=S.create(P,st);assert.equal(store.streak(d),1);assert.equal(store.all()[0].points,600);assert.equal(fake.get(S.OLD),oldBytes);
let s=M.initial(p,{seed:d,steal:true});for(const e of p.entries){for(const x of M.open(p,s))M.physical(p,s,x.c);M.check(p,s);M.next(p,s)}assert.equal(M.score(s),900);assert.ok(store.record(d,p,s));assert.equal(store.read(d,false).finished,true);assert.equal(M.score(store.read(d,false)),900);assert.equal(store.save(d,M.initial(p,{seed:d,steal:true})),false);assert.equal(fake.get(S.OLD),oldBytes);
const token=store.share(p,s),goal=store.target(String(p.id),token,d);assert.equal(goal.seed,d);assert.equal(goal.points,900);assert.equal(store.streak(d),1);assert.equal(store.target('999',token,d),null);assert.equal(store.target(String(p.id),'v3-n-999-d20261226',d),null);assert.ok(V.target(String(p.id),'600-0-0',d));
console.log({boards,rounds,taps,bonus,paid,wrong,loss,token,legacyBytesPreserved:true,firstResultImmutable:true});
let clueUnique=new Set();for(const puzzle of P)for(const e of puzzle.entries){assert.ok(!clueUnique.has(e.clue));clueUnique.add(e.clue);assert.ok(!e.clue.toLocaleUpperCase('tr-TR').split(/[^A-ZÇĞİÖŞÜ]+/).includes(e.answer));}assert.equal(clueUnique.size,624);
const f2=new Map(),s2={getItem:k=>f2.get(k)||null,setItem:(k,v)=>f2.set(k,v)};const partial=V.initial(p,false);partial.solved.push(p.entries[3].id);const first=p.entries[0];V.setLetter(p,partial,first.id,0,first.answer[0],true);f2.set(S.OLD,JSON.stringify({[d]:partial}));let st2=S.create(P,s2),imp=st2.read(d,false);assert.ok(imp.migrated);assert.ok(imp.solved.includes(p.entries[3].id));assert.equal(M.score(imp),100);assert.ok(st2.save(d,imp));let re=st2.read(d,false);assert.equal(M.score(re),100);assert.ok(re.solved.includes(p.entries[3].id));assert.equal(f2.get(S.OLD),JSON.stringify({[d]:partial}));
let stop=M.initial(p,{seed:d,steal:true});const stealId=Object.keys(stop.stolen)[0];M.setActive(p,stop,stealId);let pay=M.recover(p,stop);assert.ok(pay);assert.equal(M.recover(p,stop),null);assert.equal(M.remove(p,stop,pay.key),null);
console.log('624 distinct clues; legacy out-of-order partial and draft preserved; paid tile once only');
