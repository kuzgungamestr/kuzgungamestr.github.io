'use strict';
const assert=require('node:assert/strict'),E=require('../../sehir-dedektifi/engine.js'),S=require('../../sehir-dedektifi/share-card.js');
for(const seed of ['d20261225','r12345678'])for(const duration of [15,20,30]){
 const cases=E.makeDeck(seed);
 for(const points of [[100,70,40,0,100,0],[0,0,0,0,0,0],[100,100,100,100,100,100]]){
  const results=points.map((p,i)=>({points:p,correct:p>0,choice:cases[i].case.id}));
  const m=S.createModel({seed,duration,results});
  assert.equal(m.score,points.reduce((a,b)=>a+b));
  assert.equal(m.correct,points.filter(Boolean).length);
  assert.deepEqual(E.decode(new URL(S.challengeLink(m,'https://kuzgungames.com.tr')).search),{seed,duration,target:m.score});
  assert(!S.shareText(m,'https://kuzgungames.com.tr').includes(cases[0].case.city));
  const drawn=[],fake={getContext:()=>({fillRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},fillText(t){drawn.push(t)}})};
  S.render(fake,m);assert.equal(fake.width,1080);assert.equal(fake.height,1920);assert.ok(drawn.includes(String(m.score)));for(const x of cases)assert(!drawn.some(t=>t===x.case.city))
 }
}
assert.throws(()=>S.createModel({seed:'d20261225',duration:20,results:[{points:100,correct:true}]}));
assert.throws(()=>S.createModel({seed:'r12345678',duration:20,results:Array(6).fill({points:101,correct:true})}));
console.log('PASS challenge equality, 18 result combinations, real score, no city spoilers, 1080x1920 render dimensions');
