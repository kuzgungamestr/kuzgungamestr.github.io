const assert=require('node:assert/strict'),E=require('../../refleks-testi/engine.js');
for(let i=0;i<370;i++){const d=E.deck('day'+i);assert.deepEqual(d,E.deck('day'+i));assert.equal(d.filter(q=>q.kind==='go').length,8);assert.equal(d.filter(q=>q.kind==='hold').length,4);assert(d.every(q=>q.delay>=1250&&q.delay<2750))}
const s=E.create('duel','abc');let t=0;
for(let i=0;i<12;i++){assert(E.arm(s,t));assert(!E.reveal(s,s.deadline-1));t=s.deadline;assert(E.reveal(s,t));let q=s.deck[i];if(q.kind==='go'){assert(E.tap(s,0,t+200));assert(!E.tap(s,0,t+220));assert(E.tap(s,1,t+300));t+=300;assert(E.close(s,t))}else{assert(!E.close(s,t+500));assert(E.tap(s,1,t+500));t=s.deadline;assert(E.close(s,t))}t+=650}
assert.equal(s.phase,'done');let a=E.result(s.answers[0]),b=E.result(s.answers[1]);assert.equal(a.points,2040);assert.equal(a.avg,200);assert.equal(a.safe,4);assert.equal(b.errors,4);assert.equal(E.winner(a,b),1);
const c=E.create('classic','classic');assert(E.arm(c,0));assert(E.tap(c,0,100));assert(E.close(c,100));assert.equal(c.invalid,1);assert.equal(c.index,0);t=1000;for(let i=0;i<5;i++){assert(E.arm(c,t));t=c.deadline;assert(E.reveal(c,t));assert(E.tap(c,0,t+250));assert(E.close(c,t+250));t+=900}assert.equal(c.phase,'done');assert.equal(E.result(c.answers[0]).avg,250);
const m=E.create('daily','miss');E.arm(m,0);E.reveal(m,m.deadline);assert(!E.tap(m,0,m.deadline));assert(E.close(m,m.deadline));assert.equal(m.answers[0][0].kind,m.deck[0].kind==='hold'?'safe':'miss');
assert.equal(E.day(new Date('2026-12-23T21:01:00Z')),'2026-12-24');assert(!E.validDay('2026-02-31'));assert(E.validDay('2026-02-28'));console.log('370 deterministic decks; 12 signals, two independent players, early/miss/repeat, classical score, TR date: passed');
const date='2026-12-24',seed='daily-'+date;
assert.deepEqual(E.target('#meydan=2040-0-200',seed,date),{points:2040,errors:0,avg:200});
assert.deepEqual(E.target('#meydan=0-12-0',seed,date),{points:0,errors:12,avg:null});
assert.equal(E.winner({points:2040,errors:0,avg:190},E.target('#meydan=2040-0-200',seed,date)),1);
assert.equal(E.winner({points:2040,errors:0,avg:210},E.target('#meydan=2040-0-200',seed,date)),2);
assert.equal(E.winner({points:2040,errors:0,avg:200},E.target('#meydan=2040-0-200',seed,date)),0);
for(const bad of ['#meydan=2201-0-1','#meydan=2040-13-200','#meydan=2040-0-1501','#meydan=0-0-0','#meydan=2040-0-0','#meydan=2040-0-200x'])assert.equal(E.target(bad,seed,date),null);
assert.equal(E.target('#meydan=2040-0-200','daily-2026-12-25',date),null);
assert.equal(E.target('#meydan=2040-0-200','daily-2026-02-31',date),null);
for(let n=0;n<100;n++){let st=E.create('practice','test'+n);let t=0;for(let i=0;i<12;i++){E.arm(st,t);t=st.deadline;E.reveal(st,t);if(st.deck[i].kind==='go'&&i%3!==n%3)E.tap(st,0,t+1+(n*7+i)%1450);else if(st.deck[i].kind==='hold'&&i%2===n%2)E.tap(st,0,t+50);t=st.deadline;E.close(st,t);t+=650}let r=E.result(st.answers[0]);assert.deepEqual(E.target('#meydan='+r.points+'-'+r.errors+'-'+(r.avg??0),seed,date),{points:r.points,errors:r.errors,avg:r.avg})}
console.log('100 score targets, win/tie/loss, malformed and future seed checks passed');
