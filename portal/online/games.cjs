'use strict';
const fs=require('node:fs'),crypto=require('node:crypto');
const K=require('../../kutu-yarismasi/motor.js');
const html=fs.readFileSync(__dirname+'/../../fener-ve-poyraz/index.html','utf8');
// Compile only the pinned, DOM-independent simulation from this repository.
if(crypto.createHash('sha256').update(html.replaceAll('\r\n','\n')).digest('hex')!=='f80f304c42235d2068ea88316e7360d0798822337ae163318de891d33fe2385e')
 throw Error('Fener sürümü değişti. Simülasyonu ve iki istemciyi tekrar doğrula.');
const source=html.slice(html.indexOf('const rooms=['),html.indexOf("if(typeof module!=='undefined')module.exports={fresh"));
const F=Function('"use strict";'+source+';return {fresh,tick,rooms}')();
function duel(){
 const seed=crypto.randomInt(2**32),players=[K.yeni(seed),K.yeni(seed)];
 function play(i,{op,n}){
  const s=players[i];
  let t=s;
  if(['sec','ac'].includes(op)&&Number.isInteger(n)&&n>=0&&n<20)t=K[op](s,n);
  if(op==='pazarlik')t=K.pazarlik(s);
  if(['al','devam'].includes(op))t=K.karar(s,op==='al');
  if(['tut','degistir'].includes(op))t=K.son(s,op==='degistir');
  players[i]=t;return t!==s
 }
 const over=()=>players.every(s=>s.sonuc);
 function view(i){
  const s=players[i],other=players[1-i],clue=s.sozler.at(-1);
  return {remaining:K.kalan(s),phase:s.evre,mine:s.benim,opened:s.acilan.map(n=>[n,s.kutular[n]]),
   round:s.tur+1,left:K.TURLAR[s.tur]-s.turda,offer:s.teklifler.at(-1),deal:!!s.pazarlik,
   clue:clue&&{type:clue.tur,n:clue.n,list:clue.liste},progress:other.acilan.length,
   finished:!!other.sonuc,score:s.sonuc?.puan,opponent:over()?other.sonuc.puan:null}
 }
 return {play,over,view}
}
function coop(level){
 let s=F.fresh(level),cmd=[{},{}],events=[],running=false;
 function play(i,m){
  if(m.op!=='input'||!Number.isInteger(m.n)||m.n<0||m.n>15)return false;
  const n=m.n;
  cmd[i]={left:!!(n&1),right:!!(n&2),jump:!!(n&4)||cmd[i].jump,wind:i===1&&(!!(n&8)||cmd[i].wind)};
  if(n)running=true;return false
 }
 function tick(){
  events=[];
  if(!running)return;
  for(let k=0;k<4;k++){
   F.tick(s,cmd);events.push(...s.events);
   for(const c of cmd)c.jump=c.wind=false;
  }
 }
 return {play,tick,clear(){cmd=[{},{}]},over:()=>s.phase==='won',view(){return {...s,events}}}
}
module.exports={duel,coop,html,F};
