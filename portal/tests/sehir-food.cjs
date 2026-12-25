'use strict';
const assert=require('node:assert/strict'),E=require('../../sehir-dedektifi/engine'),S=require('../../sehir-dedektifi/share-card');
const base=E.makeDeck('d20261225').map(q=>q.case.city);
assert.deepEqual(base,['Nevşehir','Kütahya','İzmir','Burdur','Sivas','Adıyaman']);
assert.equal(E.food.length,24);assert.equal(new Set(E.food.map(c=>c.id)).size,24);
for(const c of E.food){assert.equal(c.clues.length,3);assert.equal(c.sourceLabel,'GoTürkiye');assert.ok(c.source.startsWith('https://goturkiye.com/'));assert.ok(c.fact.length<=110);assert.equal(new Set(c.clues).size,3)}
for(const level of ['kolay','orta','zor'])assert.equal(E.food.filter(c=>c.level===level).length,8);
for(let i=0;i<500;i++){
 const seed='r'+i.toString(16).padStart(8,'0'),d=E.makeDeck(seed,'lezzet');
 assert.deepEqual(d,E.makeDeck(seed,'lezzet'));assert.equal(new Set(d.map(q=>q.case.id)).size,6);
 for(const level of ['kolay','orta','zor'])assert.equal(d.filter(q=>q.case.level===level).length,2);
 for(const q of d){assert.equal(q.case,E.themeIds('lezzet').get(q.case.id));assert.equal(new Set(q.options).size,4);assert.ok(q.options.includes(q.case.id));assert(q.options.every(x=>E.themeIds('lezzet').has(x)));for(const time of [15,20,30]){for(const [offset,score] of [[0,100],[time*1000/3+.001,70],[time*2000/3+.001,40],[time*1000,0]])assert.equal(E.settle(q,q.case.id,offset,time).points,score);assert.equal(E.settle(q,q.options.find(x=>x!==q.case.id),100,time).points,0)}}
}
for(const seed of ['d20261225','r12345678'])for(const duration of [15,20,30]){
 const d=E.makeDeck(seed,'lezzet');const results=[100,70,40,0,100,0].map((points,i)=>({points,correct:points>0,choice:d[i].case.id}));
 const m=S.createModel({seed,duration,results,host:true,theme:'lezzet'});const u=new URL(S.challengeLink(m,'https://kuzgungames.com.tr'));assert.equal(u.searchParams.get('yayin'),null);assert.deepEqual(E.decode(u.search),{seed,duration,target:310,theme:'lezzet'});assert.ok(S.shareText(m,'https://kuzgungames.com.tr').includes('Lezzet Dosyaları'));
 const drawn=[],canvas={getContext:()=>({fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(t){drawn.push(t)}})};S.render(canvas,m);assert(drawn.includes('LEZZET DOSYALARI'));for(const q of d)assert(!drawn.includes(q.case.city))
}
assert.deepEqual(E.decode('set=d20261225&sure=20&tema=bogus'),{seed:'d20261225',duration:20,target:null});
console.log('24 food cases, 72 clues, 500 deterministic decks, scoring, 6 theme challenge/share model combinations, legacy deck intact PASS');
