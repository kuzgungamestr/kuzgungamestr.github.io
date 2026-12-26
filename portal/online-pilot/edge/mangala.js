(function(root,factory){const a=factory();if(typeof module==='object')module.exports=a;else root.Mangala=a})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
// Ring: P0 wells 0..5, P0 treasury 6, P1 wells 7..12, P1 treasury 13.
const sum=(a)=>a.reduce((x,y)=>x+y,0),store=p=>p===0?6:13,side=p=>p===0?[0,1,2,3,4,5]:[7,8,9,10,11,12],own=(i,p)=>side(p).includes(i),across=i=>12-i;
function initial(first=0){return {b:[4,4,4,4,4,4,0,4,4,4,4,4,4,0],turn:first,moves:0,done:false,winner:null,last:null}}
function legal(s){return s.done?[]:side(s.turn).filter(i=>s.b[i]>0)}
function valid(s){
 if(!s||!Array.isArray(s.b)||s.b.length!==14||!s.b.every(x=>Number.isInteger(x)&&x>=0&&x<=48)||sum(s.b)!==48||![0,1].includes(s.turn)||!Number.isInteger(s.moves)||s.moves<0||typeof s.done!=='boolean')return false;
 const empty0=sum(side(0).map(i=>s.b[i]))===0,empty1=sum(side(1).map(i=>s.b[i]))===0;
 if(s.done)return empty0&&empty1&&s.winner===(s.b[6]===s.b[13]?-1:s.b[6]>s.b[13]?0:1);
 return !empty0&&!empty1&&s.winner===null;
}
function move(s,i,trace=false){
 if(!legal(s).includes(i))return null;
 const p=s.turn,b=s.b.slice(),n=b[i],home=store(p),op=store(1-p),events=[],emit=(kind,index,amount=1)=>{if(trace)events.push({kind,index,amount,b:b.slice()})};
 let left=n;b[i]=0;emit('lift',i,n);let at=n===1?(i+1)%14:i;
 while(left>0){if(at===op){at=(at+1)%14;continue}b[at]++;emit('place',at);left--;if(left)at=(at+1)%14}
 let reason='normal',captured=0,again=at===home;
 if(again)reason='again';
 else if(own(at,1-p)&&b[at]%2===0){captured=b[at];b[at]=0;b[home]+=captured;reason='even';emit('capture',at,captured)}
 else if(own(at,p)&&b[at]===1&&b[across(at)]>0){captured=b[at]+b[across(at)];b[at]=b[across(at)]=0;b[home]+=captured;reason='across';emit('capture',at,captured)}
 const empties=[0,1].map(k=>side(k).every(j=>b[j]===0));
 let done=empties.some(Boolean),winner=null,sweep=0,sweeper=null;
 if(done){sweeper=empties[0]?0:1;for(const j of side(1-sweeper)){sweep+=b[j];b[j]=0}b[store(sweeper)]+=sweep;emit('sweep',store(sweeper),sweep);winner=b[6]===b[13]?-1:b[6]>b[13]?0:1;again=false}
 const last={from:i,to:at,player:p,reason,captured,sweep,sweeper,again};
 return {state:{b,turn:again?p:1-p,moves:s.moves+1,done,winner,last},events,last};
}
function evaluate(s,p){
 const a=s.b[store(p)]-s.b[store(1-p)];
 if(s.done)return s.winner===-1?0:(s.winner===p?1000:-1000)+a;
 let v=a*2.5+(s.turn===p?.35:-.35);
 for(const k of [p,1-p]){
  const sign=k===p?1:-1,arr=side(k);
  const available=arr.filter(i=>s.b[i]>0).length;v+=sign*(6-available)*.18;
  for(const i of arr){if(!s.b[i])continue;const m=move({...s,turn:k},i);if(m){if(m.last.again)v+=sign*.35;if(m.last.captured)v+=sign*Math.min(12,m.last.captured)*.12}}
 }
 return v;
}
function choose(s,level='normal',rng=Math.random){
 const moves=legal(s);if(!moves.length)return null;if(moves.length===1)return moves[0];
 const p=s.turn,depth=level==='hard'?7:level==='easy'?2:4;let budget=level==='hard'?14000:level==='easy'?350:3500;
 function order(state){return legal(state).map(i=>({i,x:move(state,i).state})).sort((a,b)=>(b.x.b[store(state.turn)]-a.x.b[store(state.turn)])+(Number(b.x.turn===state.turn)-Number(a.x.turn===state.turn))*.5)}
 function minimax(state,d,a,b){
  if(state.done||d===0||--budget<=0)return evaluate(state,p);
  const max=state.turn===p;let best=max?-Infinity:Infinity;
  for(const {x} of order(state)){const val=minimax(x,d-1,a,b);if(max){best=Math.max(best,val);a=Math.max(a,best)}else{best=Math.min(best,val);b=Math.min(b,best)}if(b<=a)break}
  return best;
 }
 let best=-Infinity,choice=moves[0];
 for(const {i,x} of order(s)){const score=minimax(x,depth-1,-Infinity,Infinity)+(level==='easy'?rng()*3:level==='normal'?rng()*.13:0);if(score>best){best=score;choice=i}}
 return choice;
}
return {initial,legal,valid,move,choose,store,side,across,sum};
});

export default globalThis.Mangala;
