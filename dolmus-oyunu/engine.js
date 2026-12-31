(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.Dolmus=api})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]}, actions=[...Object.keys(dirs),'wait','stop'];
const routes=[
 {name:'Sabah pazarı',line:'01 · Çarşı',time:'07:20',start:[1,7],limit:32,par:17,blocks:[[3,4],[6,5]],lights:[[3,3,0],[5,5,2]],traffic:[{path:[[1,1],[2,1],[3,1],[4,1],[5,1],[4,1],[3,1],[2,1]],phase:1,color:'#bc6757'}],stops:[{p:[1,5],name:'Fırın',in:3,out:0},{p:[5,3],name:'Pazar',in:1,out:2},{p:[7,1],name:'Çarşı',in:0,out:2}]},
 {name:'Okul çıkışı',line:'02 · Okul',time:'15:10',start:[7,7],limit:43,par:25,blocks:[[5,6],[3,2],[2,5]],lights:[[7,5,1],[5,3,0],[1,3,2]],traffic:[{path:[[7,1],[7,2],[7,3],[7,4],[7,5],[7,4],[7,3],[7,2]],phase:3,color:'#7c9eb3'},{path:[[1,5],[1,6],[1,7],[2,7],[3,7],[2,7],[1,7],[1,6]],phase:4,color:'#b46a52'}],stops:[{p:[7,3],name:'Okul',in:4,out:0},{p:[3,5],name:'Park',in:2,out:3},{p:[1,1],name:'Mahalle',in:0,out:3}]},
 {name:'Aktarma saati',line:'03 · İstasyon',time:'18:05',start:[1,1],limit:54,par:39,blocks:[[2,1],[5,2],[4,5],[7,6]],lights:[[1,3,2],[3,5,0],[5,7,1],[7,3,2]],traffic:[{path:[[3,1],[3,2],[3,3],[3,4],[3,3],[3,2]],phase:2,color:'#b86c50'},{path:[[5,7],[6,7],[7,7],[6,7]],phase:1,color:'#83a1aa'}],stops:[{p:[3,1],name:'Eczane',in:2,out:0},{p:[7,3],name:'Meydan',in:4,out:1},{p:[3,7],name:'İstasyon',in:0,out:5}]},
 {name:'Son sefer',line:'04 · Garaj',time:'22:40',start:[7,1],limit:46,par:27,blocks:[[6,1],[2,3],[3,6],[5,4]],lights:[[7,3,1],[5,5,0],[3,3,2],[1,7,0]],traffic:[{path:[[1,1],[1,2],[1,3],[1,4],[1,5],[1,4],[1,3],[1,2]],phase:2,color:'#a7b5b8'},{path:[[3,7],[4,7],[5,7],[6,7],[7,7],[6,7],[5,7],[4,7]],phase:3,color:'#c77b58'}],stops:[{p:[7,5],name:'Hastane',in:3,out:0},{p:[3,3],name:'Bakkal',in:2,out:1},{p:[1,7],name:'Garaj',in:0,out:4}]},
 {name:'Pazar dönüşü',line:'05 · Meydan',time:'16:45',start:[1,7],limit:39,par:25,blocks:[[3,3],[5,4],[6,3]],lights:[[3,5,3],[5,5,0],[7,3,0]],traffic:[{path:[[1,1],[2,1],[3,1],[4,1],[5,1],[4,1],[3,1],[2,1]],phase:0,color:'#b76e52'}],stops:[{p:[1,5],name:'Pazar',in:4,out:0},{p:[7,5],name:'Sağlık ocağı',in:2,out:2},{p:[7,1],name:'Meydan',in:0,out:4}],choice:{main:[[1,5],[7,5]],side:[[1,5],[1,7],[7,7],[7,5]]}}
];
const eq=(a,b)=>a[0]===b[0]&&a[1]===b[1];
const road=(r,x,y)=>x>=1&&x<=7&&y>=1&&y<=7&&(x%2===1||y%2===1)&&!r.blocks.some(p=>eq(p,[x,y]));
const car=(r,s,i,delta=0)=>r.traffic[i].path[(s.cars[i]+delta)%r.traffic[i].path.length];
const green=(l,t)=>Math.floor((t+l[2])/2)%2===0;
const init=(level=0)=>({level,x:routes[level].start[0],y:routes[level].start[1],t:0,cars:routes[level].traffic.map(c=>c.phase),stop:0,onboard:0,delivered:0,incidents:0,face:'up',state:'playing',event:'İlk durağa doğru yola çık.'});
function step(s,a){
 if(s.state!=='playing'||!actions.includes(a))return s;
 const r=routes[s.level],n={...s,t:s.t+1},p=[s.x,s.y],target=r.stops[s.stop],traffic=r.traffic;
 if(a==='stop'){
  if(!target||!eq(p,target.p)){n.event='Sıradaki durakta durman gerekiyor.';return {...s,event:n.event}}
  n.onboard+=target.in-target.out;n.delivered+=target.out;n.stop++;n.event=target.name+': '+(target.out?target.out+' indi. ':'')+(target.in?target.in+' bindi.':'');
  if(n.stop===r.stops.length){n.state='won';n.event='Sefer tamamlandı!';}
 }else if(a==='wait'){n.event='Trafiği bekledin.'}
 else{
  const d=dirs[a],q=[s.x+d[0],s.y+d[1]];
  if(!road(r,...q))return {...s,event:'Bu yol kapalı; başka bir sokak seç.'};
  n.face=a;
  const light=r.lights.find(l=>eq(l,q));
  if(light&&!green(light,s.t)){n.event='Kırmızı ışık. Geçmeden bekle.';n.incidents++;}
  else if(traffic.some((c,i)=>eq(car(r,s,i),q)||eq(car(r,s,i,1),q))){n.event='Araç geçiyor. Yol ver.';n.incidents++;}
  else{n.x=q[0];n.y=q[1];n.event=target&&eq(q,target.p)?'Duraktasın! Yolcu indir / bindir.':'Rotaya devam.'}
 }
 n.cars=s.cars.map((v,i)=>eq(car(r,s,i,1),[n.x,n.y])?v:(v+1)%traffic[i].path.length);
 if(n.state==='playing'&&n.t>=r.limit){n.state='lost';n.event='Sefer süresi doldu. Rotanı yeniden planla.'}
 return n;
}
function receipt(s){const r=routes[s.level];return {passengers:s.delivered*100,remaining:Math.max(0,r.limit-s.t)*15,penalty:s.incidents*50}}
function score(s){if(s.state!=='won')return {points:0,stars:0};const r=routes[s.level],b=receipt(s),points=Math.max(10,b.passengers+b.remaining-b.penalty);return {points,stars:s.incidents===0&&s.t<=r.par?3:s.incidents<=1&&s.t<=r.par+9?2:1}}
function possible(s,a){if(a==='stop')return eq([s.x,s.y],routes[s.level].stops[s.stop]?.p||[-1,-1]);if(a==='wait')return true;const d=dirs[a];return !!d&&road(routes[s.level],s.x+d[0],s.y+d[1])}
function restore(v){if(!v||!Number.isInteger(v.level)||!routes[v.level]||!road(routes[v.level],v.x,v.y)||!Number.isInteger(v.t)||v.t<0||v.t>routes[v.level].limit||!Number.isInteger(v.stop)||v.stop<0||v.stop>routes[v.level].stops.length||!['playing','won','lost'].includes(v.state)||!dirs[v.face]||!Number.isInteger(v.incidents)||v.incidents<0||v.incidents>v.t)return null;if(!Array.isArray(v.cars)||v.cars.length!==routes[v.level].traffic.length||v.cars.some((x,i)=>!Number.isInteger(x)||x<0||x>=routes[v.level].traffic[i].path.length||eq(car(routes[v.level],v,i),[v.x,v.y])))return null;const stops=routes[v.level].stops.slice(0,v.stop),onboard=stops.reduce((sum,x)=>sum+x.in-x.out,0),delivered=stops.reduce((sum,x)=>sum+x.out,0);if(v.onboard!==onboard||v.delivered!==delivered||(v.state==='won')!==(v.stop===routes[v.level].stops.length)||v.state==='playing'&&v.t>=routes[v.level].limit||v.state==='lost'&&v.t<routes[v.level].limit)return null;return {...v,event:'Kaldığın yerden devam.'}}
// Version 1 challenges are self-reported targets, with the original route rules.
function challengeTarget(hash){
 const m=/^#meydan=1-([1-9][0-9]?)-([123])-([1-9][0-9]{0,3})$/.exec(hash||'');if(!m)return null;
 const level=Number(m[1])-1,stars=Number(m[2]),points=Number(m[3]),r=routes[level];if(!r)return null;
 let p=r.start,min=0,passengers=0;for(const stop of r.stops){min+=Math.abs(stop.p[0]-p[0])+Math.abs(stop.p[1]-p[1])+1;p=stop.p;passengers+=stop.out}
 if(points<10||points%5||points>passengers*100+(r.limit-min)*15)return null;
 return {level,stars,points}
}
function challengeFragment(s){if(s.state!=='won'||!routes[s.level])return '';const r=score(s),hash='#meydan=1-'+(s.level+1)+'-'+r.stars+'-'+r.points;return challengeTarget(hash)?hash:''}
function compareTarget(s,target){const r=score(s);if(s.state!=='won'||s.level!==target.level)return null;return Math.sign(r.stars-target.stars||r.points-target.points)}
function challengeRestore(hash,saved){const target=challengeTarget(hash);if(!target)return null;const state=saved?.hash===hash?restore(saved.state):null;return {target,state:state?.level===target.level?state:init(target.level)}}
return {routes,dirs,actions,eq,road,car,green,init,step,score,receipt,possible,restore,challengeTarget,challengeFragment,compareTarget,challengeRestore}
});
