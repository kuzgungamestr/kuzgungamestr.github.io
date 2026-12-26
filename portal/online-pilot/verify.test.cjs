'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../kelime-bulmaca');
const R=require(root+'/rota-v3.js'),V=require(root+'/rota-v2.js'),M=require('../../mangala-oyna/engine.js'),{verifyWord,playMangala}=require('./verify.cjs');
const ctx=vm.createContext({});vm.runInContext(['puzzles.js','puzzles-new.js','clues-v3.js'].map(n=>fs.readFileSync(root+'/'+n,'utf8')).join('\n')+';globalThis.P=PUZZLES;',ctx);
const p=ctx.P[V.dailyId('2026-12-26')],seed='2026-12-26';let actions=[],s=R.initial(p,{seed,steal:true});
while(R.status(s)==='playing'){for(const x of R.open(p,s)){if(s.typed[x.key])continue;actions.push({type:'letter',letter:x.c});assert(R.physical(p,s,x.c));}actions.push({type:'check'});let z=R.check(p,s);if(z.type==='correct')R.next(p,s);}
assert.deepEqual(verifyWord({puzzle:p,seed},actions),{score:900,status:'won',solved:6,errors:0,hard:false});
assert.throws(()=>verifyWord({puzzle:p,seed},[{type:'score',points:999999}]),/invalid action|unknown/);
assert.throws(()=>verifyWord({puzzle:p,seed},actions.slice(0,-1)),/incomplete/);
assert.throws(()=>verifyWord({puzzle:p,seed},[{type:'check'},...actions]),/illegal/);
assert.throws(()=>verifyWord({puzzle:p,seed},[...actions,{type:'check'}]),/after result/);
let room={members:['a','b'],version:0,state:M.initial(0)};
assert.throws(()=>playMangala(room,'outsider',{version:0,well:0}),/member/);
assert.throws(()=>playMangala(room,'b',{version:0,well:7}),/turn/);
assert.throws(()=>playMangala(room,'a',{version:0,well:6}),/illegal/);
let count=0;while(!room.state.done&&count<300){let old=room;let well=M.legal(room.state)[0];let a={version:room.version,well};room=playMangala(room,room.members[room.state.turn],a);assert.throws(()=>playMangala(room,old.members[old.state.turn],a),/stale/);assert(M.valid(room.state));count++}assert(room.state.done);assert.equal(M.sum(room.state.b),48);assert.equal(room.version,count);
console.log('Kelime actual motor replay: 900, claimed score/partial/invalid/duplicate rejected. Mangala actual room transitions:',count,'winner',room.state.winner,'48 stones preserved.');
