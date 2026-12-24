/* Mahalle Maçı — deterministic arcade tabletop football physics. No external engine. */
'use strict';
const MATCH=(()=>{
const W=320,H=500,LEFT=19,RIGHT=301,TOP=24,BOTTOM=476,MID=250,GOAL_L=102,GOAL_R=218,PLAYER=18,BALL=9,DT=1/120,MAXBALL=560,WIN=5,TIME=90;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function limits(side){return side===0?{min:TOP+PLAYER,max:MID-PLAYER-5}:{min:MID+PLAYER+5,max:BOTTOM-PLAYER}}
const spawn=side=>({x:W/2,y:side===0?100:400,vx:0,vy:0});
function fresh(mode='solo',difficulty='normal',format='match'){const cup=format==='cup';return {mode,difficulty,format:cup?'cup':'match',winGoals:cup?3:WIN,players:[spawn(0),spawn(1)],ball:{x:W/2,y:MID,vx:0,vy:0},score:[0,0],time:cup?30:TIME,phase:'countdown',delay:2.8,paused:false,winner:null,serve:1,overtime:false,events:[],idle:0,age:0,contacts:[0,0],aiClock:0,aiTarget:null,jam:0,jamX:W/2,jamY:MID}}
function resetRound(s){
 s.players=[spawn(0),spawn(1)];s.ball={x:W/2,y:MID,vx:0,vy:0};s.phase='countdown';s.delay=1.8;s.idle=0;s.aiTarget=null;s.aiClock=0;s.jam=0;s.jamX=W/2;s.jamY=MID;
}
function capBall(b){const v=Math.hypot(b.vx,b.vy);if(v>MAXBALL){b.vx*=MAXBALL/v;b.vy*=MAXBALL/v}}
function movePlayer(p,t,side,dt,speed){
 const y=limits(side);let tx=Number.isFinite(t?.x)?t.x:p.x,ty=Number.isFinite(t?.y)?t.y:p.y;
 tx=clamp(tx,LEFT+PLAYER,RIGHT-PLAYER);ty=clamp(ty,y.min,y.max);
 const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy),step=Math.min(d,speed*dt);
 const px=p.x,py=p.y;if(d>1e-5){p.x+=step*dx/d;p.y+=step*dy/d}p.vx=(p.x-px)/dt;p.vy=(p.y-py)/dt
}
function ai(s,dt){
 const b=s.ball,p=s.players[0],hard=s.difficulty==='hard',easy=s.difficulty==='easy';
 s.aiClock-=dt;
 if(s.aiClock<=0||!s.aiTarget){
  const delay=hard?.055:easy?.20:.105;s.aiClock=delay;
  if(b.y<MID-8){
   // Strike from goal-side of ball; aim toward centre of the opposing goal.
   const targetX=clamp(b.x+b.vx*(hard?.05:.025)+(b.x-W/2)*.07,LEFT+PLAYER,RIGHT-PLAYER);
   const forecast=b.y+b.vy*(hard?.06:.02);
   const attackY=clamp(forecast-(p.y<forecast+PLAYER?12:0),limits(0).min,limits(0).max);
   s.aiTarget={x:targetX,y:attackY};
  }else{
   // Guard the goal, react to incoming velocity; intentionally imperfect on easy.
   const aim=clamp(W/2+(b.x-W/2)*(easy?.40:hard?.86:.64)+(b.vx*(hard?.13:.08)),GOAL_L-22,GOAL_R+22);
   s.aiTarget={x:aim,y:b.vy<-80?74:104};
  }
 }return s.aiTarget
}
function score(s,side){
 ++s.score[side];s.events.push({type:'goal',side});
 if(s.score[side]>=s.winGoals||s.overtime){s.phase='over';s.winner=side;s.events.push({type:'finish',side});return}
 s.phase='goal';s.delay=1.35;s.serve=side===0?1:-1;s.ball.vx=s.ball.vy=0
}
function endTime(s){
 if(s.score[0]===s.score[1]){s.overtime=true;s.events.push({type:'overtime'});resetRound(s)}
 else{s.phase='over';s.winner=s.score[0]>s.score[1]?0:1;s.events.push({type:'finish',side:s.winner})}
}
function collide(s,p,i,dt){
 const b=s.ball;let dx=b.x-p.x,dy=b.y-p.y,d=Math.hypot(dx,dy),sum=PLAYER+BALL;
 if(d>=sum)return;
 if(d<.00001){dx=0;dy=i===0?1:-1;d=1}
 const nx=dx/d,ny=dy/d;const overlap=sum-d+.03;b.x+=nx*overlap;b.y+=ny*overlap;
 const relative=(b.vx-p.vx)*nx+(b.vy-p.vy)*ny;
 if(relative<0){
  b.vx-=1.82*relative*nx;b.vy-=1.82*relative*ny;
  // Small controlled carry, no energy explosion; contact is a real kick.
  const forward=p.vx*nx+p.vy*ny;const kick=clamp(forward*.16,0,58);
  b.vx+=kick*nx;b.vy+=kick*ny;capBall(b);
  if(s.age-s.contacts[i]>.09){s.events.push({type:'kick',side:i});s.contacts[i]=s.age}
 }
}
function step(s,targets=[],dt=DT){
 s.events=[];if(s.paused||s.phase==='over')return s.events;s.age+=dt;
 if(s.phase==='countdown'||s.phase==='goal'){
  s.delay-=dt;if(s.delay<=0){
   if(s.phase==='goal'){resetRound(s);return s.events}
   s.phase='playing';const side=s.serve;const offset=(s.score[0]+s.score[1])%2?1:-1;
   s.ball.vx=offset*49;s.ball.vy=side*110;s.events.push({type:'serve'})
  }return s.events
 }
 if(!s.overtime){s.time=Math.max(0,s.time-dt);if(s.time<=0){endTime(s);return s.events}}
 const aiSpeed=s.difficulty==='hard'?250:s.difficulty==='easy'?150:202;
 const t0=s.mode==='solo'?ai(s,dt):targets[0];movePlayer(s.players[0],t0,0,dt,s.mode==='solo'?aiSpeed:285);movePlayer(s.players[1],targets[1],1,dt,285);
 const b=s.ball;b.x+=b.vx*dt;b.y+=b.vy*dt;
 const drag=Math.pow(.9975,dt/DT);b.vx*=drag;b.vy*=drag;
 for(let i=0;i<2;i++)collide(s,s.players[i],i,dt);
 if(b.x<LEFT+BALL){b.x=LEFT+BALL;b.vx=Math.abs(b.vx)*.90;s.events.push({type:'wall'})}
 if(b.x>RIGHT-BALL){b.x=RIGHT-BALL;b.vx=-Math.abs(b.vx)*.90;s.events.push({type:'wall'})}
 const open=b.x>=GOAL_L+BALL*.62&&b.x<=GOAL_R-BALL*.62;
 if(open&&b.y<TOP){score(s,1);return s.events}
 if(open&&b.y>BOTTOM){score(s,0);return s.events}
 if(!open&&b.y<TOP+BALL){b.y=TOP+BALL;b.vy=Math.abs(b.vy)*.88;s.events.push({type:'wall'})}
 if(!open&&b.y>BOTTOM-BALL){b.y=BOTTOM-BALL;b.vy=-Math.abs(b.vy)*.88;s.events.push({type:'wall'})}
 if(Math.hypot(b.vx,b.vy)<18){s.idle+=dt;if(s.idle>2.35){b.vx=(b.x<W/2?1:-1)*85;b.vy=(b.y<MID?1:-1)*95;s.idle=0;s.events.push({type:'serve'})}}
 else s.idle=0;
 // Repeated contact at the boundary can keep velocity high while the ball is trapped.
 // Cup only: neutral re-serve after 2.5 seconds without spatial progress at a corner.
 if(s.format==='cup'){
  const corner=(b.x<LEFT+BALL+28||b.x>RIGHT-BALL-28)&&(b.y<TOP+BALL+28||b.y>BOTTOM-BALL-28);
  if(!corner||Math.hypot(b.x-s.jamX,b.y-s.jamY)>22){s.jam=0;s.jamX=b.x;s.jamY=b.y}
  else if((s.jam+=dt)>2.5){s.serve=-s.serve;resetRound(s);s.delay=1.2;s.events.push({type:'untrap'});return s.events}
 }
 capBall(b);return s.events
}
// A cup is first to two match wins; no simulated outcomes.
function freshCup(){return {wins:[0,0],rounds:[]}}
function cupResult(c,s){
 if(c.wins.some(n=>n>=2)||s.phase!=='over'||![0,1].includes(s.winner)||s.format!=='cup')return c;
 const wins=c.wins.slice();wins[s.winner]++;
 return {wins,rounds:[...c.rounds,{score:s.score.slice(),winner:s.winner}]}
}
function cupWinner(c){return c.wins[0]>=2?0:c.wins[1]>=2?1:null}
return {freshCup,cupResult,cupWinner,W,H,LEFT,RIGHT,TOP,BOTTOM,MID,GOAL_L,GOAL_R,PLAYER,BALL,DT,MAXBALL,WIN,TIME,fresh,step,limits,clamp};
})();
if(typeof module==='object'&&module.exports)module.exports=MATCH;
