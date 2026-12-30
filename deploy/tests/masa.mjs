import {begin,viewTable,playTable} from '../tables.js'
import assert from 'node:assert/strict'
for(const g of ['mangala','tavla','okey','satranc']){
 let total=0
 for(let round=1;round<=20;round++){
  let t=begin(g,round)
  while(t.winner==null){
   const i=t.turn,d=viewTable(g,t,i),rev=t.rev
   assert(rev<3000)
   let m={}
   if(g==='mangala'){m.n=d.legal[0];assert.equal(d.b.reduce((a,b)=>a+b),48)}
   if(g==='tavla'){m=d.legal[0]||{move:d.remain.length?'pass':'roll'}}
   if(g==='satranc'){m.move=['f2f3','e7e5','g2g4','d8h4'][rev]}
   if(g==='okey'){
    for(let j=0;j<4;j++){
     const v=viewTable(g,t,j)
     assert(!('hands'in v)&&!('s'in v)&&typeof v.stock==='number')
     assert.deepEqual(v.hand,t.s.hands[j])
     for(const id of v.hand)assert(!t.s.hands[(j+1)%4].includes(id))
    }
    m=d.phase==='draw'?{move:'draw',from:d.stock?'stock':'discard'}:{move:'discard',n:d.hand.find(x=>x!==d.blocked),finish:!d.stock}
    if(m.finish&&!playTable(g,t,i,{...m,rev})){m.finish=false}
    if(t.rev!==rev)continue
   }
   m.rev=rev
   assert(!playTable(g,t,(i+1)%2,m))
   assert(playTable(g,t,i,m),JSON.stringify(m))
   assert(!playTable(g,t,i,m))
   t=JSON.parse(JSON.stringify(t))
  }
  if(g==='satranc')assert.equal(t.winner,1-t.first)
  total+=t.rev
 }
 console.log(g,total,'20 PASS')
}
