'use strict';
const A=require('node:assert/strict'),E=require('../../sehir-dedektifi/engine.js'),F=require('../../sehir-dedektifi/feel.js');
for(const theme of ['miras','lezzet'])for(const q of E.themeData(theme)){
 for(const dur of E.DURATIONS)for(let tier=0;tier<3;tier++){
  const m=F.clues(q.clues,tier,tier*dur*1000/3,dur);
  A.equal(m.length,3);for(let i=0;i<3;i++){A.equal(m[i].opened,i<=tier);if(i<=tier)A.equal(m[i].text,q.clues[i]);else A.notEqual(m[i].text,q.clues[i])}
  A(F.clues(q.clues,tier,0,dur,true).every((r,i)=>r.opened&&r.text===q.clues[i]));
 }
}
for(const theme of ['miras','lezzet'])for(const q of E.makeDeck('r12345678',theme)){
 const correct=E.settle(q,q.case.id,100,20),wrong=E.settle(q,q.options.find(x=>x!==q.case.id),100,20),empty=E.settle(q,null,20000,20);
 A.equal(F.feedback(correct,q.case.city,q.case.fact,false).kind,'correct');A(F.feedback(correct,q.case.city,q.case.fact,false).title.includes('+100'));
 A.equal(F.feedback(wrong,q.case.city,q.case.fact,false).kind,'wrong');A(F.feedback(wrong,q.case.city,q.case.fact,false).title.includes(q.case.city));A.equal(F.feedback(empty,q.case.city,q.case.fact,true).kind,'timeout');
 A.equal(F.mark(q.case.id,q,wrong),'✓ DOĞRU CEVAP');A.equal(F.mark(wrong.choice,q,wrong),'× SEÇİMİN');A.equal(F.mark(q.options.find(x=>x!==q.case.id),q,correct),'');
}
console.log('49 cases x 3 durations x 3 clue tiers, spoiler-free lock, real score/result labels PASS');
