const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('../../kelime-bulmaca/engine.js'),R=require('../../kelime-bulmaca/rota-v3.js');
(async()=>{
 const W=await import('./word-edge/word.mjs');
 const fixtures=vm.runInNewContext(fs.readFileSync('../../kelime-bulmaca/puzzles.js','utf8')+'\nPUZZLES');
 const p=fixtures.find(x=>W.validPuzzle(x));A.ok(p);
 const seed='0472af7197d23564ea2158b29513a761';
 let s=W.fresh(p,'normal',seed),initial=W.view(p,s);
 const visible=JSON.stringify(initial);
 for(const prop of ['answer','seed','pending','decoy','truth','ascii','stolenPlan','award'])A.ok(!visible.includes('"'+prop+'"'),prop);
 A.ok(initial.puzzle.entries.every(e=>!Object.hasOwn(e,'clue')&&!Object.hasOwn(e,'answer')));
 A.equal(W.step(p,s,{type:'tile',slot:0,score:900}),null);
 A.equal(W.step(p,s,{type:'letter',letter:'A'}),null);
 let turns=0,done=[];
 while(R.status(s)==='playing'&&turns++<120){
  const e=p.entries.find(e=>e.id===s.active),key=R.cursor(p,s);
  const expect=E.positions(e).find(x=>x.key===key)?.c;
  const slot=R.bank(p,s).findIndex(t=>t?.letter===expect);
  A.ok(slot>=0,'correct tile is available');
  const m=W.step(p,s,{type:'tile',slot});A.ok(m);s=m.state;
  if(m.event.outcome==='correct'||m.event.outcome==='won'){done.push(m.event);A.ok(m.event.route.length>=3)}
 }
 A.equal(R.status(s),'won');A.equal(W.view(p,s).score,900);A.equal(done.length,6);A.equal(done.reduce((n,e)=>n+e.bonus,0),150);
 A.equal(W.step(p,s,{type:'tile',slot:0}),null);
 // Hard mode has no decoy mapping and loses after three wrong answers.
 s=W.fresh(p,'hard',seed);
 for(let i=0;i<3;i++){
  let m;do {const c=E.positions(p.entries.find(e=>e.id===s.active)).find(x=>x.key===R.cursor(p,s))?.c;A.ok(c);m=W.step(p,s,{type:'letter',letter:R.ALPHABET.find(x=>x!==c)});A.ok(m);s=m.state;}while(!m.event.outcome)
  A.equal(s.mistakes,i+1);
 }
 A.equal(R.status(s),'lost');A.equal(W.view(p,s).score,0);
 console.log('PASS projection, no answer/rack metadata leaks, six server-verified routes 900, 3 steals, hard loss, illegal actions');
})().catch(e=>{console.error(e);process.exitCode=1});
