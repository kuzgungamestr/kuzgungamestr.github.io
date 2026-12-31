'use strict';const assert=require('node:assert/strict'),M=require('../../mangala-oyna/engine.js'),T=require('../../mangala-oyna/tactics.js');
assert.equal(T.P.length,12);assert.equal(new Set(T.P.map(p=>p.board.join(','))).size,12);assert.equal(new Set(T.P.map(p=>p.type)).size,6);
for(const p of T.P){let s=M.initial(p.first);for(const i of p.history){assert(M.legal(s).includes(i));s=M.move(s,i).state}assert(M.valid(s));assert.deepEqual(s.b,p.board);assert.equal(s.turn,0);assert.equal(s.moves,p.moves);assert.equal(M.sum(s.b),48);const sols=T.solutions(p);assert.equal(sols.length,1);assert.equal(sols[0].i,p.solution);assert.deepEqual(sols[0].state.b,p.after);assert.deepEqual(sols[0].last,p.last);const move=M.move(s,p.solution,true);assert.deepEqual(move.events.at(-1).b,move.state.b);assert.equal(M.sum(move.state.b),48);assert(T.explain(p,move).length>15);
 const correct=T.attempt(p,T.fresh(),p.solution);assert.equal(correct.draft.stars,3);assert(correct.won);assert.equal(T.attempt(p,correct.draft,p.solution),null);assert.deepEqual(T.normalize(p,correct.draft),correct.draft);
 const wrongs=M.legal(s).filter(i=>i!==p.solution);let d=T.fresh();let r=T.attempt(p,d,wrongs[0]);assert(!r.won);assert.equal(r.draft.wrong.length,1);assert(T.attempt(p,r.draft,wrongs[0])===null);assert.equal(T.attempt(p,r.draft,p.solution).draft.stars,2);assert.equal(T.attempt(p,{...r.draft,hint:true},p.solution).draft.stars,1);
 assert.equal(T.attempt(p,{...T.fresh(),hint:true},p.solution).draft.stars,2);assert.equal(T.reveal(d).stars,0);assert(T.normalize(p,T.reveal(d)).finished);
 if(wrongs.length>=3){for(let i=0;i<3;i++)d=T.attempt(p,d,wrongs[i]).draft;assert(d.finished);assert.equal(d.stars,0)}assert.equal(T.normalize(p,{wrong:[p.solution],hint:false}).wrong.length,0);
}
assert.equal(T.day(new Date('2026-12-24T21:00:00Z')),'2026-12-25');assert.equal(T.daily('2026-12-25'),4);
for(const p of T.P)for(let stars=0;stars<=3;stars++)assert.deepEqual(T.query('?tahta='+p.id,'#hedef='+stars),{index:p.id,daily:false,target:stars});
for(const raw of ['-1','12','02','x','<script>'])assert(T.query('?tahta='+raw,'#hedef=3').daily);assert.equal(T.query('?tahta=1','#hedef=8').target,null);
console.log('12 reachable positions, 6 goals, unique solutions, traces/48 stones, 48 challenge targets and draft/rating boundaries PASS');
