const assert=require('node:assert/strict'),O=require('../../okey-oyna/engine'),B=require('../../okey-oyna/bahce-motor');
let seed=56839;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32};
let checked=0;
for(let i=0;i<60;i++){
 const m=B.start('normal',rng),s=m.state;assert(O.discard(s,s.hands[0][0]));m.rack=B.syncSlots(m.rack,s.hands[0]);
 for(let n=0;n<3&&!s.result;n++){assert(B.bot(s,'easy',rng));m.rack=B.syncSlots(m.rack,s.hands[0])}
 if(s.result)continue;
 assert.equal(s.turn,0);assert.equal(s.phase,'draw');const id=s.discards[3].at(-1),n=s.stock.length;
 assert(O.draw(s,'discard'));assert.equal(s.hands[0].at(-1),id);assert.equal(s.stock.length,n);assert.equal(s.drawnDiscard,id);
 m.rack=B.syncSlots(m.rack,s.hands[0]);let slot=i%18;assert(B.moveSlot(m.rack,m.rack.indexOf(id),slot));assert.equal(m.rack[slot],id);assert(B.valid(m));assert(!O.draw(s,'discard'));assert(!O.discard(s,id));
 assert(O.discard(s,s.hands[0].find(x=>x!==id)));m.rack=B.syncSlots(m.rack,s.hands[0]);assert(B.valid(m));assert.equal(s.drawnDiscard,null);checked++;
}
assert(checked>=55);console.log('Okey soldan al: '+checked+' gerçek tur, 14→15→14 taş, deste değişmez, hedef ıstaka gözü, aynı taş geri atılamaz, ikinci çekiş yok.');
