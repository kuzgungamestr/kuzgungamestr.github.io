// Fair, seedable opponent and previews. The traditional rule motor is unchanged.
(function(root,factory){
 const M=typeof module==='object'?require('./engine.js'):root.Mangala;
 const api=factory(M);if(typeof module==='object')module.exports=api;else root.CinarRakip=api;
})(typeof globalThis==='object'?globalThis:this,function(M){
'use strict';
const rng=seed=>{let s=(seed>>>0)||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296}};
function hash(a){let x=2166136261;for(const c of String(a)){x^=c.charCodeAt(0);x=Math.imul(x,16777619)}return x>>>0}
const stateKey=s=>s.turn+':'+s.b.join(',');
function preview(s,i){const r=M.move(s,i,true);if(!r)return null;const places=r.events.filter(e=>e.kind==='place').map(e=>e.index);return{source:i,places,last:r.last.to,captured:r.last.captured,reason:r.last.reason,again:r.last.again,events:r.events,next:r.state}}
function evaluate(s,p){
 const h=M.store(p),opp=M.store(1-p),b=s.b,delta=b[h]-b[opp];
 if(s.done)return s.winner===-1?0:(s.winner===p?10000:-10000)+delta*5;
 // Harvest differential dominates. Small mobility and imminent empty-side
 // bonuses distinguish otherwise equal quiet moves.
 const mine=M.side(p),theirs=M.side(1-p);
 let v=delta*6+(s.turn===p?.7:-.7);
 const sm=mine.reduce((a,i)=>a+b[i],0),st=theirs.reduce((a,i)=>a+b[i],0);
 v+=.16*(sm-st);
 for(let side of [mine,theirs]){
  const sign=side===mine?1:-1,player=side===mine?p:1-p,home=M.store(player),enemy=M.store(1-player);
  let avail=0,again=0,capture=0;
  for(let i of side){
   const n=b[i];if(!n)continue;avail++;
   let at=n===1?(i+1)%14:i,dist=n-1;
   if(at===enemy){at=(at+1)%14}
   while(dist--){at=(at+1)%14;if(at===enemy)at=(at+1)%14}
   if(at===home)again++;
   else if(M.side(1-player).includes(at)&&(b[at]+1)%2===0)capture=Math.max(capture,b[at]+1);
   else if(M.side(player).includes(at)&&b[at]===0)capture=Math.max(capture,b[M.across(at)]+1);
  }
  v+=sign*(again*.55+capture*.3+avail*.04);
 }
 return v;
}
function ordered(s,p){return M.legal(s).map(i=>{let r=M.move(s,i);return{i,s:r.state,r:r.last,fast:evaluate(r.state,p)}}).sort((a,b)=>s.turn===p?b.fast-a.fast:a.fast-b.fast)}
function search(state,depth,p,alpha,beta,ctx){
 if(state.done||depth<=0||--ctx.budget<=0)return evaluate(state,p);
 const key=stateKey(state)+':'+depth;
 if(ctx.cache.has(key))return ctx.cache.get(key);
 const max=state.turn===p,children=ordered(state,p);let best=max?-Infinity:Infinity,cut=false;
 for(const child of children){
  const v=search(child.s,depth-1,p,alpha,beta,ctx);
  if(max){best=Math.max(best,v);alpha=Math.max(alpha,best)}else{best=Math.min(best,v);beta=Math.min(beta,best)}
  if(alpha>=beta){cut=true;break}
 }
 if(!cut&&ctx.budget>0)ctx.cache.set(key,best);
 return best;
}
function rank(s,level='normal'){
 const p=s.turn,legal=M.legal(s);if(!legal.length)return[];
 if(level==='easy'){
  // Greedy: looks at the nuts it can put in its nest now, not the reply.
  return legal.map(i=>{const r=M.move(s,i),gain=r.state.b[M.store(p)]-s.b[M.store(p)];
   // Extra turns mild temptation; immediate capture is its recognisable habit.
   const bonus=r.last.again&&!r.state.done?Math.max(0,...M.legal(r.state).map(j=>M.move(r.state,j).state.b[M.store(p)]-r.state.b[M.store(p)]))*.65:0;
   return {i,score:(gain+bonus)*6+r.last.captured*1.1+(r.last.again?4:0)+(s.b[i]===1?.3:0)+(r.state.done?evaluate(r.state,p):0)}}).sort((a,b)=>b.score-a.score)
 }
 const depth=level==='hard'?6:3,budget=level==='hard'?3200:360;
 return ordered(s,p).map(x=>({i:x.i,score:search(x.s,depth-1,p,-Infinity,Infinity,{budget,cache:new Map})})).sort((a,b)=>b.score-a.score);
}
const tolerance=(level,s)=>level==='easy'?2.4:level==='normal'?(s.moves<8?10:6.5):1.2;
function select(list,level,random,s){
 if(!list.length)return null;
 if(list.length===1)return list[0].i;
 const tol=tolerance(level,s);
 const options=list.filter(x=>list[0].score-x.score<=tol);
 return options[Math.floor(random()*options.length)].i;
}
function choose(s,level='normal',random=Math.random){return select(rank(s,level),level,random,s)}
function intent(s,level='normal',seed=0){
 // The raven plans the next legal move on today's visible board, not
 // a future prediction. Both real choices and preview are seeded.
 if(s.done)return null;const now={...s,turn:1};
 if(!M.legal(now).length)return null;
 return choose(now,level,rng(hash(seed+':'+stateKey(now)+':intent')));
}
function readable(level,moves,seen,seed){
 if(level==='easy')return true;if(level==='hard')return seen<2&&(seen===0||moves>=6);
 return rng(hash(seed+':'+moves+':gaze'))()<.55;
}
function botMove(s,level,seed,plan=null,broken=false){
 const list=rank(s,level);if(!list.length)return null;
 const tol=tolerance(level,s),prior=list.find(x=>x.i===plan);
 if(!broken&&prior&&list[0].score-prior.score<=tol)return prior.i;
 return select(list,level,rng(hash(seed+':'+stateKey(s)+':actual')),s);
}
function disrupt(plan,events){return plan!==null&&events.some(e=>e.kind==='place'&&e.index===plan)}
return {rank,choose,preview,intent,readable,botMove,disrupt,rng,hash,evaluate};
});
