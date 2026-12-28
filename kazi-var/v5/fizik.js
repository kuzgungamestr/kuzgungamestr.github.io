/* Kazı Var deterministic, fixed-step original gameplay. No DOM, network, audio, or timers. */
(function(root,factory){const A=typeof module==='object'&&module.exports?require('../eserler.js'):root.KaziEser;const v=factory(A);if(typeof module==='object'&&module.exports)module.exports=v;else root.Kazi5Motor=v})(typeof globalThis!=='undefined'?globalThis:this,A=>{
'use strict';
const W=840,H=640,AX=420,AY=150,MIN=36,MAXT=45,PITS=5,SWING=1.06,STEP=1/120;
const U=Object.freeze([
 {id:'oil',name:'Makara yağı',detail:'Çekiş %75 hızlanır.'},
 {id:'magnet',name:'Mıknatıs',detail:'Yakın metal kancaya gelir.'},
 {id:'lamp',name:'Fener',detail:'Topraktaki kıymetli eşya belirginleşir.'},
 {id:'glove',name:'Kalın eldiven',detail:'İlk silkelemede kırılgan eşya korunur.'}
]);
const hash=s=>{let n=2166136261;for(let c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0};
function rng(seed){let n=hash(seed);return ()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^n>>>15,1|n);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}}
function shuffle(list,r){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),round=n=>Math.round(n*1000)/1000,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const daily=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const dailySeed=d=>'kazi-d5-'+d;
const pitch=(x,y)=>Math.atan2(x-AX,y-AY);
const approach=(v,target,max)=>v<target?Math.min(target,v+max):Math.max(target,v-max);
function pos(a,l,az=0){return {x:AX+Math.sin(a)*l*Math.cos(az),y:AY+Math.cos(a)*l*Math.cos(az),z:Math.sin(az)*l}}
function maxLen(a){const sx=Math.sin(a),sy=Math.cos(a),lx=sx>0?(W-27-AX)/sx:sx<0?(27-AX)/sx:Infinity;return Math.min(lx,(608-AY)/sy)}
const angleAt=t=>SWING*Math.sin(Math.PI*t/.9);
const makeObj=(a,id,x,y)=>({...a,uid:id,x:round(x),y:round(y),z:0,removed:false,buried:true,cracked:false});
function layout(seed,pit){
 if(!Number.isInteger(pit)||pit<0||pit>=PITS)throw new TypeError('pit');
 const r=rng(seed+'-pit-'+pit),era=A.era(pit),an=shuffle(era,r),slots=shuffle([
 [250,272],[420,254],[590,272],
 [106,399],[260,390],[420,390],[580,390],[734,399],
 [88,540],[220,540],[352,540],[488,540],[620,540],[752,540]
 ],r);
 const objects=[];for(let i=0;i<10;i++){const p=slots[i],x=p[0]+Math.round((r()-.5)*15),y=p[1]+Math.round((r()-.5)*24);
  if(i<8)objects.push(makeObj({...an[i],r:Math.max(23,an[i].r*1.35)},i,x,y));
  else{const rr=33+Math.floor(r()*10);objects.push(makeObj({id:'rock-'+i,name:'Ağır taş',kind:'rock',r:rr,points:0,mass:3.6+(.5*r()),fragile:false,metal:false,payload:r()<.18?an[Math.floor(r()*an.length)].id:null},i,x,y))}
 }
 // Hazard is placed on a free socket, never stealing one of the eight artifact slots.
 const p=slots[10];objects.push(makeObj({id:'pipe',name:'Su borusu',kind:'pipe',r:28,mass:.1,points:0,metal:false},10,p[0],p[1]));
 for(let i=11;i<14;i++){const p=slots[i],large=i===12,gem=i===13;
 objects.push(makeObj({id:gem?'bonus-gem':large?'bonus-gold-big':'bonus-gold',name:gem?'Kristal':large?'Büyük altın':'Altın parçası',kind:gem?'gem':'gold',r:gem?24:large?43:28,points:gem?260:large?220:110,mass:gem?.55:large?2.4:.85,metal:!gem,fragile:false},i,p[0],p[1]));}
 for(const o of objects)o.z=round((r()-.5)*14);
 const goals=an.slice(0,3).map(o=>o.id);
 const choices=shuffle(U,r).slice(0,3).map(o=>o.id);
 return {objects,goals,choices,era:A.ERAS[pit]};
}
function game(seed,{mode='practice',upgrade=null}={}){
 seed=String(seed||'practice');if(seed.length>80)throw Error('seed too long');
 const s={v:5,seed,mode,pit:0,status:'playing',score:0,streak:0,bestStreak:0,all:[],results:[],gear:upgrade,events:[],stats:{casts:0,miss:0,rocks:0,shakes:0,broken:0,pipes:0,birds:0,finds:0,goals:0},totalElapsed:0};
 begin(s,0,upgrade);return s;
}
function emit(s,type,more={}){s.events.push({type,pit:s.pit,t:round(s.elapsed),...more});}
function begin(s,pit,gear=null){const map=layout(s.seed,pit);Object.assign(s,{pit,status:'playing',phase:'swing',elapsed:0,remaining:MAXT,swingT:0,angle:0,az:0,len:MIN,held:null,holes:[],objects:map.objects,goals:map.goals,found:[],choices:map.choices,era:map.era,gear,glove:gear==='glove',mud:0,bird:null,birdStarted:false,settle:0,washPending:false,cheerPending:false,shakeCd:0,crank:0,pitScore:0,pitFinds:0,quota:[650,850,1250,1450,1850][pit],quotaPaid:false,last:null,stepCarry:0,reelSpeed:0,swingDirection:1,kick:0,pendulum:0,pendulumV:0,lastImpact:null});
 // Two appearances per full expedition, first within ten seconds; never choose an unfair instant theft.
 s.birdTime=(pit===0||pit===2)?14+(hash(s.seed+'bird'+pit)%31)/10:9999;emit(s,'pit',{era:map.era})}
const drain=s=>s.events.splice(0);
function getHook(s){return pos(s.angle,s.len,s.az||0)}
function find(s,o){if(!o||!o.points)return 0;const target=s.goals.includes(o.id)&&!s.found.includes(o.id);s.streak++;s.bestStreak=Math.max(s.streak,s.bestStreak);const n=Math.round(o.points*(target?2:1)*(1+Math.min(.3,(s.streak-1)*.1)));if(target){s.found.push(o.id);s.stats.goals++;emit(s,'goal',{id:o.id,points:n})}s.score+=n;s.pitScore+=n;s.pitFinds++;s.stats.finds++;if(A.byId[o.id]&&!s.all.includes(o.id))s.all.push(o.id);s.last={id:o.id,name:o.name,points:n,target};emit(s,'find',{id:o.id,kind:o.kind,points:n,target});if(!s.quotaPaid&&s.pitScore>=s.quota){s.quotaPaid=true;const bonus=100+50*s.pit;s.score+=bonus;s.pitScore+=bonus;emit(s,'quota',{points:bonus})}return n}
function birdTarget(s){return [...s.objects].filter(o=>!o.removed&&A.byId[o.id]).sort((a,b)=>(+b.metal-+a.metal)||b.points-a.points||a.uid-b.uid)[0]}
function birdAct(s,dt){if(!s.birdStarted&&s.elapsed>=s.birdTime){s.birdStarted=true;const o=birdTarget(s);if(o){s.bird={uid:o.uid,x:o.x,y:o.y-31,age:0,stage:'warn',carrying:null,fromX:W+45,fromY:220};emit(s,'bird-warning')}}
 const b=s.bird;if(!b)return;b.age+=dt;
 if(b.stage==='warn'&&b.age>=1){b.stage='perch';emit(s,'bird-in')}
 const o=s.objects.find(x=>x.uid===b.uid);
 if((b.stage==='warn'||b.stage==='perch')&&(!o||o.removed)){s.bird=null;return}
 if(b.stage==='perch'&&b.age>=7&&o){o.removed=true;b.carrying={...o,removed:false};s.holes.push({x:o.x,y:o.y,r:o.r});b.stage='carry';b.fromX=b.x;b.fromY=b.y;b.destinationX=clamp(o.x<420?o.x+110:o.x-110,35,805);b.destinationY=clamp(o.y-56,215,575);emit(s,'bird-steal',{id:o.id})}
 if(b.stage==='carry'){const f=clamp((b.age-7)/1.5,0,1);b.x=b.fromX+(b.destinationX-b.fromX)*f;b.y=b.fromY+(b.destinationY-b.fromY)*f-22*Math.sin(f*Math.PI);if(b.age>=14){const o=b.carrying;o.x=b.x;o.y=b.y+24;o.removed=false;o.buried=false;Object.assign(s.objects.find(z=>z.uid===o.uid),o);s.bird=null;emit(s,'bird-away')}}
}
function launch(s){if(s.phase!=='swing'||s.status!=='playing')return false;s.phase='extend';s.soilHit=false;s.reelSpeed=0;s.swingDirection=Math.cos(Math.PI*s.swingT/.9)>=0?1:-1;s.kick=0;s.stats.casts++;emit(s,'launch');return true}
function shake(s){if(s.phase!=='pull'||!s.held||s.shakeCd>0||s.status!=='playing'||s.held.shaken||s.held.kind==='rock'&&s.held.cracked)return false;s.stats.shakes++;s.shakeCd=.42;s.kick=.24;s.pendulumV+=(s.angle>=0?1:-1)*2.6;const o=s.held;emit(s,'shake',{kind:o.kind});
 if(o.kind==='rock'){if(!o.cracked){o.cracked=true;o.mass*=.43;s.stats.rocks++;emit(s,'crack');if(o.payload){const a=A.byId[o.payload];s.held={...a,uid:o.uid,x:o.x,y:o.y,buried:false,removed:false,cracked:false};s.reelSpeed*=.75;emit(s,'reveal',{id:a.id})}}return true}
 if(o.fragile){if(s.glove){s.glove=false;o.shaken=true;o.mass*=.70;emit(s,'protected',{id:o.id});return true}s.streak=0;s.stats.broken++;emit(s,'break',{id:o.id});s.held=null;return true}
 // Harmless for metal; gives a small one-time quickening, never stacks.
 if(!o.shaken){o.mass*=.85;o.shaken=true;emit(s,'loosen',{id:o.id})}return true
}
function action(s){if(s.status!=='playing')return false;return s.phase==='swing'?launch(s):s.phase==='pull'?shake(s):false}
function hit(s,o){if(o.kind==='pipe'){s.streak=0;s.stats.pipes++;o.removed=true;s.mud=3;s.phase='pull';s.reelSpeed=0;s.kick=.17;s.lastImpact={x:o.x,y:o.y,t:s.elapsed};s.held=null;emit(s,'pipe',{x:o.x,y:o.y});return}
 o.removed=true;s.holes.push({x:o.x,y:o.y,r:o.r});s.held={...o,removed:false,buried:false};s.phase='pull';s.reelSpeed=0;s.kick=.18;s.pendulumV=(s.angle>=0?1:-1)*Math.min(2.2,o.mass*.6);s.lastImpact={x:o.x,y:o.y,t:s.elapsed};emit(s,'grab',{id:o.id,kind:o.kind,mass:o.mass,x:o.x,y:o.y});}
function birdHit(s){const b=s.bird;if(!b)return false;let o=b.carrying||s.objects.find(v=>v.uid===b.uid&&!v.removed);if(!o)return false;
 if(!o.removed&&!b.carrying){o.removed=true;s.holes.push({x:o.x,y:o.y,r:o.r})}
 s.held={...o,removed:false,buried:false,x:b.x,y:b.y};s.stats.birds++;s.bird=null;s.phase='pull';s.reelSpeed=0;s.kick=.18;emit(s,'bird-caught',{id:o.id});return true}
function checkSegment(s,old,next){let hitList=[];const dx=next.x-old.x,dy=next.y-old.y,dz=next.z-old.z,l2=dx*dx+dy*dy+dz*dz;const scan=(o,r,bird=false)=>{const fx=old.x-o.x,fy=old.y-o.y,fz=old.z-(o.z||0),B=2*(fx*dx+fy*dy+fz*dz),D=fx*fx+fy*fy+fz*fz-r*r;if(D<=0){hitList.push({k:0,o,bird});return}const disc=B*B-4*l2*D;if(!l2||disc<0)return;const k=(-B-Math.sqrt(disc))/(2*l2);if(k>=0&&k<=1)hitList.push({k,o,bird})}
 for(const o of s.objects){if(o.removed)continue;const magnet=s.gear==='magnet'&&o.metal?22:0;scan(o,o.r*.78+8+magnet)}
 if(s.bird&&s.bird.stage!=='warn')scan(s.bird,25,true);
 hitList.sort((a,b)=>a.k-b.k||Number(b.bird)-Number(a.bird));const h=hitList[0];if(!h)return false;
 s.len=clamp(Math.hypot(old.x+dx*h.k-AX,old.y+dy*h.k-AY,old.z+dz*h.k),MIN,maxLen(s.angle));if(h.bird)return birdHit(s);hit(s,h.o);return true
}
function finish(s){if(s.status!=='playing')return;s.status=s.pit===PITS-1?'done':'upgrade';s.phase='end';s.remaining=0;s.held=null;s.bird=null;s.mud=0;s.results.push({pit:s.pit,score:s.pitScore,finds:s.pitFinds,goals:s.found.length,gear:s.gear,quota:s.quota,quotaPaid:s.quotaPaid});emit(s,s.status==='done'?'end':'pit-end',{score:s.score,goals:s.found.length})}
function choose(s,id){if(s.status!=='upgrade'||!s.choices.includes(id))return false;begin(s,s.pit+1,id);emit(s,'upgrade',{id});return true}
function resumeSwing(s){const a=Math.asin(clamp(s.angle/SWING,-1,1));s.swingT=(s.swingDirection<0?Math.PI-a:a)*.9/Math.PI;s.angle=angleAt(s.swingT);s.reelSpeed=0;}
function advance(s,dt){
 if(s.status!=='playing')return;
 s.elapsed=Math.min(MAXT,s.elapsed+dt);s.totalElapsed+=dt;s.remaining=Math.max(0,MAXT-s.elapsed);s.shakeCd=Math.max(0,s.shakeCd-dt);s.kick=Math.max(0,s.kick-dt);s.pendulumV+=(-s.pendulum*38-s.pendulumV*8)*dt;s.pendulum+=s.pendulumV*dt;s.mud=Math.max(0,s.mud-dt);birdAct(s,dt);
 if(s.remaining<=.000001){finish(s);return}
 if(s.phase==='swing'&&!s.held&&!s.bird&&!s.objects.some(o=>!o.removed&&o.points>0)){finish(s);return}
 if(s.phase==='swing'){s.swingT+=dt*(s.mud>.001?1.42:1);s.angle=angleAt(s.swingT)+(s.mud>.001?.06*Math.sin(s.elapsed*13):0);s.len=MIN;s.az=.016*Math.sin(s.swingT*4);}
 else if(s.phase==='extend'){const old=getHook(s);s.reelSpeed=approach(s.reelSpeed,s.mud>0?365:700,3200*dt);s.len=Math.min(maxLen(s.angle),s.len+dt*s.reelSpeed);const next=getHook(s);if(!s.soilHit&&next.y>=184){s.soilHit=true;emit(s,'soil',{x:next.x,y:next.y})}if(!checkSegment(s,old,next)&&s.len>=maxLen(s.angle)-.001){s.phase='pull';s.reelSpeed=0;s.streak=0;s.stats.miss++;emit(s,'miss')}}
 else if(s.phase==='pull'){const mass=s.held?.mass||0,boost=s.gear==='oil'?1.75:1;const target=(mass?450/(.77+mass*.66):640)*boost*(s.mud>0?.62:1);const accel=mass?1600/(.65+mass*.48):3400;s.reelSpeed=approach(s.reelSpeed,target,accel*dt);const speed=s.reelSpeed;s.len=Math.max(MIN,s.len-speed*dt);s.crank+=dt*speed/100;
  if(s.len<=MIN+.001){if(s.held){const o=s.held;if(o.kind!=='rock'){find(s,o);s.washPending=true;s.cheerPending=!!s.last?.target}else{s.washPending=false;s.cheerPending=false;s.streak=0;emit(s,'rock-out')}s.held=null;s.phase='settle';s.settle=o.kind==='rock'?.12:.28}else{s.phase='swing';resumeSwing(s)}}}
 else if(s.phase==='settle'){s.settle-=dt;if(s.washPending&&s.settle<.18){s.washPending=false;emit(s,'wash',{id:s.last?.id})}if(s.settle<=0){if(s.cheerPending){emit(s,'target-celebrate');s.cheerPending=false}s.phase='swing';resumeSwing(s)}}
}
function step(s,seconds){if(!Number.isFinite(seconds)||seconds<0)return;let left=Math.min(1,seconds)+s.stepCarry;s.stepCarry=0;while(left+1e-12>=STEP&&s.status==='playing'){advance(s,STEP);left-=STEP}if(s.status==='playing')s.stepCarry=Math.max(0,left)}
function snapshot(s){const p=getHook(s);const b=s.bird;let bird=null;if(b){const f=clamp(b.age,0,1);bird={...b,x:b.stage==='warn'?b.fromX+(b.x-b.fromX)*f:b.x,y:b.stage==='warn'?b.fromY+(b.y-b.fromY)*f:b.y,air:b.stage==='warn'||b.stage==='carry'&&b.age<8.5,coin:!!b.carrying||b.stage==='perch',item:b.carrying||s.objects.find(o=>o.uid===b.uid)}}
 return {t:s.elapsed,depth:s.pit,phase:s.phase,angle:s.angle,hook:p,shake:s.shakeCd>.20,held:s.held,objects:s.objects.map(o=>({...o,target:!!A.byId[o.id]&&s.goals.includes(o.id)&&!s.found.includes(o.id),revealed:!!o.payload&&!o.cracked&&!o.removed&&(s.gear==='lamp'||hash(s.seed+'glint'+s.pit+o.uid)%2===0)})),holes:s.holes,bird,strain:s.held?Math.min(1,s.held.mass/3.4):0,water:s.mud>0?{x:s.objects[10].x,y:s.objects[10].y}:null,crank:s.crank,last:s.last,settle:s.settle,washed:s.last&&A.byId[s.last.id],reelSpeed:s.reelSpeed,kick:s.kick,pendulum:s.pendulum,lastImpact:s.lastImpact,remaining:s.remaining,quota:s.quota,quotaPaid:s.quotaPaid,pitFinds:s.pitFinds,gear:s.gear,goals:s.goals,found:s.found};}
function valid(s){const basic=!!s&&s.v===5&&typeof s.seed==="string"&&s.seed.length<=80&&Number.isInteger(s.pit)&&s.pit>=0&&s.pit<PITS&&Array.isArray(s.objects)&&s.objects.length===14&&Array.isArray(s.all)&&Array.isArray(s.results)&&Number.isFinite(s.score)&&Number.isFinite(s.remaining)&&["playing","upgrade","done"].includes(s.status)&&["swing","extend","pull","settle","end"].includes(s.phase) ;if(!basic)return false;const ids=a=>Array.isArray(a)&&a.every(id=>typeof id==='string'&&Object.hasOwn(A.byId,id));const item=o=>o&&typeof o==='object'&&typeof o.id==='string'&&typeof o.kind==='string'&&Number.isInteger(o.uid)&&o.uid>=0&&o.uid<14&&['x','y','r','mass','points'].every(k=>Number.isFinite(o[k]))&&o.r>0&&o.mass>0&&typeof o.removed==='boolean';return s.objects.every((o,i)=>item(o)&&o.uid===i)&&ids(s.all)&&ids(s.goals)&&ids(s.found)&&Array.isArray(s.choices)&&Array.isArray(s.events)&&Array.isArray(s.holes)&&s.holes.every(h=>h&&Number.isFinite(h.x)&&Number.isFinite(h.y)&&Number.isFinite(h.r))&&s.stats&&typeof s.stats==='object'&&['angle','len','elapsed','swingT','stepCarry','reelSpeed'].every(k=>Number.isFinite(s[k]))&&(s.held===null||item(s.held))&&(!s.bird||s.bird&&Number.isFinite(s.bird.x)&&Number.isFinite(s.bird.y)&&(!s.bird.carrying||item(s.bird.carrying)))&&s.results.every(r=>r&&typeof r==='object'&&Number.isFinite(r.score))}
return Object.freeze({valid,W,H,AX,AY,MIN,MAXT,PITS,SWING,STEP,U,hash,rng,shuffle,clamp,pos,pitch,maxLen,angleAt,daily,dailySeed,layout,game,begin,drain,getHook,action,launch,shake,choose,step,snapshot,find});
});

