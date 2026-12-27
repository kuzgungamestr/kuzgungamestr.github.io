(()=>{'use strict';
const R=(c,x,y,w,h,fill,r=0)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const E=(c,x,y,rx,ry,fill)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
const poly=(c,a,fill)=>{c.fillStyle=fill;c.beginPath();c.moveTo(...a[0]);a.slice(1).forEach(p=>c.lineTo(...p));c.closePath();c.fill();};
const line=(c,x,y,x2,y2,color,w=2)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();};
function pose(p,t,opt={}){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),red=!!opt.reduced, speed=clamp(Math.abs(p.vx||0)/225,0,1),air=!p.ground,up=air&&(p.vy||0)<-45;
 const walk=p.ground&&!red?speed:0,phase=red?0:(p.x||0)*(p.role===0?.112:.085),cycle= Math.sin(phase),lift=Math.cos(phase);
 const breeze=p.role===1?clamp((p.windWait||0)/.36,0,1):0,blow=breeze>0?Math.sin(Math.PI*Math.pow(breeze,.62))*.75+.25*breeze:0;
 const light=clamp(opt.light||0,0,1),cheer=opt.celebrate&&!red?(.5+.5*Math.sin(t*4+p.role)):0;
 const breath=red?0:Math.sin(t*(p.role===0?2.3:4.1)+p.role*1.8)*(p.role===0?1.3:2.9), blink=red?1:((t+p.role*1.35)%4.6<.13?.13:1);
 const body=red?0:-Math.abs(lift)*2.8*walk+breath*(1-walk),lean=red?0:.17*walk+.20*blow+(air?.09:0);
 const footA=air?(up?11:-10):cycle*14*walk,footB=air?(up?-10:11):-cycle*14*walk;
 return {walk,air,up,blow,light,cheer,body,lean,blink,footA,footB,raiseA:air?(up?9:4):Math.max(0,lift)*7*walk,raiseB:air?(up?5:10):Math.max(0,-lift)*7*walk,
  armA:air?-15:-cycle*10*walk,armB:air?12:cycle*10*walk,scarf:red?0:Math.sin(t*15+p.role)*3*(.3+walk+blow),stretch:red?0:(p.squash||0)};
}
// These are two different creatures, not recolours: a brass lantern and a living northerly gust.
function curve(c,x,y,cx,cy,dx,dy,ex,ey,col,width=3){
 c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.bezierCurveTo(cx,cy,dx,dy,ex,ey);c.stroke();
}
function lantern(c,a,t,opt){
 const f=a.walk,light=a.light,tilt=opt.reduced?0:Math.sin(t*7)*.045*f;
 const foot=(x,step,raise,dark)=>{let xx=x+step*.88,yy=-4-raise;
  line(c,x,-18,x+step*.4,-11-raise*.35,dark?'#6f4146':'#9c513f',8);
  line(c,x+step*.4,-11-raise*.35,xx,yy,'#87483f',7);
  R(c,xx-7,yy-3,17,7,'#643f43',3);R(c,xx-7,yy-3,17,3,'#cb8b55',2);
 };
 foot(-10,a.footA,a.raiseA,true);foot(10,a.footB,a.raiseB,false);
 c.save();c.translate(0,-25+a.body);c.rotate(a.lean*.64+tilt);c.scale(1+a.stretch,1-a.stretch);c.translate(0,25);
 // Carrying loop tilts and rattles; glass is a face, not a human in a hat.
 c.save();c.translate(0,-62);c.rotate(-light*.20+tilt*2.5);c.strokeStyle='#925339';c.lineWidth=6;c.beginPath();c.arc(0,-4,14,Math.PI,0);c.lineTo(14,2);c.stroke();c.strokeStyle='#e5aa63';c.lineWidth=2;c.beginPath();c.arc(0,-4,14,Math.PI,0);c.stroke();c.restore();
 const farx=-24+a.armA*.65,fary=-30+(a.air?-11:0)-a.cheer*12;
 line(c,-17,-42,-21,-35,'#a95541',8);line(c,-21,-35,farx,fary,'#c57b45',7);E(c,farx,fary,5,4.8,'#f6cc85');
 R(c,-22,-61,44,46,'#733d3d',8);R(c,-17,-56,34,35,'#d98a4f',5);
 R(c,-13,-54,26,31,'#ffca68',6);R(c,-10,-51,20,25,'#fff0ad',6);
 // A little dancing flame is visible behind the glass; brightness follows actual light charge.
 const flame=opt.reduced?0:Math.sin(t*9)*2,flameH=5+light*7;
 c.fillStyle='#f2ad4a';c.beginPath();c.moveTo(-7,-28);c.quadraticCurveTo(-11,-33,-2+flame,-35-flameH);c.quadraticCurveTo(3+flame,-31,8,-32);c.quadraticCurveTo(10,-27,0,-26);c.fill();
 R(c,-21,-63,42,8,'#ad5c3c',3);R(c,-16,-64,33,3,'#f1be7a',2);R(c,-23,-21,46,8,'#a75e43',4);R(c,-19,-23,38,3,'#e7a45d',2);
 R(c,-19,-54,4,30,'#713e39',2);R(c,15,-54,4,30,'#713e39',2);
 const blink=Math.max(.6,4*a.blink);E(c,-4,-44,3.3,blink,'#33263b');E(c,7,-44,3.3,blink,'#33263b');if(a.blink>.6){E(c,-5,-45,1,1,'#fff7d0');E(c,6,-45,1,1,'#fff7d0')}
 line(c,-6,-49,-2,-50,'#9d5439',1.5);line(c,5,-50,9,-49,'#9d5439',1.5);
 if(a.air&& !a.up){E(c,2,-35,3.5,3.5,'#78423c')}else if(a.cheer>.12){E(c,2,-35,5,3.8,'#78423c');E(c,2,-33,2.6,1.2,'#ef8b71')}else curve(c,-2,-36,0,-34,3,-34,6,-36,'#78423c',2);
 const hx=22+a.armB*.65+light*9,hy=-31-light*12-(a.air?9:0)-a.cheer*18;
 line(c,17,-40,hx-3,hy+4,'#c57b45',8);E(c,hx,hy,5.6,5,'#f6cc85');
 c.restore();
}
function gust(c,a,t,opt){
 const b=a.blow,fl=opt.reduced?0:Math.sin(t*9)*3.0,tail=a.scarf, rise=a.air?0:4+Math.abs(a.body)*1.6;
 c.save();c.translate(0,-rise+a.body);c.rotate(a.lean*.8);c.scale(1+a.stretch,1-a.stretch);
 // Tapered swirl-shaped body, with a separate trailing curl and waving head crest.
 c.fillStyle='#305e89';c.beginPath();c.moveTo(-14,-56);c.bezierCurveTo(-34,-45,-27,-21,-9,-13);c.bezierCurveTo(4,-6,14,-12,8,-4);c.bezierCurveTo(20,-7,24,-17,16,-24);c.bezierCurveTo(33,-30,34,-49,21,-59);c.bezierCurveTo(16,-78,-3,-80,-14,-56);c.fill();
 c.fillStyle='#68c9d3';c.beginPath();c.moveTo(-11,-55);c.bezierCurveTo(-28,-47,-22,-27,-6,-20);c.bezierCurveTo(9,-15,15,-19,10,-11);c.bezierCurveTo(22,-14,18,-27,10,-26);c.bezierCurveTo(29,-29,28,-44,19,-56);c.bezierCurveTo(14,-69,-5,-70,-11,-55);c.fill();
 c.fillStyle='#b7eee9';c.beginPath();c.moveTo(-17,-50);c.bezierCurveTo(-29,-56,-23,-70,-10,-71);c.bezierCurveTo(-6,-80+fl,7,-83+fl,17,-71);c.bezierCurveTo(28,-76+fl,36,-65+fl,25,-60);c.bezierCurveTo(33,-47,20,-36,5,-37);c.bezierCurveTo(-12,-37,-21,-41,-17,-50);c.fill();
 // Side wisps move independently; read as wind even in silhouette.
 const ar=-25-a.walk*4-b*8, ay=-35+a.armA*.4+tail;
 curve(c,-13,-43,-22,-42,ar-10,ay-7,ar,ay,'#ade5e1',6);
 curve(c,ar,ay,ar-6,ay+6,ar-12,ay+2,ar-10,ay-2,'#67b9cc',3);
 const bx=23+b*8+a.armB*.55,by=-38-b*10-a.cheer*17;
 curve(c,17,-45,23,-47,bx-4,by+5,bx,by,'#b7eee9',7);E(c,bx,by,4.3,4.0,'#ddf6eb');
 // White eye shapes against a deep blue pupil; blush and mouth visibly puff on blow.
 E(c,-3,-59,6,7,'#f2fff0');E(c,11,-59,6,7,'#f2fff0');
 if(a.blink>.3){E(c,-1,-59,3.1,4.5*a.blink,'#18354b');E(c,13,-59,3.1,4.5*a.blink,'#18354b');E(c,0,-60,1,1,'#fff')}else{line(c,-7,-59,2,-59,'#295472',2);line(c,7,-59,16,-59,'#295472',2)}
 if(b>.12){E(c,20,-50,6,4.5,'#85d1d6');E(c,18,-49,3.5,3.8,'#235472')}
 else if(a.cheer>.18){c.fillStyle='#235472';c.beginPath();c.moveTo(3,-51);c.quadraticCurveTo(9,-48,16,-51);c.quadraticCurveTo(14,-40,9,-42);c.quadraticCurveTo(4,-42,3,-51);c.fill();E(c,9,-44,3,1.5,'#abe7e5')}
 else curve(c,4,-48,6,-45,10,-45,14,-48,'#235472',2.4);
 // The lower spirals travel around the body, never affect position or collisions.
 const p=opt.reduced?0:Math.sin(t*7+a.walk*3)*4;
 curve(c,-13,-31,-2,-25,13,-33,16,-35,'#d3f5ec',3.5);
 curve(c,-12,-23,-6+p,-18,7,-22,10,-24,'#b4efea',2.8);
 curve(c,-4,-13,13,-10,16,-17,8,-18,'#7ed4da',2.5);
 c.restore();
}
function person(c,p,t,active,opt={}){
 const x=p.x,y=p.y,flip=p.face<0?-1:1,sc=p.scale||1,a=pose(p,t,opt),f=p.role===0;
 c.save();c.translate(x,y);c.scale(flip*sc,sc);
 E(c,0,2,f?25:17,f?4.5:3.5,'#1a2645');
 if(!opt.reduced&&p.ground&&a.stretch>.035){const power=Math.min(1,a.stretch/.18);c.globalAlpha=power*.7;for(let i=0;i<4;i++){const k=(i%2?1:-1)*(18+(1-power)*17+Math.floor(i/2)*9);E(c,k,-3-(1-power)*5,3+power*2,2,'#b9c9bb')}c.globalAlpha=1;}
 if(f)lantern(c,a,t,opt);else gust(c,a,t,opt);
 c.restore();if(active){line(c,x-19,y-91,x+19,y-91,'#fff3c4',3);poly(c,[[x-5,y-86],[x+5,y-86],[x,y-79]],'#fff3c4')}
}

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

