const A=require('node:assert/strict'),E=require('../../bilgi-yarismasi/engine.js');
A.equal(E.BANK.length,12);A.equal(E.BANK.flat().length,48);A.equal(new Set(E.BANK.flat().map(q=>q.question)).size,48);
for(const tier of E.BANK){A.equal(tier.length,4);for(const q of tier){A.equal(new Set([q.answer,...q.wrong]).size,4);A.ok(q.why&&q.hint&&q.category)}}
for(let seed=0;seed<100;seed++){let s=E.fresh(seed);A.deepEqual(s.deck,E.deck(seed));A.equal(new Set(s.deck.map(q=>q.id)).size,12);
for(let i=0;i<12;i++){A.equal(s.index,i);let q=s.deck[i];A.equal(q.choices.length,4);A.equal(q.choices[q.answer],E.BANK[i][Number(q.id.split(":")[1])].answer);
A.equal(E.lock(s),s);s=E.select(s,q.answer);s=E.lock(s);A.equal(s.phase,"reveal");A.equal(E.lock(s),s);A.equal(s.earned,E.LADDER[i]);A.equal(s.safe,i>=6?E.LADDER[6]:i>=2?E.LADDER[2]:0);s=E.next(s)}
A.equal(s.result.score,1000000);A.equal(s.result.correct,12);A.equal(E.next(s),s)}
function advance(s,n){for(let i=0;i<n;i++){s=E.next(E.lock(E.select(s,s.deck[s.index].answer)))}return s}
for(let n=0;n<12;n++){let s=advance(E.fresh(123),n);s=E.next(E.lock(E.select(s,(s.deck[s.index].answer+1)%4)));A.equal(s.result.reason,"wrong");A.equal(s.result.score,n>=7?50000:n>=3?4000:0);A.equal(s.result.correct,n)}
let s=E.fresh(999),q=s.deck[0];s=E.joker(s,"half");A.equal(s.eliminated.length,2);A.ok(!s.eliminated.includes(q.answer));A.equal(E.joker(s,"half"),s);A.equal(E.select(s,s.eliminated[0]),s);
s=E.joker(s,"hint");A.ok(s.hint);s=E.joker(s,"second");A.ok(s.armed);const wrong=[0,1,2,3].find(i=>i!==q.answer&&!s.eliminated.includes(i));s=E.lock(E.select(s,wrong));A.equal(s.phase,"question");A.ok(s.secondMessage);A.equal(s.correct,0);A.ok(!s.armed);A.equal(s.eliminated.length,3);s=E.next(E.lock(E.select(s,q.answer)));A.equal(s.correct,1);A.deepEqual(s.used,{half:true,hint:true,second:true});A.equal(s.hint,false);A.deepEqual(s.eliminated,[]);
s=advance(E.fresh(1),5);s=E.quit(s);A.equal(s.result.score,15000);A.equal(s.result.reason,"quit");A.equal(s.result.correct,5);
for(const x of ["0","4294967295","123"])A.ok(E.validSeed(x));for(const x of ["-1","4294967296","123x","01","NaN",""])A.ok(!E.validSeed(x));for(const x of ["0","4000","1000000"])A.ok(E.validTarget(x));for(const x of ["5","999999","-100","1000001","1x"])A.ok(!E.validTarget(x));
console.log('48 original questions / 100 deterministic complete runs / all 12 failures / three jokers / safe points / quit and target bounds PASS')
