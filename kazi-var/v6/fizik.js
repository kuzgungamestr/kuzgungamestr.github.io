/* Kazı Var deterministic, fixed-step original gameplay. No DOM, network, audio, or timers. */
(function(root,factory){const A=typeof module==='object'&&module.exports?require('../eserler.js'):root.KaziEser;const v=factory(A);if(typeof module==='object'&&module.exports)module.exports=v;else root.Kazi6Motor=v})(typeof globalThis!=='undefined'?globalThis:this,A=>{
'use strict';
const W=840,H=640,AX=420,AY=150,MIN=36,MAXT=45,PITS=5,ARCADE=15,SWING=1.06,PERIOD=3.0,STEP=1/120;
const U=Object.freeze([
 {id:'oil',name:'Makara yağı',detail:'Bir katman boyunca çekiş %55 daha hızlı.',cost:5},
 {id:'magnet',name:'Manyetik uç',detail:'Metal nesnelerde yakalama alanı genişler.',cost:4},
 {id:'lamp',name:'Keşif feneri',detail:'Gizli taş hazinelerini ve değerli bonusları belli eder.',cost:3},
 {id:'glove',name:'Kalın eldiven',detail:'İlk silkelemede hassas eseri korur.',cost:3},
 {id:'release',name:'Yedek mandal',detail:'Bir sonraki katmanda iki ek serbest bırakma.',cost:4},
 {id:'time',name:'Usta vardiyası',detail:'Bir sonraki katmana 6 saniye ekler.',cost:5}
]);
const hash=s=>{let n=2166136261;for(let c of String(s))n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0};
function rng(seed){let n=hash(seed);return ()=>{n=(n+0x6D2B79F5)|0;let t=Math.imul(n^n>>>15,1|n);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}}
function shuffle(list,r){const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)),round=n=>Math.round(n*1000)/1000,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const daily=(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
const dailySeed=d=>'kazi-d6-'+d;
const pitch=(x,y)=>Math.atan2(x-AX,y-AY);
const approach=(v,target,max)=>v<target?Math.min(target,v+max):Math.max(target,v-max);
function pos(a,l,az=0){return {x:AX+Math.sin(a)*l*Math.cos(az),y:AY+Math.cos(a)*l*Math.cos(az),z:Math.sin(az)*l}}
function maxLen(a){const sx=Math.sin(a),sy=Math.cos(a),lx=sx>0?(W-27-AX)/sx:sx<0?(27-AX)/sx:Infinity;return Math.min(lx,(608-AY)/sy)}
// Nearly constant sweep velocity; gently ease into the endpoints. 3 s full cycle.
const angleAt=t=>{const q=((t/PERIOD+.25)%1+1)%1,v=1-4*Math.abs(q-.5),a=Math.abs(v),edge=.12;return SWING*Math.sign(v)*(a<=1-edge?a:1-edge+edge*(2*(a-1+edge)/edge-((a-1+edge)/edge)**2))};
const makeObj=(a,id,x,y)=>({...a,uid:id,x:round(x),y:round(y),z:0,removed:false,buried:true,cracked:false});
function layout(seed,pit,cycle=0){
 if(!Number.isInteger(pit)||pit<0||pit>=PITS)throw new TypeError('pit');
 const r=rng(seed+'-pit-'+pit+'-cycle-'+cycle),era=A.era(pit),an=shuffle(era,r),slots=shuffle([
 [250,280],[420,252],[590,280],
 [105,402],[231,391],[357,390],[483,390],[609,391],[735,402],
 [86,540],[220,537],[352,548],[488,542],[620,536],[754,542]
 ],r);
 const objects=[];
 function add(a,i){const p=slots[i];let x=p[0],y=p[1];for(let t=0;t<28;t++){let qx=p[0]+Math.round((r()-.5)*48),qy=p[1]+Math.round((r()-.5)*35);if(qx<a.r+22||qx>W-a.r-22||qy<AY+72||qy>H-a.r-20||Math.abs(pitch(qx,qy))>SWING-.025||objects.some(b=>Math.hypot(qx-b.x,qy-b.y)<a.r+b.r+10))continue;x=qx;y=qy;break}objects.push(makeObj(a,i,x,y))}
 for(let i=0;i<10;i++){if(i<8)add({...an[i],r:Math.max(23,an[i].r*1.35)},i);else{const rr=34+Math.floor(r()*10);add({id:'rock-'+i,name:i===8?'Ağır kaya':'Taş kabuğu',kind:'rock',r:rr,points:0,mass:3.85+r()*.9,fragile:false,metal:false,payload:r()<.35?an[Math.floor(r()*an.length)].id:null},i)}}
 add({id:'pipe',name:'Su borusu',kind:'pipe',r:26,mass:.1,points:0,metal:false},10);
 add({id:'bonus-gold',name:'Altın parçası',kind:'gold',r:25,points:135,mass:.73,metal:true,fragile:false},11);
 add({id:'bonus-gold-big',name:'Büyük altın',kind:'gold',r:43,points:355,mass:3.15,metal:true,fragile:false},12);
 add({id:'bonus-gem',name:'Kristal',kind:'gem',r:25,points:270,mass:.60,metal:false,fragile:false},13);
 const reward=['time','credits','points'][Math.floor(r()*3)];
 add({id:'bonus-cache',name:'Hatıra sandığı',kind:'cache',r:31,points:reward==='points'?335:130,mass:1.15,metal:true,fragile:false,reward},14);
 // Safe seeded jitter; keep a valid non-overlapping arrangement even in the rare fallback case.
 if(objects.some((a,i)=>objects.slice(i+1).some(b=>Math.hypot(a.x-b.x,a.y-b.y)<a.r+b.r+4)))for(const o of objects){o.x=slots[o.uid][0];o.y=slots[o.uid][1]}
 for(const o of objects)o.z=round((r()-.5)*12);
 const goals=an.slice(0,3).map(o=>o.id),choices=shuffle(U,r).slice(0,3).map(o=>o.id);
 const prices=Object.fromEntries(choices.map(id=>[id,Math.max(2,U.find(u=>u.id===id).cost+(r()<.22?-1:0))]));
 return {objects,goals,choices,prices,era:A.ERAS[pit]};
}
function game(seed,{mode='practice',upgrade=null}={}){
 seed=String(seed||'practice');if(seed.length>80)throw Error('seed too long');
 const s={v:6,seed,mode,pit:0,status:'playing',score:0,credit:2,level:0,streak:0,bestStreak:0,all:[],results:[],gear:upgrade,events:[],stats:{casts:0,releases:0,magnetHits:0,miss:0,rocks:0,shakes:0,broken:0,pipes:0,birds:0,finds:0,goals:0},totalElapsed:0};
 begin(s,0,upgrade);return s;
}
function emit(s,type,more={}){s.events.push({type,pit:s.pit,t:round(s.elapsed),...more});}
function begin(s,level,gear=null){const pit=level%PITS,cycle=Math.floor(level/PITS),map=layout(s.seed,pit,cycle),duration=MAXT+(gear==='time'?6:0);Object.assign(s,{pit,level,cycle,status:'playing',phase:'swing',started:false,elapsed:0,duration,remaining:duration,swingT:0,angle:0,az:0,len:MIN,held:null,holes:[],objects:map.objects,goals:map.goals,found:[],choices:map.choices,prices:map.prices,era:map.era,gear,glove:gear==='glove',releases:gear==='release'?3:1,mud:0,bird:null,birdStarted:false,settle:0,washPending:false,cheerPending:false,shakeCd:0,crank:0,pitScore:0,pitFinds:0,quota:Math.round([600,790,1150,1350,1700][pit]*(1+cycle*.16)/10)*10,quotaPaid:false,last:null,stepCarry:0,reelSpeed:0,swingDirection:1,kick:0,pendulum:0,pendulumV:0,lastImpact:null});
 // Two appearances per full expedition, first within ten seconds; never choose an unfair instant theft.
 s.birdTime=(pit===0||pit===2||cycle>0)?12+(hash(s.seed+'bird'+level)%51)/10:9999;emit(s,'pit',{era:map.era})}
const drain=s=>s.events.splice(0);
function getHook(s){return pos(s.angle,s.len,s.az||0)}
function find(s,o){if(!o||!o.points)return 0;const target=s.goals.includes(o.id)&&!s.found.includes(o.id);s.streak++;s.bestStreak=Math.max(s.streak,s.bestStreak);const n=Math.round(o.points*(target?2:1)*(1+Math.min(.3,(s.streak-1)*.1)));if(target){s.credit+=1;s.found.push(o.id);s.stats.goals++;emit(s,'goal',{id:o.id,points:n})}s.score+=n;s.pitScore+=n;s.credit+=Math.max(1,Math.floor(n/150));s.pitFinds++;s.stats.finds++;if(A.byId[o.id]&&!s.all.includes(o.id))s.all.push(o.id);s.last={id:o.id,name:o.name,points:n,target};emit(s,'find',{id:o.id,kind:o.kind,points:n,target});if(o.kind==='cache'){if(o.reward==='time'){s.duration+=4;s.remaining+=4;emit(s,'cache',{reward:'time',amount:4})}else if(o.reward==='credits'){s.credit+=3;emit(s,'cache',{reward:'credits',amount:3})}else emit(s,'cache',{reward:'points',amount:n})}if(!s.quotaPaid&&s.pitScore>=s.quota){s.quotaPaid=true;const bonus=100+50*s.pit;s.score+=bonus;s.pitScore+=bonus;s.credit+=2;emit(s,'quota',{points:bonus})}return n}
function birdTarget(s){return [...s.objects].filter(o=>!o.removed&&A.byId[o.id]).sort((a,b)=>(+b.metal-+a.metal)||b.points-a.points||a.uid-b.uid)[0]}
function birdAct(s,dt){if(!s.birdStarted&&s.elapsed>=s.birdTime){s.birdStarted=true;const o=birdTarget(s);if(o){s.bird={uid:o.uid,x:o.x,y:o.y-31,age:0,stage:'warn',carrying:null,fromX:W+45,fromY:220};emit(s,'bird-warning')}}
 const b=s.bird;if(!b)return;b.age+=dt;
 if(b.stage==='warn'&&b.age>=1){b.stage='perch';emit(s,'bird-in')}
 const o=s.objects.find(x=>x.uid===b.uid);
 if((b.stage==='warn'||b.stage==='perch')&&(!o||o.removed)){s.bird=null;return}
 if(b.stage==='perch'&&b.age>=7&&o){o.removed=true;b.carrying={...o,removed:false};s.holes.push({x:o.x,y:o.y,r:o.r});b.stage='carry';b.fromX=b.x;b.fromY=b.y;b.destinationX=o.x;b.destinationY=o.y-24;for(const dx of [110,-110,82,-82,0]){const x=clamp(o.x+dx,50,790),y=clamp(o.y+25,235,565);if(Math.abs(pitch(x,y))<SWING-.015&&!s.objects.some(q=>q.uid!==o.uid&&!q.removed&&Math.hypot(q.x-x,q.y-y)<q.r+o.r+8)){b.destinationX=x;b.destinationY=y-24;break}}emit(s,'bird-steal',{id:o.id})}
 if(b.stage==='carry'){const f=clamp((b.age-7)/1.5,0,1);b.x=b.fromX+(b.destinationX-b.fromX)*f;b.y=b.fromY+(b.destinationY-b.fromY)*f-22*Math.sin(f*Math.PI);if(b.age>=14){const o=b.carrying;o.x=b.x;o.y=b.y+24;o.removed=false;o.buried=false;Object.assign(s.objects.find(z=>z.uid===o.uid),o);s.bird=null;emit(s,'bird-away')}}
}
function launch(s){if(s.phase!=='swing'||s.status!=='playing')return false;s.started=true;s.phase='extend';s.soilHit=false;s.reelSpeed=0;s.swingDirection=angleAt(s.swingT+.001)>=s.angle?1:-1;s.kick=0;s.stats.casts++;emit(s,'launch');return true}
function shake(s){if(s.phase!=='pull'||!s.held||s.shakeCd>0||s.status!=='playing'||s.held.shaken||s.held.kind==='rock'&&s.held.cracked)return false;s.stats.shakes++;s.shakeCd=.42;s.kick=.24;s.pendulumV+=(s.angle>=0?1:-1)*2.6;const o=s.held;emit(s,'shake',{kind:o.kind});
 if(o.kind==='rock'){if(!o.cracked){o.cracked=true;o.mass*=.43;s.stats.rocks++;emit(s,'crack');if(o.payload){const a=A.byId[o.payload];s.held={...a,uid:o.uid,x:o.x,y:o.y,buried:false,removed:false,cracked:false};s.reelSpeed*=.75;emit(s,'reveal',{id:a.id})}}return true}
 if(o.fragile){if(s.glove){s.glove=false;o.shaken=true;o.mass*=.70;emit(s,'protected',{id:o.id});return true}s.streak=0;s.stats.broken++;emit(s,'break',{id:o.id});s.held=null;return true}
 // Harmless for metal; gives a small one-time quickening, never stacks.
 if(!o.shaken){o.mass*=.85;o.shaken=true;emit(s,'loosen',{id:o.id})}return true
}
function action(s){if(s.status!=='playing')return false;return s.phase==='swing'?launch(s):s.phase==='pull'&&s.held&&(!s.held.fragile||s.glove)?shake(s):false}
function release(s){if(s.status!=='playing'||s.phase!=='pull'||!s.held||s.releases<1)return false;const o=s.held,b=s.objects.find(x=>x.uid===o.uid);if(b){b.removed=false;if(o.kind==='rock'&&o.cracked){b.mass=o.mass;b.cracked=true;b.payload=null}}s.held=null;s.releases--;s.streak=0;s.stats.releases++;s.kick=.14;emit(s,'release',{name:o.name});return true}
function recall(s){if(s.status!=='playing'||s.phase!=='extend')return false;s.phase='pull';s.reelSpeed=0;s.streak=0;s.stats.miss++;emit(s,'recall');return true}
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
function finish(s){if(s.status!=='playing')return;
 const strict=s.mode==='arcade',limit=strict?ARCADE:PITS,failed=strict&&!s.quotaPaid;
 s.status=failed||s.level===limit-1?'done':'upgrade';s.reason=failed?'quota':s.status==='done'?'clear':null;s.phase='end';s.remaining=0;s.held=null;s.bird=null;s.mud=0;
 if(s.quotaPaid){const speed=Math.min(200,Math.round(Math.max(0,s.duration-s.elapsed)*4));if(speed){s.score+=speed;s.pitScore+=speed;emit(s,'speed',{points:speed})}}
 s.results.push({pit:s.pit,level:s.level,score:s.pitScore,finds:s.pitFinds,goals:s.found.length,gear:s.gear,quota:s.quota,quotaPaid:s.quotaPaid,elapsed:round(s.elapsed)});emit(s,s.status==='done'?'end':'pit-end',{score:s.score,goals:s.found.length,failed})}
function cost(s,id){return id==='skip'?0:s.prices?.[id]??Infinity}
function choose(s,id){if(s.status!=='upgrade'||id!=='skip'&&!s.choices.includes(id)||cost(s,id)>s.credit)return false;s.credit-=cost(s,id);begin(s,s.level+1,id==='skip'?null:id);emit(s,'upgrade',{id});return true}
function resumeSwing(s){s.angle=angleAt(s.swingT);s.reelSpeed=0;}
function advance(s,dt){
 if(s.status!=='playing')return;
 if(!s.started){s.swingT+=dt;s.angle=angleAt(s.swingT);s.az=.012*Math.sin(s.swingT*4);s.len=MIN;return}
 s.elapsed=Math.min(s.duration,s.elapsed+dt);s.totalElapsed+=dt;s.remaining=Math.max(0,s.duration-s.elapsed);s.shakeCd=Math.max(0,s.shakeCd-dt);s.kick=Math.max(0,s.kick-dt);s.pendulumV+=(-s.pendulum*38-s.pendulumV*8)*dt;s.pendulum+=s.pendulumV*dt;s.mud=Math.max(0,s.mud-dt);birdAct(s,dt);
 if(s.remaining<=.000001){finish(s);return}
 if(s.phase==='swing'&&!s.held&&!s.bird&&!s.objects.some(o=>!o.removed&&o.points>0)){finish(s);return}
 if(s.phase==='swing'){s.swingT+=dt*(s.mud>.001?1.15:1);s.angle=angleAt(s.swingT)+(s.mud>.001?.025*Math.sin(s.elapsed*13):0);s.len=MIN;s.az=.016*Math.sin(s.swingT*4);}
 else if(s.phase==='extend'){const old=getHook(s);s.reelSpeed=approach(s.reelSpeed,s.mud>0?520:860,4200*dt);s.len=Math.min(maxLen(s.angle),s.len+dt*s.reelSpeed);const next=getHook(s);if(!s.soilHit&&next.y>=184){s.soilHit=true;emit(s,'soil',{x:next.x,y:next.y})}if(!checkSegment(s,old,next)&&s.len>=maxLen(s.angle)-.001){s.phase='pull';s.reelSpeed=0;s.streak=0;s.stats.miss++;emit(s,'miss')}}
 else if(s.phase==='pull'){const mass=s.held?.mass||0,boost=s.gear==='oil'?1.55:1;const target=(mass?445/(.75+mass*.74):850)*boost*(s.mud>0?.62:1);const accel=mass?1600/(.65+mass*.48):4800;s.reelSpeed=approach(s.reelSpeed,target,accel*dt);const speed=s.reelSpeed;s.len=Math.max(MIN,s.len-speed*dt);s.crank+=dt*speed/100;
  if(s.len<=MIN+.001){if(s.held){const o=s.held;if(o.kind!=='rock'){find(s,o);s.washPending=true;s.cheerPending=!!s.last?.target}else{s.washPending=false;s.cheerPending=false;s.streak=0;emit(s,'rock-out')}s.held=null;s.phase='settle';s.settle=o.kind==='rock'?.08:.16}else{s.phase='swing';resumeSwing(s)}}}
 else if(s.phase==='settle'){s.settle-=dt;if(s.washPending&&s.settle<.11){s.washPending=false;emit(s,'wash',{id:s.last?.id})}if(s.settle<=0){if(s.cheerPending){emit(s,'target-celebrate');s.cheerPending=false}s.phase='swing';resumeSwing(s)}}
}
function step(s,seconds){if(!Number.isFinite(seconds)||seconds<0)return;let left=Math.min(1,seconds)+s.stepCarry;s.stepCarry=0;while(left+1e-12>=STEP&&s.status==='playing'){advance(s,STEP);left-=STEP}if(s.status==='playing')s.stepCarry=Math.max(0,left)}
function snapshot(s){const p=getHook(s);const b=s.bird;let bird=null;if(b){const f=clamp(b.age,0,1);bird={...b,x:b.stage==='warn'?b.fromX+(b.x-b.fromX)*f:b.x,y:b.stage==='warn'?b.fromY+(b.y-b.fromY)*f:b.y,air:b.stage==='warn'||b.stage==='carry'&&b.age<8.5,coin:!!b.carrying||b.stage==='perch',item:b.carrying||s.objects.find(o=>o.uid===b.uid)}}
 return {t:s.elapsed,depth:s.pit,phase:s.phase,angle:s.angle,hook:p,shake:s.shakeCd>.20,held:s.held,objects:s.objects.map(o=>({...o,target:!!A.byId[o.id]&&s.goals.includes(o.id)&&!s.found.includes(o.id),revealed:!!o.payload&&!o.cracked&&!o.removed&&(s.gear==='lamp'||hash(s.seed+'glint'+s.pit+o.uid)%2===0)})),holes:s.holes,bird,strain:s.held?Math.min(1,s.held.mass/3.4):0,water:s.mud>0?{x:s.objects[10].x,y:s.objects[10].y}:null,crank:s.crank,last:s.last,settle:s.settle,washed:s.last&&A.byId[s.last.id],reelSpeed:s.reelSpeed,kick:s.kick,pendulum:s.pendulum,lastImpact:s.lastImpact,remaining:s.remaining,duration:s.duration,quota:s.quota,quotaPaid:s.quotaPaid,pitFinds:s.pitFinds,gear:s.gear,goals:s.goals,found:s.found};}
// A draft is untrusted persisted input; validate nested values before any draw or simulation.
function valid(s){
 const obj=o=>!!o&&typeof o==='object'&&!Array.isArray(o),num=(v,min=0,max=1e7)=>Number.isFinite(v)&&v>=min&&v<=max,int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max,ids=a=>Array.isArray(a)&&a.length<=40&&new Set(a).size===a.length&&a.every(id=>typeof id==='string'&&Object.hasOwn(A.byId,id)),gear=v=>v===null||U.some(g=>g.id===v);
 const kinds=new Set([...Object.values(A.byId).map(z=>z.kind),'rock','pipe','gold','gem','cache']);
 const item=o=>obj(o)&&int(o.uid,0,14)&&typeof o.id==='string'&&(Object.hasOwn(A.byId,o.id)||/^(rock-[89]|pipe|bonus-(gold|gold-big|gem|cache))$/.test(o.id))&&typeof o.name==='string'&&o.name.length<=160&&kinds.has(o.kind)&&num(o.x,-100,W+100)&&num(o.y,0,H+100)&&(o.z===undefined||num(o.z,-100,100))&&num(o.r,1,100)&&num(o.mass,.01,20)&&num(o.points,0,5000)&&typeof o.removed==='boolean'&&(!o.payload||Object.hasOwn(A.byId,o.payload));
 if(!obj(s)||s.v!==6||typeof s.seed!=='string'||!s.seed.length||s.seed.length>80||!['daily','practice','duel','arcade','challenge'].includes(s.mode)||!int(s.pit,0,PITS-1)||!int(s.level,0,(s.mode==='arcade'?ARCADE:PITS)-1)||s.pit!==s.level%PITS||s.cycle!==Math.floor(s.level/PITS)||!['playing','upgrade','done'].includes(s.status)||!['swing','extend','pull','settle','end'].includes(s.phase)||((s.phase==='end')!==(s.status!=='playing'))||!gear(s.gear))return false;
 if(!Array.isArray(s.objects)||s.objects.length!==15||!s.objects.every((o,i)=>item(o)&&o.uid===i)||!ids(s.all)||!ids(s.goals)||s.goals.length!==3||!ids(s.found)||!s.found.every(id=>s.goals.includes(id))||!Array.isArray(s.results)||s.results.length>ARCADE||!s.results.every((r,i)=>obj(r)&&int(r.pit,0,PITS-1)&&r.level===i&&num(r.score)&&int(r.finds,0,100)&&int(r.goals,0,3)&&gear(r.gear)&&num(r.quota,1,10000)&&typeof r.quotaPaid==='boolean'&&num(r.elapsed,0,60)))return false;
 if(!Array.isArray(s.choices)||s.choices.length!==3||new Set(s.choices).size!==3||!s.choices.every(id=>U.some(g=>g.id===id)&&int(s.prices?.[id],1,20))||!Array.isArray(s.holes)||s.holes.length>250||!s.holes.every(h=>obj(h)&&num(h.x,-100,W+100)&&num(h.y,0,H+100)&&num(h.r,1,100))||!Array.isArray(s.events)||s.events.length>300||!s.events.every(e=>obj(e)&&typeof e.type==='string'))return false;
 if(!obj(s.stats)||!['casts','releases','magnetHits','miss','rocks','shakes','broken','pipes','birds','finds','goals'].every(k=>int(s.stats[k],0,100000))||!['started','quotaPaid','glove','birdStarted','washPending','cheerPending'].every(k=>typeof s[k]==='boolean'))return false;
 if(!['score','credit','streak','bestStreak','pitScore','pitFinds','quota','totalElapsed','swingT','elapsed','remaining','shakeCd','crank','mud','birdTime','reelSpeed','stepCarry','kick'].every(k=>num(s[k]))||!num(s.duration,MAXT,MAXT+10)||s.elapsed>s.duration+.001||s.remaining>s.duration+.001||!num(s.angle,-1.2,1.2)||!num(s.az,-.1,.1)||!num(s.len,MIN-.001,650)||!num(s.settle,-1,2)||!num(s.pendulum,-10,10)||!num(s.pendulumV,-100,100)||!int(s.releases,0,3))return false;
 if(s.held!==null&&(!item(s.held)||s.phase!=='pull'))return false;
 if(s.last!==null&&(!obj(s.last)||typeof s.last.id!=='string'||typeof s.last.name!=='string'||!num(s.last.points)||typeof s.last.target!=='boolean'))return false;
 if(s.bird!==null&&(!obj(s.bird)||!int(s.bird.uid,0,14)||!['warn','perch','carry'].includes(s.bird.stage)||!num(s.bird.age,0,20)||!['x','y','fromX','fromY'].every(k=>num(s.bird[k],-100,1000))||(s.bird.carrying!==null&&!item(s.bird.carrying))))return false;
 return true
}
return Object.freeze({valid,W,H,AX,AY,MIN,MAXT,PITS,ARCADE,SWING,PERIOD,STEP,U,hash,rng,shuffle,clamp,pos,pitch,maxLen,angleAt,daily,dailySeed,layout,game,begin,drain,getHook,action,launch,shake,release,recall,cost,choose,step,snapshot,find});
});

