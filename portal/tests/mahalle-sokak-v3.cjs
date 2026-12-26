'use strict';
const A=require('node:assert/strict'),E=require('../../iki-kisilik-futbol/sokak-engine.js');
const pos=E.gesture([{x:0,y:100,t:0},{x:10,y:70,t:40},{x:40,y:50,t:80}]),neg=E.gesture([{x:0,y:100,t:0},{x:-10,y:70,t:40},{x:-40,y:50,t:80}]);A(pos.curve>0&&neg.curve<0);A.equal(E.gesture([{x:0,y:0,t:0},{x:1,y:1,t:50}]),null);
let s=E.fresh({mode:'duo'});E.carry(s,1);for(let i=0;i<70;i++)E.tick(s,[]);A.equal(s.ball.owner,1);for(let i=0;i<4;i++)E.tick(s,[]);A.equal(s.ball.owner,null);
s=E.fresh({mode:'duo'});E.carry(s,1);A(!E.release(s,0,pos));A(E.release(s,1,pos));A(s.ball.curveLife>0);A(s.ball.last===1);A(Math.hypot(s.ball.vx,s.ball.vy)<=711);
s=E.fresh({mode:'duo'});for(let i=0;i<110;i++)E.tick(s,[]);A(s.rescueBird);for(let i=0;i<71;i++)E.tick(s,[]);A.equal(s.rescues,1);A(s.rescueBird.back);
s=E.fresh({mode:'duo',bird:false});for(let i=0;i<181;i++)E.tick(s,[]);A.equal(s.rescues,1);A.equal(s.rescueBird,null);A.equal(s.bird,null);
function goal(s,side,bonusSide){s.ball.x=170;s.ball.y=side===1?14.1:E.H-14-.1;s.ball.vy=side===1?-300:300;s.ball.owner=null;s.ball.bonus=bonusSide!==null;s.ball.bonusSide=bonusSide;E.tick(s,[]);return s}
s=E.fresh({mode:'duo'});goal(s,1,1);A.equal(s.score[1],2);s=E.fresh({mode:'duo'});goal(s,0,1);A.equal(s.score[0],1);
s=E.fresh({mode:'duo'});s.score=[1,4];goal(s,1,null);for(let i=0;i<132;i++)E.tick(s,[]);A.equal(s.phase,'over');A.equal(s.winner,1);
s=E.fresh({mode:'duo'});s.age=s.dusk-.001;s.score=[1,0];s.ball.vy=-210;E.tick(s,[]);A.equal(s.lastBall,true);A.notEqual(s.phase,'over');goal(s,1,null);for(let i=0;i<132;i++)E.tick(s,[]);A.equal(s.phase,'playing');A.equal(s.lastBall,true);goal(s,1,null);for(let i=0;i<132;i++)E.tick(s,[]);A.equal(s.phase,'over');A.equal(s.winner,1);
s=E.fresh({mode:'duo'});s.age=19.99;for(let i=0;i<3;i++)E.tick(s,[]);A(s.birdUsed);for(let i=0;i<770;i++)E.tick(s,[]);A.equal(s.bird,null);
let stats=[];
for(let street=0;street<5;street++){
 let games=40,won=0,lost=0,unresolved=0,blueGoals=0,redGoals=0,maxIdle=0;
 for(let j=0;j<games;j++){let s=E.fresh({mode:'solo',street,seed:200+j}),seed=j+1,control={x:170,y:420};const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<120*105&&s.phase!=='over';i++){const b=s.ball,p=s.players[1];if(i%9===0)control={x:b.x+(r()-.5)*28,y:b.y+(r()-.5)*30};if(b.owner===1&&b.hold<.43&&r()<.25){const dx=(j%2?222:118)-p.x,dy=14-p.y,n=Math.max(1,Math.hypot(dx,dy));E.release(s,1,{vx:dx/n*(850+r()*150),vy:dy/n*(850+r()*150),curve:(j%2?1:-1)*.16})}
 E.tick(s,[null,control]);maxIdle=Math.max(maxIdle,s.dead);A(Number.isFinite(b.x)&&Number.isFinite(b.y))}
 if(s.phase!=='over')unresolved++;else if(s.winner===1)won++;else lost++;blueGoals+=s.score[1];redGoals+=s.score[0];}
 stats.push({street,won,lost,unresolved,blueGoals,redGoals,maxIdle});A(maxIdle<=1.501);A(unresolved<4);A(blueGoals>0)}
A(stats[4].redGoals>stats[0].redGoals);console.log(stats);
console.log('Mahalle Maçı: 200 noisy matches, swipe, hold, bird, double, last ball, finite positions, idle cap PASS');
