const A=require('node:assert/strict'),E=require('../../bilgi-yarismasi/engine'),H=require('../../bilgi-yarismasi/host-engine'),F=require('../../bilgi-yarismasi/feel');
for(const version of [1,2])for(const seed of ['0','123','3816266512','4294967295']){
 let g=E.fresh(seed,version);
 for(let i=0;i<12;i++){
  const q=g.deck[i],bad=(q.answer+1)%4;
  for(const selected of [null,0,1,2,3]){let x=selected===null?g:E.select(g,selected);let m=F.model(x,true);A.equal(m.answers.filter(a=>a.kind==='right'||a.kind==='wrong').length,0);A.equal(m.source,null);A.ok(!m.safeMark);A.equal(m.answers.filter(a=>a.kind==='selected').length,selected===null?0:1);A.equal(F.model(x,true,true).answers.every(a=>a.disabled),true)}
  if(i===0){g=E.joker(g,'second');let x=E.lock(E.select(g,bad));let m=F.model(x);A.equal(m.tone,'retry');A.equal(m.answers[bad].mark,'−');A.equal(m.answers[q.answer].mark,'');A.ok(!m.answers[q.answer].disabled);g=x}
  if(i===1){g=E.joker(g,'half');let m=F.model(g);A.equal(m.answers.filter(a=>a.kind==='eliminated').length,2);A.equal(m.answers[q.answer].kind,'')}
  if(i===2){g=E.joker(g,'hint');A.ok(F.model(g).notes.join(' ').includes(q.hint))}
  let wrong=E.lock(E.select(g,[0,1,2,3].find(j=>j!==q.answer&&!g.eliminated.includes(j))));if(wrong!==g&&wrong.phase==='reveal'){let m=F.model(wrong);A.equal(m.tone,'incorrect');A.ok(m.title.includes(q.choices[q.answer]));A.equal(m.answers[q.answer].mark,'✓');A.equal(m.answers.filter(a=>a.mark==='×').length,1);A.equal(m.safeMark,false)}
  g=E.lock(E.select(g,q.answer));let m=F.model(g);A.equal(m.tone,'correct');A.equal(m.answers[q.answer].mark,'✓');A.equal(m.safeMark,[3,7].includes(i+1));A.equal(m.answers.every(a=>a.disabled),true);A.equal(m.source,q.source||null);g=E.next(g)
 }
 A.equal(g.result.score,1000000)
}
console.log('8 full solo decks, neutral selection, three jokers, safe milestones, answer marks, source visibility PASS')
