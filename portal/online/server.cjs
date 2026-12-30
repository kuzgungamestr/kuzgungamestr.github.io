'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {WebSocketServer}=require('ws'),{DatabaseSync}=require('node:sqlite');
const {randomBytes,randomInt,createHash}=require('node:crypto');
const {duel,coop,html}=require('./games.cjs');
const port=Number(process.env.PORT||8787),origin=process.env.ORIGIN||'http://127.0.0.1:'+port;
const db=new DatabaseSync(process.env.KO_DB||path.join(require('node:os').homedir(),'.kuzgun-online.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS player(id TEXT PRIMARY KEY,name TEXT,icon INTEGER,seen INTEGER);
CREATE TABLE IF NOT EXISTS friends(a TEXT,b TEXT,PRIMARY KEY(a,b));`);
const sql=s=>db.prepare(s);
function expire(){
 sql('DELETE FROM player WHERE seen < ?').run(Date.now()-30*86400000);
 sql('DELETE FROM friends WHERE a NOT IN (SELECT id FROM player) OR b NOT IN (SELECT id FROM player)').run()
}
expire();setInterval(expire,3600000).unref();
const assets=['/img/kuzgo.webp','/img/kuzgo-blink.webp','/portal/game-touch.css','/portal/audio/fener-music-v2.mp3','/portal-fonts.css','/portal/brand/simge-32.png','/portal/brand/simge-180.png','/portal/brand/simge-192.png'];
const mime={'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2','.html':'text/html; charset=utf-8'};
const stage=html.replace(/<script[^>]* src="[^"]+"[^>]*><\/script>/g,'')
 .replace(/<link[^>]+language.css[^>]*>/g,'').replace('function frame(now){','function offlineFrame(now){')
 .replace('function swap(){','function swap(){return;')
 .replace('refresh();updatePad();if(!level)',()=>fs.readFileSync(__dirname+'/bridge.js','utf8')+'\nrefresh();updatePad();if(!level)')
 .replace("if(!level)message('Fener’i altın halkada beklet.');requestAnimationFrame(frame)","connectStage()");
const app=http.createServer((req,res)=>{
 const url=req.url.split('?')[0];
 res.setHeader('X-Content-Type-Options','nosniff');
 res.setHeader('Referrer-Policy','no-referrer');
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob: data:; connect-src 'self' data:; frame-ancestors 'self'; base-uri 'none'");
 function reply(code,type,data){res.writeHead(code,{'Content-Type':type});res.end(data)}
 if(url==='/stage')return reply(200,mime['.html'],stage);
 let file;
 if(['/', '/app.js','/style.css'].includes(url))file=__dirname+(url==='/'?'/lobby.html':url);
 else if(assets.includes(url)||/^\/portal\/fonts\/[\w-]+\.woff2$/.test(url))file=path.join(__dirname,'../..',url);
 if(!file)return reply(404,'text/plain','404');
 fs.readFile(file,(err,data)=>err?reply(404,'text/plain','404'):reply(200,mime[path.extname(file)],data))
});
const wss=new WebSocketServer({noServer:true,maxPayload:1024});
const rooms=new Map(),users=new Map(),rates=new Map();
function permit(ip,key,max){
 const k=ip+key,t=Date.now();let r=rates.get(k);
 if(!r||r.end<t)rates.set(k,r={end:t+60000,n:0});
 return ++r.n<=max
}
app.on('upgrade',(req,socket,head)=>{
 if(req.url!=='/play'||req.headers.origin!==origin||wss.clients.size>=200||!permit(socket.remoteAddress,'ws',60))return socket.destroy();
 wss.handleUpgrade(req,socket,head,ws=>wss.emit('connection',ws,req))
});
function send(ws,data){if(ws?.readyState===1&&ws.bufferedAmount<125000)ws.send(JSON.stringify(data))}
const profile=u=>({name:u.name,icon:u.icon});
function me(u){
 const list=sql('SELECT p.name,p.icon,p.id FROM player p JOIN friends f ON p.id=f.b WHERE f.a=?').all(u.id);
 send(u.ws,{t:'profile',...profile(u),friends:list.map(x=>({...x,online:!!users.get(x.id)?.ws}))})
}
function presence(u){
 me(u);for(const {b} of sql('SELECT b FROM friends WHERE a=?').all(u.id)){
  const v=users.get(b);if(v?.ws)me(v)
 }
}
function blocked(r){return r.p.some(u=>!u.ws||u.pause)}
function sync(r){
 if(blocked(r))r.engine?.clear?.();
 r.p.forEach((u,i)=>send(u.ws,{t:'room',seat:i,game:r.game,level:r.level,code:r.code,random:r.random,
  phase:r.phase,round:r.round,rev:u.rev,players:r.p.map(v=>({...profile(v),ready:v.ready,vote:v.vote,away:!v.ws,pause:v.pause,request:v.request})),
  friends:r.p.length===2&&!!sql('SELECT 1 FROM friends WHERE a=? AND b=?').get(u.id,r.p[1-i].id),
  data:r.engine?.view(i)}))
}
function close(r,msg){
 rooms.delete(r.code);
 for(const u of r.p){u.room=null;send(u.ws,{t:'home',msg});if(!u.ws)users.delete(u.id)}
}
function attach(u,r){
 Object.assign(u,{room:r,ready:false,pause:false,request:false,vote:''});
 r.p.push(u);r.until=Date.now()+120000;sync(r)
}
function start(r,next){
 if(next)r.level++;
 r.engine=r.game==='kutu'?duel():coop(r.level);
 r.phase='play';r.round++;r.rev=0;r.until=Date.now()+1800000;
 for(const u of r.p){u.rev=0;u.vote='';u.pause=false}
 sync(r)
}
function act(u,m){
 const r=u.room,err=msg=>send(u.ws,{t:'error',msg});
 if(m.op==='forget'){
  if(typeof m.id!=='string'||!sql('SELECT 1 FROM friends WHERE a=? AND b=?').get(u.id,m.id))return;
  sql('DELETE FROM friends WHERE (a=? AND b=?) OR (a=? AND b=?)').run(u.id,m.id,m.id,u.id);
  presence(u);const v=users.get(m.id);if(v)me(v);if(r)sync(r);return
 }
 if(m.op==='invite'){
  if(!r||r.random||r.p.length!==1||typeof m.id!=='string'||!sql('SELECT 1 FROM friends WHERE a=? AND b=?').get(u.id,m.id))return;
  const target=users.get(m.id);
  if(!target?.ws||target.room)return err('Arkadaşın şu anda müsait değil.');
  if(!permit(u.ip,'invite',10))return err('Davet sınırına ulaştın.');
  send(target.ws,{t:'invite',from:u.name,code:r.code,game:r.game});
  send(u.ws,{t:'info',msg:'Davet gönderildi.'});return
 }
 if(!r){
  if(m.op==='join'){
   if(!permit(u.ip,'join',24))return err('Bir dakika sonra tekrar dene.');
   const a=rooms.get(m.code);
   if(!a||a.random||a.p.length!==1||!a.p[0].ws)return err('Oda bulunamadı veya dolu.');
   return attach(u,a)
  }
  if(!['create','match'].includes(m.op)||!['kutu','fener'].includes(m.game))return;
  if(!permit(u.ip,'open',30))return err('Bir dakika sonra tekrar dene.');
  const random=m.op==='match',level=!random&&m.game==='fener'&&Number.isInteger(m.level)&&m.level>=0&&m.level<20?m.level:0;
  if(random){
   const candidates=[...rooms.values()].filter(a=>a.random&&a.game===m.game&&a.p.length===1&&a.p[0].ws);
   if(candidates.length)return attach(u,candidates[randomInt(candidates.length)])
  }
  let code;do{code=String(randomInt(100000,1000000))}while(rooms.has(code));
  const a={game:m.game,level,random,code,p:[],phase:'wait',round:0,rev:0};
  rooms.set(code,a);return attach(u,a)
 }
 if(m.code!==r.code||m.round!==r.round)return;
 const i=r.p.indexOf(u),v=r.p[1-i];
 if(m.op==='leave')return close(r,'Oda kapandı.');
 if(!v)return;
 if(m.op==='friend'&&!u.request){
  if([u,v].some(x=>sql('SELECT count(*) AS n FROM friends WHERE a=?').get(x.id).n>=50))return err('Arkadaş listesi dolu.');
  u.request=true;
  if(v.request){
   sql('INSERT OR IGNORE INTO friends VALUES (?,?),(?,?)').run(u.id,v.id,v.id,u.id);
   u.request=v.request=false;me(u);me(v)
  }
  return sync(r)
 }
 if(m.op==='ready'&&r.phase==='wait'&&!u.ready&&!blocked(r)){
  u.ready=true;if(v.ready&&!blocked(r))return start(r,false);return sync(r)
 }
 if(r.phase==='done'&&!blocked(r)&&['again','next'].includes(m.op)){
  if(m.op==='next'&&(r.game!=='fener'||r.level>=19))return;
  u.vote=m.op;if(u.vote===v.vote&&!blocked(r))return start(r,m.op==='next');return sync(r)
 }
 if(r.phase!=='play')return;
 if(m.op==='pause'){if(u.pause===!!m.value)return;u.pause=!!m.value;return sync(r)}
 if(blocked(r))return;
 if(r.game==='kutu'&&m.rev!==u.rev){sync(r);return}
 if(r.engine.play(i,m)){
  u.rev++;if(r.engine.over())r.phase='done';sync(r)
 }
}
wss.on('connection',(ws,req)=>{
 const ip=req.socket.remoteAddress;let u,at=0,count=0;
 ws.alive=true;ws.on('pong',()=>ws.alive=true);ws.on('error',()=>ws.terminate());
 const timer=setTimeout(()=>ws.close(),6000);
 ws.on('message',raw=>{
  if(Date.now()-at>1000){at=Date.now();count=0}
  if(++count>80)return ws.close(1008);
  let m;try{m=JSON.parse(raw)}catch{return ws.close(1008)}
  if(typeof m?.op!=='string')return;
  if(m.op!=='input'&&!permit(ip,'actions',600))return ws.close(1008);
  if(u){if(u.ws===ws)act(u,m);return}
  if(m.op!=='hello')return;
  clearTimeout(timer);
  let token=typeof m.token==='string'&&/^[a-f0-9]{64}$/.test(m.token)?m.token:randomBytes(32).toString('hex');
  let id=createHash('sha256').update(token).digest('hex');
  const old=sql('SELECT * FROM player WHERE id=?').get(id);
  if(!old&&!permit(ip,'new',25))return ws.close(1008);
  if(!old){
   token=randomBytes(32).toString('hex');id=createHash('sha256').update(token).digest('hex')
  }
  const name=typeof m.name==='string'?m.name.trim():'';
  const p={name:/^[\p{L}\p{N} _-]{2,16}$/u.test(name)?name:old?.name||'Gezgin',icon:Number.isInteger(m.icon)&&m.icon>=0&&m.icon<6?m.icon:old?.icon||0};
  u=users.get(id)||{id};u.ws?.close(4001);u.room?.engine?.clear?.();
  Object.assign(u,p,{ws,ip});users.set(id,u);
  sql('INSERT OR REPLACE INTO player VALUES (?,?,?,?)').run(id,p.name,p.icon,Date.now());
  send(ws,{t:'hello',token,resume:!!u.room});presence(u);if(u.room)sync(u.room)
 });
 ws.on('close',()=>{
  clearTimeout(timer);if(!u||u.ws!==ws)return;
  u.ws=null;u.until=Date.now()+60000;
  if(u.room){u.room.engine?.clear?.();sync(u.room)}else users.delete(u.id);
  presence(u)
 })
});
setInterval(()=>{
 for(const r of rooms.values())if(r.game==='fener'&&r.phase==='play'&&!blocked(r)){
  r.engine.tick();if(r.engine.over()){r.phase='done';sync(r)}
  else for(const u of r.p)send(u.ws,{t:'frame',data:r.engine.view()})
 }
},1000/30);
setInterval(()=>{
 const now=Date.now();
 for(const r of rooms.values())if(now>r.until||r.p.some(u=>!u.ws&&now>u.until))close(r,'Odanın süresi doldu.');
 for(const [k,v] of rates)if(now>v.end)rates.delete(k)
},1000);
setInterval(()=>{for(const ws of wss.clients){if(!ws.alive)ws.terminate();else{ws.alive=false;ws.ping()}}},5000);
app.listen(port,process.env.HOST||'127.0.0.1',()=>console.log(origin));
