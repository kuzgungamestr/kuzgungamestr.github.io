const assert=require('node:assert/strict'),P=require('../../plaka-oyunu/engine.js'),S=require('../../plaka-oyunu/stream-engine.js');
for(const seed of ['0123456789abcdef','aabbccdd80112288',P.day()])for(const seconds of S.durations){
 let s=S.create(seed,seconds);let now=1000;const deck=P.deck(seed,10);
 assert.equal(s.phase,'ready');s=S.start(s,now);assert.equal(s.phase,'question');
 for(let i=0;i<10;i++){
  assert.deepEqual(S.current(s),deck[i]);assert.equal(S.remaining(s,now),seconds*1000);
  if(i===0){s=S.pause(s,now+1000);assert.equal(S.remaining(s,now+99999),seconds*1000-1000);assert.equal(S.select(s,0,now+99999),s);now+=99999;s=S.pause(s,now);assert.equal(S.remaining(s,now),seconds*1000-1000)}
  if(i%3===0){s=S.select(s,deck[i].answer,now);assert.equal(s.choice,deck[i].answer);s=S.select(s,deck[i].answer,now);assert.equal(s.choice,null);s=S.select(s,deck[i].answer,now);s=S.reveal(s,now+1)}
  else if(i%3===1){s=S.select(s,(deck[i].answer+1)%4,now);s=S.tick(s,s.end);assert.equal(s.phase,'reveal')}
  else{s=S.tick(s,s.end);assert.equal(s.answers[i].choice,null)}
  assert.equal(s.answers.length,i+1);assert.equal(S.reveal(s,now+99999),s);assert.equal(S.select(s,0,now),s);
  now+=30000;
  if(i!==9)s=S.start(s,now);else{s=S.finish(s);assert.equal(s.phase,'complete')}
 }
 assert.deepEqual(S.result(s),{correct:4,wrong:3,blank:3,total:10});assert.equal(S.finish(s),s);assert(S.urlSeed(s).includes(seed));
}
for(const x of ['nope','abc','2000-01-01','9999-99-99'])assert.throws(()=>S.create(x,20));
assert.throws(()=>S.create('0123456789abcdef',5));console.log('9 complete broadcast sessions; 90 actual question state transitions, pause, lock, timeout, result, seed parity.');
