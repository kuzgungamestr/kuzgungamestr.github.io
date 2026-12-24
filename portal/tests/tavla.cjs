const assert=require('node:assert/strict'),T=require('../../tavla-oyna/engine.js');
function state(entries,bar=[0,0],off=null){let board=Array(24).fill(0);for(const [p,n] of entries)board[p-1]=n;return {board,bar,off:off||[15-board.reduce((a,n)=>a+Math.max(0,n),0)-bar[0],15-board.reduce((a,n)=>a+Math.max(0,-n),0)-bar[1]]}}
let s=T.fresh();assert(T.valid(s));assert.equal(T.pip(s,0),167);assert.equal(T.pip(s,1),167);
assert.deepEqual(T.expand(4,4),[4,4,4,4]);assert.deepEqual(T.expand(2,5),[2,5]);let rolls=[4,4,2,6];assert.deepEqual(T.opening(()=>rolls.shift()),{turn:1,dice:[2,6]});
s=state([[6,1],[4,-2],[2,-1]]);assert(!T.raw(s,0,2).some(m=>m.to===4));let hit=T.raw(s,0,4).find(m=>m.to===2);let next=T.apply(s,0,hit);assert.equal(next.bar[1],1);assert.equal(next.board[1],1);assert(T.valid(next));
s=state([[10,1],[23,-2],[22,-1]],[1,0]);assert.equal(T.raw(s,0,2).length,0);let entry=T.raw(s,0,3);assert.equal(entry.length,1);assert.equal(entry[0].from,'bar');assert.equal(entry[0].to,22);assert(entry[0].hit);
s=state([[6,1],[1,1],[24,-1]]);assert(T.raw(s,0,6).some(m=>m.from===6&&m.to==='off'));assert(!T.raw(s,0,5).some(m=>m.from===1&&m.to==='off'));assert(T.raw(s,0,5).some(m=>m.from===6&&m.to===1));
s=state([[4,1],[1,1],[24,-1]]);assert(T.raw(s,0,6).some(m=>m.from===4&&m.to==='off'));assert(!T.raw(s,0,6).some(m=>m.from===1));
s=state([[7,1],[2,1],[24,-1]]);assert(!T.raw(s,0,2).some(m=>m.to==='off'));
// Only one move possible, higher die is mandatory.
s=state([[9,1],[4,-2]]);let moves=T.legal(s,0,[2,3]);assert(moves.every(m=>m.die===3),'higher die required when both alternatives cannot be used');
s=state([[11,1],[8,-2],[6,-2]]);moves=T.legal(s,0,[2,3]);assert(moves.every(m=>m.die===2),'max dice path: low move first to 9, then 3 blocked?');
// Direct scenario for maximal dice: 10->9->7, 10->8 blocked; low first only.
s=state([[10,1],[8,-2]]);moves=T.legal(s,0,[1,2]);assert(moves.every(m=>m.die===1));next=T.apply(s,0,moves[0]);assert(T.legal(next,0,[2]).some(m=>m.to===7));
// Black bearing off and bar symmetry.
s=state([[24,-1],[20,-1],[1,1]]);assert(T.raw(s,1,6).some(m=>m.from===20&&m.to==='off'));assert(!T.raw(s,1,6).some(m=>m.from===24));
s=state([[3,2],[2,-1]],[0,1]);assert(!T.raw(s,1,3).length);assert(T.raw(s,1,2).some(m=>m.from==='bar'&&m.to===2));
// 14 deterministic complete games, both sides legal and all 30 checkers conserved.
function rng(seed){return()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
for(let n=0;n<14;n++){
 const r=rng(1234+n),die=()=>1+Math.floor(r()*6);s=T.fresh();let {turn,dice}=T.opening(die),steps=0,turns=0;
 while(s.off[0]!==15&&s.off[1]!==15&&turns<1200){
  let m=T.bestMove(s,turn,dice,n<3?'normal':n<6?'hard':'easy',r);
  if(!m){turn=1-turn;dice=T.expand(...T.roll(die));turns++;continue}
  assert(T.legal(s,turn,dice).some(x=>x.from===m.from&&x.to===m.to&&x.die===m.die));s=T.apply(s,turn,m);assert(T.valid(s));dice=T.remove(dice,m.die);steps++;
 }
 assert(s.off[0]===15||s.off[1]===15,'game must end');console.log('game',n+1,turns+' turns',steps+' moves',s.off)
}
console.log('All legal-rule and complete game tests passed');
