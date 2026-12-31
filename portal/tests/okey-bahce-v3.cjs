const assert=require('node:assert/strict'),O=require('../../okey-oyna/engine'),B=require('../../okey-oyna/bahce-motor');
const t=(c,n,copy=0)=>(c*13+n-1)*2+copy;let seed=727,rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
let m=B.start('normal',rng);assert(B.valid(m));assert.equal(m.rack.length,28);let id=m.rack[0],empty=m.rack.indexOf(null);assert(B.moveSlot(m.rack,0,empty));assert.equal(m.rack[empty],id);assert.equal(m.rack[0],null);assert(B.valid(m));assert(!B.moveSlot(m.rack,0,1));let s=m.state;let r=B.bot(s,'normal',rng);assert(r);m.rack=B.syncSlots(m.rack,s.hands[0]);assert(B.valid(m));
const ind=t(0,4);const pairHand=[...Array(7)].flatMap((_,i)=>[t(1,i+1),t(1,i+1,1)]);const s2={indicator:ind,hands:[[...pairHand,t(0,5)],[],[],[]],turn:0,phase:'discard',drawnDiscard:null,result:null,discards:[[],[],[],[]]};assert(B.getFinish(s2).includes(t(0,5)));assert.equal(B.move(s2,'hard',rng).id,t(0,5));assert.equal(O.win(pairHand,ind).kind,'pairs');
const hand=[...pairHand.slice(0,13),t(2,11)];assert(B.legalWaiting(hand,ind).includes(O.real(pairHand[13],ind)));
let counts={easy:0,normal:0,hard:0,draw:0,pairs:0,joker:0};for(let n=0;n<12;n++){let m=B.start('normal',rng,n%4),l=['easy','normal','hard','normal'];B.indicator(m);for(let i=0;!m.state.result&&i<180;i++){let r=B.bot(m.state,l[m.state.turn],rng);assert(r);m.rack=B.syncSlots(m.rack,m.state.hands[0]);assert(B.valid(m));}assert(m.state.result);const r=m.state.result;let before=m.scores.slice();assert(B.settle(m));assert(!B.settle(m));if(r.winner>=0){counts[l[r.winner]]++;assert.equal(m.scores[r.winner],before[r.winner]);for(let p=0;p<4;p++)if(p!==r.winner)assert.equal(m.scores[p],Math.max(0,before[p]-(r.kind==='pairs'||r.okey?4:2)));}else{counts.draw++;assert.deepEqual(m.scores,before)}assert(B.next(m,rng));assert(B.valid(m));assert.equal(m.handNo,2)}
console.log('Okey: 28 slot, valid state, paired/joker legal finish, waits, 12 complete hands, scores/next hand',counts);
// Physical set: exactly two copies of each value/color, two fake jokers.
// Matching duplicate tiles are proper pairs but cannot be a same-number meld.
const blk12=t(1,12),blk12b=t(1,12,1),red12=t(0,12),blue12=t(2,12);
assert.notEqual(blk12,blk12b);assert.equal(O.real(blk12,ind),O.real(blk12b,ind));
const invalid=O.analysis([blk12,blk12b,red12],ind);assert.equal(invalid.covered(invalid.full),0);assert.equal(invalid.pairInfo(invalid.full).length,1);
const validPer=O.analysis([blk12,red12,blue12],ind);assert.equal(validPer.covered(validPer.full),3);
let tail=O.analysis([t(1,12),t(1,13),t(1,1)],ind);assert.equal(tail.covered(tail.full),3);
let wrongWrap=O.analysis([t(1,13),t(1,1),t(1,2)],ind);assert.equal(wrongWrap.covered(wrongWrap.full),0);
assert.equal(O.real(t(0,5),ind),-1);assert.equal(O.real(104,ind),O.joker(ind));assert.equal(O.real(105,ind),O.joker(ind));
const legacy=B.start('normal',rng);legacy.rack=Array(18).fill(null);legacy.state.hands[0].forEach((x,i)=>legacy.rack[i<8?i:i+1]=x);const positions=legacy.rack.slice();assert(B.valid(legacy));assert(B.upgrade(legacy)===legacy);assert.equal(legacy.rack.length,28);positions.forEach((x,i)=>assert.equal(legacy.rack[i<9?i:i+5],x));assert(B.valid(legacy));
for(let n=0;n<8;n++){let m=B.start('normal',rng,n%4),s=m.state;for(let i=0;!s.result&&i<180;i++){if(s.phase==='draw'){let from=B.chooseDraw(s,m.level,rng);assert(O.draw(s,from));m.rack=B.syncSlots(m.rack,s.hands[0]);assert(B.valid(m));assert.equal(s.hands[s.turn].length,15)}let move=B.move(s,m.level,rng);assert(move);assert(O.discard(s,move.id,move.declare));m.rack=B.syncSlots(m.rack,s.hands[0]);assert(B.valid(m));const all=[s.indicator,...s.stock,...s.hands.flat(),...s.discards.flat()];assert.equal(all.length,106);assert.equal(new Set(all).size,106)}assert(s.result)}
console.log('Okey rules: two physical 12s pair only, distinct-color meld, valid 12-13-1, no wrap, real/fake okey, legacy migration and 8 phased complete hands');
// Sorted per boundaries and compact two-row presentation: no tile lost, no filled cell hidden.
const perHand=[t(2,12),t(2,13),t(2,1),t(0,8),t(1,8),t(2,8),t(3,2),t(3,3),t(3,4),t(0,1),t(1,3),t(2,4),t(3,10),t(3,12)];
const packed=B.arrange(perHand,ind), layout=B.rackLayout(packed,true);
assert.equal(packed.length,28);assert.deepEqual(packed.filter(x=>x!==null).sort((a,b)=>a-b),perHand.slice().sort((a,b)=>a-b));
const groups=O.analysis(perHand,ind).groups(O.analysis(perHand,ind).full).map(g=>g.map(x=>x.id));
for(const group of groups){const indices=group.map(id=>packed.indexOf(id));assert(indices.every((i,j)=>j===0||i===indices[j-1]+1));assert.equal(Math.floor(indices[0]/14),Math.floor(indices.at(-1)/14));const end=indices.at(-1);if(end%14!==13)assert.equal(packed[end+1],null)}
assert(layout.hidden.every(i=>packed[i]===null));
const paired=B.arrange(pairHand,ind);assert.equal(paired.filter(v=>v!==null).length,14);
for(let i=0;i<1000;i++){let m=B.start('normal',rng,i%4);m.rack=B.arrange(m.state.hands[0],m.state.indicator);assert(B.valid(m));const l=B.rackLayout(m.rack,true);assert(l.columns>=10&&l.columns<=14);assert.equal(l.hidden.length,2*(14-l.columns));assert(l.hidden.every(j=>m.rack[j]===null));const p=B.rackLayout(m.rack,false);assert.deepEqual(p,{columns:14,hidden:[]});}
console.log('Okey arranged melds: separated physical groups; 1000 sorted racks and responsive slots preserve every tile');
