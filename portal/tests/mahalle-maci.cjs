const assert=require('node:assert/strict'),M=require('../../iki-kisilik-futbol/engine.js');
let s=M.fresh('duo');function ticks(state,n,targets=[]){for(let i=0;i<n;i++)M.step(state,targets);return state}
ticks(s,350);assert.equal(s.phase,'playing');let x0=s.players[0].x,x1=s.players[1].x;
ticks(s,75,[{x:270,y:490},{x:40,y:20}]);assert(s.players[0].x>x0&&s.players[1].x<x1);assert(s.players[0].y<=M.limits(0).max&&s.players[1].y>=M.limits(1).min);
s.paused=true;let t=s.time;ticks(s,100);assert.equal(s.time,t);s.paused=false;
s.ball={x:28.5,y:190,vx:-400,vy:0};M.step(s);assert(s.ball.vx>0);assert(s.ball.x>=M.LEFT+M.BALL);
s.ball={x:45,y:33.1,vx:0,vy:-400};M.step(s);assert(s.ball.vy>0);assert.equal(s.score[1],0);
s.ball={x:160,y:24.5,vx:0,vy:-350};M.step(s);assert.equal(s.score[1],1);assert.equal(s.phase,'goal');ticks(s,200);assert.equal(s.phase,'countdown');ticks(s,230);assert.equal(s.phase,'playing');
s.score=[4,4];s.ball={x:160,y:475.5,vx:0,vy:350};M.step(s);assert.equal(s.winner,0);assert.equal(s.phase,'over');assert.equal(s.score[0],5);
s=M.fresh('duo');s.phase='playing';s.time=.001;s.score=[2,2];M.step(s);assert(s.overtime);assert.equal(s.phase,'countdown');ticks(s,230);s.ball={x:160,y:24.5,vx:0,vy:-350};M.step(s);assert.equal(s.winner,1);assert.equal(s.phase,'over');
s=M.fresh('duo');s.phase='playing';s.time=.001;s.score=[3,2];M.step(s);assert.equal(s.winner,0);
s=M.fresh('duo');s.phase='playing';s.players[1]={x:160,y:330,vx:0,vy:0};s.ball={x:160,y:303,vx:0,vy:0};M.step(s,[null,{x:160,y:280}]);assert(s.ball.vy<0,'moving paddle kicks upward');assert(Math.hypot(s.ball.vx,s.ball.vy)<=M.MAXBALL+.001);
for(const difficulty of ['easy','normal','hard']){
 s=M.fresh('solo',difficulty);for(let i=0;i<120*180&&s.phase!=='over';i++){
  let b=s.ball;let target=b.y>250?{x:b.x+Math.sin(i/260)*14,y:b.y+11}:{x:160+(b.x-160)*.60+Math.sin(i/500)*22,y:412};
  M.step(s,[null,target]);assert(Number.isFinite(s.ball.x)&&Number.isFinite(s.ball.y));assert(Math.hypot(s.ball.vx,s.ball.vy)<=M.MAXBALL+.01);for(let j=0;j<2;j++){let p=s.players[j],lim=M.limits(j);assert(p.x>=M.LEFT+M.PLAYER-.001&&p.x<=M.RIGHT-M.PLAYER+.001);assert(p.y>=lim.min-.001&&p.y<=lim.max+.001)}
 }assert(s.score[0]+s.score[1]>0,'simulated match scored');console.log(difficulty,s.score,s.phase,'finite & bounded');
}
console.log('kick, two independent inputs, wall/post, goal, 5-goal finish, timer, golden goal, pause, 3 bot difficulties passed');
assert.equal(M.fresh().time,90);assert.equal(M.fresh().winGoals,5);
let c=M.freshCup();s=M.fresh('solo','normal','cup');assert.equal(s.time,30);assert.equal(s.winGoals,3);assert.equal(M.cupResult(c,s),c);
s.phase='playing';s.score=[2,2];s.ball={x:160,y:24.5,vx:0,vy:-350};M.step(s);assert.equal(s.phase,'over');assert.equal(s.winner,1);
c=M.cupResult(c,s);assert.deepEqual(c.wins,[0,1]);assert.equal(M.cupWinner(c),null);
let next=M.fresh('solo','normal','cup');next.phase='playing';next.time=.001;next.score=[1,0];M.step(next);assert.equal(next.winner,0);c=M.cupResult(c,next);assert.deepEqual(c.wins,[1,1]);assert.equal(M.cupWinner(c),null);
c=M.cupResult(c,s);assert.equal(M.cupWinner(c),1);assert.equal(c.rounds.length,3);assert.equal(M.cupResult(c,s),c);
console.log('Cup 30s / 3 goals, round results / best of three, final latch passed');
s=M.fresh('solo','normal','cup');s.phase='playing';s.ball={x:28,y:467,vx:0,vy:0};s.jamX=28;s.jamY=467;s.jam=2.5;s.idle=0;const before=s.score.slice();const events=M.step(s);assert(events.some(e=>e.type==='untrap'));assert.equal(s.phase,'countdown');assert.deepEqual(s.score,before);assert.equal(s.ball.x,M.W/2);
console.log('Cup trapped corner neutral reset: score and timer preserved');
