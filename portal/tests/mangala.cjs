const assert=require('node:assert/strict'),M=require('../../mangala-oyna/engine');
const s=M.initial();assert(M.valid(s));assert.equal(M.sum(s.b),48);
const m=M.move(s,3,true);assert.equal(m.state.turn,0);assert.equal(m.last.reason,'again');assert.deepEqual(m.state.b,[4,4,4,1,5,5,1,4,4,4,4,4,4,0]);assert.equal(m.events.filter(e=>e.kind==='place').length,4);
assert.equal(M.move(s,7),null);assert.equal(M.move(s,6),null);
const make=(b,turn=0)=>({b,turn,done:false,winner:null,moves:0,last:null});
let one=make([1,0,1,1,1,1,10,4,4,4,4,4,4,9]);assert(M.valid(one));let x=M.move(one,0);assert.equal(x.state.b[0],0);assert.equal(x.state.b[1],0);assert.equal(x.last.reason,'across');assert.equal(x.last.captured,5);assert.equal(x.state.b[6],15);
let even=make([1,1,1,1,1,3,10,3,4,4,4,4,4,7]);assert(M.valid(even));x=M.move(even,5);assert.equal(x.last.reason,'even');assert.equal(x.last.captured,4);assert.equal(x.state.b[7],0);assert.equal(x.state.b[6],15);
let skip=make([15,1,1,1,1,1,2,1,1,1,1,1,1,20]);assert(M.valid(skip));x=M.move(skip,0,true);assert(!x.events.some(e=>e.kind==='place'&&e.index===13));assert(M.valid(x.state));
let p1=make([4,4,4,4,4,4,0,1,1,1,1,1,19,0],1);assert(M.valid(p1));x=M.move(p1,12,true);assert(!x.events.some(e=>e.kind==='place'&&e.index===6));assert(M.valid(x.state));
let finish=make([0,0,0,0,0,1,20,1,1,1,1,1,1,21]);assert(M.valid(finish));x=M.move(finish,5);assert.equal(x.last.sweep,6);assert.equal(x.state.winner,0);assert.equal(x.state.b[6],27);assert.equal(x.state.b[13],21);assert(M.valid(x.state));
let tie=make([0,0,0,0,0,1,17,1,1,1,1,1,1,24]);x=M.move(tie,5);assert.equal(x.state.winner,-1);assert.deepEqual([x.state.b[6],x.state.b[13]],[24,24]);
let seed=20261224;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32};let cases=0,max=0,draws=0;
for(const level of ['easy','normal','hard'])for(let n=0;n<14;n++){
 let game=M.initial(n%2);while(!game.done&&game.moves<300){const choices=M.legal(game);const i=game.turn===0?M.choose(game,level,rng):choices[Math.floor(rng()*choices.length)];assert(choices.includes(i));const next=M.move(game,i,true);assert(next);assert(M.valid(next.state));game=JSON.parse(JSON.stringify(next.state));assert(M.valid(game))}
 assert(game.done);assert.equal(game.b[6]+game.b[13],48);cases++;max=Math.max(max,game.moves);if(game.winner===-1)draws++;
}
console.log({games:cases,draws,max,checks:'48 taş, tek taş, çift, karşı kuyu, hazine atlama, ekstra sıra, boşalan taraf, beraberlik'});
