const assert=require('node:assert/strict'),O=require('../../okey-oyna/engine');
const t=(c,n,copy=0)=>(c*13+n-1)*2+copy;
const indicator=t(0,4),ids=(c,ns)=>ns.map(n=>t(c,n));
assert.equal(O.joker(t(1,13)),13);assert.equal(O.real(t(0,5),indicator),-1);assert.equal(O.real(104,indicator),4);
const h=[...ids(1,[12,13,1]),...ids(2,[2,3,4,5]),...ids(3,[7,8,9,10]),t(0,8),t(1,8),t(2,8)];assert.equal(O.win(h,indicator).kind,'melds');
assert.equal(O.win([...ids(1,[13,1,2]),...h.slice(3)],indicator),null);
const hj=[...h];hj[1]=t(0,5);assert(O.win(hj,indicator));
const hf=[...h];hf[1]=104;assert.equal(O.win(hf,indicator),null);
const fake=[t(0,3),t(0,4,1),104,...ids(1,[5,6,7,8]),...ids(2,[9,10,11,12]),t(0,11),t(1,11),t(3,11)];assert(O.win(fake,indicator));
const pairs=[...Array(7)].flatMap((_,i)=>[t(1,i+1),t(1,i+1,1)]);assert.equal(O.win(pairs,indicator).kind,'pairs');
const pj=[...pairs];pj[0]=t(0,5);assert.equal(O.win(pj,indicator).kind,'pairs');
const bad=[...pairs];bad[0]=t(2,1);assert.equal(O.win(bad,indicator),null);
let seed=173;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32};
let wins=0,draws=0,max=0;
for(let n=0;n<36;n++){
 let s=O.start(rng,n%4);assert(O.valid(s));assert.equal(s.stock.length,48);assert.equal(s.hands[n%4].length,15);
 while(!s.result&&s.ply<300){assert(O.botTurn(s,rng));assert(O.valid(s));assert(O.valid(JSON.parse(JSON.stringify(s))))}
 assert(s.result);max=Math.max(max,s.ply);if(s.result.winner>=0){wins++;const a=O.win(s.hands[s.result.winner],s.indicator);assert(a);assert.equal(s.result.groups.flat().length,14);assert.equal(new Set(s.result.groups.flat().map(x=>x.id)).size,14)}else draws++;
}
let s=O.start(rng);const badTile=s.hands[0][0],before=JSON.stringify(s);assert.equal(O.discard(s,badTile,true),false);assert.equal(JSON.stringify(s),before);assert(O.discard(s,badTile));assert(O.draw(s,'discard'));assert.equal(O.discard(s,badTile),false);
console.log({matches:36,wins,draws,max,checks:'joker, sahte, wrap, pairs, conservation, turn, save, discard'});
const P=require('../../okey-oyna/puzzles');
assert.equal(P.bank.length,12);
for(const [i,p] of P.bank.entries()){
 assert.equal(new Set([p.indicator,...p.hand]).size,16);assert.equal(p.hand.length,15);
 assert(p.hand.every(id=>Number.isInteger(id)&&id>=0&&id<106));
 const winners=P.solutions(p);assert(winners.length>0&&winners.length<15);
 for(const id of winners){const w=P.solve(p,id);assert(w&&w.groups.flat().length===14);assert.equal(new Set(w.groups.flat().map(t=>t.id)).size,14);assert(!w.groups.flat().some(t=>t.id===id));if(p.goal==='pairs')assert.equal(w.kind,'pairs');if(p.goal==='joker')assert.equal(O.real(id,p.indicator),-1)}
 const wrong=p.hand.filter(id=>!winners.includes(id));let s=P.sanitize(p,{wrong:[wrong[0],wrong[0],winners[0],-1],hint:true,solved:winners[0]});assert.equal(s.wrong.length,1);assert.equal(P.stars(s),1);assert(P.ended(s));assert.equal(P.stars(P.sanitize(p,{solved:winners[0]})),3);
 s=P.sanitize(p,{wrong:wrong.slice(0,3),solved:winners[0]});assert(P.ended(s));assert.equal(P.stars(s),0);
 assert.equal(new Set(P.shuffled(p,i)).size,15);assert.deepEqual(P.shuffled(p,i),P.shuffled(p,i));
 for(let n=0;n<=3;n++)assert.deepEqual(P.target(String(i),String(n)),{id:i,stars:n});
}
for(const [id,score] of [['12','3'],['01','1'],['0','4'],['0','-1'],['1','3x']])assert.equal(P.target(id,score),null);
assert.equal(P.dailyId('2026-12-24'),0);assert.equal(P.dailyId('2026-12-23'),11);assert.equal(P.dailyId('2027-01-05'),0);assert.equal(P.day(new Date('2026-12-23T21:30:00Z')),'2026-12-24');
console.log('12 original legal racks; exact solution, pair/joker/fake/wrap, first result and target constraints PASS');
