import {isTable,begin,playTable,viewTable} from './tables.js';
import {startQuiz,answer,quizView} from './plaka.js';
import {frameForScreen} from './frames.js';
import {football} from './football.js';
import {duel,coop} from './games.js';
const url=Deno.env.get("SUPABASE_URL"),secret=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const headers={'Content-Type':'application/json',apikey:secret,Authorization:'Bearer '+secret};
const random=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),x=>x.toString(16).padStart(2,'0')).join('');
const profile=()=>({ready:false,pause:false,vote:'',request:false});
const initial=level=>({wakeKey:random(),level,round:0,phase:'wait',p:[profile(),profile()]});
function boxes(b){
 const e=duel(b.seed);
 b.moves.forEach((list,i)=>list.forEach(m=>e.play(i,m)));
 return e
}
function live(r,send,finish){
 const host=r.seat===0,b=r.body,engine=host?(r.game==='mac'?football(r.snapshot):coop(b.level,r.snapshot)):null;
 const topic='realtime:ko1-'+b.stream;
 let ws,joined=false,closed=false,lastPeer=0,lastSend=0,lastTick=Date.now(),ref=0,beat=0,paused=false,n=0,dirty=false,ended=false;
 function packet(event,payload,channel=topic){
  if(ws?.readyState===1&&ws.bufferedAmount<100000)ws.send(JSON.stringify({topic:channel,event,payload,ref:String(++ref),join_ref:channel===topic?'1':null}))
 }
 function cast(value){
  if(!joined)return;
  lastSend=Date.now();
  packet('broadcast',{type:'broadcast',event:'ko',payload:{host,value}})
 }
 function open(){
  if(closed)return;
  ref=0;beat=Date.now();
  ws=new WebSocket(url.replace('https:','wss:')+'/realtime/v1/websocket?vsn=1.0.0&apikey='+Deno.env.get('SUPABASE_ANON_KEY'));
  ws.onopen=()=>packet('phx_join',{config:{broadcast:{self:false,ack:false},presence:{enabled:false},private:false}});
  ws.onmessage=e=>{
   try{
    const m=JSON.parse(e.data);if(m.topic!==topic)return;
    if(m.event==='phx_reply'&&m.ref==='1'){joined=m.payload.status==='ok';if(!joined)ws.close();return}
    if(m.event!=='broadcast'||m.payload.event!=='ko')return;
    const p=m.payload.payload;if(p.host!==!host)return;
    lastPeer=Date.now();
    if(host){if(!paused)engine.play(1,{op:'input',n:p.value})}
    else if(p.value?.players||p.value?.p)send({t:'frame',data:p.value})
   }catch{}
  };
  ws.onerror=()=>ws.close();
  ws.onclose=()=>{joined=false;if(!closed)setTimeout(open,800)}
 }
 open();
 const interval=setInterval(()=>{
  const now=Date.now();
  if(now-beat>16000){packet('heartbeat',{},'phoenix');beat=now}
  if(!host){if(now-lastSend>500)cast(n&(r.game==='mac'?11:3));return}
  if(!joined||paused||now-lastPeer>2400){
   engine.clear();lastTick=now;
   if(joined&&now-lastSend>420)cast({...engine.view(),events:[]});
   return
  }
  let steps=Math.min(5,Math.floor((now-lastTick)/33.33333));
  const events=[];
  if(steps>0)lastTick=now-(now-lastTick)%33.33333;
  while(steps-->0){engine.tick();events.push(...engine.view().events)}
  const state={...engine.view(),events};
  if(state.time||state.p||now-lastSend>600){send({t:'frame',data:state});cast(state)}
  if(engine.over()&&!ended){ended=true;finish(state)}
 },67);
 return {key:b.stream,input(value){
   if(paused||!Number.isInteger(value)||value<0||value>15)return;
   if(host)engine.play(0,{op:'input',n:value});else{n=value;cast(n)}
 },pause(x){paused=x;if(x){engine?.clear();n=0}},snapshot(){return engine?.view()},stop(){closed=true;clearInterval(interval);ws?.close()}}
}
// Notify peers only of a committed revision. No hands, identities or moves on this channel.
function changes(key,onRevision){
 const topic='realtime:ko-update-'+key
 let socket,closed=false,joined=false,ref=0,heartbeat,retry,queued=0
 function send(event,payload,channel=topic){
  if(socket?.readyState===1)socket.send(JSON.stringify({topic:channel,event,payload,ref:String(++ref),join_ref:channel===topic?'1':null}))
 }
 function announce(ver){
  queued=Math.max(queued,ver)
  if(!joined||!queued)return
  send('broadcast',{type:'broadcast',event:'revision',payload:{ver:queued}})
  queued=0
 }
 function open(){
  if(closed)return
  ref=0
  socket=new WebSocket(url.replace('https:','wss:')+'/realtime/v1/websocket?vsn=1.0.0&apikey='+Deno.env.get('SUPABASE_ANON_KEY'))
  socket.onopen=()=>send('phx_join',{config:{broadcast:{self:false,ack:false},presence:{enabled:false},private:false}})
  socket.onmessage=e=>{
   if(closed)return
   try{
    const m=JSON.parse(e.data)
    if(m.topic!==topic)return
    if(m.event==='phx_reply'&&m.ref==='1'){
     joined=m.payload.status==='ok'
     if(joined)announce(0);else socket.close()
    }
    if(m.event==='broadcast'&&m.payload.event==='revision')onRevision(m.payload.payload.ver)
   }catch{}
  }
  heartbeat=setInterval(()=>send('heartbeat',{},'phoenix'),20000)
  socket.onclose=()=>{clearInterval(heartbeat);joined=false;if(!closed)retry=setTimeout(open,2500)}
  socket.onerror=()=>socket.close()
 }
 open()
 return {key,announce,stop(){closed=true;clearInterval(heartbeat);clearTimeout(retry);socket?.close()}}
}
function session(ws,remote){
 let channel,requested=0,queuedPoll=false
 function refresh(ver){
  if(done||!room||!Number.isSafeInteger(ver)||ver<=room.ver||ver<=requested)return
  requested=ver
  if(queuedPoll)return
  queuedPoll=true
  clock=Date.now()
  enqueue({op:'poll',wake:true},true)
 }
 const sid=random();let uid,ready=false,room,stream,token,done=false,queue=Promise.resolve(),busy=0,lastProfile='',lastRoom='',clock=0,lastCheck=0,windowAt=0,count=0,lastUser=Date.now();
 let compact=false,tables=false,directory=null,lastList=0;
 const validGame=g=>isTable(g)||['kutu','fener','mac','plaka'].includes(g);
 const send=m=>{
  if(ws.readyState!==1||ws.bufferedAmount>130000&&m.t==='frame')return;
  if(compact&&m.t==='frame')m={...m,data:frameForScreen(m.data)};
  ws.send(JSON.stringify(m))
 };
 const rpc=async(op,args={})=>{
  const res=await fetch(url+'/rest/v1/rpc/ko_live_v3',{method:'POST',headers,body:JSON.stringify({uid,sid,op,args}),signal:AbortSignal.timeout(7000)});
  if(!res.ok){console.error('ko rpc',res.status,(await res.json()).code);throw Error('rpc')}
  const data=await res.json();
  if(data.stale||data.limited){ws.close(data.stale?4001:4002);throw Error('expired')}
  if(op==='save'&&data.room?.body.change===args.body.change)channel?.announce(data.room.ver)
  return data
 };
 function apply(d,hello=false){
  if(done)return;
  if(hello){ready=true;send({t:'hello',token,resume:!!d.room})}
  const fp=JSON.stringify(d.me);
  if(fp!==lastProfile){send(d.me);lastProfile=fp}
  if(d.openRooms&&directory)send({t:'directory',game:directory,rooms:d.openRooms});
  if(d.msg)send({t:'info',msg:d.msg});
  if(room&&!d.room){send({t:'home',msg:'Oda kapandı.'});lastRoom=''}
  if(d.invite)send(d.invite);
  room=d.room;if(room)directory=null;
  const b=room?.body;
  const key=room&&(isTable(room.game)||room.game==='kutu'||room.game==='plaka')?b.wakeKey:null
  if(channel&&channel.key!==key){channel.stop();channel=null;requested=0}
  if(key&&!channel){
   channel=changes(key,refresh)
   if(room.seat>0)channel.announce(room.ver)
  }
  if(stream&&(!b||stream.key!==b.stream||b.phase!=='play')){stream.stop();stream=null}
  if(!room)return;
  const {seat:i,game,code,random,ver}=room;
  const stamp=JSON.stringify([code,ver,room.seats,d.other,d.friend]);
  if(stamp===lastRoom)return;
  lastRoom=stamp;
  const players=room.seats?room.seats.map((x,j)=>({...b.p[j],...x})):b.p.map((p,j)=>j===i?{...p,name:d.me.name,icon:d.me.icon}:d.other?{...p,...d.other}:null).filter(Boolean);
  let data;
  if(isTable(game)&&b.round)data=viewTable(game,b.table,i);
  if(game==='kutu'&&b.round)data=boxes(b).view(i);
  if(game==='plaka'&&b.round)data=quizView(b,i);
  if(game==='fener'||game==='mac'){
   if(b.phase==='play'){
    if(!stream)stream=live(room,send,state=>enqueue({op:'won',time:state.time,falls:state.falls,score:state.score,winner:state.winner,shots:state.shots,code,round:b.round},true));
    stream.pause(players.some(x=>x.away||x.pause));
    data=stream.snapshot()||null
   }else data=b.result
  }
  send({t:'room',code,game,random,seat:i,players,friends:d.friend,phase:b.phase,round:b.round,level:b.level,rev:b.table?.rev??b.moves?.[i]?.length,data})
 }
 async function handle(m,internal){
  if(done)return;
  const op=m.op;
  if(!ready){
   if(op!=='hello')return;compact=m.frames===2;tables=m.tables===1;
   token=typeof m.token==='string'&&/^[a-f0-9]{64}$/.test(m.token)?m.token:random();
   uid=await digest('ko1'+token);
   const name=typeof m.name==='string'&&/^[\p{L}\p{N} _-]{2,16}$/u.test(m.name)?m.name:'Gezgin';
   const icon=Number.isInteger(m.icon)&&m.icon>=0&&m.icon<6?m.icon:0;
   return apply(await rpc(op,{name,icon,rate:await remote}),true)
  }
  if(op==='poll'&&internal){
   if(m.wake){queuedPoll=false;if(!room||requested<=room.ver)return}
   const args={code:room?.code,directory};
   if(stream&&Date.now()-lastCheck>1500){args.stream=stream.key;args.snapshot=stream.snapshot();lastCheck=Date.now()}
   return apply(await rpc('poll',args))
  }
  if(op==='forget'&&typeof m.id==='string')return apply(await rpc(op,{id:m.id}));
  if(!room){
   if(op==='directory'){
    if(!validGame(m.game)){directory=null;return}
    directory=m.game;
    if(Date.now()-lastList<550)return
    lastList=Date.now()
    return apply(await rpc('poll',{directory}))
   }
   if(!['create','match','join'].includes(op))return;
   if(op!=='join'&&isTable(m.game)&&!tables)return;
   if(op!=='join'&&!isTable(m.game)&&!['kutu','fener','mac','plaka'].includes(m.game))return;
   if(op==='join'&&!(typeof m.code==='string'&&/^\d{6}$/.test(m.code)))return;
   const level=op==='create'&&m.game==='fener'&&Number.isInteger(m.level)&&m.level>=0&&m.level<20?m.level:0;
   const setup=m.game==='okey'?{...initial(0),p:Array.from({length:4},profile)}:initial(level)
   if(op==='match'&&m.public===true)setup.listing=random().slice(0,32)
   if(m.target!=null&&(op!=='match'||typeof m.target!=='string'||!/^[a-f0-9]{32}$/.test(m.target)))return
   return apply(await rpc(op,{tables,game:m.game,initial:setup,target:m.target,directory,code:m.code,rate:await remote}))
  }
  if(m.code!==room.code)return;
  if(op==='leave'||op==='invite'&&typeof m.id==='string')return apply(await rpc(op,{id:m.id,code:m.code,rate:await remote}));
  for(let attempt=0;attempt<4;attempt++){
   const r=room;if(!r||r.code!==m.code||r.body.round!==m.round)return;
   const i=r.seat,b=structuredClone(r.body),p=b.p[i],q=b.p[1-i];
   b.change=crypto.randomUUID();const args={body:b,code:r.code,ver:r.ver};
   if(r.game==='okey'&&r.seats.length!==4)return;
   if(isTable(r.game)&&op==='table'&&b.phase==='play'){
    if(!playTable(r.game,b.table,i,m)){send({t:'info',msg:'Hamle geçersiz. Sıranı ve taşını kontrol et.'});return}
    if(b.table.winner!=null)b.phase='done'
   }else if(op==='friend'&&r.game!=='okey'){
    p.request=true;if(q.request){args.friends='yes';p.request=q.request=false}
   }else if(op==='ready'&&b.phase==='wait'||b.phase==='done'&&['again','next'].includes(op)){
    if(op==='next'&&(r.game!=='fener'||b.level>=19))return;
    p.ready=true;p.vote=op;
    if(b.p.every(x=>x.vote===p.vote)){
     if(op==='next')b.level++;
     b.phase='play';b.round++;b.p=b.p.map(profile);args.start='yes';
     if(isTable(r.game))b.table=begin(r.game,b.round);
     else if(r.game==='kutu'){b.moves=[[],[]];b.seed=crypto.getRandomValues(new Uint32Array(1))[0]}
     else if(r.game==='plaka')startQuiz(b);else b.stream=random()
    }
   }else if(!isTable(r.game)&&b.phase==='play'&&op==='pause')p.pause=!!m.value;
   else if(b.phase==='play'&&r.game==='plaka'&&op==='answer'&&!p.pause&&!q.pause){if(!answer(b,i,m.n,m.rev))return}
   else if(b.phase==='play'&&r.game==='kutu'&&m.rev===b.moves[i].length&&!p.pause&&!q.pause){
    const e=boxes(b);if(!e.play(i,m))return;
    b.moves[i].push({op,n:Number.isInteger(m.n)?m.n:null});if(e.over())b.phase='done'
   }else if(internal&&op==='won'&&r.game!=='kutu'&&i===0){b.phase='done';b.result=r.game==='mac'?{score:m.score,winner:m.winner,shots:m.shots}:{time:m.time,falls:m.falls}}
   else return;
   const d=await rpc('save',args);
   if(!d.room||d.room.ver===r.ver||d.room.body.change===b.change){apply(d);return}
   apply(d);
  }
  apply(await rpc('poll'))
 }
 function enqueue(m,internal=false){
  if(busy>12)return;busy++;queue=queue.then(()=>handle(m,internal)).catch(()=>{if(ws.readyState===1)ws.close(4010)}).finally(()=>busy--)
 }
 ws.onmessage=e=>{
  if(typeof e.data!=='string'||e.data.length>1100)return ws.close(4002);
  if(Date.now()-windowAt>1000){windowAt=Date.now();count=0}
  if(++count>55)return ws.close(4002);
  let m;try{m=JSON.parse(e.data)}catch{return}
  if(typeof m?.op!=='string')return;
  lastUser=Date.now();
  if(m.op==='rtt'&&ready&&Number.isSafeInteger(m.at)){send({t:'rtt',at:m.at});return}
  if(m.op==='input'){if(room&&room.code===m.code&&room.body.round===m.round)stream?.input(m.n);return}
  enqueue(m)
 };
 const timer=setInterval(()=>{
  if(!ready&&Date.now()-lastUser>10000)return ws.close(4002);
  if(ready&&!busy&&Date.now()-clock>(room?room.game!=='kutu'&&stream?1200:850:4500)){clock=Date.now();enqueue({op:'poll'},true)}
 },250);
 ws.onclose=()=>{done=true;channel?.stop();clearInterval(timer);stream?.stop();if(uid)rpc('bye').catch(()=>{})};
}
let countAt=0,active=null;
Deno.serve(async req=>{
 if(new URL(req.url).pathname.endsWith('/presence')){
  const opts={headers:{'Access-Control-Allow-Origin':'https://kuzgungames.com.tr','Cache-Control':'no-store'}};
  if(Date.now()-countAt>4000){
   try{
    const r=await fetch(url+'/rest/v1/rpc/ko_presence_v1',{method:'POST',body:'{}',headers,signal:AbortSignal.timeout(4500)});
    const n=await r.json();
    if(!r.ok||!Number.isInteger(n))throw Error();
    active=n;countAt=Date.now()
   }catch{active=null}
  }
  return Response.json({active},opts)
 }
 if(req.headers.get('upgrade')?.toLowerCase()!=='websocket')return Response.json({service:'kuzgun-online',version:1});
 if(req.headers.get('origin')!=='https://kuzgungames.com.tr')return new Response('Forbidden',{status:403});
 const rate=digest(secret+'ko-rate'+(req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',')[0]||'guest'));
 const {socket,response}=Deno.upgradeWebSocket(req);
 session(socket,rate);
 return response
});
