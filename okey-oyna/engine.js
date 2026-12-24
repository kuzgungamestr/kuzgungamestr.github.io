(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Okey=api})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict';
const COLORS=['Kırmızı','Siyah','Mavi','Sarı'];
const key=id=>id>=104?-2:Math.floor(id/2);
const color=k=>Math.floor(k/13),num=k=>k%13+1;
const joker=indicator=>color(key(indicator))*13+(num(key(indicator))%13);
const real=(id,indicator)=>key(id)===joker(indicator)?-1:id>=104?joker(indicator):key(id);
const name=(id,indicator)=>id>=104?'Sahte okey ('+COLORS[color(joker(indicator))]+' '+num(joker(indicator))+')':COLORS[color(key(id))]+' '+num(key(id))+(real(id,indicator)===-1?' · Okey':'');
const templates=[];
for(let n=0;n<13;n++)for(let omit=-1;omit<4;omit++)templates.push([0,1,2,3].filter(c=>c!==omit).map(c=>c*13+n));
for(let c=0;c<4;c++)for(let start=1;start<=12;start++)for(let end=start+2;end<=14;end++){
 if(start===1&&end===14)continue;
 templates.push(Array.from({length:end-start+1},(_,i)=>c*13+((start+i-1)%13)));
}
const pop=x=>{let n=0;while(x){x&=x-1;n++}return n};
function masks(hand,indicator){
 const lookup=Array.from({length:52},()=>[]),wild=[];
 hand.forEach((id,i)=>{const k=real(id,indicator);(k===-1?wild:lookup[k]).push(1<<i)});
 const out=new Map();
 for(const t of templates){
  if(t.length>hand.length)continue;
  let missing=0;for(const k of t)if(!lookup[k].length)missing++;
  if(missing>wild.length)continue;
  function rec(i,mask,assigned){
   if(i===t.length){if(!out.has(mask))out.set(mask,assigned);return}
   for(const bit of lookup[t[i]])if(!(mask&bit))rec(i+1,mask|bit,[...assigned,[Math.log2(bit),t[i]]]);
   for(const bit of wild)if(!(mask&bit))rec(i+1,mask|bit,[...assigned,[Math.log2(bit),t[i]]]);
  }rec(0,0,[]);
 }
 const by=Array.from({length:hand.length},()=>[]);
 for(const mask of out.keys())for(let i=0;i<hand.length;i++)if(mask&(1<<i))by[i].push(mask);
 for(const a of by)a.sort((x,y)=>pop(y)-pop(x));
 return {out,by};
}
function analysis(hand,indicator){
 const {out,by}=masks(hand,indicator),full=(1<<hand.length)-1,memo=new Map([[0,0]]),choice=new Map();
 function covered(mask){
  if(memo.has(mask))return memo.get(mask);
  const b=mask&-mask,i=Math.log2(b);let best=0,pick=0;
  for(const m of by[i])if((m&mask)===m){const v=pop(m)+covered(mask^m);if(v>best){best=v;pick=m}if(v===pop(mask))break}
  if(best<pop(mask)){const skip=covered(mask^b);if(skip>best){best=skip;pick=0}}
  memo.set(mask,best);choice.set(mask,pick);return best;
 }
 function groups(mask){covered(mask);const a=[];while(mask){const m=choice.get(mask)||0;if(m){a.push(out.get(m).map(([i,k])=>({id:hand[i],as:k})));mask^=m}else mask^=mask&-mask}return a}
 function pairInfo(mask){
  const pairs=[],buckets=new Map(),w=[];
  hand.forEach((id,i)=>{if(!(mask&(1<<i)))return;const k=real(id,indicator);if(k===-1)w.push(id);else{if(!buckets.has(k))buckets.set(k,[]);buckets.get(k).push(id)}});
  const odd=[];for(const [k,a] of buckets){while(a.length>=2)pairs.push(a.splice(0,2).map(id=>({id,as:k})));if(a.length)odd.push({id:a[0],as:k})}
  for(const x of odd)if(w.length)pairs.push([x,{id:w.pop(),as:x.as}]);
  if(w.length===2)pairs.push(w.map(id=>({id,as:0})));
  return pairs;
 }
 function winning(mask=full){if(pop(mask)!==14)return null;const pairs=pairInfo(mask);if(pairs.length===7)return {kind:'pairs',groups:pairs};if(covered(mask)===14)return {kind:'melds',groups:groups(mask)};return null}
 function score(mask=full){
  let pairs=pairInfo(mask).length;const coverage=covered(mask),keys=hand.map(id=>real(id,indicator));let support=0;
  for(let i=0;i<keys.length;i++)if(mask&(1<<i)){const a=keys[i];let close=0;if(a===-1){support+=3;continue}for(let j=0;j<keys.length;j++)if(i!==j&&(mask&(1<<j))){const b=keys[j];if(b===-1)continue;if(color(a)!==color(b)&&num(a)===num(b))close+=1;else if(color(a)===color(b)){const d=Math.abs(num(a)-num(b));if(d===1||d===12)close+=1.2;else if(d===2||d===11)close+=0.45;else if(d===0)close+=0.18}}support+=Math.min(2.5,close)}
  return Math.max(coverage*3+support*.32,pairs*5.4+support*.10);
 }
 return {full,covered,winning,score,groups,pairInfo};
}
function win(hand,indicator){return analysis(hand,indicator).winning()}
function shuffle(list,rng=Math.random){for(let i=list.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[list[i],list[j]]=[list[j],list[i]]}return list}
function start(rng=Math.random,first=0){
 const stock=shuffle(Array.from({length:106},(_,i)=>i),rng),ix=stock.findIndex(x=>x<104),indicator=stock.splice(ix,1)[0],hands=Array.from({length:4},()=>[]);
 for(let p=0;p<4;p++)for(let i=0;i<14+(p===first?1:0);i++)hands[p].push(stock.pop());
 return {v:1,indicator,hands,stock,discards:[[],[],[],[]],turn:first,phase:'discard',first,ply:0,drawnDiscard:null,result:null,last:null};
}
const previous=s=>(s.turn+3)%4;
function draw(s,from){
 if(s.phase!=='draw'||s.result)return false;
 const pile=s.discards[previous(s)];
 if(from==='discard'&&!pile.length||from==='stock'&&!s.stock.length||!['stock','discard'].includes(from))return false;
 const id=from==='discard'?pile.pop():s.stock.pop();s.hands[s.turn].push(id);s.drawnDiscard=from==='discard'?id:null;s.phase='discard';s.last={p:s.turn,from,id:null};return true;
}
function discard(s,id,declare=false){
 if(s.result||s.phase!=='discard'||s.hands[s.turn].length!==15||!s.hands[s.turn].includes(id)||s.drawnDiscard===id)return false;
 const left=s.hands[s.turn].filter(x=>x!==id),finish=declare?win(left,s.indicator):null;
 if(declare&&!finish)return false;
 const p=s.turn;
 s.hands[p]=left;s.discards[p].push(id);s.ply++;s.drawnDiscard=null;s.last={p,from:'out',id};
 if(finish){s.result={winner:p,kind:finish.kind,groups:finish.groups,okey:real(id,s.indicator)===-1};s.phase='end';return true}
 s.turn=(p+1)%4;s.phase='draw';
 // When stock runs out, the next player may finish by taking previous discard.
 if(!s.stock.length){const last=s.discards[p].at(-1),test=[...s.hands[s.turn],last],a=analysis(test,s.indicator);if(!s.hands[s.turn].some((_,i)=>a.winning(a.full^(1<<i)))){s.result={winner:-1,kind:'draw'};s.phase='end'}}
 return true;
}
function pickDiscard(s,rng=Math.random){
 const hand=s.hands[s.turn],a=analysis(hand,s.indicator);let best=null,score=-Infinity;
 for(let i=0;i<hand.length;i++){
  const id=hand[i];if(id===s.drawnDiscard)continue;
  const m=a.full^(1<<i),w=a.winning(m);if(w)return {id,declare:true};
  const v=a.score(m)-(real(id,s.indicator)===-1?6:0)+rng()*.18;
  if(v>score){score=v;best=id}
 }return {id:best,declare:false};
}
function botTurn(s,rng=Math.random){
 if(s.result)return false;
 if(s.phase==='draw'){
  const pile=s.discards[previous(s)],id=pile.at(-1);let take=false;
  if(id!==undefined){
   const base=analysis(s.hands[s.turn],s.indicator).score(),h=[...s.hands[s.turn],id],a=analysis(h,s.indicator);
   for(let i=0;i<h.length-1;i++){const m=a.full^(1<<i);if(a.winning(m)||a.score(m)>base+.35){take=true;break}}
  }
  if(!draw(s,take||!s.stock.length?'discard':'stock'))return false;
 }
 const move=pickDiscard(s,rng);return discard(s,move.id,move.declare);
}
function valid(s){
 if(!s||s.v!==1||!Number.isInteger(s.indicator)||s.indicator<0||s.indicator>=104||!Array.isArray(s.hands)||s.hands.length!==4||!Array.isArray(s.discards)||s.discards.length!==4||!Array.isArray(s.stock)||!Number.isInteger(s.turn)||s.turn<0||s.turn>3||!['draw','discard','end'].includes(s.phase)||typeof s.ply!=='number')return false;
 if(!s.hands.every((h,p)=>Array.isArray(h)&&h.length===(s.phase==='discard'&&s.turn===p?15:14))||!s.discards.every(Array.isArray))return false;
 const ids=[s.indicator,...s.stock,...s.hands.flat(),...s.discards.flat()];
 return ids.length===106&&new Set(ids).size===106&&ids.every(x=>Number.isInteger(x)&&x>=0&&x<106)&&(s.phase==='end'===!!s.result)&& (s.drawnDiscard==null||s.phase==='discard'&&s.hands[s.turn].includes(s.drawnDiscard));
}
return {COLORS,key,color,num,joker,real,name,analysis,win,start,draw,discard,botTurn,valid};
});
