(function(root,factory){const api=factory(typeof module==='object'?require('./engine.js'):root.Okey);if(typeof module==='object')module.exports=api;else root.BahceOkey=api;})(typeof globalThis==='object'?globalThis:this,O=>{
'use strict';
const NAMES=['Sen','Rıza Dayı','Kuzgo','Halil Usta'],levels=['easy','normal','hard'],slotCount=28;
const clone=x=>JSON.parse(JSON.stringify(x)),rank=(id,ind)=>O.real(id,ind)<0?100:O.real(id,ind);
function slots(hand){let a=Array(slotCount).fill(null);hand.forEach((id,i)=>a[i<12?i:i+2]=id);return a}
function syncSlots(a,hand){let v=a.map(id=>hand.includes(id)?id:null);for(const id of hand)if(!v.includes(id)){let i=v.findIndex(x=>x===null);v[i]=id}return v}
function moveSlot(a,from,to){if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||from>=slotCount||to>=slotCount||a[from]==null)return false;[a[from],a[to]]=[a[to],a[from]];return true}
function getFinish(s){if(s.phase!=='discard'||s.result||s.hands[s.turn].length!==15)return [];const a=O.analysis(s.hands[s.turn],s.indicator);return s.hands[s.turn].filter((id,i)=>id!==s.drawnDiscard&&a.winning(a.full^(1<<i)))}
function legalWaiting(hand,ind,visible=[]){
 if(hand.length!==14)return [];let own=new Set([ind,...hand,...visible]),keys=new Set(),a=O.analysis(hand,ind),cov=a.covered(a.full),pairs=a.pairInfo(a.full).length;
 // A normal wait can have at most one partially completed meld of at most 13 tiles; perform exact test.
 if(pairs<=3&&cov<6)return [];
 for(let id=0;id<106;id++){if(own.has(id)||keys.has(O.real(id,ind)))continue;keys.add(O.real(id,ind));const h=[...hand,id],an=O.analysis(h,ind);if(hand.some((_,i)=>an.winning(an.full^(1<<i)))){let k=O.real(id,ind);if(k===-1)k=O.joker(ind);if(!Array.isArray(visible))continue;keys.add(k+1000)}}
 return [...keys].filter(k=>k>=1000).map(k=>k-1000);
}
function fastShape(hand,ind){let pairs=0,near=0,counts=new Map();for(const id of hand){let k=O.real(id,ind);counts.set(k,(counts.get(k)||0)+1)}for(const [k,n] of counts){if(k===-1){near+=n*4;continue}if(n>1)pairs+=Math.floor(n/2);for(let j of [1,2]){let num=O.num(k)-1+j;if(num<13)near+=(counts.get(O.color(k)*13+num)||0)*(j===1?1:.35)}let other=0;for(let c=0;c<4;c++)if(c!==O.color(k)&&counts.has(c*13+O.num(k)-1))other++;near+=other*.45}return {pairs,near}}
function move(s,level='normal',rng=Math.random){
 const h=s.hands[s.turn],a=O.analysis(h,s.indicator),finish=getFinish(s);
 if(finish.length){finish.sort((x,y)=>(O.real(y,s.indicator)===-1)-(O.real(x,s.indicator)===-1));return {id:finish[0],declare:true}}
 let vals=[];const maxCov=a.covered(a.full),maxPairs=a.pairInfo(a.full).length;
 const publicSeen=s.discards.flat(),next=(s.turn+1)%4;
 for(let i=0;i<h.length;i++){const id=h[i];if(id===s.drawnDiscard)continue;const m=a.full^(1<<i),rest=h.filter(x=>x!==id),shape=fastShape(rest,s.indicator);
 const wild=O.real(id,s.indicator)===-1;let val=a.score(m)-(wild?10:0);
 if(level==='easy')val=val*.55+shape.near*.08+shape.pairs*.25+rng()*4.5;
 else if(level==='hard'){const k=O.real(id,s.indicator),safe=publicSeen.filter(z=>O.real(z,s.indicator)===k).length;val+=shape.near*.07+shape.pairs*.12+safe*.10;if(maxPairs>=5)val+=shape.pairs*2.0;const last=s.discards[next].at(-1);if(last!==undefined&&O.real(last,s.indicator)===k)val+=1.1;val+=rng()*.05}
 else val+=rng()*2.5;
 vals.push({id,val,declare:false});
 }vals.sort((x,y)=>y.val-x.val);
 if(level==='hard'&&(maxCov>=10||maxPairs>=5)){
  const own=new Set([s.indicator,...h,...publicSeen]);for(let v of vals.slice(0,5)){
   const rest=h.filter(x=>x!==v.id),seenKey=new Set();let weighted=0;
   for(let j=0;j<106;j++){
    if(own.has(j))continue;const k=O.real(j,s.indicator);if(seenKey.has(k))continue;seenKey.add(k);
    const future=[...rest,j],an=O.analysis(future,s.indicator);
    if(rest.some((_,i)=>an.winning(an.full^(1<<i)))){let avail=0;for(let z=0;z<106;z++)if(!own.has(z)&&O.real(z,s.indicator)===k)avail++;weighted+=avail}
   }
   v.val+=weighted*1.9;
  }
  vals.sort((x,y)=>y.val-x.val);
 }
 return vals[0];
}
function chooseDraw(s,level='normal',rng=Math.random){
 let pile=s.discards[(s.turn+3)%4],id=pile.at(-1);if(!s.stock.length)return 'discard';if(id===undefined)return 'stock';
 const h=s.hands[s.turn],base=O.analysis(h,s.indicator).score(),full=[...h,id],a=O.analysis(full,s.indicator);
 let best=-Infinity;for(let i=0;i<h.length;i++){const m=a.full^(1<<i);if(a.winning(m))return 'discard';best=Math.max(best,a.score(m))}
 let margin=level==='easy'?.8:level==='hard'?.35:.65;
 if(level==='easy'&&rng()<.12)return 'stock';return best>base+margin?'discard':'stock';
}
function bot(s,level,rng=Math.random){if(s.result)return null;const p=s.turn;let from=null,drawn=null;if(s.phase==='draw'){from=chooseDraw(s,level,rng);if(!O.draw(s,from))return null;drawn=s.hands[p].at(-1)}const m=move(s,level,rng);if(!m||!O.discard(s,m.id,m.declare))return null;return {p,from,drawn,...m}}
function start(level='normal',rng=Math.random,first=0){let state=O.start(rng,first);return {v:2,level:levels.includes(level)?level:'normal',scores:[20,20,20,20],handNo:1,state,rack:slots(state.hands[0]),settled:false,over:false,lastActions:[null,null,null,null],tell:{real:false,show:false,bluff:false,used:false,held:null},history:[]}}
function settle(m){let s=m.state;if(!s.result||m.settled)return false;m.settled=true;let r=s.result,loss=r.winner<0?0:r.kind==='pairs'||r.okey?4:2;if(r.winner>=0)m.scores=m.scores.map((n,p)=>p===r.winner?n:Math.max(0,n-loss));m.history.push({winner:r.winner,kind:r.kind,okey:!!r.okey,scores:m.scores.slice()});m.over=m.scores.some(n=>n===0);return true}
function indicator(m){let s=m.state,other=s.indicator^1,p=s.hands.findIndex(h=>h.includes(other));if(p>=0&&!m.indicatorShown){m.indicatorShown=p+1;m.scores=m.scores.map((n,i)=>i===p?n:Math.max(0,n-1));return p}return -1}
function next(m,rng=Math.random){if(!m.settled||m.over)return false;m.handNo++;m.state=O.start(rng,(m.handNo-1)%4);m.rack=slots(m.state.hands[0]);m.settled=false;m.lastActions=[null,null,null,null];m.tell={real:false,show:false,bluff:false,used:false,held:null};m.indicatorShown=0;return true}
function tell(m,rng=Math.random){let s=m.state;if(s.result||s.hands[2].length!==14)return m.tell;const a=O.analysis(s.hands[2],s.indicator);let sig=s.hands[2].slice().sort((a,b)=>a-b).join(',');if(m.tell.sig===sig)return m.tell;const waiting=legalWaiting(s.hands[2],s.indicator,s.discards.flat());const real=waiting.length>0;
 let bluff=false;if(m.level==='hard'&&!real&&!m.tell.used&&a.covered(a.full)>=9&&rng()<.18){bluff=true;m.tell.used=true}m.tell={...m.tell,sig,real,show:real||bluff,bluff,held:m.lastActions[2]?.from==='discard'?O.real(m.lastActions[2].drawn,s.indicator):m.tell.held};return m.tell}
function valid(m){return m?.v===2&&levels.includes(m.level)&&O.valid(m.state)&&Array.isArray(m.scores)&&m.scores.length===4&&m.scores.every(n=>Number.isInteger(n)&&n>=0&&n<=20)&&Array.isArray(m.rack)&&[18,slotCount].includes(m.rack.length)&&m.rack.filter(x=>x!==null).length===m.state.hands[0].length&&new Set(m.rack.filter(x=>x!==null)).size===m.state.hands[0].length&&m.rack.every(x=>x===null||m.state.hands[0].includes(x))&&Array.isArray(m.history)}
function upgrade(m){if(!valid(m))return null;if(m.rack.length===18){const old=m.rack,a=Array(slotCount).fill(null);old.forEach((v,i)=>a[i<9?i:i+5]=v);m.rack=a}return m}
return {NAMES,slotCount,upgrade,slots,syncSlots,moveSlot,getFinish,legalWaiting,fastShape,move,chooseDraw,bot,start,settle,next,indicator,tell,valid,clone};
});
