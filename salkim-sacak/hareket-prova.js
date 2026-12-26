(function(){
'use strict';
const M=SalkimMotor,c=document.getElementById('sahne'),ctx=c.getContext('2d'),out=document.getElementById('qa'),mascot=new Image();mascot.src='/img/kuzgo.webp';
let s=M.create({seed:1701}),drag=null,preview=null,last=0,acc=0,draw=0;
const point=e=>{let b=c.getBoundingClientRect();return {x:(e.clientX-b.left)*390/b.width,y:(e.clientY-b.top)*760/b.height}};
c.addEventListener('pointerdown',e=>{const p=point(e);if(s.done){s=M.create({seed:1701});return}if(s.phase==='ready'&&Math.hypot(p.x-249,p.y-710)<28){M.swap(s);return}
 drag={id:e.pointerId,start:p,mode:s.phase==='ready'&&p.y>=640?'aim':'basket',angle:-Math.PI/2};if(drag.mode==='basket')M.moveBasket(s,p.x);c.setPointerCapture(e.pointerId);e.preventDefault()});
c.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const p=point(e);if(drag.mode==='basket')M.moveBasket(s,p.x);else {const dx=drag.start.x-p.x,dy=drag.start.y-p.y;if(Math.hypot(dx,dy)>=6){drag.angle=M.aimAngle(dx,dy);preview=M.trace(s.board,s.offset,drag.angle);draw=Math.min(20,Math.hypot(dx,dy)*.25)}}});
c.addEventListener('pointerup',e=>{if(!drag||e.pointerId!==drag.id)return;const p=point(e);if(drag.mode==='aim'){const dx=drag.start.x-p.x,dy=drag.start.y-p.y;if(Math.hypot(dx,dy)>8)M.fire(s,M.aimAngle(dx,dy))}drag=null;preview=null;draw=0});
for(const ev of ['pointercancel','lostpointercapture'])c.addEventListener(ev,()=>{drag=null;preview=null;draw=0});
function frame(now){if(!last)last=now;acc+=Math.min(.1,(now-last)/1000);last=now;while(acc>=1/60){M.step(s);acc-=1/60}ctx.setTransform(2,0,0,2,0,0);SalkimScene.drawGame(ctx,s,{mascot,preview,draw});
 out.value=`${Math.ceil(M.TIME-s.time)} sn · ${s.phase} · ${s.score} puan · ${s.board.length} tane · ${s.caught} sepette`;if(s.notice)out.value+=' · '+s.notice;s.events.length=0;requestAnimationFrame(frame)}
requestAnimationFrame(frame)
})();
