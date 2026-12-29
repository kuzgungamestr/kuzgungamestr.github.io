/* kg-dolmus-yenileme • metre, saniye. Simülasyon çizimden bağımsızdır. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object')module.exports=api;else root.DolmusAday=api;
})(globalThis,function(){
'use strict';
const DT=1/60, CAP=8, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lines=[
 ['Keçiören','07.20','Etlik|İncirli|Dışkapı|Ulus',[80,110,90,95],[2,2,3,0],'·TIS'],
 ['Cebeci','15.10','Dikimevi|Cebeci|Kurtuluş|Kolej|Kızılay',[72,120,95,125,100],[4,2,3,2,0],'·SITB'],
 ['Dikmen','18.05','Keklik|Dikmen|Öveçler|Balgat|Emek|AŞTİ',[85,98,115,106,120,95],[3,4,3,4,2,0],'STITBI'],
 ['Kale','22.40','Kale|Samanpazarı|Opera|Ulus|Gar|Maltepe',[105,100,125,110,95,135],[3,2,4,3,3,0],'ITBIST'],
 ['Hamamönü','16.45','Hamamönü|Hacettepe|Kurtuluş|Kolej|Kızılay|Bakanlıklar|Kuğulu',[80,110,128,105,130,100,140],[4,4,6,4,6,4,0],'·TBSIBT']
].map(([name,time,names,lengths,counts,traffic],id)=>{
 let at=0;
 const stops=names.split('|').map((name,i)=>{
  const start=at;at+=lengths[i];
  return {at,name,start,board:counts[i],optional:!!(counts[i]&&i%2),kind:traffic[i],lane:(id+i)%2?.76:.24,mark:start+lengths[i]*.43};
 });
 return {id,name,time,stops,weather:['Güneşli','Açık','Yağmur','Gece','Gün batımı'][id]};
});
function create(id=0){
 return {id:lines[id].id,time:0,position:0,speed:0,accel:0,lane:.35,steer:0,spring:0,lift:0,grip:id===2?.81:1,index:0,comfort:100,people:[],delivered:0,
  change:0,safe:0,baseline:100,missed:0,served:0,exact:0,bonus:0,waiting:0,phase:'drive',door:0,optional:false,events:[],queue:[],elapsed:0,
  faults:{brake:0,traffic:0,bump:0},hit:false,hard:false,blocked:false};
}
const current=s=>lines[s.id].stops[s.index];
function road(s){
 const a=current(s);if(!a)return {};
 const t=(s.time+s.index*1.7)%7;
 const car=a.start+23+4.1*s.elapsed;
 return {delta:a.at-s.position,signal:a.kind==='I',red:a.kind==='I'&&t<3.8,amber:a.kind==='I'&&t>5.1,t,
  car:('TB'.includes(a.kind)&&car<a.at-12)?car:null,bump:'SB'.includes(a.kind),
  warn:s.speed*.24+s.speed**2/(8.4*s.grip),can:s.speed<.45&&s.lane>=.65&&Math.abs(a.at-s.position)<=5,
  offer:a.optional&&!s.optional&&a.at-s.position<60&&a.at-s.position>=-5};
}
function riders(s){
 const a=current(s),last=lines[s.id].stops.length-1;
 const list=s.people.filter(p=>p.to<=s.index).map(p=>({...p,out:true}));
 const room=CAP-s.people.length+list.length;
 const n=Math.min(room,a.board+Number(s.optional));
 const occupied=new Set(s.people.filter(p=>p.to>s.index).map(p=>p.seat));
 for(let i=0;i<n;i++){
  let seat=0;while(occupied.has(seat))seat++;occupied.add(seat);
  const guest=s.optional&&i===0;
  list.push({seat,id:s.index*10+i,guest,to:Math.min(last,s.index+(guest?3:1+(i-Number(s.optional))%2)),out:false});
 }
 return list;
}
const walk=2.1, interval=2.12;
function timing(s,i){return (s.elapsed-.48-i*interval)/walk}
function step(s,c={},dt=DT){
 if(s.phase==='done')return [];
 dt=clamp(Number.isFinite(dt)?dt:DT,0,.05);
 const a=current(s),r=road(s),ev=s.events=[],end=()=>{s.index++;s.baseline=s.comfort;s.elapsed=0;s.optional=s.blocked=s.hit=s.hard=false;
  if(!current(s)){s.phase='done';ev.push('finished')}else s.phase='drive'};
 s.time+=dt;s.elapsed+=dt;
 if(s.phase==='boarding'){
  s.door=Math.min(1,s.elapsed/.44);
  for(let i=0;i<s.queue.length;i++){
   const p=s.queue[i];if(p.done||timing(s,i)<1)continue;
   p.done=true;
   if(p.out){s.people=s.people.filter(q=>q.id!==p.id);s.delivered++;if(p.guest)s.bonus++}
   else s.people.push({seat:p.seat,id:p.id,guest:p.guest,to:p.to});
   ev.push('step');
  }
  if(s.elapsed>.7+Math.max(0,s.queue.length-1)*interval+(s.queue.length?walk:0)){
   s.phase='closing';s.served++;s.elapsed=0;ev.push('close');
  }
  return ev;
 }
 if(s.phase==='closing'){s.door=Math.max(0,1-s.elapsed/.48);if(!s.door){s.queue=[];end()}return ev}
 if(c.accept&&r.offer){s.optional=true;ev.push('guest')}
 const dir=+!!c.right-+!!c.left,prev=s.position;
 const slope=grade(s.position,s.id),grip=s.grip;
 // Parking creep remains available for fine alignment at a stop.
 s.steer+=(dir*(.42+.015*s.speed)*grip-s.steer)*dt*11*grip;
 if(!dir&&(!s.speed||Math.abs(s.steer)<.005))s.steer=0;
 s.lane=clamp(s.lane+s.steer*dt,.1,.9);
 const hurt=(type,n)=>{s.faults[type]++;s.comfort=Math.max(0,s.comfort-n);ev.push(type)};
 const desired=c.brake?(c.gas?-6:-4.2)*grip:(c.gas?3.35-.081*s.speed:-.91)-slope*7;
 s.accel+=clamp(desired-s.accel,-18*dt,10*dt);
 s.speed=clamp(s.speed+s.accel*dt,0,14);
 if(!s.speed)s.accel=0;
 if(c.brake&&(s.speed>11||c.gas&&s.speed>6)&&!s.hard){s.hard=true;hurt('brake',s.people.length?6:3)}
 if(!c.brake)s.hard=false;
 s.position+=dt*s.speed;
 s.spring+=(-105*s.lift-13*s.spring-6*s.accel+3*s.speed*Math.sin(s.position*1.8))*dt;
 s.lift+=s.spring*dt;
 const gap=r.car===null?Infinity:r.car-prev;
 const behind=r.car!==null&&gap>=0&&Math.abs(s.lane-a.lane)<.32;
 const wall=r.red&&prev<=a.mark-3?a.mark-3:behind?r.car-6:Infinity;
 const limit=behind?4.1:0;
 s.blocked=false;
 if(s.position>=wall&&s.speed>=limit){
  if(!s.hit&&s.speed>limit+2){s.hit=true;hurt('traffic',9)}
  s.position=Math.max(prev,wall);s.speed=limit;s.accel=0;s.blocked=true;
 }else if(wall-s.position>2)s.hit=false;
 if(r.bump&&prev<a.mark&&s.position>=a.mark&&Math.abs(s.lane-(a.kind==='B'?1-a.lane:a.lane))<.32){s.spring=6*s.speed;if(s.speed>5)hurt('bump',8)}
 const u=road(s);
 if(c.door&&u.can){
  s.steer=s.lift=s.spring=s.speed=s.accel=s.elapsed=0;s.phase='boarding';s.queue=riders(s);
  s.waiting+=a.board+Number(s.optional)-s.queue.filter(p=>!p.out).length;
  if(Math.abs(u.delta)<=2){s.exact++;if(s.comfort===s.baseline)s.safe++}
  const price=15+5*((s.index+s.id)%3);
  s.fare=s.queue.some(p=>!p.out)?{price,paid:50,answer:null}:null;
  ev.push('door');
 }else if(u.delta < -5){s.missed++;ev.push('missed');end()}
 else if(c.door)ev.push('locked');
 return ev;
}
function finishedScore(s){
 return Math.max(0,Math.round(s.served*100+s.delivered*30+s.comfort*2+s.exact*25+s.safe*30+s.change*15+s.bonus*50-s.missed*110-s.waiting*25-s.time));
}
const stars=s=>!s.delivered?0:s.missed?1:s.comfort>=85&&s.exact>=Math.ceil(s.served/2)?3:2;
function grade(x,id){return .077*Math.sin(x/29+id*1.8)}
function pay(s,amount){
 if(s.phase!=='boarding'||!s.fare||s.fare.answer!==null)return;
 s.fare.answer=amount;
 if(amount===s.fare.paid-s.fare.price)s.change++;
}
return {pay,grade,lines,create,current,road,step,DT,finishedScore,stars,timing,riders,CAP};
});
