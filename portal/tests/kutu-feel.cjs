const A=require('node:assert/strict'),K=require('../../kutu-yarismasi/engine'),H=require('../../kutu-yarismasi/host-engine'),F=require('../../kutu-yarismasi/feel');
function rng(seed){return()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32)}
for(let seed=0;seed<40;seed++){
 let g=K.fresh(rng(seed)),m=F.boxes(g);A.equal(m.length,20);A.ok(m.every(x=>x.value===null&&!x.disabled));A.equal(F.nextBox(m,19),0);g=K.choose(g,seed%20);A.equal(F.boxes(g)[g.own].value,null);A.equal(F.boxes(g)[g.own].disabled,true);
 let opened=0;
 for(let r=0;r<K.ROUNDS.length;r++){for(let j=0;j<K.ROUNDS[r];j++){const i=F.nextBox(F.boxes(g),g.own);const prev=g;g=K.open(g,i);opened++;let boxes=F.boxes(g,null,false,i),pool=F.pool(K.VALUES,K.remaining(g));A.equal(boxes.filter(x=>x.opened).length,opened);A.equal(boxes.filter(x=>x.value!==null).length,opened);A.equal(boxes[i].value,F.fmt(prev.values[i]));A.equal(boxes[i].last,true);A.equal(boxes[g.own].value,null);A.equal(pool.filter(x=>x.removed).length,opened)}
  A.equal(g.phase,"offer");A.ok(F.boxes(g).every(x=>x.disabled));g=K.decide(g,false);
 }
 A.equal(g.phase,"final");A.equal(F.boxes(g).filter(x=>x.value===null).length,2);const result=K.final(g,seed%2===0).result;A.equal(result.points,g.values[result.chosen]);
}
A.deepEqual(F.keyAction(2,0,"open",false),{action:"select",value:2});A.deepEqual(F.keyAction(2,2,"open",false),{action:"commit"});A.deepEqual(F.keyAction(null,2,"open",false),{action:"commit"});A.equal(F.keyAction(null,null,"open",false),null);A.equal(F.keyAction(2,2,"offer",false),null);A.equal(F.keyAction(2,2,"open",true),null);
let s=H.create(rng(42));s=H.apply(s,"select",4);let m=F.boxes(s.game,s.selected);A.equal(m[4].chosen,true);A.equal(m[4].value,null);s=H.apply(s,"pause");A.ok(F.boxes(s.game,s.selected,s.paused).every(x=>x.disabled));A.equal(F.boxes(s.game,s.selected,s.paused)[4].chosen,true);
let cue=F.cueGate();A.equal(cue.allow("select",0),true);A.equal(cue.allow("reveal",300),false);A.equal(cue.allow("reveal",352),true);A.equal(cue.allow("reveal",800),false);A.equal(cue.allow("finish",800),true);cue.reset();A.equal(cue.allow("reveal",810),true);
console.log("40 full fixed-seed rounds, hidden values, focus next, neutral offers, host safe keyboard, pause PASS");
