/* Scene-first street football. World x/y plane, one player per side + AI keeper.
   No legacy data written here. Fixed substeps and deterministic opponent behavior. */
(function(root){
'use strict';
const W=340,H=570,DT=1/120,SPEED=245,MAX=710,GOAL=[100,240],YTOP=14,YBOT=H-14,GOALS=5,DUSK=58;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mag=(x,y)=>Math.hypot(x,y),unit=(x,y)=>{const n=mag(x,y);return n>.001?[x/n,y/n]:[0,0]};
const teams=[
 {id:'firin',name:'Bakery Lane',speed:177,reaction:.28,curve:.32,aim:.19,aggression:.52,shot:410,habit:'Aims for the corners'},
 {id:'cinar',name:'Sycamore Hill',speed:210,reaction:.17,curve:.16,aim:.44,aggression:.32,shot:490,habit:'Hangs back'},
 {id:'pazar',name:'Market Alley',speed:220,reaction:.14,curve:.52,aim:.28,aggression:.72,shot:520,habit:'Attacks fast'},
 {id:'okul',name:'School Street',speed:230,reaction:.11,curve:.58,aim:.37,aggression:.65,shot:570,habit:'Loves a curling shot'},
 {id:'istasyon',name:'Station Road',speed:236,reaction:.08,curve:.73,aim:.47,aggression:.82,shot:580,habit:'Cool under pressure'}
];
function player(side){return {x:W/2,y:side===0?150:420,vx:0,vy:0,face:side===0?1:-1,moving:false,kick:0,catchLock:0}}
function keeper(side){return{x:W/2,y:side===0?36:H-36,face:side===0?1:-1,moving:false,kick:0,lock:0,think:0,target:W/2}}
function fresh({mode='solo',street=0,bird=true,format='match',seed=1}={}){
 return {mode:mode==='duo'?'duo':'solo',street:clamp(Math.floor(street)||0,0,4),birdEnabled:!!bird,format:format==='cup'?'cup':'match',seed:seed>>>0||1,players:[player(0),player(1)],keepers:[keeper(0),keeper(1)],ball:{x:W/2,y:H/2,vx:0,vy:0,z:0,spin:0,curve:0,curveLife:0,owner:null,hold:0,last:null,bonus:false,lock:0},score:[0,0],age:0,night:0,phase:'playing',lastBall:false,winner:null,goalAge:null,goalPause:0,scorer:null,dead:0,rescues:0,birdUsed:false,bird:null,rescueBird:null,events:[],aiClock:0,aiTarget:null,aiHold:null,finalSlow:0,goalCount:0,maxGoals:format==='cup'?3:GOALS,dusk:format==='cup'?34:DUSK}
}
function rand(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296}
function emit(s,type,data={}){s.events.push({type,...data})}
function forward(side){return side===0?1:-1}
function move(p,target,dt,speed){let tx=Number.isFinite(target?.x)?clamp(target.x,19,W-19):p.x,ty=Number.isFinite(target?.y)?clamp(target.y,48,H-48):p.y;const [ux,uy]=unit(tx-p.x,ty-p.y),step=Math.min(mag(tx-p.x,ty-p.y),speed*dt);p.vx=ux*step/dt;p.vy=uy*step/dt;p.x+=ux*step;p.y+=uy*step;p.moving=step>.1;if(Math.abs(p.vx)>10)p.face=Math.sign(p.vx);p.kick=Math.max(0,p.kick-dt*4);p.catchLock=Math.max(0,p.catchLock-dt)}
function carry(s,side){const b=s.ball,p=s.players[side],dir=forward(side);b.owner=side;b.hold=.6;b.vx=b.vy=0;b.z=0;b.curve=0;b.curveLife=0;b.last=side;b.bonus=false;b.bonusSide=null;b.x=p.x;b.y=clamp(p.y+dir*16,YTOP+5,YBOT-5);s.dead=0;emit(s,'catch',{side})}
function release(s,side,vector){const b=s.ball,p=s.players[side];if(b.owner!==side||s.phase!=='playing')return false;const raw=mag(vector?.vx||0,vector?.vy||0);if(raw<85)return false;let [ux,uy]=unit(vector.vx,vector.vy),dir=forward(side);
 // Modest forward shot assist only if player actually flicked toward attacking goal.
 if(uy*dir>.24){const aimingX=clamp(p.x+ux*82,GOAL[0]+8,GOAL[1]-8),[ax,ay]=unit(aimingX-p.x,(side===0?YBOT:YTOP)-p.y);[ux,uy]=unit(ux*.88+ax*.12,uy*.88+ay*.12)}
 const speed=clamp(raw*.62+125,235,MAX);b.owner=null;b.hold=0;b.last=side;b.vx=ux*speed;b.vy=uy*speed;b.curve=clamp(Number(vector.curve)||0,-1,1)*3.2;b.curveLife=.95;b.z=3;b.lock=.13;p.catchLock=.34;p.kick=1;s.dead=0;
 if(s.score[side]>=s.maxGoals-1||s.lastBall)s.finalSlow=.65;
 emit(s,'shot',{side,power:speed/MAX,curve:b.curve});return true
}
function gesture(points){
 if(!Array.isArray(points)||points.length<2)return null;const end=points.at(-1),start=points[0],tail=points.filter(p=>end.t-p.t<=145);const a=tail.length>1?tail[0]:start,dt=Math.max(.018,(end.t-a.t)/1000);const dx=end.x-a.x,dy=end.y-a.y;if(mag(dx,dy)<8)return null;
 const m=tail[Math.floor((tail.length-1)/2)]||a,[u,v]=unit(m.x-a.x,m.y-a.y),[j,k]=unit(end.x-m.x,end.y-m.y);const arc=clamp((Math.atan2(u*k-v*j,u*j+v*k)||0)/1.05,-1,1);
 return {vx:dx/dt,vy:dy/dt,curve:arc}
}
function opponent(s,dt){
 const b=s.ball,p=s.players[0],cfg=teams[s.street];s.aiClock-=dt;
 if(b.owner===0){s.aiHold=(s.aiHold??(.13+rand(s)*.24))-dt;if(s.aiHold<=0){const side=rand(s)<.5?-1:1,aim=W/2+side*(15+cfg.aim*24),[dx,dy]=unit(aim-p.x,YBOT-p.y);release(s,0,{vx:dx*(cfg.shot+400),vy:dy*(cfg.shot+400),curve:-side*cfg.curve*.25});s.aiHold=null}return {x:clamp(p.x+(p.x<W/2?1:-1)*30,30,W-30),y:clamp(p.y+75,50,H-50)}}
 s.aiHold=null;if(s.aiClock<=0||!s.aiTarget){s.aiClock=cfg.reaction;const defend=b.y>H*.54&&b.vy>0&&rand(s)>cfg.aggression;
 s.aiTarget=defend?{x:clamp(b.x,65,W-65),y:180}:{x:clamp(b.x+b.vx*(.08+s.street*.025),20,W-20),y:clamp(b.y+b.vy*(.08+s.street*.025),50,H-50)}}
 return s.aiTarget
}
function reset(s,side){s.players=[player(0),player(1)];s.keepers=[keeper(0),keeper(1)];s.ball={x:W/2,y:H/2+(side===0?56:-56),vx:0,vy:side===0?80:-80,z:0,spin:0,curve:0,curveLife:0,owner:null,hold:0,last:null,bonus:false,lock:.2};s.dead=0;s.rescueBird=null;s.goalAge=null;s.goalPause=0;s.phase='playing';s.finalSlow=0;s.aiTarget=null;s.aiHold=null}
function finish(s,side){s.phase='over';s.winner=side;s.finalSlow=0;emit(s,'finish',{side})}
function settleLast(s){if(!s.lastBall)return false;if(s.score[0]!==s.score[1]){finish(s,s.score[0]>s.score[1]?0:1);return true}return false}
function scored(s,side){const extra=s.ball.bonus&&s.birdEnabled&&s.ball.bonusSide===side?2:1;s.score[side]=Math.min(s.maxGoals,s.score[side]+extra);s.goalCount++;s.scorer=side;s.goalAge=0;s.phase='goal';s.goalPause=s.score[side]>=s.maxGoals||s.lastBall?1.02:.55;s.ball.vx=s.ball.vy=0;s.ball.owner=null;s.ball.z=0;emit(s,'goal',{side,extra,last:s.score[side]>=s.maxGoals||s.lastBall})}
function birdStep(s,dt){
 if(!s.birdEnabled)return;
 if(!s.birdUsed&&s.age>=20){s.birdUsed=true;s.bird={x:36,y:H*.44,age:0,hit:false};emit(s,'birdLand')}
 const k=s.bird;if(!k)return;k.age+=dt;if(s.rescueBird){if(k.age>=6){s.bird=null;emit(s,'birdFly')}return}k.x=40+(W-80)*(.5+.5*Math.sin(k.age*1.1-1.1));k.y=H*.48+55*Math.sin(k.age*1.7);
 const b=s.ball;if(!k.hit&&b.owner===null&&b.z<17&&mag(b.x-k.x,b.y-k.y)<13.5&&mag(b.vx,b.vy)>120&&b.last!==null){k.hit=true;b.bonus=true;b.bonusSide=b.last;b.vx*=.82;b.vy*=1.04;b.curve*=.8;emit(s,'birdTouch',{side:b.last})}
 if(k.age>=6){s.bird=null;emit(s,'birdFly')}
}
function rescue(s){const b=s.ball;s.dead=0;s.rescues++;if(s.birdEnabled&&s.rescueBird){s.rescueBird.back=true;s.rescueBird.age=0;}b.owner=null;b.vx=(W/2-b.x)*1.2;b.vy=(H/2-b.y)*1.3;if(mag(b.vx,b.vy)<80){b.vx=rand(s)<.5?-110:110;b.vy=rand(s)<.5?-100:100}b.curve=0;b.z=2;b.lock=.15;b.bonus=false;b.bonusSide=null;emit(s,s.birdEnabled?'birdRescue':'neutralRescue')}
function updateKeeper(s,k,side,dt){
 const b=s.ball,cfg=s.mode==='solo'&&side===0?teams[s.street]:teams[2];k.lock=Math.max(0,k.lock-dt);k.think-=dt;k.kick=Math.max(0,k.kick-dt*5);
 if(k.think<=0){k.think=cfg.reaction+.16;let predicted=W/2+(b.x-W/2)*.35,sign=side===0?-1:1;if(b.vy*sign>60){let travel=clamp((k.y-b.y)/b.vy,0,.45);predicted=b.x+b.vx*travel}k.target=clamp(predicted*.84+W*.08,GOAL[0]+8,GOAL[1]-8)}
 const dx=k.target-k.x,step=clamp(dx,-(s.mode==='solo'&&side===0?(s.street===0?58:68+s.street*12):82)*dt,(s.mode==='solo'&&side===0?(s.street===0?58:68+s.street*12):82)*dt);k.x+=step;k.moving=Math.abs(step)>.02;k.face=step<0?-1:1;
 if(k.lock<=0&&b.owner===null&&b.z<18&&mag(b.x-k.x,b.y-k.y)<13.5&&b.vy*(side===0?-1:1)>0){const dx=b.x-k.x;b.vx=clamp(b.vx*.35+dx*12,-280,280);b.vy=(side===0?1:-1)*Math.max(200,Math.abs(b.vy)*.65);b.y=k.y+(side===0?18:-18);b.curve=0;b.bonus=false;k.lock=.35;k.kick=.65;emit(s,'save',{side})}
}
function tick(s,targets,dt=DT){
 s.events=[];if(s.phase==='over'||s.paused)return s.events;
 if(s.phase==='goal'){s.goalAge+=dt;s.goalPause-=dt;if(s.goalPause<=0){if(s.score[s.scorer]>=s.maxGoals)finish(s,s.scorer);else if(!settleLast(s))reset(s,s.scorer)}return s.events}
 // The final shot moves at half-speed, not the controls or clock.
 s.age+=dt;s.night=clamp(s.age/s.dusk,0,1);if(!s.lastBall&&s.age>=s.dusk){s.lastBall=true;emit(s,'lamp')}
 const ts=[s.mode==='solo'?opponent(s,dt):targets?.[0],targets?.[1]];
 for(let i=0;i<2;i++)move(s.players[i],ts[i],dt,s.mode==='solo'&&i===0?teams[s.street].speed:SPEED);
 // Shoulders cannot occupy the same point. Split correction symmetrically, no free ball teleport.
 const p0=s.players[0],p1=s.players[1],dd=mag(p1.x-p0.x,p1.y-p0.y);if(dd<12){const [nx,ny]=dd>.001?unit(p1.x-p0.x,p1.y-p0.y):[0,1],push=(12-dd)*.5;p0.x=clamp(p0.x-nx*push,19,W-19);p0.y=clamp(p0.y-ny*push,48,H-48);p1.x=clamp(p1.x+nx*push,19,W-19);p1.y=clamp(p1.y+ny*push,48,H-48)}
 const b=s.ball;b.lock=Math.max(0,b.lock-dt);
 if(b.owner!==null){const i=b.owner,p=s.players[i];b.hold-=dt;b.x=clamp(p.x,12,W-12);b.y=clamp(p.y+forward(i)*16,YTOP+5,YBOT-5);if(b.hold<=0){b.owner=null;p.catchLock=.3;b.vx=p.vx*.38;b.vy=p.vy*.38+forward(i)*90;b.lock=.13;emit(s,'drop',{side:i})}}
 else{
  let bdt=dt;if(s.finalSlow>0){s.finalSlow-=dt;bdt*=.5}
  if(b.curveLife>0){b.curveLife-=bdt;let a=b.curve*bdt,cs=Math.cos(a),sn=Math.sin(a),x=b.vx;b.vx=x*cs-b.vy*sn;b.vy=x*sn+b.vy*cs;b.curve*=Math.pow(.33,bdt)}
  b.x+=b.vx*bdt;b.y+=b.vy*bdt;b.z=Math.max(0,b.z-bdt*4);b.spin+=mag(b.vx,b.vy)*bdt*.045;
  const drag=Math.pow(.30,bdt);b.vx*=drag;b.vy*=drag;
  if(b.x<12||b.x>W-12){b.x=clamp(b.x,12,W-12);b.vx=(b.x===12?1:-1)*Math.abs(b.vx)*.75;b.curve*=.5;emit(s,'wall')}
  const open=b.x>GOAL[0]+7&&b.x<GOAL[1]-7;
  if(b.y<=YTOP||b.y>=YBOT){if(open){scored(s,b.y<=YTOP?1:0);return s.events}b.y=clamp(b.y,YTOP,YBOT);b.vy=(b.y===YTOP?1:-1)*Math.abs(b.vy)*.76;emit(s,'wall')}
  for(let i=0;i<2;i++)updateKeeper(s,s.keepers[i],i,dt);
  if(b.lock<=0){const nearest=[0,1].map(i=>({i,d:mag(b.x-s.players[i].x,b.y-s.players[i].y)})).sort((a,b)=>a.d-b.d);for(const {i,d} of nearest){const p=s.players[i];if(d<22&&p.catchLock<=0&&b.z<12){carry(s,i);break}}}
  if(b.owner===null&&mag(b.vx,b.vy)<19){s.dead+=dt;if(s.birdEnabled&&s.dead>=.90&&!s.rescueBird)s.rescueBird={x:s.bird?.x??W*.83,y:s.bird?.y??24,fromX:s.bird?.x??W*.83,fromY:s.bird?.y??24,toX:b.x,toY:b.y,age:0,back:false};if(s.dead>=1.5){if(!settleLast(s))rescue(s)}}else{s.dead=0;if(s.rescueBird&&!s.rescueBird.back){s.rescueBird.back=true;s.rescueBird.age=0;}}
 }
 if(s.rescueBird){const k=s.rescueBird;k.age+=dt;const t=clamp(k.age/(k.back?.36:.58),0,1);if(k.back){k.x=k.toX+(k.fromX-k.toX)*t;k.y=k.toY+(k.fromY-k.toY)*t;if(t===1)s.rescueBird=null}else{k.x=k.fromX+(k.toX-k.fromX)*t;k.y=k.fromY+(k.toY-k.fromY)*t}}
 birdStep(s,dt);
 if(s.lastBall&&s.age>s.dusk+15&&s.score[0]!==s.score[1]&&b.owner!==null)settleLast(s);
 return s.events
}
const api={W,H,DT,GOALS,DUSK,GOAL,teams,fresh,tick,gesture,release,carry,project:null};
if(typeof module==='object')module.exports=api;else root.SokakMotor=api;
})(globalThis);
