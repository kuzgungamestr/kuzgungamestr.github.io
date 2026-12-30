'use strict';
const assert=require('node:assert/strict');
const {duel,coop,F}=require('./games.cjs');
for(let j=0;j<300;j++){
 const d=duel();
 for(const i of [0,1]){
  const act=(op,n)=>assert.equal(d.play(i,{op,n}),true);
  assert.equal(d.play(i,{op:'sec',n:20}),false);
  act('sec',j%20);
  assert.equal(d.play(i,{op:'ac',n:j%20}),false);
  for(let k=1;k<=18;k++){
   const n=(j+k)%20;
   act('ac',n);
   const s=d.view(i);
   assert(!('kutular' in s||'seed' in s||'tohum' in s||s.clue&&'dogru' in s.clue));
   assert.equal(s.opponent,null);
   assert.equal(d.play(i,{op:'ac',n}),false);
   if(s.phase==='teklif'){
    if(!s.deal)act('pazarlik');
    act('devam')
   }
  }
  act(i?'degistir':'tut')
 }
 assert(d.over());
 assert.notEqual(d.view(0).score,d.view(1).score);
 assert.equal(d.view(0).opponent,d.view(1).score)
}
assert.equal(F.rooms.length,20);
for(let i=0;i<20;i++){
 const g=coop(i);
 for(let t=0;t<150;t++){
  for(const seat of [0,1])g.play(seat,{op:'input',n:(t<80?2:1)|(t%33===0?12:0)});
  g.tick();const v=g.view();
  for(const a of v.players)assert(Number.isFinite(a.x)&&Number.isFinite(a.y));
  assert.equal(v.index,i)
 }
}
console.log('PASS 300 Kutu düellosu, 20 ortak oda, 12000 fizik adımı');
