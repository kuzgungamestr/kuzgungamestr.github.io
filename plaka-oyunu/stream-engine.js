(function(root,f){const api=f(typeof module==='object'?require('./engine.js'):root.Plaka);if(typeof module==='object')module.exports=api;else root.PlakaStream=api})(typeof globalThis!=='undefined'?globalThis:this,P=>{
'use strict';
const durations=[15,20,30],validSeed=s=>P.validDay(s)||/^[a-f0-9]{16}$/.test(s||'');
function create(seed,seconds=20){if(!validSeed(seed)||!durations.includes(seconds))throw Error('Geçersiz yayın ayarı');return {seed,seconds,index:0,phase:'ready',answers:[],choice:null,end:null,left:seconds*1000,paused:false}}
function current(s){return P.deck(s.seed,10)[s.index]}
function remaining(s,now){return s.phase==='question'&&!s.paused?Math.max(0,s.end-now):s.left}
function start(s,now){if(s.phase!=='ready'&&s.phase!=='reveal'||s.phase==='reveal'&&s.index>=9)return s;return {...s,index:s.phase==='reveal'?s.index+1:s.index,phase:'question',choice:null,end:now+s.seconds*1000,left:s.seconds*1000,paused:false}}
function reveal(s,now){if(s.phase!=='question')return s;const q=current(s),choice=s.choice;return {...s,phase:'reveal',paused:false,end:null,left:remaining(s,now),answers:[...s.answers,{choice,n:q.n,correct:choice===q.answer,answer:q.answer}]}}
function tick(s,now){return s.phase==='question'&&!s.paused&&remaining(s,now)===0?reveal(s,now):s}
function select(s,choice,now){const t=tick(s,now);if(t.phase!=='question'||t.paused||!Number.isInteger(choice)||choice<0||choice>3)return t;return {...t,choice:t.choice===choice?null:choice}}
function pause(s,now){const t=tick(s,now);if(t.phase!=='question')return t;if(t.paused)return {...t,paused:false,end:now+t.left};return {...t,paused:true,left:remaining(t,now),end:null}}
function finish(s){return s.phase==='reveal'&&s.index===9?{...s,phase:'complete'}:s}
function result(s){return {correct:s.answers.filter(x=>x.correct).length,wrong:s.answers.filter(x=>x.choice!==null&&!x.correct).length,blank:s.answers.filter(x=>x.choice===null).length,total:s.answers.length}}
function urlSeed(s){return P.validDay(s.seed)?'gun='+s.seed:'tur='+s.seed}
return {durations,validSeed,create,current,remaining,start,reveal,tick,select,pause,finish,result,urlSeed}
});
