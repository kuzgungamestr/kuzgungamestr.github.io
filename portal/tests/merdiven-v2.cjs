const A=require("node:assert/strict"),E=require("../../bilgi-yarismasi/engine.js"),crypto=require("node:crypto");
const seeds=Array.from({length:500},(_,i)=>String(Math.imul(i,2654435761)>>>0));
A.equal(crypto.createHash("sha256").update(JSON.stringify(seeds.map(x=>E.fresh(x)))).digest("hex"),"2071bd99390da2bfa2c9dddca4ba5d3e738db49a187bd3e5f65115d0b49f7039","legacy 500-run fingerprint");
A.equal(E.BANK_V2.flat().length,72);A.equal(new Set(E.BANK_V2.flat().map(q=>q.question)).size,72);
let sources=0;
for(let t=0;t<12;t++){let tier=E.BANK_V2[t];A.equal(tier.length,6);if(t===10){A.deepEqual(tier.slice(0,3),E.BANK[t].slice(0,3));A.equal(tier[3].answer,E.BANK[t][3].answer);A.deepEqual(tier[3].wrong,E.BANK[t][3].wrong);A.notEqual(tier[3].question,E.BANK[t][3].question);A.ok(tier[3].source)}else A.deepEqual(tier.slice(0,4),E.BANK[t]);for(const q of tier.slice(4)){A.equal(new Set([q.answer,...q.wrong]).size,4);A.ok(q.hint&&q.why&&q.category);if(q.source){A.match(q.source.url,/^https:\/\//);A.ok(q.source.label);sources++}else A.equal(q.category,"Matematik")}}
const seen=new Set(),expectedCounts=Array.from({length:12},()=>Array(6).fill(0));
for(const seed of seeds){let s=E.fresh(seed,2);A.equal(s.version,2);A.deepEqual(s,E.fresh(seed,2));for(let i=0;i<12;i++){const q=s.deck[i],j=Number(q.id.split(":")[1]);seen.add(q.id);expectedCounts[i][j]++;A.equal(q.choices[q.answer],E.BANK_V2[i][j].answer);A.deepEqual(q.source,E.BANK_V2[i][j].source);s=E.next(E.lock(E.select(s,q.answer)))}A.deepEqual(s.result,{reason:"complete",score:1000000,correct:12})}
A.equal(seen.size,72);for(const tier of expectedCounts)for(const count of tier)A.ok(count>=50&&count<=115,"500 spaced seeds test broad coverage");
for(let n=0;n<12;n++){let s=E.fresh("1013904226",2);for(let i=0;i<n;i++)s=E.next(E.lock(E.select(s,s.deck[i].answer)));let q=s.deck[n];let wrong=E.next(E.lock(E.select(s,(q.answer+1)%4)));A.equal(wrong.result.score,n>=7?50000:n>=3?4000:0);A.equal(E.quit(s).result.score,n?E.LADDER[n-1]:0)}
let s=E.fresh("123",2),q=s.deck[0];s=E.joker(E.joker(E.joker(s,"half"),"hint"),"second");let wrong=[0,1,2,3].find(i=>i!==q.answer&&!s.eliminated.includes(i));s=E.lock(E.select(s,wrong));A.ok(s.secondMessage);A.equal(s.phase,"question");A.equal(s.eliminated.length,3);A.equal(E.next(E.lock(E.select(s,q.answer))).correct,1);
A.throws(()=>E.deck("123",3));A.throws(()=>E.deck("4294967296",2));
console.log("72 total, 24 new, "+sources+" external sources / 500 legacy exact, 500 v2 complete rounds / all 72 covered / all failure/quit boundaries / 3 jokers PASS");
