/* Klasik tavla. Independent 24-point backgammon move engine, no stakes/cube. */
'use strict';
const TAVLA=(()=>{
const sign=p=>p===0?1:-1,other=p=>1-p;
const copy=s=>({board:s.board.slice(),bar:s.bar.slice(),off:s.off.slice()});
function fresh(){const board=Array(24).fill(0);for(const [p,n] of [[24,2],[13,5],[8,3],[6,5]]){board[p-1]=n;board[24-p]=-n}return {board,bar:[0,0],off:[0,0]}}
function valid(s){
 if(!s||!Array.isArray(s.board)||s.board.length!==24||!s.board.every(n=>Number.isInteger(n)&&Math.abs(n)<=15)||!Array.isArray(s.bar)||!Array.isArray(s.off)||s.bar.length!==2||s.off.length!==2||![...s.bar,...s.off].every(n=>Number.isInteger(n)&&n>=0&&n<=15))return false;
 return [0,1].every(p=>s.board.reduce((a,n)=>a+Math.max(0,n*sign(p)),0)+s.bar[p]+s.off[p]===15)
}
function secureDie(){
 if(typeof crypto!=='undefined'&&crypto.getRandomValues){const a=new Uint32Array(1);do{crypto.getRandomValues(a)}while(a[0]>=4294967292);return a[0]%6+1}
 return Math.floor(Math.random()*6)+1;
}
const roll=(rng=secureDie)=>[rng(),rng()];
function opening(rng=secureDie){let a,b;do{[a,b]=roll(rng)}while(a===b);return {turn:a>b?0:1,dice:[a,b]}}
const expand=(a,b)=>a===b?[a,a,a,a]:[a,b];
const dist=(p,point)=>p===0?point:25-point;
const target=(p,point,die)=>p===0?point-die:point+die;
function allHome(s,p){return s.bar[p]===0&&s.board.every((n,i)=>n*sign(p)<=0||dist(p,i+1)<=6)}
function raw(s,p,die){
 if(s.off[p]===15||!Number.isInteger(die)||die<1||die>6)return [];
 const sg=sign(p),out=[],home=allHome(s,p);
 function push(from,to){const n=to==='off'?0:s.board[to-1];if(n*sg<-1)return;out.push({from,to,die,hit:to!=='off'&&n*sg===-1})}
 if(s.bar[p]){push('bar',p===0?25-die:die);return out}
 for(let i=0;i<24;i++)if(s.board[i]*sg>0){
  const pt=i+1,to=target(p,pt,die);
  if(to>=1&&to<=24)push(pt,to);
  else if(home){
   const d=dist(p,pt);
   if(d===die||d<die&&!s.board.some((n,j)=>n*sg>0&&dist(p,j+1)>d))push(pt,'off')
  }
 }return out
}
function apply(s,p,m){
 const n=copy(s),sg=sign(p);
 if(m.from==='bar')n.bar[p]--;else n.board[m.from-1]-=sg;
 if(m.to==='off')n.off[p]++;
 else{const i=m.to-1;if(n.board[i]===-sg){n.bar[other(p)]++;n.board[i]=0}n.board[i]+=sg}
 return n
}
function remove(dice,d){const arr=dice.slice();const i=arr.indexOf(d);if(i>=0)arr.splice(i,1);return arr}
function legal(s,p,dice){
 if(!dice.length||s.off[p]===15)return [];
 const memo=new Map();
 function depth(pos,ds){
  if(!ds.length||pos.off[p]===15)return 0;
  const key=pos.board.join(',')+'|'+pos.bar+'|'+pos.off+'|'+ds.slice().sort().join(',');
  if(memo.has(key))return memo.get(key);let best=0;
  for(const d of new Set(ds))for(const m of raw(pos,p,d)){const next=1+depth(apply(pos,p,m),remove(ds,d));if(next>best)best=next;if(best===ds.length){memo.set(key,best);return best}}
  memo.set(key,best);return best
 }
 const c=[];let max=0;
 for(const d of new Set(dice))for(const m of raw(s,p,d)){const n=1+depth(apply(s,p,m),remove(dice,d));if(n>max)max=n;c.push({...m,count:n})}
 let out=c.filter(x=>x.count===max);
 // If only one of two different dice can be played, the higher die is mandatory.
 if(max===1&&dice.length===2&&dice[0]!==dice[1]){const hi=Math.max(...out.map(x=>x.die));out=out.filter(x=>x.die===hi)}
 return out.map(({count,...m})=>m)
}
function pip(s,p){return s.bar[p]*25+s.board.reduce((a,n,i)=>a+Math.max(0,n*sign(p))*dist(p,i+1),0)}
function result(s,winner){const loser=other(winner);return {winner,points:s.off[loser]===0?2:1,mars:s.off[loser]===0}}
function evaluate(s,p,hard=false){
 const q=other(p),sg=sign(p),near=s.board.reduce((a,n,i)=>a+Math.max(0,n*sg)*(dist(p,i+1)<=6?1:0),0);
 let score=(pip(s,q)-pip(s,p))*.48+s.off[p]*26-s.off[q]*23+s.bar[q]*18-s.bar[p]*27+near*1.0;
 for(let i=0;i<24;i++){let n=s.board[i]*sg;if(n>=2){score+=dist(p,i+1)<=6?4.4:2.8;if(n>5)score-=(n-5)*1.1}
  if(n===1){let risk=0;for(let d=1;d<=6;d++){const src=p===0?i-d:i+d;if(src>=0&&src<24&&s.board[src]*sg<0)risk+=1}if(hard&&s.bar[q]>0&&dist(p,i+1)<=6)risk+=3;score-=2+(hard?3:1.7)*risk}
 }
 if(s.off[p]===15)score+=1e6;
 return score
}
function bestMove(s,p,dice,level='normal',rng=Math.random){
 const moves=legal(s,p,dice);if(!moves.length)return null;
 if(level==='easy')return moves[Math.min(moves.length-1,Math.floor(rng()*moves.length))];
 let best=null,v=-Infinity;
 // Full legal dice sequences, evaluated at turn end, with a cap for large doubles.
 const hard=level==='hard',memo=new Map();
 function search(pos,ds){
  const key=pos.board.join(',')+'|'+pos.bar+'|'+pos.off+'|'+ds.slice().sort().join(',');
  if(memo.has(key))return memo.get(key);const options=legal(pos,p,ds);
  if(!options.length||pos.off[p]===15){const value=evaluate(pos,p,hard);memo.set(key,value);return value}
  let value=-Infinity;for(const m of options)value=Math.max(value,search(apply(pos,p,m),remove(ds,m.die)));
  memo.set(key,value);return value
 }
 for(const m of moves){let val=search(apply(s,p,m),remove(dice,m.die));if(level==='normal')val+=rng()*1.2;if(val>v){v=val;best=m}}
 return best
}
return {fresh,valid,copy,secureDie,roll,opening,expand,dist,target,allHome,raw,apply,remove,legal,pip,result,bestMove,other};
})();
if(typeof module==='object'&&module.exports)module.exports=TAVLA;
