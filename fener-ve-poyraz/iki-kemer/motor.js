const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),step=1/120;
const gate=[521,651];
function fresh(){
 return {time:0,phase:'play',falls:0,bridge:0,lift:0,latch:false,light:0,flight:0,drop:0,key:false,open:0,finish:0,events:[],wind:0,
  players:[97,163].map((x,role)=>({x,y:585,role,face:1,ground:true,on:0,vx:0,vy:0,coyote:.11,queue:0,squash:0,safe:[x,585,0],entry:0,entering:false,windWait:0})),
  tiles:[[0,585,292],[433,585,332],[290,585,145],[296,490,122],[110,395,130],[264,300,135],[804,490,132],[976,395,224]].map(([x,y,w],id)=>({id,x,y,w,live:id<2||id===4||id===5||id===7}))}
}
function tick(s,cmd){
 if(s.phase==='won'){s.events=[];return}
 s.time+=step;s.events=[];
 const emit=x=>s.events.push(x),[f,p]=s.players;
 if(s.finish){s.finish+=step;s.open=Math.max(0,1-s.finish*1.75);if(s.finish>.78){s.phase='won';emit('kazan')}return}
 const pressed=f.on===0&&Math.abs(f.x-245)<30;
 if(pressed&&!s.held&&!s.latch)emit('levha');
 s.held=pressed;
 s.bridge=clamp(s.bridge+step*(s.latch||pressed?2.25:-2.1),0,1);
 s.tiles[2].w=145*s.bridge;s.tiles[2].live=s.bridge>.05;
 if(s.latch){s.lift=Math.min(1,s.lift+step*1.45);for(let i of [3,6])s.tiles[i].live=s.lift===1}
 for(const a of s.players){
  let i=a.role,b=cmd[i]||{},dir=(b.right?1:0)-(b.left?1:0);
  a.windWait=Math.max(0,a.windWait-step);a.squash*=.95;
  if(a.entering){
   if(!dir&&!b.jump)a.canLeave=true;
   if(a.canLeave&&(dir||b.jump)){a.entering=false;a.entry=0;a.exitLock=true;a.x=gate[i]+(dir||1)*25;emit('in')}
   else{a.x+=(gate[i]-a.x)*.15;a.entry=Math.min(1,a.entry+step*1.65);continue}
  }
  if(Math.abs(a.x-gate[i])>35)a.exitLock=false;
  if(a.lock){if(!dir||b.jump)a.lock=false;else dir=0}
  if(dir)a.face=dir;
  const speed=i?243:225;
  a.vx+=clamp(speed*dir-a.vx,-16,16);a.x=clamp(a.x+a.vx*step,22,1178);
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
   if(a.on!==2)a.safe=[clamp(a.x,land.x+24,land.x+land.w-24),a.y,a.on]
  }else{a.ground=false;a.on=-1}
  if(a.y>653){[a.x,a.y,a.on]=a.safe;a.vx=a.vy=a.queue=0;a.ground=a.lock=true;s.falls++;emit('suya')}
  if(s.open===1&&!a.exitLock&&a.on===1&&Math.abs(a.x-gate[i])<20){
   a.entering=true;a.canLeave=false;a.vx=0;emit('muhur')
  }
 }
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
 if(s.players.every(a=>a.entry===1))s.finish=step
}
if(typeof module!=='undefined')module.exports={fresh,tick,step};
