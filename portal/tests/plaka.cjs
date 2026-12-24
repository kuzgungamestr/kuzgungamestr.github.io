const assert=require('node:assert/strict'),P=require('../../plaka-oyunu/engine.js');
assert.equal(P.cities.length,81);assert.equal(new Set(P.cities).size,81);assert.equal(P.city(6),'Ankara');assert.equal(P.city(16),'Bursa');assert.equal(P.city(33),'Mersin');assert.equal(P.city(34),'İstanbul');assert.equal(P.city(81),'Düzce');assert.equal(P.day(new Date('2026-12-23T21:01:00Z')),'2026-12-24');
for(let i=0;i<370;i++){let t=new Date(Date.UTC(2026,11,24)+i*86400000).toISOString().slice(0,10),q=P.deck(t);assert.deepEqual(q,P.deck(t));assert.equal(q.length,10);assert.equal(new Set(q.map(x=>x.n)).size,10);assert.equal(q.filter(x=>x.type==='city').length,5);for(const x of q){assert.equal(x.options.length,4);assert.equal(new Set(x.options).size,4);assert.equal(x.options[x.answer],x.n);assert(x.options.every(n=>P.city(n)));}}
let d=P.deck('full',81);assert.equal(new Set(d.map(x=>x.n)).size,81);
let s=P.make('2026-12-24','daily',1000),q=P.deck(s.seed);for(let i=0;i<10;i++)s=P.answer(s,q[i].answer,1000+(i+1)*1000);assert.equal(P.summarize(s).correct,10);assert.equal(P.summarize(s).elapsed,10);assert.equal(P.answer(s,1,30000),s);assert(P.restore(s));
let b=P.make('x','daily',1000);b=P.answer(b,(P.deck('x')[0].answer+1)%4,2000);b=P.tick(b,62000);let r=P.summarize(b);assert.equal(r.correct,0);assert.equal(r.wrong,1);assert.equal(r.unanswered,9);assert.equal(r.elapsed,60);assert.equal(P.answer(b,1,64000),b);
assert(P.compare(P.summarize(s),r)>0);assert(P.compare({correct:8,elapsed:15},{correct:8,elapsed:20})>0);assert(!P.restore({...s,answers:[5]}));console.log('81 official province mappings; 370 deterministic daily decks, 81 marathon, scoring, expiry, restore, duel tiebreak OK.');
// V2: targeted collection set never repeats a known province while ten missing remain.
for(let k=0;k<=81;k++){const known=Array.from({length:k},(_,i)=>i+1),seed=P.routeSeed(known,'0123456789abcdef'),ns=P.routeNumbers(seed);assert.equal(ns.length,10);assert.equal(new Set(ns).size,10);assert.equal(ns.filter(n=>n>k).length,Math.min(81-k,10));assert.deepEqual(P.deck(seed).map(q=>q.n),ns)}
let route=P.make(P.routeSeed([1,2,3],'f123456789abcdef'),'practice',1000),routeQs=P.deck(route.seed);for(let i=0;i<10;i++)route=P.answer(route,i===4?(routeQs[i].answer+1)%4:routeQs[i].answer,1000+i*500);
assert.equal(P.earned(route).length,9);assert.deepEqual(P.chain(route),{current:5,best:5});assert.deepEqual(P.earned(P.make('x','practice',1000)),[]);console.log('82 collection routes, 9 earned, correct streak, no unfinished reward: passed');
// V1.25: challenge share targets are strictly bounded self-reported scores.
assert.deepEqual(P.challengeTarget('#meydan=9-123',10),{correct:9,elapsed:12.3});
assert.deepEqual(P.challengeTarget('#meydan=81-3000',81),{correct:81,elapsed:300});
for(const hash of ['#meydan=11-2','#meydan=1-601','#meydan=01-1','#meydan=1--1','#meydan=1-2x','#meydan=1-2&x=123','<script>',''])assert.equal(P.challengeTarget(hash,10),null,hash);
assert.equal(P.challengeTarget('#meydan=82-3000',81),null);assert.equal(P.challengeTarget('#meydan=81-3001',81),null);
assert.equal(P.challengeFragment({correct:9,elapsed:10.1},10),'#meydan=9-101');
assert.equal(P.compare({correct:7,elapsed:3.3},P.challengeTarget('#meydan=7-33',10)),0);
assert(P.compare({correct:7,elapsed:3.2},P.challengeTarget('#meydan=7-33',10))>0);
console.log('Challenge score, bounds, malformed inputs, equal-score time tiebreak: passed');