const C=document.querySelector('canvas'),g=C.getContext('2d'),tau=Math.PI*2;
const gold='#ffd676',mint='#92f4eb',ink='#10172e',white='#fff0c1';
let c=g,seed=427;
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
const rect=(...a)=>R(c,...a),oval=(...a)=>E(c,...a),stroke=(...a)=>line(c,...a),shape=(...a)=>poly(c,...a);
function grad(y,h,...cols){let d=c.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>d.addColorStop(i/(cols.length-1),v));return d}
function glow(x,y,r,col){let d=c.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,d)}
function archPath(x,y,r,b){c.beginPath();c.moveTo(x-r,b);c.arc(x,y,r,Math.PI,tau);c.lineTo(x+r,b);c.closePath()}
function arch(x,y,r,b,col){archPath(x,y,r,b);c.fillStyle=col;c.fill()}
function voussoirs(x,y,r,w,n,colors){
 for(let j=0;j<n;j++){
  let a=Math.PI+j*Math.PI/n+.005,b=a+Math.PI/n-.01;
  c.beginPath();c.arc(x,y,r+w+(j===n>>1?6:0),a,b);c.arc(x,y,r,b,a,true);c.closePath();c.fillStyle=colors[j%colors.length];c.fill()
 }
}
function diamond(x,y,w,h,col){shape([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],col)}
function ivy(x,y,h,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale);let u=0;
 for(let i=0;i<h;i+=9){
  const v=Math.sin(i/19)*4;stroke(u,i,v,i+10,'#24605b',2);u=v;
  const dir=rand()>.5?1:-1,w=(7+rand()*11)*(1-i/(h*1.35));
  shape([[u,i],[u+dir*w,i+3],[u+dir*w*.7,i+w],[u,i+w*.65]],['#225852','#347969','#417e68','#2a6961'][Math.floor(4*rand())])
 }
 c.restore()
}
function lamp(x,y,l){
 stroke(x,y-l,x,y-12,'#392937',3);glow(x,y,68,'#ff914a52');glow(x,y,29,'#ffc451aa');
 rect(x-9,y-14,18,27,'#51313a',5);rect(x-6,y-11,12,20,'#ffae48',4);rect(x-3,y-8,6,15,'#fff2ae',3);
 shape([[x-14,y-11],[x,y-22],[x+14,y-11]],'#c88852');diamond(x,y+14,5,6,'#be7950')
}
function column(x,y,w,b){
 rect(x-w/2,y,w,b-y,'#152638');rect(x-w/2+6,y,w*.58,b-y,'#233c4c');
 for(let j=y;j<b;j+=64){rect(x-w/2,j,w,3,'#0d2032');rect(x-w/2+3,j+3,w*.6,2,'#3a5661')}
 for(let [d,h,dy] of [[26,14,0],[14,8,15],[8,7,24],[20,22,b-y-22]]){rect(x-(w+d)/2,y+dy,w+d,h,'#32495a',2);rect(x-(w+d)/2,y+dy,w+d,3,'#496373')}
}
function pier(x,y,w,h){
 rect(x,y,w,h,'#122036');
 for(let j=0;j<h-20;j+=30)for(let a=0;a<w;){
  const wid=Math.min(w-a,45+((a+j)%29));rect(x+a+1,y+j+1,wid-2,27,j%60?'#26384a':'#2c4153',3);a+=wid
 }
}
function ledge(p,style=0){
 const {x,y,w}=p;
 if(style===1){
  for(let a=x+13;a<x+w;a+=w-26){stroke(a,y,a,y-175,ink,5);for(let k=0;k<165;k+=13)rect(a-2,y-k-6,4,8,'#97674d',2)}
  rect(x+5,y+9,w-10,17,'#442935',4);rect(x,y,w,13,'#bb6940',4);
  for(let a=x+5;a<x+w-8;a+=24){rect(a,y+2,18,7,'#dc985d',2)}
  for(let a of [x+7,x+w-19])rect(a,y,12,23,'#956345',3)
 }else{
  rect(x+6,y+11,w-12,27,'#172338',5);rect(x,y,w,22,'#375567',5);
  for(let i=0,n=Math.ceil(w/51);i<n;i++){
   let a=x+i*w/n,b=w/n-2;
   rect(a,y,b,17,i%3?'#699493':'#7a9996',3);rect(a+2,y,b-4,5,'#c2d5ae',2);
   rect(a+2,y+18,b-2,8,'#30485a',2);
   if(i%3===1)diamond(a+b*.5,y+21,4,4,'#da9955')
  }
  for(let i=0;i<4;i++)ivy(x+15+(w-30)*(i/4),y+22,18+rand()*35,.8)
 }
}
function rune(x,y,r,on=true){
 const col=on?(r?mint:gold):'#8a939d';
 if(r){diamond(x,y,12,15,col);diamond(x,y,6,8,ink)}
 else{oval(x,y,12,12,col);oval(x,y,6,6,ink)}
}
function door(x,y,i,a){
 const color=i?mint:gold;
 arch(x,y-79,60,y,ink);arch(x,y-79,51,y,'#775748');arch(x,y-79,42,y,'#102038');
 voussoirs(x,y-79,44,14,11,['#a67750','#997055','#805348']);
 c.save();archPath(x,y-79,42,y);c.clip();
 if(a){rect(x-43,y-128,86,130,grad(y-120,120,'#302545',color,white));for(let j=0;j<4;j++)rect(x-43,y-j*6-5,86,3,'#ffffff70')}
 for(let sign of [-1,1]){
  let u=x+sign*(21+44*a);
  rect(u-21,y-124,42,126,'#402438');
  for(let j=0;j<3;j++)rect(u-19+j*13,y-124,11,130,j===0?'#773c37':'#854b3b');
  for(let h of [25,81]){rect(u-20,y-h,40,7,'#301f2c');for(let q of [-12,12])oval(u+q,y-h+3,2,2,'#f7b864')}
  oval(u-sign*11,y-49,6,6,'#ce8a4d')
 }
 c.restore();
 for(let d of [-1,1]){rect(x+51*d-8,y-81,16,81,'#644849');rect(x+51*d-10,y-83,20,8,'#c18a59',2)}
 diamond(x,y-135,23,26,ink);rune(x,y-135,i);
 if(a)glow(x,y-33,78,color+'55')
}
function gear(x,y,r,a){
 c.save();c.translate(x,y);c.rotate(a);
 for(let k=0;k<12;k++){c.rotate(tau/12);rect(-r*.12,-r*1.1,r*.24,r*.28,'#9e5940',3)}
 for(const [s,col] of [[1,'#d08b48'],[.88,'#693842'],[.73,'#142238']])oval(0,0,r*s,r*s,col);
 for(let k=0;k<8;k++){c.rotate(tau/8);rect(-4,0,8,r*.83,'#c4834b')}
 oval(0,0,r*.33,r*.33,'#874b39');oval(0,0,r*.18,r*.18,gold);c.restore()
}
const backdrop=new Image();
const worlds=['world0.webp','world1.webp','world2.webp','world3.webp','world4.webp'];function loadArt(i){backdrop.src=worlds[i>>2]}
function sky(s,t){
 let i=s.index,w=backdrop.naturalWidth/2,h=backdrop.naturalHeight/2;
 if(w)c.drawImage(backdrop,(i%2)*w+5,((i>>1)%2)*h+5,w-10,h-10,-215,-69,1630,812);
 rect(-215,-69,1630,812,grad(0,670,'#0811290a','#0b102531','#05082080'));
 let rain=[7,14,8].includes(i),up=[2,3,15,18].includes(i);
 for(let j=0;j<(rain?110:40);j++){
 let x=((rand()*1600+t*(i===5?100:12))%1600)-200,y=((rand()*760+t*(rain?366:31))%760);
 if(up)y=720-y;
 if(rain)stroke(x,y,x-5,y+20,'#ccecff69',1.5);
 else if([1,5,12,17].includes(i)){c.save();c.translate(x,y);c.rotate(t+j);oval(0,0,6,2,i===17?'#ffbfebcc':'#d2d86eba');c.restore()}
 else oval(x+Math.sin(t+j)*14,y,1+rand()*2,2,up?'#ffce83ae':'#fff9dc92')
 }
}
function goal(s){
 const at=(q,r,h)=>[q.cx,q.y-41,r,h];
 for(let d of s.devices){
  if(d.on)continue;
  let {kind:k,from:q,to:v}=d;
  if('RP'.includes(k)){let r=+(k==='P');return d.held?at(v,1-r,'Arkadaşını parlayan geçide çıkar.'):at(q,r,(r?'Poyraz':'Fener')+' levhada beklesin.')}
  if(k==='M'&&!d.rotated)return at(d.other,1,'Poyraz aynayı üfleyerek çevirsin.');
  if('FLM'.includes(k))return at(q,0,'Fener ışık halkasında beklesin.');
  if('WSH'.includes(k))return at(q,1,k==='W'?'Poyraz çarkın üstünde iki kez üflesin.':'Poyraz yelkene üflesin.');
  if(k==='C')return at(q,0,'Sandığı kenardaki mandala doğru it.');
  if(k==='B')return d.flight?at(v,1,d.drop?'Anahtarı yakala.':'Kuzgo konunca altından üfle.'):at(q,0,'Fener Kuzgo’nun saklandığı dala çıksın.')
 }
 let r=s.seals.findIndex(v=>!v);
 if(r>=0)return at(s.by[s.peaks[r]],r,(r?'Poyraz baklava':'Fener halka')+' mührünü alsın.');
 r=s.players[active].entering?1-active:active;
 return at(s.by[s.exits[r].id],r,'Kendi simgenin olduğu kapıya gir.')
}
function shelf(q,i){
 let {x,y,w,cx}=q,wood=[1,3,4,5,6,7,11,12].includes(i),gem=[8,9,10].includes(i),metal=i>=13&&i<=15;
 let edge=q.ice?'#c0fbff':q.timed?'#ffa473':gem?i===10?'#e8bcff':'#89e4f6':wood?'#ffc97c':metal?'#ffbb63':'#f2d9aa';
 if(!q.live){
 let d=s.devices.find(a=>a.to===q&&a.amount>0);
 if(d){let u=w*d.amount;rect(cx-u/2,y+14*(1-d.amount),u,15,edge,4)}
 rect(x,y,w,16,'#120f27a6',5);c.save();c.setLineDash([9,7]);stroke(x,y,x+w,y,'#ffefbb98',4);c.restore();return}
 let n=Math.ceil(w/32),u=w/n;
 shape([[x-2,y-2],[x+w+2,y-2],[x+w,y+19],[cx+20,y+29],[cx-32,y+29],[x,y+18]],'#171427');
 for(let j=0;j<n;j++){
 let a=x+j*u,b=y+13+rand()*8;
 shape([[a,y],[a+u-1,y],[a+u-3,b],[a+6,b+(gem?rand()*22:4)],[a+1,b-3]],grad(y,21,edge,wood?'#925033':metal?'#883c2a':gem?'#3b628e':'#71605e','#291f36'));
 if(wood||metal)oval(a+6,y+9,2,2,ink);
 if(gem)shape([[a,y],[a+u,y+5],[a+7,b]],'#ffffff33');
 }
 stroke(x+1,y,x+w-1,y,edge,4);
 if([1,5,12,17].includes(i))ivy(x+11,y+10,23+rand()*36,.65);
 if(q.timed)gear(cx,y+17,13,s.time*1.7);
}
function foundation(q,i){
 let x=q.cx,y=q.y+7,h=665-y;
 c.save();c.globalAlpha=.89;
 if([4,5,6,7,11,12,19].includes(i)){
  for(let d of [-1,1]){
   let a=x+d*45;
   rect(a-10,y,20,h,'#281b28');rect(a-6,y,9,h,'#573235');
   for(let j=y+20;j<640;j+=95){
    stroke(a,j,x-d*45,j+79,'#311f26',12);stroke(a,j,x-d*45,j+79,'#724133',5);
    rect(a-12,j-5,24,11,'#886049',2);oval(a,j,3,3,ink)
   }
  }
 }else if(i>=8&&i<11){
  for(let j=-2;j<=2;j++){
   let a=x+j*23,b=y+h*(.63+rand()*.45);
   shape([[a-14,y],[a+14,y],[a+18,b-44],[a+5,b],[a-15,b-51]],i===10?'#3d274a':'#153349');
   shape([[a-13,y],[a-2,y],[a+6,b],[a-10,b-46]],i===10?'#794779':'#23526a')
  }
 }else{
  let col=i>11?'#40293b':'#203146';
  rect(x-44,y,88,h,col);rect(x-32,y,64,h,'#100f22');
  for(let d of [-1,1]){
   rect(x+d*36-4,y,8,h,'#99776a55');
   for(let j=y+53;j<640;j+=86)rect(x+d*39-10,j,20,9,'#705465',2)
  }
  for(let j=y+50;j<638;j+=86)diamond(x,j,13,21,col);
  for(let j=0;j<3;j++)rect(x-58+4*j,y+j*10,116-j*8,8,'#68515a',2)
 }
 c.restore()
}
function adventure(s,t){
 for(let q of s.tiles)if(q.live&&(q.id===s.room.start||s.exits.some(d=>d.id===q.id)))foundation(q,s.index);
 const i=s.index;
 for(let d of s.devices)if(d.to&&!d.on&&d.kind!=='B'){
  let a=d.from,b=d.to;
  c.save();c.setLineDash([4,8]);stroke(a.cx,a.y+16,b.cx,b.y+14,'#ffdf927e',3);c.restore()
 }
 for(let q of s.tiles)if(q.live){
  for(let a of [-1,1]){
   let x=q.cx+a*(q.w/2-15);
   stroke(x,q.y+11,q.cx,q.y+42,ink,9);stroke(x,q.y+11,q.cx,q.y+40,'#885741',4);
   if([3,4,6,7,11,13,14,19].includes(i)&&q.y<370){stroke(x,q.y,x,-80,'#221b2dcc',4);stroke(x+1,q.y,x+1,-80,'#dcaa6a96',1.5)}
  }
 }
 for(let [r,d] of s.exits.entries()){
  c.save();if(!s.by[d.id].live)c.globalAlpha=.52;
  door(d.x,d.y,r,s.open);c.restore()
 }
 for(let q of s.tiles)shelf(q,i);
 for(let d of s.devices){
 let {from:q,to:v,kind:k}=d,x=q.cx,y=q.y;
 if(d.on&&k!=='C'){oval(x,y+11,6,6,mint);continue}
 if('FRPLM'.includes(k)){
  rect(x-35,y-6,70,8,d.held?mint:gold,3);rune(x,y-23,+(k==='P'));
  if(k==='M'){let a=d.other;diamond(a.cx+32,a.y-35,16,24,d.rotated?gold:mint);if(d.rotated)stroke(x,y-31,a.cx+32,a.y-35,gold,3)}
 }
 if(k==='C'){let u=x+d.box;rect(u-21,y-42,42,42,ink,3);rect(u-18,y-39,36,36,'#aa6435');for(let z of [-1,1])stroke(u+z*16,y-36,u-z*16,y-6,gold,5);for(let z of [-1,1])rect(x+z*58-4,y-12,8,12,gold)}
 if('WSH'.includes(k)){
  gear(x,y-24,25,d.charge*5+d.amount*4+s.wind*2);rune(x,y-24,1);
  if(k!=='W'){stroke(x,y-40,x,y-97,ink,5);shape([[x,y-97],[x+38,y-57],[x,y-51]],mint)}
 }
 if(k==='A')for(let a of [q,v]){glow(a.cx,a.y-22,40,'#e7afffbb');for(let j=0;j<6;j++)diamond(a.cx+Math.cos(t+j)*22,a.y-28+Math.sin(t+j)*25,3,6,'#ffcfff')}
 if(k==='B'){
  let f=d.flight||0,u=d.drop||0,bx=x+(v.cx-x)*f,by=y-78+(v.y-y)*f-85*Math.sin(Math.PI*f);
  if(u<1)Kuzgo.ciz(c,bx+u*190,by-u*210,78,t*(f>0&&f<1||u?1:.1),{yon:x<v.cx?1:-1,kanat:8});
  let a=by+13+44*Math.min(1,u*u);glow(bx-20,a,29,'#ffd354aa');oval(bx-20,a,9,9,gold);oval(bx-20,a,4,4,ink);rect(bx-22,a+6,5,16,gold);rect(bx-22,a+17,10,5,gold)
 }
 }
 for(let r of [0,1])if(!s.seals[r]){let q=s.by[s.peaks[r]],y=q.y-52+4*Math.sin(t*3);glow(q.cx,y,55,r?'#32ffefae':'#ffb429bb');oval(q.cx,y,20,20,ink);rune(q.cx,y,r)}
 if(!s.relic){let a=s.by[s.room.extra];glow(a.cx,a.y-31,42,'#ffa3e4aa');diamond(a.cx,a.y-32,13,21,'#ff81cf');diamond(a.cx,a.y-36,6,11,white)}
}

