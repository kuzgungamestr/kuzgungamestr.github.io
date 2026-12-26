// Deterministic side-view minibus route; no dependency on old grid records.
(function(root, factory) {
  const api=factory();
  if(typeof module==='object')module.exports=api; else root.YokusMotor=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const MAX=15, CAP=8, DT=1/60, TOL=4.2;
const layouts=[
 {name:'Sabah pazarı',line:'01 · Çarşı',time:'07:20',stops:['Fırın','Pazar','Çarşı'],counts:[3,1],slope:[.28,-.50,.35],limit:66},
 {name:'Okul çıkışı',line:'02 · Okul',time:'15:10',stops:['Okul','Park','Mahalle'],counts:[4,2],slope:[-.48,.54,-.24],limit:72},
 {name:'Aktarma saati',line:'03 · İstasyon',time:'18:05',stops:['Eczane','Meydan','İstasyon'],counts:[2,4],slope:[.57,-.4,-.31],limit:74},
 {name:'Son sefer',line:'04 · Garaj',time:'22:40',stops:['Hastane','Bakkal','Garaj'],counts:[3,2],slope:[-.52,.46,.34],limit:71},
 {name:'Pazar dönüşü',line:'05 · Meydan',time:'16:45',stops:['Pazar','Sağlık ocağı','Meydan'],counts:[4,2],slope:[.43,-.54,.38],limit:68}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
function rng(seed){let x=(seed>>>0)||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
const hash=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
function dateKey(date=new Date()){return new Date(date.getTime()+3*3600000).toISOString().slice(0,10)}
function daily(day=dateKey()){const n=hash('dolmus:'+day);return {level:n%5,seed:n,day}}
const palette=['#698da8','#a85f53','#769984','#c99455','#947496','#527c83','#b57f5d','#557b95'];
const skin=['#e1a47d','#ebbc94','#c68e6c','#aa7659','#d4a580'];
const icon={'Fırın':'bread','Pazar':'bag','Çarşı':'shop','Okul':'school','Park':'tree','Mahalle':'home','Eczane':'cross','Meydan':'square','İstasyon':'train','Hastane':'cross','Bakkal':'shop','Garaj':'bus','Sağlık ocağı':'cross','Ara sokak':'home'};
function makeRoute(level=0,seed=0){
 const l=layouts[level]; if(!l)throw Error('Invalid route');
 let rand=rng(seed||hash('fixed:'+level)),jitter=(a,b)=>Math.round(a+rand()*(b-a));
 const a=68+jitter(-4,8),junction=a+50+jitter(-5,5);
 const short={id:'short',label:'Ana cadde',traffic:3+jitter(0,5),length:75+jitter(0,15),slope:l.slope[1],bonus:0};
 const long={id:'long',label:'Ara sokak',traffic:0,length:178+jitter(0,52),slope:-l.slope[1],bonus:3};
 // When the short light is quick, shorter ride protects existing passengers.
 // When delayed, long gives extra fares but costs a stop and remaining capacity.
 const chooseStop=(p,name,i,count,slope)=>({id:i,pos:p,name,icon:icon[name],count,slope});
 const mkStops=branch=>{
  let p=junction+(branch==='long'?long.length:short.length),list=[chooseStop(a,l.stops[0],0,l.counts[0],l.slope[0])];
  if(branch==='long')list.push(chooseStop(junction+45,'Ara sokak',3,3,long.slope));
  list.push(chooseStop(p,l.stops[1],1,l.counts[1],l.slope[1]));
  list.push(chooseStop(p+84+jitter(-3,3),l.stops[2],2,0,l.slope[2]));return list;
 };
 // Precompute both branches exactly once, including deterministic passengers.
 const paths={short:mkStops('short'),long:mkStops('long')};
 let passengers=[],id=0;
 for(const stop of [...paths.short.slice(0,2),paths.long[1]]){
  for(let i=0;i<stop.count;i++){
   const dest=stop.id===0&&i===0?1:2;
   const patience=stop.id===0?30+jitter(0,17):37+jitter(0,12);
   passengers.push({id:id++,origin:stop.id,dest,patience,wait:10+jitter(0,7),color:palette[jitter(0,palette.length-1)],skin:skin[jitter(0,skin.length-1)],hair:['#5f4a49','#443c42','#6c5141'][jitter(0,2)]});
  }
 }
 return {...l,level,seed,first:a,junction,short,long,paths,passengers};
}
function init(level=0,seed=0,day=''){
 const route=makeRoute(level,seed);
 return {version:2,level,seed,day,route,pos:0,v:0,t:0,state:'playing',branch:null,stopIndex:0,phase:'drive',phaseT:0,manual:false,door:0,scouts:2,scoutT:0,scoutShown:false,trafficT:0,onboard:[],waitingStarted:{},taken:[],missed:[],delivered:[],perfects:0,hardBrakes:0,missedStops:0,bag:0,bounce:0,event:'start',seq:0,events:[],lastExit:null,lastStop:null,lastStopPos:null};
}
function emit(s,type,data={}){s.event=type;s.seq++;s.events.push({seq:s.seq,type,...data});if(s.events.length>20)s.events.shift()}
const stops=s=>s.route.paths[s.branch||'short'];
const target=s=>stops(s)[s.stopIndex]||null;
function slope(s){
 if(s.pos<s.route.junction)return s.route.slope[0];
 const list=stops(s),st=target(s);
 if(!st)return s.route.slope[2];
 return s.branch==='long'&&st.id===3?s.route.long.slope:st.slope;
}
function distance(s){return target(s)?target(s).pos-s.pos:0}
function decel(s){return 5.8+4.3*slope(s)}
function brakeDistance(s){return s.v*s.v/(2*decel(s))}
function waiting(s,stop=target(s)){return !stop?[]:s.route.passengers.filter(p=>p.origin===stop.id&&!s.taken.includes(p.id)&&!s.missed.includes(p.id)).map(p=>({...p,waitLeft:Math.max(0,p.wait-(s.t-(s.waitingStarted[p.id]??s.t)))}))}
function atFork(s){return !s.branch&&s.pos>=s.route.junction-26&&s.stopIndex>=1}
function forkChoice(s,id){if(s.state!=='playing'||!atFork(s)||!['short','long'].includes(id))return false;s.branch=id;emit(s,'fork',{branch:id});return true}
function scout(s){if(s.state!=='playing'||!atFork(s)||s.scouts<=0||s.scoutT>0)return false;s.scouts--;s.scoutT=7;s.scoutShown=true;emit(s,'scout');return true}
function openDoor(s){if(s.phase!=='manual'||s.state!=='playing')return false;s.phase='opening';s.phaseT=0;emit(s,'door');return true}
function registerMiss(s,st){s.missedStops++;for(const p of waiting(s,st))s.missed.push(p.id);let remaining=[];for(const p of s.onboard){if(p.dest===st.id){s.missed.push(p.id);emit(s,'missedPassenger',{id:p.id});}else remaining.push(p)}s.onboard=remaining;s.stopIndex++;emit(s,'missedStop',{name:st.name});if(!target(s))finish(s)}
function finish(s){if(s.state!=='playing')return;s.state=s.delivered.length&&s.onboard.length===0?'won':'lost';s.phase='end';s.v=0;s.door=0;emit(s,s.state==='won'?'finish':'lose')}
function service(s){
 const st=target(s);if(!st)return;
 s.lastStop=st.name;s.lastStopPos=st.pos;const perfect=Math.abs(st.pos-s.pos)<=1.5;
 if(perfect){s.perfects++;emit(s,'perfect',{name:st.name})}
 const leaving=s.onboard.filter(p=>p.dest===st.id);for(const p of leaving){s.delivered.push({...p,remaining:p.left});s.lastExit=p}
 s.onboard=s.onboard.filter(p=>p.dest!==st.id);
 const people=waiting(s,st);let boarded=0;
 for(const p of people){if(s.onboard.length>=CAP){s.missed.push(p.id);continue} s.taken.push(p.id);boarded++;s.onboard.push({...p,left:p.patience,entered:s.t})}
 s.bounce=-3-leaving.length*2;emit(s,'service',{name:st.name,board:boarded,alight:leaving.length,perfect});
 s.stopIndex++; if(!target(s))s.phase='closingEnd';else s.phase='closing';s.phaseT=0;
}
function tick(s,dt,held){
 if(s.state!=='playing'||!Number.isFinite(dt)||dt<=0)return s;
 dt=Math.min(dt,.125);let count=Math.max(1,Math.ceil(dt/DT));for(let k=0;k<count&&s.state==='playing';k++)frame(s,dt/count,!!held);
 return s;
}
function frame(s,dt,held){
 s.t+=dt;s.phaseT+=dt;s.scoutT=Math.max(0,s.scoutT-dt);s.bounce*=Math.exp(-5*dt);s.bag*=Math.exp(-2.1*dt);
 for(let p of s.onboard)p.left=Math.max(0,p.left-dt);
 if(s.t>=s.route.limit){s.state='lost';s.phase='end';s.v=0;emit(s,'timeout');return}
 if(s.phase==='manual')return;
 if(s.phase==='opening'){s.door=clamp(s.phaseT/.24,0,1);if(s.phaseT>=.24){s.phase='exchange';s.phaseT=0;}return}
 if(s.phase==='exchange'){if(s.phaseT>=.66)service(s);return}
 if(s.phase==='closing'||s.phase==='closingEnd'){s.door=clamp(1-s.phaseT/.48,0,1);if(s.phaseT>=.48){s.lastExit=null;if(s.phase==='closingEnd')finish(s);else{s.phase='drive';s.phaseT=0}}return}
 if(s.phase==='traffic'){s.trafficT=Math.max(0,s.trafficT-dt);if(s.trafficT===0){s.phase='drive';emit(s,'green')}return}
 const dest=target(s);if(!dest){finish(s);return}
 if(dest.pos-s.pos<45){for(const p of waiting(s,dest)){if(s.waitingStarted[p.id]===undefined)s.waitingStarted[p.id]=s.t;else if(p.waitLeft<=0){s.missed.push(p.id);emit(s,'walkAway',{id:p.id})}}}
 const prev=s.v,sl=slope(s);
 if(held)s.v=clamp(s.v+(4.8-2.5*sl)*dt,0,MAX);
 else s.v=Math.max(0,s.v-decel(s)*dt);
 s.pos+=(prev+s.v)/2*dt;
 if(prev>11&&!held&&s.bag<.5&&sl>.25){s.hardBrakes++;s.bag=45;s.bounce=4;emit(s,'hardBrake')}
 // Short route red light only after fork, deterministic delay, never overshoots signal.
 if(!s.branch&&s.pos>=s.route.junction){s.branch='short';emit(s,'fork',{branch:'short'})}
 if(s.branch==='short'&&!s.lightPassed&&s.pos>=s.route.junction+16){s.pos=s.route.junction+16;s.v=0;s.phase='traffic';s.trafficT=s.route.short.traffic;s.lightPassed=true;emit(s,'traffic');return}
 if(s.pos>dest.pos+TOL){registerMiss(s,dest);return}
 if(!held&&s.v<.08&&Math.abs(dest.pos-s.pos)<=TOL){
  s.v=0;s.phaseT=0;if(s.scoutT>0){s.phase='manual';emit(s,'manualDoor')}else{s.phase='opening';emit(s,'door')}
 }
}
function result(s){
 const total=s.delivered.length+s.missed.length+s.onboard.length;
 const happy=s.delivered.filter(p=>p.remaining>0).length;
 const expected=s.route.passengers.filter(p=>p.origin!==3||s.branch==='long').length;
 const points=Math.max(0,Math.round(760*s.delivered.length/expected+220*happy/expected+130*s.perfects/stops(s).length+Math.max(0,s.route.limit-s.t)*12+(s.branch==='long'?90:0)-Math.min(120,s.hardBrakes*5)-s.missedStops*85-s.missed.length*22));
 const stars=s.state!=='won'?0:s.missedStops===0&&s.missed.length===0&&happy===s.delivered.length&&s.perfects>=Math.max(2,stops(s).length-1)?3:s.missedStops<=1&&happy>=Math.ceil(s.delivered.length*.5)?2:1;
 return {points,stars,happy,total,delivered:s.delivered.length,missed:s.missed.length,perfects:s.perfects};
}
const encode=s=>{const copy={...s};delete copy.route;delete copy.events;return copy};
function restore(v){
 if(!v||v.version!==2||!layouts[v.level]||!Number.isInteger(v.seed)||typeof v.day!=='string'||!['playing','won','lost'].includes(v.state))return null;
 const fresh=init(v.level,v.seed,v.day),p=v;
 if(!Number.isFinite(p.pos)||p.pos<0||p.pos>1000||!Number.isFinite(p.v)||p.v<0||p.v>MAX||!Number.isFinite(p.t)||p.t<0||p.t>fresh.route.limit+.2||![null,'short','long'].includes(p.branch)||!Number.isInteger(p.stopIndex)||p.stopIndex<0||p.stopIndex>fresh.route.paths[p.branch||'short'].length||!['drive','manual','opening','exchange','closing','closingEnd','traffic','end'].includes(p.phase)||!Number.isInteger(p.scouts)||p.scouts<0||p.scouts>2)return null;
 const ids=new Set(fresh.route.passengers.map(x=>x.id)),validIds=a=>Array.isArray(a)&&a.every(x=>ids.has(x)),validPeople=a=>Array.isArray(a)&&a.every(x=>x&&ids.has(x.id)&&Number.isFinite(x.left)&&x.left>=0&&x.left<=120);
 if(!p.waitingStarted||typeof p.waitingStarted!=='object'||Object.values(p.waitingStarted).some(x=>!Number.isFinite(x)||x<0||x>p.t)||!validIds(p.taken)||!validIds(p.missed)||!validPeople(p.onboard)||!validPeople(p.delivered)||p.onboard.length>CAP||new Set(p.taken).size!==p.taken.length||new Set(p.missed).size!==p.missed.length||p.delivered.some(x=>!Number.isFinite(x.remaining)||x.remaining<0||!p.taken.includes(x.id))||p.onboard.some(x=>!p.taken.includes(x.id))||new Set([...p.onboard,...p.delivered].map(x=>x.id)).size!==p.onboard.length+p.delivered.length)return null;
 for(const k of ['phaseT','door','scoutT','trafficT','perfects','hardBrakes','missedStops','bag','bounce','seq'])if(!Number.isFinite(p[k]))return null;
 return {...fresh,...p,route:fresh.route,events:[]};
}
return {MAX,CAP,TOL,layouts,dateKey,daily,makeRoute,init,restore,encode,stops,target,slope,distance,brakeDistance,waiting,atFork,forkChoice,scout,openDoor,tick,result,hash};
});
