(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Kutu=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const VALUES=[1,5,10,25,50,100,250,500,750,1000,2000,3500,5000,7500,10000,15000,25000,40000,60000,100000];
const ROUNDS=[5,4,3,3,2,1], RATES=[55,64,73,82,90,96];
const shuffle=(rnd=Math.random)=>{const a=VALUES.slice();for(let i=a.length-1;i>0;i--){const val=rnd(),j=Math.min(i,Math.max(0,Math.floor(val*(i+1))));[a[i],a[j]]=[a[j],a[i]]}return a};
function fresh(rnd){return {values:shuffle(rnd),phase:'choose',own:null,opened:[],round:0,roundOpened:0,result:null,offers:[]}}
function choose(s,i){if(s.phase!=='choose'||!validIndex(i))return s;return {...s,own:i,phase:'open'}}
const validIndex=i=>Number.isInteger(i)&&i>=0&&i<VALUES.length;
function remaining(s){return s.values.filter((_,i)=>!s.opened.includes(i))}
function offer(s){const pool=remaining(s),avg=pool.reduce((a,b)=>a+b,0)/pool.length;return {amount:Math.max(1,Math.round(avg*RATES[s.round]/100)),avg:Math.round(avg),rate:RATES[s.round],count:pool.length}}
function open(s,i){if(s.phase!=='open'||!validIndex(i)||i===s.own||s.opened.includes(i))return s;
 const n={...s,opened:[...s.opened,i],roundOpened:s.roundOpened+1};if(n.roundOpened===ROUNDS[n.round]){n.phase='offer';n.offers=[...n.offers,offer(n)]}return n}
function decide(s,accept){if(s.phase!=='offer'||typeof accept!=='boolean')return s;
 if(accept){const o=s.offers.at(-1);return {...s,phase:'done',result:{kind:'offer',points:o.amount,ownValue:s.values[s.own],chosen:s.own,original:s.own,round:s.round+1}}}
 if(s.round===ROUNDS.length-1)return {...s,phase:'final'};
 return {...s,phase:'open',round:s.round+1,roundOpened:0}}
function final(s,swap){if(s.phase!=='final'||typeof swap!=='boolean')return s;const other=s.values.findIndex((_,i)=>i!==s.own&&!s.opened.includes(i));if(other<0)return s;const i=swap?other:s.own;return {...s,phase:'done',result:{kind:swap?'swap':'keep',points:s.values[i],ownValue:s.values[s.own],otherValue:s.values[other],chosen:i,original:s.own,round:ROUNDS.length}}}
return {VALUES,ROUNDS,RATES,fresh,choose,remaining,offer,open,decide,final}
});
