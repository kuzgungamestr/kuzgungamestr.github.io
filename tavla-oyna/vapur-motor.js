'use strict';
// The original 24-point rules remain authoritative; this adds turn planning and opponent personalities.
const VAPUR=(()=>{
const T=typeof TAVLA!=='undefined'?TAVLA:require('./engine.js'),sign=p=>p===0?1:-1;
const key=(s,d)=>s.board.join(',')+'|'+s.bar+'|'+s.off+'|'+d.slice().sort().join('');
const rolls=[];for(let a=1;a<=6;a++)for(let b=a;b<=6;b++)rolls.push([a,b,a===b?1:2]);
function plans(s,p,dice){
 let max=-1,finals=[],seen=new Map(),unique=new Set();
 function visit(pos,ds,seq){
  let k=key(pos,ds),k0=seq[0]?.die||0;
  // Keep separate higher-die paths until the mandatory high die decision has been made.
  let ks=k+'|'+(seq.length===1?k0:0);if(seen.has(ks))return;seen.set(ks,1);
  if(!ds.length||pos.off[p]===15){record(pos,seq);return}
  let found=false;
  for(const d of new Set(ds))for(const m of T.raw(pos,p,d)){
   found=true;visit(T.apply(pos,p,m),T.remove(ds,d),[...seq,m]);
  }if(!found)record(pos,seq)
 }
 function record(pos,seq){
  if(seq.length<max)return;if(seq.length>max){max=seq.length;finals=[];unique.clear()}
  const k=key(pos,[])+'|'+(seq.length===1?seq[0].die:0);if(!unique.has(k)){unique.add(k);finals.push({pos,seq})}
 }
 visit(s,dice,[]);
 if(max===1&&dice.length===2&&dice[0]!==dice[1]){
  const high=Math.max(...finals.map(x=>x.seq[0].die));finals=finals.filter(x=>x.seq[0].die===high);
 }
 return finals;
}
function hasContact(s,p){
 const sg=sign(p),q=1-p;if(s.bar[p]||s.bar[q])return true;
 let mine=0,theirs=25;for(let i=0;i<24;i++){let n=s.board[i]*sg;const d=T.dist(p,i+1);if(n>0)mine=Math.max(mine,d);if(n<0)theirs=Math.min(theirs,d)}
 return mine>=theirs;
}
function features(s,p){
 let q=1-p,sg=sign(p),pip=T.pip(s,p),opp=T.pip(s,q);
 let home=0,blots=0,exposure=0,anchor=0,prime=0,maxPrime=0,block=0,stack=0,near=0,waste=0,back=0,trapped=0,gaps=0;
 const made=new Set();
 for(let i=0;i<24;i++){let n=s.board[i]*sg;if(n<=0)continue;const d=T.dist(p,i+1);
  if(d<=6)near+=n;back=Math.max(back,d);if(d>=18){let shut=0;for(let k=1;k<=6&&k<d;k++){let j=p===0?i-k:i+k;if(s.board[j]*sg<=-2)shut++}trapped+=n*shut}if(d<=6&&n>0)gaps+=1;
  if(n>=2){made.add(d);if(d<=6)home++;if(d>=19&&d<=22)anchor+=1;block+=d<=12?1.15:.7;if(n>3)stack+=(n-3);if(d<=3)waste+=(4-d)*Math.max(0,n-2)}
  if(n===1){blots++;let attack=0;for(let j=0;j<24;j++){if(s.board[j]*sg>=0)continue;const delta=T.dist(p,j+1)-d;if(delta<0&&delta>=-12){let dd=-delta;attack+=dd<=6?7-dd:1.5}}
    if(s.bar[q]&&d<=6)attack+=6;
    exposure+=Math.min(16,attack)*(d<=6?1.1:1);
  }
 }
 for(let d=1;d<=24;d++){prime=made.has(d)?prime+1:0;maxPrime=Math.max(maxPrime,prime)}
 return {pip,opp,home,blots,exposure,anchor,maxPrime,block,stack,near,waste,back,trapped,gaps};
}
function value(s,p,level='normal'){
 const q=1-p;if(s.off[p]===15)return 100000+1000*T.result(s,p).points;if(s.off[q]===15)return -100000-1000*T.result(s,q).points;
 const a=features(s,p),b=features(s,q);
 if(!hasContact(s,p))return (b.pip-a.pip)*.71+(s.off[p]-s.off[q])*(level==='hard'?3.8:3.3)+(b.waste-a.waste)*(level==='hard'?1.1:.45)+(a.near-b.near)*1.1+(level==='hard'?(b.back-a.back)*.45+(a.gaps-b.gaps)*.5:0);
 const hard=level==='hard';
 const balance=(b.pip-a.pip)*.38+(s.off[p]-s.off[q])*3.5+(s.bar[q]-s.bar[p])*(hard?14:11)
 +(a.home-b.home)*(hard?6.7:4.3)+(a.maxPrime-b.maxPrime)*(hard?4:2.2)
 +(a.block-b.block)*(hard?3.5:2)+(a.anchor-b.anchor)*(hard?3.4:2)
 +(b.exposure-a.exposure)*(hard?.72:.38)+(b.blots-a.blots)*(hard?2.0:1.2)
 +(b.stack-a.stack)*.6+(hard?(b.trapped-a.trapped)*3.3+(b.back-a.back)*.52+(s.bar[q]*a.home-s.bar[p]*b.home)*2.8:0);
 return balance;
}
function risk(s,p,pt){
 if(typeof pt!=='number'||s.board[pt-1]*sign(p)!==1)return 0;
 let hits=0;const q=1-p;
 // Every ordered fair 2d6 outcome; any legal opponent sequence that hits this point.
 for(const [a,b,w] of rolls){
  const ds=T.expand(a,b),memo=new Map();
  function find(pos,dice){
   if(pos.board[pt-1]*sign(p)<=0)return true;
   if(!dice.length)return false;
   const k=key(pos,dice);if(memo.has(k))return memo.get(k);
   const ans=T.legal(pos,q,dice).some(m=>m.to===pt||find(T.apply(pos,q,m),T.remove(dice,m.die)));
   memo.set(k,ans);return ans;
  }
  if(find(s,ds))hits+=w;
 }return hits;
}
function targets(s,p,dice,from){
 const result=new Map();
 function visit(pos,ds,pt,seq){
  for(const m of T.legal(pos,p,ds).filter(m=>m.from===pt)){
   const next=T.apply(pos,p,m),rest=T.remove(ds,m.die),path=[...seq,m];
   // A combined target is only offered for a chain using the selected checker.
   if(!result.has(m.to)||result.get(m.to).seq.length<path.length)result.set(m.to,{from,to:m.to,pos:next,dice:rest,seq:path});
   if(m.to!=='off'&&rest.length&&path.length<2)visit(next,rest,m.to,path);
  }
 }visit(s,dice,from,[]);return [...result.values()];
}
function bestTurn(s,p,dice,level='normal',rng=Math.random){
 const all=plans(s,p,dice).filter(x=>x.seq.length);if(!all.length)return null;
 if(level==='easy'){
  // Impulsive, but never knowingly legal-move-random: immediate hits, race gain, a little variety.
  for(const x of all)x.score=value(x.pos,p,'normal')*.72+x.seq.filter(m=>m.hit).length*9+rng()*10;
  all.sort((a,b)=>b.score-a.score);return all[0];
 }
 for(const x of all)x.score=value(x.pos,p,level)+(level==='normal'?rng()*1.5:0);
 all.sort((a,b)=>b.score-a.score);
 if(level!=='hard'||!hasContact(s,p)||all.length===1)return all[0];
 // Prune to the most promising complete legal turns, then estimate opponent replies for all 21 weighted rolls.
 const top=all.slice(0,6),q=1-p;
 for(const x of top){
  if(x.pos.off[p]===15){x.deep=1e9;continue}
  let expected=0;
  for(const [a,b,w] of rolls){
   // Full opponent reply for ordinary rolls. Doubles use a complete raw-turn search once.
   const reply=plans(x.pos,q,T.expand(a,b));let v=Infinity;
   for(const y of reply){let score=value(y.pos,p,'hard');if(score<v)v=score}
   expected+=w*v;
  }
  x.deep=.62*x.score+.38*expected/36;
 }
 top.sort((a,b)=>b.deep-a.deep);return top[0];
}
return {plans,targets,risk,value,bestTurn,hasContact,rolls};
})();
if(typeof module==='object'&&module.exports)module.exports=VAPUR;
