'use strict';
const assert=require('node:assert/strict'),M=require('../../sekerci-dukkani/motor.js'),L=require('../../sekerci-dukkani/bolumler.js'),K=require('../../sekerci-dukkani/kayit.js'),P=require('./sekerci-cozumler.json');
let events={},gifts=0,results=[];
assert.equal(L.length,30);assert.equal(new Set(L.map(l=>l.seed)).size,30);
for(const [i,l] of L.entries()){
 let s=M.state(l);assert.equal(M.runs(s.board).length,0);assert(M.swaps(s.board).length);assert.equal(P[i].id,l.id);
 const bad=Array.from({length:49},(_,a)=>[a,a+1]).find(([a,b])=>M.adj(a,b)&&!M.swaps(s.board).some(x=>x[0]===a&&x[1]===b));if(bad){const r=M.apply(s,...bad);assert(!r.ok);assert.equal(r.state.moves,s.moves);assert.deepEqual(r.state.board,s.board);}
 for(const [a,b] of P[i].moves){const prior=JSON.stringify(s),r=M.apply(s,a,b);assert(r.ok);assert.equal(JSON.stringify(s),prior);assert.equal(r.state.moves,s.moves-1);assert(r.state.score>=s.score);for(const e of r.events)events[e.type]=(events[e.type]||0)+1;s=r.state;assert.equal(s.board.length,49);assert(s.board.every(x=>x&&x.type>=0&&x.type<6));assert.equal(M.runs(s.board).length,0);}
 assert.equal(s.status,'win');assert(M.goalsMet(s));assert.equal(s.score,P[i].score);gifts+=s.birdGifts;results.push(s);
}
assert(gifts>0);assert(events.birdGift&&events.make&&events.match&&events.drop&&events.order);
const st=new Map(),storage={getItem:k=>st.get(k),setItem:(k,v)=>st.set(k,v)};
let r=K.finish(K.blank(),results[0],'level','');assert.equal(K.next(r),2);K.save(storage,r);assert.equal(K.load(storage).levels[1].score,709);
let d='2026-12-26';let a=K.finish(r,results[0],'daily',d);let b=K.finish(a,results[1],'daily',d);assert.deepEqual(a.days[d],b.days[d]);assert.equal(K.daily(d,L).seed,K.daily(d,L).seed);
const h=K.challenge(L[0],709);assert.equal(K.parse(h,L).score,709);assert.equal(K.parse(h.replace('421337','1234'),L),null);assert.equal(K.parse('#sekerci=999.1.1.bolum',L),null);
console.log('Şekerci 30/30 gerçek motor çözümü, '+gifts+' Kuzgo hediyesi, kayıt/günlük ilk sonuç/share',events);
