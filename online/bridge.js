// Yalniz online cercevede, oyunun kendi kapsaminda calisir.
// Kendi karakterini bu telefon hemen yurutur. Oda (levha, cark, kapi, sure) sunucudan gelir,
// arkadas ve hareketli parcalar gelen kareler arasinda yumusatilarak cizilir.
function connectStage(){
 if(parent===window)return;
 active=Number(params.get('seat')==='1');mode='solo';updatePad();
 $('rooms').disabled=true;
 $('swap').disabled=true;$('swap').textContent=active?'Poyraz':'Fener';
 $('swap').setAttribute('aria-label','Karakterin '+$('swap').textContent);
 $('rooms').textContent=(level+1)+' · '+s.room.name;
 $('pause').textContent='Ⅱ';
 $('keys').textContent='A D / ← →  Yürü   •   W / ↑  Zıpla'+(active?'   •   E  Üfle':'');
 const send=m=>parent.postMessage(m,location.origin);
 pause=()=>{clearInput();send({op:'pause',value:true})};
 document.onvisibilitychange=()=>{clearInput();if(document.hidden)pause()};

 const owns=params.get('govde')==='1'; // sunucu govdeyi bu telefondan aliyor mu
 const other=1-active,SAYI=['time','bridge','lift','light','flight','drop','open','finish','wind'],PARCA=['amount','charge','box','flight','drop'];
 const buf=[],pals=[],trail=[];
 // Akis saati: gelen kareler duzensiz olsa da gosterim duzgun ilerler
 const flow=()=>({head:null,at:0,jitter:.03,stamp:0}),odaAkisi=flow(),dostAkisi=flow();
 let world=null,body=null,jump=false,blow=false,wind=0,fell=0,stop=false,arrived=0,acc=0,lastPaint=0,
  still=0,lost=0,slip={x:0,y:0},friend=null,splash=-1e4,sentAt=0,sentKey='',sentPos=null,clockText='';
 const mix=(a,b,k)=>a+(b-a)*k;
 // Kareyi kuyruga alir. Zaman geri gittiyse (kopma sonrasi) kuyruk bastan kurulur.
 function take(list,c,item,now){
  if(list.length&&item.t<c.stamp-.001)list.length=0;
  else if(list.length&&item.t===c.stamp){list[list.length-1]=item;return}
  else if(list.length){const late=Math.min(.15,Math.max(0,(now-c.at)/1000-(item.t-c.stamp)));c.jitter=mix(c.jitter,late,late>c.jitter?.35:.03)}
  list.push(item);while(list.length>14)list.shift();
  c.stamp=item.t;c.at=now
 }
 // Gosterilecek ani ilerletir, iki kareyi ve aralarindaki orani verir
 function pick(list,c,now,dt){
  const goal=c.stamp+Math.min(.5,(now-c.at)/1000)-.09-Math.min(.14,c.jitter*1.5);
  if(c.head===null||Math.abs(goal-c.head)>.6)c.head=goal;else c.head+=dt*(1+clamp((goal-c.head)*3,-.35,.35));
  let i=list.length-1;while(i>0&&list[i].t>c.head)i--;
  const a=list[i],b=list[i+1]||a,from=Math.max(a.t,b.t-.15);
  return [a,b,a===b?0:clamp((c.head-from)/(b.t-from),0,1)]
 }

 // Oyunun tick() fizigiyle ayni kurallar, tek govde icin.
 function move(a,cmd){
  const emit=e=>Ses.cal(e);
  let dir=(cmd.right?1:0)-(cmd.left?1:0);
  a.windWait=Math.max(0,a.windWait-step);a.squash*=.95;
  const gate=world.exits[active];
  if(a.entering){
   if(!dir&&!cmd.jump)a.canLeave=true;
   if(a.canLeave&&(dir||cmd.jump)){a.entering=false;a.entry=0;a.exitLock=true;a.x=gate.x+(dir||1)*25;emit('in')}
   else{a.x+=(gate.x-a.x)*.15;a.entry=Math.min(1,a.entry+step*1.65);return}
  }
  if(Math.abs(a.x-gate.x)>35)a.exitLock=false;
  if(a.lock){if(!dir||cmd.jump)a.lock=false;else dir=0}
  if(dir)a.face=dir;
  const top=active?243:225,grip=world.by?.[a.on]?.ice?7:16;
  a.vx+=clamp(top*dir-a.vx,-grip,grip);a.x=clamp(a.x+a.vx*step,22,1178);
  if(cmd.jump)a.queue=.145;
  if(a.ground)a.coyote=.11;else a.coyote-=step;
  if(a.coyote>0&&a.queue>0){a.vy=active?-537:-516;a.coyote=a.queue=0;a.squash=-.14;emit('zipla')}
  a.queue=Math.max(0,a.queue-step);
  const prev=a.y;a.vy+=1050*step;a.y+=a.vy*step;let land=null;
  for(const q of world.tiles)if((q.live||q.timed&&a.on===q.id)&&a.x>=q.x-6&&a.x<=q.x+q.w+6&&prev<=q.y&&a.y>=q.y&&a.vy>=0&&(!land||q.y<land.y))land=q;
  if(land){
   if(!a.ground){emit('in');a.squash=.2}
   a.y=land.y;a.vy=0;a.ground=true;a.on=land.id;
   if(a.on!==2&&!land.timed&&!world.devices?.some(d=>d.to===land&&!d.on))a.safe=[clamp(a.x,land.x+24,land.x+land.w-24),a.y,a.on]
  }else{a.ground=false;a.on=-1}
  if(a.y>653){[a.x,a.y,a.on]=a.safe;a.vx=a.vy=a.queue=0;a.ground=a.lock=true;fell++;emit('suya');splash=performance.now()}
  if(world.open===1&&!a.exitLock&&a.on===gate.id&&Math.abs(a.x-gate.x)<20){
   a.entering=true;a.canLeave=false;a.vx=0;if(owns)emit('muhur')
  }
  for(const d of world.devices||[])if(d.kind==='A'&&d.to.live&&!a.warped&&a.on===d.from.id&&Math.abs(a.x-d.from.cx)<23){
   a.x=d.to.cx;a.y=d.to.y;a.on=d.to.id;a.vx=0;a.warped=true
  }
 }
 const frozen=now=>stop||!world||now-arrived>1500||!!world.finish;
 function simulate(now,dt){
  if(!body)return;
  if(world.finish){body.entry=1;acc=0;return}
  if(frozen(now)){acc=0;return}
  if(blow&&active&&!body.windWait){body.windWait=wind=.4;Ses.cal('ufle')}
  const cmd={left:false,right:false,jump};
  for(const v of held.values())if(v.a==='left'||v.a==='right')cmd[v.a]=true;
  blow=false;acc=Math.min(.1,acc+dt);
  while(acc+1e-10>=step){
   move(body,cmd);cmd.jump=jump=false;acc-=step;wind=Math.max(0,wind-step)
  }
  trail.push([now,body.x,body.y]);while(trail.length&&now-trail[0][0]>900)trail.shift();
  slip.x*=Math.exp(-dt*9);slip.y*=Math.exp(-dt*9)
 }
 // Sunucunun hesabi bizden koparsa govde ona doner. Goruntu siçramaz, kayarak oturur.
 function settle(p,now){
  if(owns||!body||world.finish||!trail.length)return;
  let near=Infinity;
  for(const [,x,y] of trail)near=Math.min(near,Math.abs(p.x-x)+Math.abs(p.y-y)*.8);
  if(near>46){
   lost=lost||now;
   if(now-lost>280){
    const x=body.x+slip.x,y=body.y+slip.y;
    body={...p,safe:[...p.safe]};slip=Math.abs(x-p.x)+Math.abs(y-p.y)<420?{x:x-p.x,y:y-p.y}:{x:0,y:0};
    trail.length=0;lost=0;still=0
   }
   return
  }
  lost=0;
  if(Math.abs(p.vx)<1&&Math.abs(body.vx)<1&&p.ground&&body.ground&&!held.size&&!p.entering&&!body.entering){
   still=still||now;
   if(now-still>350&&p.on===body.on&&Math.abs(p.x-body.x)>2){const d=clamp(p.x-body.x,-3,3);body.x+=d;slip.x-=d}
  }else still=0
 }
 function input(now){
  let n=0;
  if(!frozen(now)||!body){
   for(const v of held.values())n|=({left:1,right:2})[v.a]||0;
   for(const v of pulses.values()){n|=({jump:4,wind:8})[v.a]||0;if(v.a==='jump')jump=true;if(v.a==='wind')blow=true}
  }
  pulses.clear();return n
 }
 function transmit(n,now){
  const key=String(n),b=body,wait=now-sentAt;
  const moved=owns&&b&&(!sentPos||Math.abs(sentPos[0]-b.x)>.5||Math.abs(sentPos[1]-b.y)>.5||sentPos[2]!==b.entry),landed=owns&&b&&b.on!==-1&&b.on!==sentPos?.[3];
  if(key===sentKey&&!landed&&!(moved&&wait>95)&&wait<400)return;
  const m={op:'input',n};
  if(owns&&b){
   m.b=[+b.x.toFixed(1),+b.y.toFixed(1),Math.round(b.vx),Math.round(b.vy),b.face,+b.ground,b.on,+b.entry.toFixed(2),+b.entering,fell,Math.round(now)];
   sentPos=[b.x,b.y,b.entry,b.on]
  }
  sentKey=key;sentAt=now;send(m)
 }
 function receive(w){
  const now=performance.now();
  if(!w.room)w.room=s.room;
  if(w.devices&&!w.by){
   w.by=Object.fromEntries(w.tiles.map(t=>[t.id,t]));
   for(const d of w.devices)for(const k of ['from','to','other'])d[k]=w.by[typeof d[k]==='object'&&d[k]?d[k].id:d[k]]||null
  }
  const back=!buf.length||w.time<odaAkisi.stamp-.001,pal=w.players[other];
  take(buf,odaAkisi,{t:w.time,w},now);take(pals,dostAkisi,{t:pal.own?pal.at/1000:w.time,p:pal},now);
  world=w;arrived=now;started=true;
  if(!body||back&&!owns){body={...w.players[active],safe:[...w.players[active].safe]};fell=body.fell||0;trail.length=0}
  settle(w.players[active],now);
  for(const key of w.events){
   if(key==='zipla'||key==='in'||key==='ufle'&&active)continue;
   if(key==='suya'&&now-splash<1200)continue;
   Ses.cal(key)
  }
  if(w.events.includes('levha'))message('Poyraz, çarka git ve üfle.');
  if(w.events.includes('gakMerak'))message('Kuzgo konunca altından üfle.');
  C.dataset.positions=w.players.map(p=>Math.round(p.x)).join(',')
 }
 window.onmessage=e=>{
  if(e.source!==parent||e.origin!==location.origin)return;
  if(e.data.stop){clearInput();sentKey='';stop=true;return}
  if(e.data.resume){stop=false;sentKey='';arrived=arrived&&performance.now();return}
  if(e.data.world&&e.data.world.index===level)receive(e.data.world)
 };
 // Arkadasi ve parcalari, gelen son karenin az gerisinde, kareler arasinda gecirerek gosterir.
 function view(now,dt){
  const newest=buf.at(-1).w,[{w:a},{w:b},k]=pick(buf,odaAkisi,now,dt),[{p},{p:q},h]=pick(pals,dostAkisi,now,dt);
  const r={...newest},jumped=Math.abs(p.x-q.x)+Math.abs(p.y-q.y)>110;
  for(const key of SAYI)r[key]=mix(a[key],b[key],k);
  if(newest.devices)r.devices=newest.devices.map((d,j)=>{const o={...d};for(const key of PARCA)if(a.devices[j][key]!=null&&b.devices[j][key]!=null)o[key]=mix(a.devices[j][key],b.devices[j][key],k);return o});
  const f={...(h>.5?q:p)};
  if(!jumped)for(const key of ['x','y','vx','vy','entry','squash','windWait'])f[key]=mix(p[key],q[key],h);
  if(friend){
   if(friend.ground&&!f.ground&&f.vy<-100)Ses.cal('zipla');
   if(!friend.ground&&f.ground)Ses.cal('in');
   if(owns&&f.entering&&!friend.entering)Ses.cal('muhur');
   if(f.fell>friend.fell)Ses.cal('suya')
  }
  friend=f;
  const me={...body,x:body.x+slip.x,y:body.y+slip.y};
  r.players=active?[f,me]:[me,f];if(active)r.wind=wind;
  s=r
 }
 message(active?'Poyraz sensin. E ile üfle.':'Fener sensin. Işık halkalarını bul.');
 function paint(now){
  const dt=lastPaint?Math.min(.1,(now-lastPaint)/1000):0;lastPaint=now;
  const n=input(now);simulate(now,dt);transmit(n,now);
  if(world)view(now,frozen(now)&&!world.finish?0:dt);
  const text=Math.floor(s.time/60)+':'+String(Math.floor(s.time)%60).padStart(2,'0');
  if(text!==clockText)$('clock').textContent=clockText=text;
  if(now>notice)$('hint').hidden=true;
  draw(now/1000);requestAnimationFrame(paint)
 }
 requestAnimationFrame(paint)
}
