'use strict';
const assert=require('node:assert/strict'),M=require('./motor-v2.js'),A=require('./eserler.js');
function run(seed,skill){
 const s=M.game(seed);let active=0;const rand=M.rng(seed+'player');
 while(s.status!=='done'){
  if(s.status==='upgrade'){M.choose(s,s.choices.includes('oil')?'oil':s.choices[0]);continue}
  if(s.phase==='swing'){
   const good=s.objects.filter(o=>!o.removed&&A.byId[o.id]).map(o=>{const a=M.pitch(o.x,o.y),d=Math.hypot(o.x-M.AX,o.y-M.AY);return {a,d,o,p:s.goals.includes(o.id)?o.points*2:o.points}});
   // Input-only bot: aim at the highest reachable near object in a small angular window.
   const aim=good.filter(k=>Math.abs(k.a-s.angle)<.037).sort((a,b)=>b.p/b.d-a.p/a.d)[0];
   if(skill==='random'?rand()<.012:aim)M.action(s);
  }else if(s.phase==='pull'&&s.held&&!s.shakeCd&&!s.held.shaken&&!s.held.cracked){
   if(skill==='random'?rand()<.015:!s.held.fragile||s.glove)M.action(s);
  }
  M.step(s,1/120);active++;
  assert(active<32000,'round timeout');
 }
 return {score:s.score,finds:s.stats.finds,goals:s.stats.goals,broken:s.stats.broken,casts:s.stats.casts};
}
let scores=[],rnd=[];
for(let n=0;n<40;n++){const seed='kazi-p2-'+n.toString(16).padStart(8,'0');scores.push(run(seed,'aim'));rnd.push(run(seed,'random'))}
const mean=(a,k)=>Math.round(a.reduce((s,x)=>s+x[k],0)/a.length*10)/10;
const a=Object.fromEntries(['score','finds','goals','broken','casts'].map(k=>[k,mean(scores,k)]));
const b=Object.fromEntries(['score','finds','goals','broken','casts'].map(k=>[k,mean(rnd,k)]));
assert(a.score>b.score*1.2);assert(a.broken===0);assert(a.finds>10);
console.log('40 seeds × 2 normal-input strategies: skilled',a,'random',b);
