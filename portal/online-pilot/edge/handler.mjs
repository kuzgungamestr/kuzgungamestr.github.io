import M from './mangala.js';
const ORIGIN='https://kuzgungames.com.tr';
const hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');
const digest=async x=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x)));
const rand=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const uuid=x=>typeof x==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(x);
const token=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const shape=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
class Reject extends Error{constructor(status,message){super(message);this.status=status}}
const reject=(status,message)=>{throw new Reject(status,message)};
async function limitedBody(req){
 if(Number(req.headers.get('content-length')||0)>65536)reject(413,'İstek çok büyük.');
 const reader=req.body?.getReader();if(!reader)reject(400,'İstek eksik.');
 const chunks=[];let size=0;try{while(true){const r=await reader.read();if(r.done)break;size+=r.value.length;if(size>65536){await reader.cancel();reject(413,'İstek çok büyük.')}chunks.push(r.value)}}finally{reader.releaseLock()}
 const data=new Uint8Array(size);let at=0;for(const c of chunks){data.set(c,at);at+=c.length}try{return JSON.parse(new TextDecoder().decode(data))}catch{reject(400,'Geçersiz istek.')}
}
export function makeHandler({rpc,secret,enabled=true}){
 return async req=>{
 const origin=req.headers.get('origin');const cors={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Headers':'content-type,x-kuzgun-guest','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Vary':'Origin','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'};
 const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:cors});
 if(origin&&origin!==ORIGIN)return reply(403,{error:'Bu kaynak kullanılamaz.'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return reply(405,{error:'POST gerekli.'});
 try{
  const b=await limitedBody(req);if(!b||typeof b.action!=='string')reject(400,'Geçersiz istek.');
  if(b.action==='health'&&shape(b,['action']))return reply(200,{ok:true,version:'friends-v1',rooms:enabled});
  if(!enabled)reject(503,'Bakım sürüyor.');
  // No raw address is stored. Gateway address is only a supplementary limit;
  // the database also enforces global issuance and per-guest quotas.
  const addr=(req.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim().slice(0,128);
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const bucket=hex(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(addr)));
  if(b.action==='consent'){
   if(!shape(b,['action','policy'])||b.policy!=='rank-v1')reject(400,'Açık katılım gerekiyor.');
   const t=rand(32),p=await rpc('kuzgun_rank_v1_guest_issue',{p_hash:await digest(t),p_bucket:bucket,p_policy:b.policy});
   return reply(200,{token:t,alias:p.alias});
  }
  const t=req.headers.get('x-kuzgun-guest');
  if(!token(t))reject(401,'Misafir oturumu gerekli.');
  const u=await rpc('kuzgun_rank_v1_guest_verify',{p_hash:await digest(t)});if(!uuid(u))reject(401,'Oturum geçersiz veya süresi doldu.');
  if(!await rpc('kuzgun_rank_v1_quota',{p_key:'api-'+u,p_max:5000}))reject(429,'Günlük istek sınırına ulaşıldı.');
  switch(b.action){
   case 'remove':
    if(!shape(b,['action']))reject(400,'Geçersiz istek.');
    return reply(200,{removed:await rpc('kuzgun_rank_v1_guest_remove',{p_user:u})});
   case 'room-create':{
    if(!shape(b,['action']))reject(400,'Geçersiz istek.');
    const code=rand(12);const state=await rpc('kuzgun_room_v1_create',{p_user:u,p_hash:await digest(code)});
    return reply(200,{...state,code});
   }
   case 'room-join':{
    if(!shape(b,['action','code'])||typeof b.code!=='string'||!(/^[a-f0-9]{24}$/.test(b.code)))reject(400,'Davet geçersiz.');
    if(!await rpc('kuzgun_rank_v1_quota',{p_key:'join-'+u,p_max:25}))reject(429,'Davet deneme sınırı.');
    return reply(200,await rpc('kuzgun_room_v1_join',{p_user:u,p_hash:await digest(b.code)}));
   }
   case 'room-read':
    if(!shape(b,['action','room'])||!uuid(b.room))reject(400,'Geçersiz oda.');
    return reply(200,await rpc('kuzgun_room_v1_read',{p_user:u,p_room:b.room}));
   case 'room-move':{
    if(!shape(b,['action','room','revision','well'])||!uuid(b.room)||!Number.isSafeInteger(b.revision)||b.revision<0||!Number.isSafeInteger(b.well)||b.well<0||b.well>13)reject(400,'Geçersiz hamle.');
    const r=await rpc('kuzgun_room_v1_read',{p_user:u,p_room:b.room});
    if(!r.ready||r.revision!==b.revision||r.state.done||r.state.turn!==r.seat||!M.valid(r.state)||r.state.moves!==r.revision)reject(409,'Sıra veya masa değişti; yeniden dene.');
    const m=M.move(r.state,b.well);if(!m||!M.valid(m.state))reject(400,'Bu kuyu oynanamaz.');
    return reply(200,await rpc('kuzgun_room_v1_commit',{p_user:u,p_room:b.room,p_rev:r.revision,p_board:m.state}));
   }
   default:reject(400,'Bilinmeyen işlem.');
  }
 }catch(e){
  if(e instanceof Reject)return reply(e.status,{error:e.message});
  // Database errors are never forwarded verbatim.
  const kind=e?.kind;
  if(kind==='quota')return reply(429,{error:'İstek sınırına ulaşıldı.'});
  if(kind==='room')return reply(404,{error:'Oda kullanılamıyor.'});
  if(kind==='move')return reply(409,{error:'Masa değişti; yeniden dene.'});
  return reply(503,{error:'Bağlantı kurulamadı; yeniden dene.'});
 }
 };
}
