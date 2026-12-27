// Coordinates are column and altitude. Branches are listed from the shared arrival to the individual exits.
// Each lock has a source, a destination (the path it creates) and optionally a second operator.
const rooms=[
 ['İki Kemer','192939','sarnıç'],
 ['Zeytin Değirmeni','214e45','yaprak','30','21 12 03 14','41 52 63 54','F21>52 W63>14','32'],
 ['Yıldızlı Hamam','4e4160','buhar','00','11 22 13 04','11 22 33 44 55','R11>22 W33>04','35'],
 ['Fener Çarşısı','703d32','kor','60','51 42 33 24 15','51 42 53 64','P51>42 B33>53','44'],
 ['Gün Doğumu','814845','martı','10','01 12 23 34','21 32 43 54 65','S21>12 F23>54','03'],
 ['Yel Sırtı','2a5351','rüzgâr','50','41 32 23 14 05','61 52 43 34','W61>32 L23>34','24'],
 ['Tersane','65452e','toz','30','21 12 23 34 45','41 52 63 54','C21>52 W63>34','03'],
 ['Fırtına Burnu','233e5f','yağmur','00','11 22 33 24 15','11 22 33 44 55','R11>22 B24>44 W44>55','42'],
 ['Mavi Oyuk','145268','damla','60','51 42 33 24 15','51 42 33 44 55','P51>42 M33>15','13'],
 ['Cam Boğaz','3b537a','kar','20','11 02 13 24','31 42 53 64 55','F11>42 W53>24 I13 I42','34'],
 ['Mor Damar','49396f','kristal','40','31 22 13 04 15','51 62 53 44 35','M31>53 B13>44','24'],
 ['Tuz Ocağı','715050','toz','00','11 22 33 44 35','11 22 13 04 15','C11>22 W13>44 T04','54'],
 ['Su Terazisi','3d5943','yaprak','30','41 52 43 34 25','21 12 03 14','C41>12 H03>34','63'],
 ['Akrep ile Yelkovan','82522b','dişli','60','51 42 53 44 35','51 42 33 24 15','P51>42 W33>53 T24 T44','64'],
 ['Taşkın','16404e','yağmur','10','21 32 43 54 65','01 12 23 34 45','S01>32 B43>23 T54','03'],
 ['Bakırhane','7c322a','kor','50','41 32 23 14 25','61 52 43 34 45','C41>52 W43>14 L14>45','03'],
 ['Hilal Rasathanesi','302e5e','yıldız','30','21 12 03 14 25','41 52 63 54 45','M21>52 L03>54 A12>03','34'],
 ['Mor Avlu','594571','çiçek','00','11 22 33 24 35','11 22 33 44 55','R11>22 M33>44 B24>44','15'],
 ['Güneş Tutulması','703541','kül','60','51 42 33 24 35','51 42 53 64 55','P51>42 B33>53 W64>24 A24>35','22'],
 ['Son Vapur','633e60','martı','30','21 12 03 14 25','41 52 63 54 45','C21>52 W63>03 B14>54 T12 I41','34']
].map(([name,color,air,start,left,right,locks,extra],i)=>({name,color:'#'+color,air,start,paths:[left?.split(' '),right?.split(' ')],rules:locks?.split(' ').map(x=>({kind:x[0],at:x.slice(1,3),to:x.slice(4)})),extra,index:i}));
const xy=id=>({x:120+160*Number(id[0]),y:604-86*Number(id[1])});
// Where the route folds back, both seals must still be found at the summits.
const home={2:['11','33'],4:['12','43'],6:['12','52'],7:['22','44'],9:['11','53'],11:['33','13'],12:['41','21'],14:['32','12'],16:['21','41'],17:['22','44'],19:['21','41']};
function prepare(i,base){
 let s=base(),room=rooms[i];s.room=room;s.index=i;s.seals=[false,false];s.relic=false;
 if(!i){s.exits=gate.map(x=>({x,y:585,id:1}));return s}
 let keys=[...new Set([room.start,...room.paths.flat(),room.extra])];
 s.tiles=keys.map(id=>{let {x,y}=xy(id),w=id===room.start?214:id===room.extra?77:132;return {id,x:x-w/2,y,w,cx:x,live:true}});
 s.by=Object.fromEntries(s.tiles.map(q=>[q.id,q]));
 for(let a of s.players){a.x=xy(room.start).x+(a.role?27:-27);a.y=604;a.on=room.start;a.safe=[a.x,a.y,a.on]}
 s.peaks=room.paths.map(path=>path.at(-1));
 s.exits=(home[i]||s.peaks).map(id=>({...xy(id),id}));
 s.devices=room.rules.map(r=>{
  let from=s.by[r.at],to=s.by[r.to],kind=r.kind;
  if('FRPWSCLHM'.includes(kind))to.live=false;
  if(kind==='I')from.ice=true;
  if(kind==='T')from.timed=true;
  let other=kind==='M'?s.by[room.paths[1][room.paths[1].includes(r.at)?room.paths[1].indexOf(r.at):0]]:null;
  return {kind,from,to,other,amount:0,travel:0,on:false,box:0,charge:0}
 });
 return s
}
function puzzle(s,cmd,emit){
 const [f,p]=s.players;
 const blowing=cmd[1]?.wind&&!p.windWait;
 if(blowing){p.windWait=.4;emit('ufle');s.wind=.4}
 s.wind=Math.max(0,s.wind-step);
 for(let d of s.devices){
  let {kind:k,from:q,to:v}=d;
  let at=(a,t=q)=>a.on===t.id&&Math.abs(a.x-t.cx)<53;
  const done=cue=>{d.on=true;emit(cue)};
  if(k==='I')continue;
  if(k==='T'){
   q.live=Math.cos(s.time*1.7)>-.35||s.players.some(a=>a.on===q.id);
   continue
  }
  if(k==='A'){
   for(const a of s.players)if(at(a)&&Math.abs(a.x-q.cx)<23&&v.live&&!a.warped){
    a.x=v.cx;a.y=v.y;a.on=v.id;a.vx=0;a.warped=true;emit('tasi')
   }
   continue
  }
  if(k==='B'){
   if(!d.flight&&at(f)) {d.flight=step;emit('gakMerak')}
   if(d.flight)d.flight=Math.min(1,d.flight+step*.71);
   if(d.flight===1&&at(p,v)&&blowing&&!d.drop){d.drop=step;emit('kanat')}
   if(d.drop){d.drop+=step;if(d.drop>=1.1&&!d.on&&s.players.some(a=>at(a,v)))done('muhur')}
   continue
  }
  if(k==='R'||k==='P'){
   let r=+(k==='P');
   d.held=at(s.players[r]);
   if(!d.on&&d.held&&s.players[1-r].on===v.id)done('kapi')
  }else if(!d.on){
   if(k==='M'&&at(p,d.other)&&blowing){d.rotated=true;emit('cark')}
   if((k==='L'||k==='F'||k==='M'&&d.rotated)&&at(f)){
    d.charge+=step;if(d.charge>.42)done('isik')
   }
   if('WSH'.includes(k)&&at(p)&&blowing){
    d.charge+=.5;emit('cark');if(d.charge>=1||k!=='W')done(k==='S'?'yelken':'levha')
   }
   if(k==='C')for(let a of s.players)if(a.on===q.id&&Math.abs(a.x-q.cx-d.box)<38){
    d.box=clamp(d.box+a.vx*step*.78,-43,43);
    if(Math.abs(d.box)>39){done('levha');break}
   }
  }
  d.amount=clamp(d.amount+step*(d.on||d.held?1.8:-3),0,1);
  v.live=d.amount===1;
 }
 for(let a of s.players){
  if(!s.seals[a.role]&&a.on===s.peaks[a.role]){s.seals[a.role]=true;emit('muhur')}
  if(a.on===s.room.extra&&!s.relic){s.relic=true;emit('muhur')}
 }
 if(s.seals.every(Boolean)&&s.devices.every(d=>d.on||'ITA'.includes(d.kind)))s.key=true
 if(s.key&&s.open<1){if(!s.open)emit('kapi');s.open=Math.min(1,s.open+step*1.55)}
}

