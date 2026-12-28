/* First vertical slice: deterministic fictional minibus stop; no global records. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DolmusAday=api})(typeof globalThis==='object'?globalThis:this,function(){
const DT=1/60, clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const ROUTE=[{at:80,board:2,leave:0,optional:false},{at:190,board:2,leave:1,optional:true},{at:280,board:0,leave:3,optional:false}];
function create(){return {time:0,position:0,speed:0,lane:.35,accel:0,comfort:100,passengers:0,delivered:0,index:0,door:0,phase:'drive',served:0,missed:0,optional:false,events:[],lastGood:0}}
function step(s,cmd={},dt=DT){if(s.phase==='done')return [];dt=clamp(Number.isFinite(dt)?dt:DT,0,.05);s.events=[];s.time+=dt;const event=x=>s.events.push(x),stop=ROUTE[s.index];
 if(!stop){s.phase='done';return s.events}
 if(s.phase==='boarding'){s.door=Math.min(1,s.door+dt*1.8);s.lastGood+=dt;if(s.lastGood>=1.8){const leave=Math.min(stop.leave,s.passengers);s.passengers-=leave;s.delivered+=leave;s.passengers=Math.min(8,s.passengers+stop.board+(stop.optional&&s.optional?1:0));s.served++;s.index++;s.phase=s.index===ROUTE.length?'done':'departing';s.lastGood=0;s.optional=false;event('boarded');if(s.phase==='done')event('finished')}return s.events}
 if(s.phase==='departing'){s.door=Math.max(0,s.door-dt*2.5);if(!s.door)s.phase='drive';return s.events}
 if(stop.optional&&Math.abs(stop.at-s.position)<36&&cmd.accept)s.optional=true;
 const prev=s.speed,desired=cmd.brake?-5.4:cmd.gas?2.6:-.65;const old=s.accel;
 s.accel+=clamp(desired-s.accel,-7*dt,7*dt);s.speed=clamp(s.speed+s.accel*dt,0,14);s.position+=s.speed*dt;
 const dir=Number(!!cmd.right)-Number(!!cmd.left);s.lane=clamp(s.lane+dir*dt*(.35+s.speed*.025),.1,.9);
 if(s.passengers){const harsh=Math.max(0,-s.accel-3.7)+Math.max(0,Math.abs(s.accel-old)/Math.max(dt,.001)-6)*.1;s.comfort=clamp(s.comfort-harsh*dt*2.5,0,100)}
 const delta=stop.at-s.position;
 if(cmd.door&&Math.abs(delta)<=5&&s.speed<.65&&s.lane>.65){s.phase='boarding';s.speed=0;s.accel=0;s.lastGood=0;event('door')}
 else if(cmd.door&&s.speed>.65)event('moving');
 if(delta<-9){s.missed++;s.index++;s.optional=false;event('missed');if(s.index===ROUTE.length){s.phase='done';event('finished')}}
 return s.events
}
function finishedScore(s){return Math.round(s.served*100+s.delivered*30+s.comfort*2-s.missed*80)}
return {DT,ROUTE,create,step,finishedScore}
});