function focus(s){if(s.index)return goal(s);
 const [f,p]=s.players;
 if(!s.latch)return s.held?[726,535,1]:[245,570,0];
 if(!s.flight)return [370,243,0];
 if(!s.drop)return [1024,356,1];
 if(!s.key)return [868,461,1];
 let i=f.entering?1:p.entering?0:active;
 return [gate[i],528,i]
}
function leaves(x,y,h){
 for(let k=0;k<10;k++){
  let u=(rand()-.5)*h*1.6,v=(.3+rand()*.68)*h;
  shape([[x,y],[x+u*.28-4,y-v*.5],[x+u,y-v],[x+u*.5+5,y-v*.55],[x+4,y]],['#17565b','#246964','#348175','#4a9074'][k%4])
 }
}
function paint(s,t){
 seed=821;sky(s,t);if(s.index)adventure(s,t);else{
 for(let i=0;i<28;i++){
  let x=422+rand()*345,y=(t*80+i*21)%380+305;
  stroke(x,y,x,y+rand()*18,'#83ece535',1.8)
 }
 // The gatehouse is built into the cistern's central buttress.
 pier(442,455,284,198);arch(586,482,144,587,'#162437');
 c.save();archPath(586,482,133,587);c.clip();pier(442,332,288,213);c.restore();
 for(let x of [472,700])leaves(x,397,42);
 diamond(586,390,38,36,'#172336');diamond(586,390,31,29,'#9b7250');diamond(586,390,27,25,ink);
 if(s.key){glow(586,390,50,'#ffcd6380');diamond(586,390,9,16,gold)}
 else{oval(586,384,7,7,'#b58551');rect(583,388,6,14,'#b58551',2)}
 voussoirs(586,482,133,18,17,['#324a59','#476071','#394d62']);
 for(let i=0;i<2;i++){
  const x=gate[i],p=s.players[i];
  door(x,585,i,s.open);
  if(p.entry===1&&s.finish===0){oval(x,488,17,17,ink);rune(x,488,i)}
  if(s.open&&!reduce)for(let n=0;n<11;n++){
   let v=(t*.64+n*.183)%1;diamond(x+Math.sin(n*42+t)*34,581-v*94,2.4,3.8,white)
  }
 }
 for(let i=0;i<2;i++)ivy(462+i*244,404,57);
 const q=s.tiles;
 for(let i of [0,1,4,5,7]){
  const a=q[i];if(i<2) pier(a.x+9,a.y+20,a.w-16,100);
  else{
   let left=i===4?0:i===5?0:1;
   let ax=left?a.x+116:a.x+15;
   const base=i===4?129:i===5?277:1119;
   stroke(ax,a.y+9,base,a.y+82,'#192136',24);
   stroke(ax,a.y+9,base,a.y+82,'#704a3e',12);
   stroke(base,a.y+79,base,a.y+85,'#cb9364',14);
   leaves(i===7?1155:a.x+16,a.y,35);
   
   
   if(i===5)column(277,310,40,590);
   if(i===4)column(129,405,43,590);
   if(i===7)column(1119,410,57,646)
  }
  ledge(a)
 }
 leaves(24,585,51);leaves(67,585,24);leaves(455,585,27);leaves(747,585,28);
 if(q[2].live){let w=q[2].w;rect(290,585,w,16,'#5d3a3a',3);for(let i=0;i<w-3;i+=14)rect(290+i,585,Math.min(12,w-i),9,'#e1a460',2)}
 for(let j of [3,6]){
  let a=q[j];if(s.lift){c.save();c.globalAlpha=s.lift;ledge({...a,y:490+(1-s.lift)*180},1);c.restore()}
  gear(a.x+13,318,13,s.lift*5);gear(a.x+a.w-13,318,13,s.lift*5)
 }
 for(let i of [0,1]){
  let x=i?1012:368,y=i?395:300,col=i?mint:gold;
  rect(x-8,y-53,16,53,'#644348');rect(x-18,y-12,36,12,'#c1874a',3);
  const lit=i?s.drop:s.flight;
  glow(x,y-57,lit?66:42,col+(lit?'aa':'45'));
  oval(x,y-57,23,23,'#946045');oval(x,y-57,19,19,ink);rune(x,y-57,i);
  if(lit)oval(x,y-57,5,5,white)
 }
 const press=s.held||s.latch;
 rect(215,press?579:570,60,press?7:16,'#8d5636',4);rect(215,press?579:570,60,5,gold,3);
 if(!press)rune(245,551,0);
 gear(727,548,32,(s.latch?4.5:0)+s.lift*3+s.bridge*1.45);
 if(!s.latch)rune(727,548,1);
 if(s.light){if(s.flight<1)stroke(368,243,503,226,gold,3);glow(368,243,70,'#ffce6580')}
 // Brackets mark both perches, even after the crow has fled.
 for(let [x,y] of [[503,258],[887,344]]){
  for(let dx of [-24,50]){stroke(x+dx,y,x+dx,-55,'#2d2937',4);stroke(x+dx-1,y,x+dx-1,-55,'#936643',1.2)}
  stroke(x-30,y,x+58,y,'#9e623e',12);stroke(x-32,y-4,x+57,y-4,'#e9ad66',4)
 }
 const a=s.flight*s.flight*(3-2*s.flight),u=Math.min(1,s.drop*.66);
 let bx=503+384*a+400*u,by=226+86*a-Math.sin(a*Math.PI)*132-u*205;
 if(!s.flight){
   const theft=reduce?1:clamp(s.time/1.25,0,1);
   bx=586-83*theft;by=375-149*theft-Math.sin(theft*Math.PI)*54;
   if(theft===1){bx+=Math.sin(t*1.8)*3;by-=Math.abs(Math.sin(t*2.3))*5}
 }
 if(u<1)Kuzgo.ciz(c,bx,by,84,(s.flight&&s.flight<1||s.drop||s.time<1.25)?t:t*.085,{yon:s.drop||s.flight<1&&s.flight?1:-1,kanat:8});
 if(!s.key){
  let d=Math.min(1,s.drop/.8),x=s.drop?868:bx+(a>0&&a<1?21:-20),y=s.drop?326+125*d*d-(d===1?Math.sin(Math.min(1,(s.drop-.8)/.29)*Math.PI)*13:0):by+14;
  glow(x,y,32,'#ffce5788');oval(x,y,10,10,gold);oval(x,y,5,5,'#643d3d');rect(x-3,y+5,6,25,gold,2);rect(x,y+23,11,6,gold)
 }
 }if(s.wind){let p=s.players[1];for(let i=0;i<4;i++){
  let x=p.x+p.face*(22+i*21+(.4-s.wind)*160),y=p.y-43+i*6;
  curve(c,x,y,x+12*p.face,y-10,x+21*p.face,y+6,x+40*p.face,y,mint,3)
 }}
 for(let p of s.players){
  if(p.entry>=1)continue;
  c.save();c.globalAlpha=1-p.entry*p.entry;
  let x=p.x;if(s.players[0].on===s.players[1].on&&Math.abs(s.players[0].x-s.players[1].x)<42)x+=(p.role?1:-1)*(42-Math.abs(s.players[0].x-s.players[1].x))*.5;
  if(!p.role)glow(x,p.y-37,67,'#ffb74445');
  person(c,{...p,x,y:p.y-p.entry*19,scale:1.08-.62*p.entry},t,mode==='solo'&&active===p.role&&!p.entering,{light:s.light,reduced:reduce});c.restore()
 }
 const [x,y,r]=focus(s);
 if(!s.finish&&!s.players[r].entering&&!(s.held&&!s.latch&&mode==='solo'&&active===0)){
  let h=y-39+Math.sin(t*4)*4;
  shape([[x-9,h-8],[x,h+3],[x+9,h-8]],r?mint:gold)
 }
 // Deep water and broken reflected highlights
 rect(-250,646,1700,210,s.index?grad(646,110,s.room.color,'#10182f'):grad(646,120,'#237283','#133554','#10182f'));
 for(let i=0;i<154;i++){
  let x=rand()*1530-150,y=646+rand()*80;
  rect(x+Math.sin(t*1.7+i)*9,y,rand()*40+3,2,(Math.abs(x-600)<126&&s.key)?'#eace8190':'#fff4db42',1)
 }
 for(let j=0;j<60;j++){let x=j*23-69;stroke(x,646+Math.sin(t*2+j)*2,x+24,646+Math.sin(t*2+j+1)*2,'#dfedf1a1',2)}
}

