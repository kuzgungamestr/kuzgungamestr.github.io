'use strict';
const TavlaTactics=(()=>{
const T=typeof TAVLA!=='undefined'?TAVLA:require('./engine.js');
const P=[{"kind":"hit-safe","title":"Kır ve korun","goal":"Rakibin en az bir pulunu kır, tur sonunda tek başına beyaz pul bırakma.","pos":{"board":[0,0,-1,0,0,5,-1,3,0,0,0,-5,5,0,0,0,-3,0,-5,0,0,0,0,2],"bar":[0,0],"off":[0,0]},"dice":[1,6],"id":0},{"kind":"double-hit","title":"Çifte kırış","goal":"Bu zarla rakibin en az iki pulunu kır.","pos":{"board":[1,2,0,0,2,3,-1,0,-1,1,0,-2,4,0,0,0,-3,0,-6,2,0,0,0,-2],"bar":[0,0],"off":[0,0]},"dice":[4,6],"id":1},{"kind":"enter-hit","title":"Dön ve kır","goal":"Kırık pullarının tamamını oyuna sok ve rakibin en az bir pulunu kır.","pos":{"board":[-1,3,0,0,2,2,2,0,0,0,0,-2,3,-1,0,0,-3,1,-6,1,0,0,0,-2],"bar":[1,0],"off":[0,0]},"dice":[4,5],"id":2},{"kind":"close-home","title":"İç sahayı kapat","goal":"İç sahanda (1–6. hane) en az bir yeni kapı kur, eski kapı sayını azaltma.","pos":{"board":[1,1,0,-1,2,4,-1,0,0,1,0,-2,4,0,0,0,-3,0,-6,1,1,0,-1,-1],"bar":[0,0],"off":[0,0]},"dice":[4,1],"id":3},{"kind":"no-blot","title":"Açık bırakma","goal":"Tur sonunda hiçbir beyaz pul tek başına kalmasın (en az ikili kapılar).","pos":{"board":[9,3,0,2,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-7],"bar":[0,0],"off":[0,8]},"dice":[4,3],"id":4},{"kind":"bear-two","title":"Son düzlüğe gir","goal":"Bu zarla en az iki beyaz pul topla.","pos":{"board":[10,3,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,-3],"bar":[0,0],"off":[0,12]},"dice":[5,1],"id":5},{"kind":"hit-safe","title":"Kır ve korun","goal":"Rakibin en az bir pulunu kır, tur sonunda tek başına beyaz pul bırakma.","pos":{"board":[2,7,-1,5,0,0,1,-1,0,0,0,0,0,0,0,0,0,-1,0,0,-2,-1,-8,-1],"bar":[0,0],"off":[0,0]},"dice":[1,4],"id":6},{"kind":"double-hit","title":"Çifte kırış","goal":"Bu zarla rakibin en az iki pulunu kır.","pos":{"board":[-1,3,0,0,2,2,2,1,0,0,0,-2,2,-1,0,2,-1,-1,-4,0,1,-1,-2,-2],"bar":[0,0],"off":[0,0]},"dice":[6,3],"id":7},{"kind":"enter-hit","title":"Dön ve kır","goal":"Kırık pullarının tamamını oyuna sok ve rakibin en az bir pulunu kır.","pos":{"board":[0,-1,-1,2,0,4,0,2,0,0,0,-3,4,0,1,0,-3,0,-5,0,1,-1,0,-1],"bar":[1,0],"off":[0,0]},"dice":[4,5],"id":8},{"kind":"close-home","title":"İç sahayı kapat","goal":"İç sahanda (1–6. hane) en az bir yeni kapı kur, eski kapı sayını azaltma.","pos":{"board":[1,4,0,-1,2,1,1,1,1,0,0,-1,1,-1,0,2,0,-1,-2,-1,-1,0,-2,-5],"bar":[1,0],"off":[0,0]},"dice":[1,5],"id":9},{"kind":"no-blot","title":"Açık bırakma","goal":"Tur sonunda hiçbir beyaz pul tek başına kalmasın (en az ikili kapılar).","pos":{"board":[-1,-1,0,-1,-1,4,0,2,0,0,0,-2,4,0,-1,2,-2,0,-5,0,1,0,-1,1],"bar":[1,0],"off":[0,0]},"dice":[5,1],"id":10},{"kind":"bear-two","title":"Son düzlüğe gir","goal":"Bu zarla en az iki beyaz pul topla.","pos":{"board":[6,5,1,1,1,1,0,0,0,0,0,0,0,0,0,-3,-1,0,0,0,-1,-1,-1,-8],"bar":[0,0],"off":[0,0]},"dice":[2,6],"id":11}];
const open=s=>s.board.filter(n=>n===1).length,closed=s=>s.board.slice(0,6).filter(n=>n>=2).length;
function goal(p,s){
 const a=p.pos;
 switch(p.kind){
 case 'hit-safe':return s.bar[1]>a.bar[1]&&open(s)===0;
 case 'double-hit':return s.bar[1]-a.bar[1]>=2;
 case 'enter-hit':return a.bar[0]>0&&s.bar[0]===0&&s.bar[1]>a.bar[1];
 case 'close-home':return closed(s)>closed(a);
 case 'no-blot':return open(a)>0&&open(s)===0;
 case 'bear-two':return s.off[0]-a.off[0]>=2;
 default:return false;
 }
}
function solutions(p,s=p.pos,d=p.dice){
 const moves=T.legal(s,0,d);
 if(!moves.length)return goal(p,s)?[[]]:[];
 return moves.flatMap(m=>solutions(p,T.apply(s,0,m),T.remove(d,m.die)).map(rest=>[m,...rest]));
}
function day(now=new Date()){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(now)}
function daily(date=day()){return Math.floor(Date.parse(date+'T00:00:00Z')/86400000)%P.length}
function query(search,hash,date=day()){
 const raw=new URLSearchParams(search).get('tahta'),target=/^#hedef=([1-3])$/.exec(hash);
 if(raw!==null&&/^(0|[1-9]|1[01])$/.test(raw)&&Number(raw)<P.length)return{index:Number(raw),daily:false,target:target?Number(target[1]):null};
 return {index:daily(date),daily:true,target:null}
}
return{P,goal,solutions,day,daily,query}
})();
if(typeof module==='object'&&module.exports)module.exports=TavlaTactics;