const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),step=1/120;
const gate=[521,651];
function fresh(i=0){return prepare(i,initial)}
function initial(){
 return {time:0,phase:'play',falls:0,bridge:0,lift:0,latch:false,light:0,flight:0,drop:0,key:false,open:0,finish:0,events:[],wind:0,
  players:[97,163].map((x,role)=>({x,y:585,role,face:1,ground:true,on:0,vx:0,vy:0,coyote:.11,queue:0,squash:0,safe:[x,585,0],entry:0,entering:false,windWait:0})),
  tiles:[[0,585,292],[433,585,332],[290,585,145],[296,490,122],[110,395,130],[264,300,135],[804,490,132],[976,395,224]].map(([x,y,w],id)=>({id,x,y,w,live:id<2||id===4||id===5||id===7}))}
}
function tick(s,cmd){
 if(s.phase==='won'){s.events=[];return}
 s.time+=step;s.events=[];
 const emit=x=>s.events.push(x),[f,p]=s.players;
 if(s.finish){s.finish+=step;s.open=Math.max(0,1-s.finish*1.75);if(s.finish>.78){s.phase='won';emit('kazan')}return}
 if(s.index)puzzle(s,cmd,emit);else{
 const pressed=f.on===0&&Math.abs(f.x-245)<30;
 if(pressed&&!s.held&&!s.latch)emit('levha');
 s.held=pressed;
 s.bridge=clamp(s.bridge+step*(s.latch||pressed?2.25:-2.1),0,1);
 s.tiles[2].w=145*s.bridge;s.tiles[2].live=s.bridge>.05;
 if(s.latch){s.lift=Math.min(1,s.lift+step*1.45);for(let i of [3,6])s.tiles[i].live=s.lift===1}
 }
 for(const a of s.players){
  let i=a.role,b=cmd[i]||{},dir=(b.right?1:0)-(b.left?1:0);
  a.windWait=Math.max(0,a.windWait-step);a.squash*=.95;
  if(a.entering){
   if(!dir&&!b.jump)a.canLeave=true;
   if(a.canLeave&&(dir||b.jump)){a.entering=false;a.entry=0;a.exitLock=true;a.x=s.exits[i].x+(dir||1)*25;emit('in')}
   else{a.x+=(s.exits[i].x-a.x)*.15;a.entry=Math.min(1,a.entry+step*1.65);continue}
  }
  if(Math.abs(a.x-s.exits[i].x)>35)a.exitLock=false;
  if(a.lock){if(!dir||b.jump)a.lock=false;else dir=0}
  if(dir)a.face=dir;
  const speed=i?243:225;
  const traction=s.by?.[a.on]?.ice?7:16;a.vx+=clamp(speed*dir-a.vx,-traction,traction);a.x=clamp(a.x+a.vx*step,22,1178);
  if(b.jump&&!a.was)a.queue=.145;
  a.was=!!b.jump;
  if(a.ground)a.coyote=.11;else a.coyote-=step;
  if(a.coyote>0&&a.queue>0){
   a.vy=i?-537:-516;a.coyote=a.queue=0;a.squash=-.14;emit('zipla')
  }
  a.queue=Math.max(0,a.queue-step);
  let prev=a.y;a.vy+=1050*step;a.y+=a.vy*step;let land=null;
  for(let q of s.tiles)if(q.live&&a.x>=q.x-6&&a.x<=q.x+q.w+6&&prev<=q.y&&a.y>=q.y&&a.vy>=0&&(!land||q.y<land.y))land=q;
  if(land){
   if(!a.ground){emit('in');a.squash=.2}
   a.y=land.y;a.vy=0;a.ground=true;a.on=land.id;
   if(a.on!==2&&!land.timed&&!s.devices?.some(d=>d.to===land&&!d.on))a.safe=[clamp(a.x,land.x+24,land.x+land.w-24),a.y,a.on]
  }else{a.ground=false;a.on=-1}
  if(a.y>653){[a.x,a.y,a.on]=a.safe;a.vx=a.vy=a.queue=0;a.ground=a.lock=true;s.falls++;emit('suya')}
  if(s.open===1&&!a.exitLock&&a.on===s.exits[i].id&&Math.abs(a.x-s.exits[i].x)<20){
   a.entering=true;a.canLeave=false;a.vx=0;emit('muhur')
  }
 }
 if(!s.index){
 if(cmd[1]?.wind&&!p.windWait){
  p.windWait=.4;emit('ufle');s.wind=.4;
  if(!s.latch&&s.held&&s.bridge===1&&p.on===1&&Math.abs(p.x-726)<88){s.latch=true;emit('cark')}
  if(s.flight===1&&!s.drop&&p.on===7&&p.x<1110&&p.face===-1){s.drop=step;emit('kanat')}
 }
 s.wind=Math.max(0,s.wind-step);
 if(s.latch&&!s.flight){
  s.light=clamp(s.light+step*(f.on===5&&f.x>306&&f.face===1?2.2:-3),0,1);
  if(s.light===1){s.flight=step;emit('gakMerak');emit('kanat')}
 }
 if(s.flight)s.flight=Math.min(1,s.flight+step*.6);
 if(s.drop){
  s.drop+=step;
  if(s.drop>=1.1&&!s.key&&s.players.some(a=>a.on===6&&Math.abs(a.x-868)<31)){
   s.key=true;emit('muhur')
  }
 }
 if(s.key&&s.open<1){if(!s.open)emit('kapi');s.open=Math.min(1,s.open+step*1.55)}
 }
 if(s.players.every(a=>a.entry===1))s.finish=step
}
if(typeof module!=='undefined')module.exports={fresh,tick,step,rooms};
