'use strict';
const E=require('../../sehir-dedektifi/dedektif-engine.js'),A=require('node:assert/strict');
const first=[];
for(let i=0;i<366;i++){
 const day=E.day(new Date(Date.UTC(2026,11,26+i,8))),rounds=E.deck(day);
 A.deepEqual(rounds,E.deck(day));A.equal(new Set(rounds.map(r=>r.code)).size,3);
 for(const r of rounds){A.equal(r.objects.length,4);A.equal(r.objects.filter(o=>o.fake).length,1);A.equal(r.objects[0].fake,false);A.equal(new Set(r.objects.map(o=>o.type)).size,4);A(r.objects.every(o=>o.source.startsWith('https://')));A(r.objects.filter(o=>!o.fake).every(o=>o.code===r.code));A(r.objects.filter(o=>o.fake).every(o=>o.code!==r.code));}
 if(i<7)first.push(...rounds.map(r=>r.code));
 const h=E.hardDeck(day),ok=h.objects.map(x=>x.code),bad=[...ok];const j=bad.findIndex(n=>n!==bad[0]);[bad[0],bad[j]]=[bad[j],bad[0]];A.deepEqual(E.hardCheck(h,ok),{complete:true,correct:true});A.deepEqual(E.hardCheck(h,bad),{complete:true,correct:false});A.deepEqual(E.hardCheck(h,ok.slice(1)),{complete:false,correct:false});
}
A.equal(E.codes.length,37);A.equal(new Set(first).size,21);A.equal(E.validSeed('d20260230'),false);A.equal(E.validSeed('rzz000000'),false);
const r=E.create(E.deck(E.FIRST)[0]);A.equal(E.reveal(r,1),true);A.equal(r.base,80);A.equal(E.reveal(r,1),false);A.equal(E.guess(r,81).score,65);A.equal(E.guess(r,81),null);for(let i=1;i<=81;i++)if(i!==r.round.code)E.guess(r,i);A.equal(r.base,10);A.equal(E.guess(r,r.round.code).correct,true);
const fake=r.round.objects.findIndex(o=>o.fake);A.equal(E.suspect(r,fake).score,40);A.equal(E.suspect(r,fake),null);
const mem={v:{'kuzgun-sehir-v1':'legacy','kuzgun-sehir-lezzet-v1':'legacy2'},getItem(k){return this.v[k]},setItem(k,v){this.v[k]=v}};
function solve(seed,penalty){return E.deck(seed).map(x=>{const q=E.create(x);if(penalty)E.reveal(q,1);E.guess(q,x.code);E.suspect(q,x.objects.findIndex(o=>o.fake));return q})}
A.equal(E.record(mem,{seed:E.FIRST,mode:'daily',rounds:solve(E.FIRST,true)}).daily,330);A.equal(E.record(mem,{seed:E.FIRST,mode:'daily',rounds:solve(E.FIRST,false)}).daily,330);A.equal(E.record(mem,{seed:E.FIRST,mode:'practice',rounds:solve(E.FIRST,false)}).daily,330);A.equal(mem.v['kuzgun-sehir-v1'],'legacy');A.equal(mem.v['kuzgun-sehir-lezzet-v1'],'legacy2');
for(let a=1;a<=81;a++)for(let b=1;b<=81;b++){const d=E.distance(a,b);A.equal(d.km,E.distance(b,a).km);A(d.km>=0&&d.km<1700)}
console.log('Şehir Dedektifi V3: 366 decks, all 6561 geodesic pairs, score, daily freeze, legacy and hard rules OK');