const $=id=>document.getElementById(id),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const params=new URLSearchParams(location.search),bookKey='kuzgun-sarnic-v11';
if(location.protocol!=='file:'&&/^#rota[3459]=/.test(location.hash))location.replace('../aday/'+location.hash);
const par=[32,32,48,45,46,36,52,58,40,48,45,51,50,42,62,39,50,58,42,75];
let level=clamp(parseInt(params.get('oda'),10)||1,1,20)-1,book={};
try{let b=JSON.parse(localStorage.getItem(bookKey));if(b&&typeof b==='object'&&!Array.isArray(b))book=b}catch{}
const idFor=i=>mode+'-'+i;
function refresh(){
 loadArt(level);$('rooms').textContent=(level+1)+' · '+s.room.name+' ▾';C.setAttribute('aria-label',s.room.name);
 if(location.protocol!=='file:'){let u=new URL(location.href);u.searchParams.set('oda',level+1);u.searchParams.set('mod',mode);history.replaceState(null,'',u)}
}
function result(){
 let id=idFor(level),past=book[id],time=Math.round(s.time*100),limit=par[level];
 let stars=1+Number(!s.falls)+Number(time<=limit*100);
 book[id]={best:Math.min(past?.best||Infinity,time),stars:Math.max(stars,past?.stars||0),relic:s.relic||past?.relic||false};
 let err='';try{localStorage.setItem(bookKey,JSON.stringify(book))}catch{err=' · Geçici kayıt'}
 return '★'.repeat(stars)+'☆'.repeat(3-stars)+'　'+(time/100).toFixed(2)+' sn · '+s.falls+' düşüş'+(s.relic?' · Tılsım bulundu':'')+'\n'+(past?.best?'Önceki rekor '+past.best/100+' sn'+(past.best>time?' · Yeni rekor!':''):'İlk zafer')+err
}
function atlas(){
 if(!paused)pause();$('menu').close();let grid=$('grid');grid.replaceChildren();
 let count=0,relics=0;
 rooms.forEach((q,i)=>{
  if(!(i%4)){let h=document.createElement('h3');h.textContent=['Kadim Sarnıç','Rüzgârlı İskele','Kristal Mağarası','Saatli Su Değirmeni','Gece Harabeleri'][i>>2];grid.append(h)}
  let b=document.createElement('button'),v=book[idFor(i)];
  b.style.backgroundImage='linear-gradient(90deg,#0a1024e8,#11193144),url("'+worlds[i>>2]+'")';b.style.backgroundPosition=(i%2?'right':'left')+' '+((i>>1)%2?'bottom':'top');
  if(v?.best)count++;if(v?.relic)relics++;
  b.textContent=(i+1)+' · '+q.name+'\n'+(v?.best?'★'.repeat(clamp(v.stars|0,0,3))+'  '+v.best/100+' sn'+(i?v.relic?'  ◆ 100%':'  ◇ 50%':''):'Keşfet');
  b.onclick=()=>{level=i;$('map').close();play(true)};grid.append(b)
 });
 $('total').textContent=count+'/20 oda · '+relics+'/19 tılsım';$('map').showModal();$('map').scrollTop=0
}
$('rooms').onclick=$('list').onclick=atlas;
$('back').onclick=()=>{$('map').close();$('menu').showModal()};
$('map').oncancel=e=>{e.preventDefault();$('back').click()};
$('daily').onclick=()=>{level=Math.floor(Date.now()/86400000)%20;$('map').close();play(true)};
$('share').onclick=async()=>{
 let u=new URL(location.href);u.searchParams.set('mod',mode);u.searchParams.set('oda',level+1);
 let str=s.room.name+' · '+(mode==='duo'?'İki kişi':'Tek kişi')+' · '+book[idFor(level)].best/100+' sn'+(u.protocol==='file:'?' · Oda '+(level+1):' '+u.href);
 try{if(navigator.share)await navigator.share({text:str});else{await navigator.clipboard.writeText(str);$('share').textContent='Kopyalandı'}}catch(e){if(e.name!=='AbortError')$('info').textContent+='\n'+str}
};
let s=fresh(level),mode=params.get('mod')==='duo'?'duo':'solo',active=0,cam=null,paused=false,last=0,acc=0,started=false,notice=0;
const held=new Map(),pulses=new Map();
let overview=false;
function look(v){
 overview=v;cam=null;$('overview').setAttribute('aria-pressed',String(v));
 $('overview').setAttribute('aria-label',v?'Karakteri izle':'Tüm odayı göster');
 if(v)message('Odayı incele. Hareket edince yaklaşırsın.')
 else $('hint').hidden=true
}
$('overview').onclick=()=>{clearInput();look(!overview)};
function clearInput(){held.clear();pulses.clear();for(let b of document.querySelectorAll('.down'))b.classList.remove('down');for(let p of s.players)p.queue=0}
function swap(){
 if(mode!=='solo'||paused)return;
 clearInput();active=1-active;cam=null;updatePad();Ses.cal('dokun')
}
function message(str){$('hint').hidden=false;$('hint').textContent=str;notice=performance.now()+3300}
function updatePad(){
 const control=(a,label,r)=>'<button data-a="'+a+'" data-r="'+r+'" aria-label="'+(r?'Poyraz ':'Fener ')+({left:'sol',right:'sağ',jump:'zıpla',wind:'üfle'}[a])+'">'+label+'</button>';
 const arrows=r=>control('left','‹',r)+control('right','›',r);
 const actions=r=>(r?control('wind','≈',r):'')+control('jump','↑',r);
 $('pad').className=mode;
 $('pad').innerHTML=mode==='solo'?'<div>'+arrows(active)+'</div><button id="swap" aria-label="Karakteri değiştir">'+(active?'Poyraz':'Fener')+' ⇄</button><div>'+actions(active)+'</div>':'<div class="f">'+arrows(0)+actions(0)+'</div><div class="p">'+arrows(1)+actions(1)+'</div>';
 if($('swap')){$('swap').onclick=swap;if(active)$('swap').style.background=mint}
 $('keys').textContent=mode==='solo'?'A D / ← →  Yürü　 •　 W / ↑  Zıpla　 •　 Q  Değiştir　 •　 E  Üfle':'Fener　 A D W　　 Poyraz　 ← → ↑　 Enter ile üfle'
}
function press(id,r,a,b){
 if(paused||s.finish||held.has(id))return;
 if(overview)look(false);started=true;held.set(id,{r,a,b});if(a==='jump'||a==='wind')pulses.set(id,{r,a});b?.classList.add('down')
}
function unpress(id,cancel=false){let v=held.get(id);held.delete(id);if(cancel)pulses.delete(id);if(v?.b&&![...held.values()].some(x=>x.b===v.b))v.b.classList.remove('down')}
for(let el of [C,$('pad')])el.oncontextmenu=e=>e.preventDefault();
$('pad').onpointerdown=e=>{let b=e.target.closest('[data-a]');if(!b||e.button!==0)return;e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}press(e.pointerId,+b.dataset.r,b.dataset.a,b)};
for(let evt of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(evt,e=>{if(held.has(e.pointerId))unpress(e.pointerId,evt!=='pointerup')});
window.onkeydown=e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Escape'&&!paused){pause();return}
 if(paused||e.target.closest('dialog'))return;
 if(e.code==='KeyM'){clearInput();look(!overview);return}
 if(e.code==='KeyQ'){swap();return}
 const a={KeyA:'left',KeyD:'right',KeyW:'jump',ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',Space:'jump',KeyE:'wind',Enter:'wind'}[e.code];
 if(!a)return;
 let r=mode==='solo'?active:+(e.code.startsWith('Arrow')||a==='wind');
 if(!r&&a==='wind')return;
 e.preventDefault();press(e.code,r,a)
};
window.onkeyup=e=>unpress(e.code);
function pause(won=false){
 if(paused)return;
 paused=true;clearInput();$('hint').hidden=true;
 $('title').textContent=won?'Oda tamamlandı!':s.room.name;
 $('info').textContent=(won?result():s.index?goal(s)[3]:'Fener levhayı tutar. Poyraz çarkı üfler. Kuzgo’dan anahtarı alıp iki kapıya dönün.')+'\n★ Bitir　★ Düşme　★ '+(par[level])+' sn içinde bitir';
 $('resume').textContent=won?level===19?'Haritaya dön':'Sıradaki oda':'Devam et';
 $('share').hidden=!won;$('share').textContent='Arkadaşına meydan oku';
 $('change').textContent=mode==='solo'?'İki kişiyle başla':'Tek kişiyle başla';
 $('menu').showModal()
}
function play(reset){
 look(false);if(reset){s=fresh(level);refresh();started=false;active=0;cam=null;updatePad()}
 $('menu').close();last=acc=0;paused=false;clearInput()
}
$('resume').onclick=()=>{if(s.finish){if(level===19)return atlas();level++}play(!!s.finish)};$('again').onclick=()=>play(true);$('change').onclick=()=>{mode=mode==='solo'?'duo':'solo';play(true)};
$('menu').oncancel=e=>{e.preventDefault();play(!!s.finish)};
$('pause').onclick=()=>pause();$('help').onclick=()=>message(s.index?goal(s)[3]:!s.latch?s.held?'Poyraz’ı çarka götür ve üfle.':'Fener’i soldaki altın halkada beklet.':!s.flight?'Fener sol kulede sağa baksın.':!s.drop?'Poyraz sağ kuleden sola üflesin.':!s.key?'Anahtar sağdaki asma geçitte.':'Avluya dön. Halka Fener’in, baklava Poyraz’ın.');
$('sound').onclick=()=>setTimeout(()=>{$('sound').textContent=Ses.acik?'♪':'×'},0);
window.onblur=clearInput;window.addEventListener('pagehide',clearInput);window.addEventListener('orientationchange',clearInput);screen.orientation?.addEventListener?.('change',clearInput);
document.onvisibilitychange=()=>{clearInput();if(document.hidden&&started)pause();last=0};
function draw(t){
 let w=C.clientWidth,h=C.clientHeight,d=Math.min(devicePixelRatio,2);
 if(C.width!==Math.round(w*d)||C.height!==Math.round(h*d)){C.width=Math.round(w*d);C.height=Math.round(h*d);cam=null}
 g.setTransform(d,0,0,d,0,0);g.fillStyle='#10162d';g.fillRect(0,0,w,h);
 const wide=overview||w/h>1.48,split=!wide&&mode==='duo'&&Math.abs(s.players[0].x-s.players[1].x)>w*.8;
 for(let i=0;i<(split?2:1);i++){
  const hh=split?h/2:h,p=s.players[split?i:active],z=wide?Math.min(w/1190,hh/635):Math.max(.65,Math.min(1.14,hh/(split?340:610)));
  let tx=p.x+p.face*58,ty=p.y-106;
  if(mode==='duo'&&!split){tx=(s.players[0].x+s.players[1].x)/2;ty=(s.players[0].y+s.players[1].y)/2-80}
  if(!cam||reduce||split)cam={x:tx,y:ty};
  cam.x+=(tx-cam.x)*.17;cam.y+=(ty-cam.y)*.14;
  let x=wide||w/z>=1200?600-w/z/2:clamp(cam.x-w/z/2,0,1200-w/z);
  let y=wide?340-hh/z/2:clamp(cam.y-hh/z/2,-50,710-hh/z);
  g.save();g.translate(0,i*hh);g.beginPath();g.rect(0,0,w,hh);g.clip();g.scale(z,z);g.translate(-x,-y);
  paint(s,reduce?0:t);
  if(overview){
   for(let a of s.players)if(!a.entering)rune(a.x,a.y-107,a.role);
   g.fillStyle='#10162d';g.fillRect(-500,-2000,2200,1970);g.fillRect(-500,720,2200,2000)
  }
  g.restore();
  if(!wide&&!split){let [fx,fy,r]=focus(s);if(fx<x||fx>x+w/z||fy<y||fy>y+hh/z){let xx=clamp((fx-x)*z,23,w-23),yy=clamp((fy-y)*z,23,hh-23);oval(xx,yy,18,18,ink);rune(xx,yy,r);g.save();g.translate(xx,yy);g.rotate(Math.atan2((fy-y)*z-yy,(fx-x)*z-xx));shape([[22,0],[15,-5],[15,5]],white);g.restore()}}
 }
 if(split)rect(0,h/2-2,w,4,gold)
}
function frame(now){
 if(!paused&&!document.hidden){
  if(now>notice)$('hint').hidden=true;
  if(started&&!overview){
   acc=Math.min(.1,acc+(last?(now-last)/1000:0));
   while(acc+1e-10>=step){
    let cmd=[{},{}];for(let map of [held,pulses])for(let v of map.values())cmd[v.r][v.a]=true;pulses.clear();
    tick(s,cmd);acc-=step;
    for(let e of s.events){Ses.cal(e);if(s.index){if(e==='gakMerak')message('Kuzgo’nun konduğu yerde üfle.');continue}if(e==='levha'&&mode==='solo')message('Poyraz’a geç. Çarkı üfle.');if(e==='cark')message('Fener’i sol kuleye çıkar.');if(e==='kapi')message('Anahtar sende. Avluya dön.');if(e==='gakMerak')message('Kuzgo sağ kuleye kaçıyor!')}
    if(s.phase==='won'){pause(true);break}
   }
  }
  last=now;let sec=Math.floor(s.time);$('clock').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');draw(now/1000)
 }
 requestAnimationFrame(frame)
}
refresh();updatePad();requestAnimationFrame(frame)
})();