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
 ['Hamamönü','16.45','Hamamönü|Hacettepe|Kurtuluş|Kolej|Kızılay|Bakanlıklar|Kuğulu',[80,110,128,105,130,100,140],[4,4,6,4,6,4,0],'·TBSIBT'],
 ['Bahçelievler','06.30','Beşevler|Emek|Anıttepe|Maltepe|Sıhhiye|Kızılay',[105,121,110,128,124,120],[3,4,2,4,3,0],'·BITSI'],
 ['Terminal','17.30','AŞTİ|Bahçelievler|Kızılay|Ulus|Kale',[104,130,120,95,112],[5,4,6,3,0],'TBISI'],
 ['Mamak','17.45','Hüseyingazi|Akdere|Mamak|Abidinpaşa|Dikimevi|Kurtuluş|Kızılay',[107,134,126,140,121,138,132],[3,3,4,3,4,3,0],'STIBTIS']
].map(([name,time,names,lengths,counts,traffic],id)=>{
 let at=0;
 // Signed changes in heading along each compressed game route.
 const bends=[[0,48,-55,30],[20,-50,65,0,-32],[35,-47,50,0,-45,35],[-65,55,-72,37,0,60],[46,-64,54,0,-35,42,-25],[0,35,-60,52,0,-40],[50,-35,60,0,-66],[42,-61,72,-44,0,48,-32]][id];
 const roads=id===7?['Bostancık Cd.','Akdere yokuşu','Mamak Cd.','Tıp Fakültesi Cd.','Dikimevi','Kurtuluş Parkı','Kolej → Kızılay']:[];
 const stops=names.split('|').map((name,i)=>{
  const start=at;at+=lengths[i];
  const angle=bends[i],junction=start+lengths[i]*.58;
  return {angle,junction,street:roads[i]||name,at,name,start,board:counts[i],optional:!!(counts[i]&&i%2),kind:traffic[i],lane:(id+i)%2?.76:.24,mark:start+lengths[i]*.43};
 });
 const route=[{x:0,y:0,h:0}];
 for(let d=1;d<=at+200;d++){
  const prev=route[d-1];let h=0;
  for(const st of stops){let k=clamp((d-st.junction+17)/34,0,1);h+=st.angle*k*k*(3-2*k)}
  h=h*Math.PI/180+.085*Math.sin(d/40+id);
  route.push({x:prev.x+Math.sin(h),y:prev.y-Math.cos(h),h})
 }
 return {route,id,name,time,stops,weather:['Güneşli','Açık','Yağmur','Gece','Gün batımı','Şafak','Akşam trafiği','İş çıkışı'][id]};
});
function pos(id,d){
 const path=lines[id].route,i=clamp(Math.floor(d),0,path.length-2),t=clamp(d-i,0,1),a=path[i],b=path[i+1];
 return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),h:a.h+t*(b.h-a.h)}
}
function create(id=0){
 return {extra:0,manual:false,aligned:false,turns:0,wrong:0,tips:0,won:0,requests:0,radioDone:false,gear:{},discount:0,signal:0,indicator:0,id:lines[id].id,time:0,skipped:0,position:0,speed:0,accel:0,lane:.35,steer:0,spring:0,lift:0,grip:id===2?.81:1,index:0,comfort:100,people:[],delivered:0,
  change:0,safe:0,baseline:100,missed:0,served:0,exact:0,bonus:0,waiting:0,phase:'drive',door:0,optional:false,events:[],queue:[],elapsed:0,
  roll:0,fuel:0,revenue:0,errors:0,faults:{signal:0,following:0,brake:0,traffic:0,bump:0},hit:false,hard:false,blocked:false};
}
const current=s=>lines[s.id].stops[s.index];
function road(s){
 const a=current(s);if(!a)return {};
 const t=(s.time+s.index*1.7)%7;
 // A service vehicle slows down for a pickup, then pulls away.
 const pause=clamp(s.elapsed-3.8,0,1.65),slowing=s.elapsed>=3.8&&s.elapsed<5.45;
 const car=a.start+23+4.1*(s.elapsed-pause);
 const rival=s.event===1&&a.board>0&&s.phase==='drive';
 const rivalTime=16+(a.at-a.start)/13+(a.kind==='I'?4:0);
 const room=CAP-s.people.filter(p=>p.to>s.index).length;
 return {rival,rivalTime,rivalLeft:Math.max(0,rivalTime-s.elapsed),room,slowing,delta:a.at-s.position,signal:a.kind==='I',red:a.kind==='I'&&t<3.8,amber:a.kind==='I'&&t>5.1,t,
  car:('TB'.includes(a.kind)&&car<a.at-12)?car:null,bump:'SB'.includes(a.kind),
  warn:s.speed*.24+s.speed**2/(8.4*s.grip),can:s.speed<.45&&s.lane>=.65&&Math.abs(a.at-s.position)<=5,
  offer:room>0&&a.optional&&!s.optional&&a.at-s.position<60&&a.at-s.position>=-5};
}
function riders(s){
 const a=current(s),last=lines[s.id].stops.length-1;
 const list=s.people.filter(p=>p.to<=s.index).map(p=>({...p,out:true}));
 const room=CAP-s.people.length+list.length;
 const n=Math.min(room,a.board+s.extra+Number(s.optional));
 const occupied=new Set(s.people.filter(p=>p.to>s.index).map(p=>p.seat));
 for(let i=0;i<n;i++){
  let seat=0;while(occupied.has(seat))seat++;occupied.add(seat);
  const guest=s.optional&&i===0;
  const role=(s.id*3+s.index*5+i)%8;
  const span=guest?3:role===5?1:1+(i-Number(s.optional))%2;
  list.push({seat,id:s.index*10+i,guest,role,to:Math.min(last,s.index+span),out:false});
 }
 return list;
}
// The animation cursor can accelerate independently of the simulation clock.
function plan(s){
 const n=s.queue.length,first=s.queue.findIndex(p=>!p.out);
 const weights=s.queue.map(p=>p.role===1?1.32:p.role===2?1.12:1);
 const total=weights.reduce((v,w)=>v+w,0);
 const span=n?Math.min(7.35,Math.max(4.13,2.22+n*.61)):0;
 let cursor=.45;
 s.queue.forEach((p,i)=>{
  p.begin=cursor;p.duration=span*weights[i]/total;
  cursor+=p.duration;
 });
 s.finish=cursor+.14;
 if(first>=0)s.finish=Math.max(s.finish,s.queue[first].begin+Math.min(3.5,8.42-s.queue[first].begin));
}
function timing(s,i){
 const p=s.queue[i];return (s.elapsed-(p.begin??.45))/(p.duration||1);
}
function fareSeconds(s){return Math.max(0,(s.finish-s.elapsed)/(s.fare?.answer!=null?1.38:1))}
function step(s,c={},dt=DT){
 if(s.phase==='done')return [];
 dt=clamp(Number.isFinite(dt)?dt:DT,0,.05);
 const a=current(s),r=road(s),ev=s.events=[],end=()=>{s.index++;s.extra=0;s.turnHold=0;s.aligned=s.radioDone=false;if(s.eventsOn)s.event=s.schedule[s.index]||0;s.baseline=s.comfort;s.elapsed=0;s.optional=s.blocked=s.hit=s.hard=false;
  if(!current(s)){s.phase='done';ev.push('finished')}else s.phase='drive'};
 s.time+=dt;s.elapsed+=dt;
 if(s.phase==='boarding'){
  if(!s.finish)plan(s);
  if(s.fare?.answer!=null)s.elapsed+=dt*.38;
  if(s.ticket&&timing(s,s.ticket.first)>=0){
   s.fare=s.ticket;s.ticket=null;ev.push('ticket');
   if(s.v9){s.boardEnd=s.finish;s.finish=s.elapsed+(s.fare.help?17:11)+(s.fare.paid===200?3:0)}
  }
  s.door=Math.min(1,s.elapsed/.44);
  for(let i=0;i<s.queue.length;i++){
   const p=s.queue[i];if(p.done||timing(s,i)<1)continue;
   p.done=true;
   if(p.out){s.people=s.people.filter(q=>q.id!==p.id);s.delivered++;if(p.guest)s.bonus++}
   else {
    const discount=p.role===0?5:0;
    s.discount+=discount;s.revenue+=s.fare.base-discount;
    s.people.push({role:p.role,seat:p.seat,id:p.id,guest:p.guest,to:p.to});
   }
   ev.push('step');
  }
  if(s.v9&&s.fare?.answer===null&&s.elapsed>=s.finish)settleFare(s,true);
  if(s.elapsed>=s.finish){
   s.phase='closing';s.served++;s.elapsed=0;ev.push('close');
  }
  return ev;
 }
 if(s.phase==='closing'){s.door=Math.max(0,1-s.elapsed/.48);if(!s.door){s.queue=[];end()}return ev}
 if(c.accept&&r.offer){s.optional=true;ev.push('guest')}
 const dir=+!!c.right-+!!c.left,prev=s.position;
 if(dir){s.signal=dir;s.indicator=1.15}
 else if((s.indicator-=dt)<=0)s.signal=0;
 const slope=grade(s.position,s.id),grip=s.grip;
 // Parking creep remains available for fine alignment at a stop.
 s.steer+=(dir*(.42+.015*s.speed)*grip-s.steer)*dt*11*grip;
 if(!dir&&(!s.speed||Math.abs(s.steer)<.005))s.steer=0;
 // Allow slow final alignment only in the five-metre parking area.
 const steeringGain=Math.abs(r.delta)<=5 ? 1 : clamp(s.speed/1.5,0,1);
 const yaw=s.manual?Math.sin(locate(s,s.position+6).h-locate(s,s.position-6).h):0;
 const turn=(s.v9?-yaw*3.3:curve(s.position,s.id)+yaw*1.7)*s.speed**2/196;
 if(s.v9&&s.manual&&!s.aligned&&a.angle&&prev>=a.junction-30&&prev<a.junction){
  const correct=dir===Math.sign(a.angle);
  s.turnHold=clamp(s.turnHold+dt*(correct?1:dir?-2:0),0,.40);
  s.aligned=s.turnHold>=.28;
 }
 s.roll+=((.068*s.steer+.043*turn)-s.roll)*dt*7;
 s.lane=clamp(s.lane+(s.steer+.065*turn/grip)*dt*steeringGain,.1,.9);
 const hurt=(type,n)=>{s.faults[type]++;s.comfort=Math.max(0,s.comfort-Math.max(1,n-(s.gear.seat?1:0)));ev.push(type)};
 if(!s.v9&&s.manual&&a.angle&&prev>=a.junction-30&&prev<a.junction&&dir===Math.sign(a.angle))s.aligned=true;
 const desired=c.brake?(c.gas?-6:-4.2)*grip:(c.gas?(s.model===1?3.55:3.35)-.081*s.speed:-1.06)-slope*7;
 s.accel+=clamp(desired-s.accel,-18*dt,10*dt);
 s.speed=clamp(s.speed+s.accel*dt,0,14);
 if(!s.speed)s.accel=0;
 s.fuel+=dt*(s.gear.service?.86:1)*(s.model===2?.85:1)*(.003+.015*s.speed+.019*Math.max(0,s.accel));
 if(c.brake&&s.accel<-3.55*grip&&(s.speed>10.5||c.gas&&s.speed>5)&&!s.hard){s.hard=true;hurt('brake',s.people.length?6:3)}
 if(!c.brake)s.hard=false;
 s.position+=dt*s.speed;
 s.spring+=(-83*s.lift-11*s.spring-18*s.accel+16*turn+3*s.speed*Math.sin(s.position*1.8))*dt;
 s.lift+=s.spring*dt;
 const gap=r.car===null?Infinity:r.car-prev;
 const behind=r.car!==null&&gap>=0&&Math.abs(s.lane-a.lane)<.32;
 const wall=r.red&&prev<=a.mark-3?a.mark-3:behind?r.car-6:Infinity;
 const limit=behind&&!r.slowing?4.1:0;
 s.blocked=false;
 if(s.position>=wall&&s.speed>=limit){
  if(!s.hit&&s.speed>limit+2){s.hit=true;s.faults.traffic++;hurt(r.red?'signal':'following',9)}
  s.position=Math.max(prev,wall);s.speed=limit;s.accel=0;s.blocked=true;
 }else if(!behind&&!r.red)s.hit=false;
 if(r.bump&&prev<a.mark&&s.position>=a.mark&&Math.abs(s.lane-(a.kind==='B'?1-a.lane:a.lane))<.32){s.spring=6*s.speed;if(s.speed>5)hurt('bump',8)}
 if(s.manual&&a.angle&&prev<a.junction&&s.position>=a.junction){
  if(s.aligned&&s.speed<=8.35){s.turns++;ev.push('turn')}
  else{s.wrong++;s.speed*=.54;if(s.v9){s.lane=.5;s.comfort=Math.max(0,s.comfort-3)}ev.push('assist')}
 }
 const u=road(s);
 if(c.door&&u.can){
  if(u.rival&&u.rivalLeft>0&&s.comfort===s.baseline&&Math.abs(u.delta)<=2&&u.room>0){s.extra=Number(u.room>a.board+Number(s.optional));s.won++;s.tips+=12;ev.push('rival')}
  if(s.event===2&&Math.abs(u.delta)<=2&&s.comfort===s.baseline){s.tips+=8;ev.push('market')}
  if(s.event===3&&s.speed<.45&&s.comfort===s.baseline&&s.people.length){s.tips+=10;ev.push('school')}
  s.roll=s.steer=s.lift=s.spring=s.speed=s.accel=s.elapsed=0;s.phase='boarding';s.queue=riders(s);plan(s);
  s.waiting+=a.board+s.extra+Number(s.optional)-s.queue.filter(p=>!p.out).length;
  if(Math.abs(u.delta)<=2){s.exact++;if(s.comfort===s.baseline)s.safe++}
  const price=15+5*((s.index+s.id)%3);
  s.fare=null;
  const first=s.queue.findIndex(p=>!p.out);
  const reduced=first>=0&&s.queue[first].role===0;
  s.ticket=first<0?null:s.v9?issue(s,first,price):{base:price,price:price-(reduced?5:0),paid:50,answer:null,first};
  ev.push('door');
 }else if(u.delta < -5){s.missed++;ev.push('missed');end()}
 else if(c.door)ev.push('locked');
 return ev;
}
function finishedScore(s){
 return Math.max(0,Math.round(s.turns*20+s.served*100+s.delivered*30+s.comfort*2+s.exact*25+s.safe*30+s.change*15+s.bonus*50-s.missed*110-s.waiting*25-Math.floor(s.time)));
}
const stars=s=>!s.delivered?0:s.missed?1:s.comfort>=85&&s.exact>=Math.ceil(s.served/2)?3:2;
function curve(x,id){return Math.sin(x/31+id*1.4)}
function grade(x,id){if(id===7)return .109*Math.sin(x/40+.5)-.021;return (id===0?.092:.077)*Math.sin(x/29+id*1.8)-(id===2?.045:0)}
// Headings in radians. The optional outer road follows the same stops.
const profiles=[
 [0,62,-72,38],[28,-65,81,0,-45],[48,-62,65,0,-53,46],[-90,73,-88,53,0,78],
 [60,-74,61,0,-45,58,-36],[0,42,-63,54,0,-44],[58,-52,73,0,-79],[50,-82,90,-62,0,65,-44]
];
const character=['Dik rampa','Işıklı kavşak','Islak iniş','Dar sokak','Çarşı','Bulvar','Çevre yolu','S virajı'];
const ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
function centerline(l,outer){
 let x=0,y=0,heading=0;
 const path=[];
 for(let i=0;i<l.stops.length;i++){
  const a=l.stops[i],len=a.at-a.start,angle=profiles[l.id][i]*Math.PI/180;
  const wide=outer?.62:1,sign=Math.sign(angle)||1;
  for(let d=a.start;d<a.at;d++){
   const t=(d-a.start)/len,k=(d-a.junction)/(outer?49:l.id===3?24:33)+.5;
   const chicane=(l.id===7?.49:l.id===5?.16:.31)*Math.sin(2*Math.PI*t)*Math.sin(Math.PI*t);
   const h=heading+angle*ease(k)-sign*chicane*wide+(outer?.32*Math.sin(2*Math.PI*t)**3:0);
   path.push({x,y,h});x+=Math.sin(h);y-=Math.cos(h);
  }
  heading+=angle;
 }
 for(let j=0;j<=200;j++){path.push({x,y,h:heading});x+=Math.sin(heading);y-=Math.cos(heading)}
 return path
}
const routes=lines.map(l=>[centerline(l,false),centerline(l,true)]);
function locate(s,d){
 if(!s.v9)return pos(s.id,d);
 const path=routes[s.id][+!!s.via],i=clamp(Math.floor(d),0,path.length-2),t=clamp(d-i,0,1),a=path[i],b=path[i+1];
 return {x:a.x+t*(b.x-a.x),y:a.y+t*(b.y-a.y),h:a.h+t*(b.h-a.h)}
}
// V9. Every transaction is a group travelling together or one rider.
// The remaining passengers pay exact fare. Cash kept by mistake is returned.
const notes=[1,5,10,20,50,100,200];
function dispatch(s,career=0,via=false){
 s.v9=true;s.via=via;s.career=career;s.turnHold=0;s.adjust=0;s.over=0;s.short=0;s.expired=0;s.streak=0;
 s.stock=s.gear.float?[35,28,24,20,12,6,2]:[12,8,7,7,4,2,1];
 return s
}
function breakdown(sum,stock){
 const result=[];
 function search(i,left){
  if(!left)return true;
  if(i<0)return false;
  for(let n=Math.min(stock[i],Math.floor(left/notes[i]));n>=0;n--){
   const save=result.length;
   for(let j=0;j<n;j++)result.push(i);
   if(search(i-1,left-n*notes[i]))return true;
   result.length=save
  }
  return false
 }
 return search(notes.length-1,sum)?result:null
}
function issue(s,first,base){
 const riders=s.queue.slice(first),stage=s.index+s.career,seed=s.id*3+s.index+s.career;
 const count=Math.min(riders.length,stage===0?1:1+seed%3);
 const students=riders.slice(0,count).filter(p=>p.role===0).length;
 const price=count*base-5*students;
 const tender=stage===0?50:[50,100,200,100,50][seed%5];
 const request=[tender,20,50,100,200].find(n=>n>price&&breakdown(n-price,s.stock));
 const paid=request||price,tip=!!request&&stage>2&&seed%7===3?5:0;
 return {first,base,count,students,price,paid,tip,due:paid-price-tip,answer:null,stack:[],sum:0,
  text:[count>students?(count-students)+' tam':'',students?students+' öğrenci':''].filter(Boolean).join(' + '),
  help:stage<2,auto:!request};
}
function pickNote(s,i){
 const f=s.fare;
 if(s.phase!=='boarding'||!f||f.answer!==null)return;
 if(i===-1){
  if(f.stack.length){const last=f.stack.pop();s.stock[last]++;f.sum-=notes[last]}
 }else if(notes[i]&&s.stock[i]&&f.sum+notes[i]<=f.paid){
  f.stack.push(i);s.stock[i]--;f.sum+=notes[i]
 }
}
function settleFare(s,timeout=false){
 const f=s.fare;
 if(s.phase!=='boarding'||!f||f.answer!==null)return;
 const diff=f.due-f.sum;
 if(timeout||diff>0){
  while(f.stack.length)pickNote(s,-1);
  for(const i of breakdown(f.due,s.stock)||[])pickNote(s,i);
 }
 f.answer=f.sum;
 if(!f.auto)s.stock[notes.indexOf(f.paid)]++;
 if(timeout||diff){
  s.errors++;s.streak=0;
  if(timeout)s.expired++;
  else if(diff>0)s.short+=diff;
  else s.over-=diff;
  const loss=timeout?5:diff>0?2:-diff;
  s.adjust-=loss;s.revenue-=loss;
  f.result=timeout?'Kuzgo devraldı · −5 ₺':diff>0?diff+' ₺ eksik, Kuzgo düzeltti · −2 ₺':(-diff)+' ₺ fazla verdin';
 }else{
  s.change++;s.streak++;s.tips+=f.tip;
  const extra=s.streak%3===0?5:0;
  s.tips+=extra;f.result='Tam üst! +15 puan'+(extra+f.tip?' · +'+(extra+f.tip)+' ₺':'')
 }
 // Let boarding finish, but release the unused part of the cash timer.
 s.finish=Math.max(s.boardEnd,s.elapsed+1.55);
 return true
}
function pay(s,amount){
 if(s.v9)return;
 if(s.phase!=='boarding'||!s.fare||s.fare.answer!==null)return;
 s.fare.answer=amount;
 if(amount===s.fare.paid-s.fare.price)s.change++;else s.errors++;
}
const goals=[['Yolcu ulaştır',8,30],['Tam duruş',4,20],['Doğru para üstü',3,15]];
function today(){
 const d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
}
function account(old={},date=today()){
 const a={gear:{},fleet:[0],model:0,tank:0,plate:"06 M 1967",motto:"ANKARA",cash:0,rep:0,paint:0,owned:[0],open:false,comfort:[],...old};
 if(a.day?.date!==date)a.day={date,gross:0,cost:0,bonus:0,count:[0,0,0]};
 return a;
}
function settle(a,s,date=today()){
 if(s.phase!=='done'||s.settled)return;
 s.settled=true;
 a.day=account(a,date).day;
 const d=a.day,litres=Math.ceil(s.fuel),prepaid=Math.min(a.tank,litres),cost=litres-prepaid;
 a.tank-=prepaid;
 const complete=!!s.delivered&&!s.missed;
 const satisfaction=clamp(s.comfort+(s.gear.ac?4:0)+(a.clean?3:0)-s.errors*5-s.missed*12-s.waiting*3,0,100);
 if(a.clean)a.clean--;
 const rep=complete?Math.floor(satisfaction/10):-s.missed;
 const unlock=complete&&!a.open;
 if(complete){a.open=true;a.comfort[s.id]=Math.max(a.comfort[s.id]||0,s.comfort)}
 a.rep=Math.max(0,a.rep+rep);
 let bonus=0;
 [s.delivered,s.exact,s.change].forEach((n,i)=>{
  const [,goal,reward]=goals[i],prev=d.count[i];
  d.count[i]=Math.min(goal,prev+n);
  if(prev<goal&&d.count[i]===goal)bonus+=reward;
 });
 const fleet=complete?(a.fleet.length-1)*25:0;
 d.fleet=(d.fleet||0)+fleet;
 d.gross+=s.revenue;d.cost+=cost;d.bonus+=bonus;
 const tips=s.tips||0;d.tips=(d.tips||0)+tips;
 const net=s.revenue-cost+bonus+fleet+tips;a.cash+=net;
 return {tips,fleet,prepaid,satisfaction,bonus,cost,net,unlock};
}
const shop=[
 ['float','Bozuk para çantası',65,'Her sefere daha çok bozuklukla başla'],
 ['service','Motor bakımı',110,'Tüketim −%14'],['tire','Yağmur lastiği',165,'Islak yol tutuşu +%12'],
 ['tank','Mazot kartı',40,'50 ₺ yakıt kredisi'],['wash','Yıkama',15,'3 sefer +3 memnuniyet'],
 ['seat','Koltuk döşemesi',180,'Darbelerde 1 az konfor kaybı'],['rim','Krom jant',75,'Parlak alaşım'],
 ['audio','Ses sistemi',100,'Radyoda bas güçlendirme'],['ac','Klima',200,'+4 memnuniyet'],
 ['lamp','Uzun far',125,'Gece daha uzun görüş'],['license','Terminal ruhsatı',340,'07 AŞTİ – Kale hattı'],
 ['van','Uzun kasa',650,'Seri kalkış · filo +25 ₺'],['eco','Eko minibüs',900,'Tüketim −%15 · filo +25 ₺']
];
function buy(a,k){
 const item=shop.find(x=>x[0]===k);
 if(!item||a.gear[k]||a.cash<item[2]||k==='wash'&&a.clean||k==='tank'&&a.tank>0)return false;
 a.cash-=item[2];a.day.spent=(a.day.spent||0)+item[2];
 if(k==='tank')a.tank+=50;
 else if(k==='wash')a.clean=3;
 else {a.gear[k]=true;if(k==='van'||k==='eco')a.fleet.push(k==='van'?1:2)}
 return true;
}
function prepare(s,random=Math.random){
 s.manual=s.eventsOn=true;
 s.schedule=lines[s.id].stops.map((a,i)=>!a.board?0:i===0?(s.id===7?2:0):i===1?1:Math.floor(random()*4));
 s.event=s.schedule[0];return s
}
function respond(s){
 if(!s||s.radioDone||s.phase!=='drive'||!s.people.some(p=>p.role===4)||road(s).delta<20)return false;
 s.radioDone=true;s.requests++;s.tips+=5;return true
}
return {dispatch,notes,pickNote,settleFare,breakdown,locate,character,profiles,prepare,respond,pos,shop,buy,plan,fareSeconds,account,settle,goals,curve,pay,grade,lines,create,current,road,step,DT,finishedScore,stars,timing,riders,CAP};
});
