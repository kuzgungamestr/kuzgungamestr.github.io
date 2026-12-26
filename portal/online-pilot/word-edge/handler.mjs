import {fresh,step,view,validPuzzle} from './word.mjs';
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
const mode=m=>['normal','hard'].includes(m);
const period=p=>['day','week','all'].includes(p);
const projection=(r,event=null)=>({id:r.id,day:r.day,mode:r.mode,revision:r.revision,expiresAt:r.expiresAt,game:view(r.board,r.state),event});
export function makeHandler({rpc,secret,enabled=false}){
 return async req=>{
 const cors={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Headers':'authorization,apikey,content-type,x-kuzgun-guest','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store','Vary':'Origin','Content-Type':'application/json; charset=utf-8','X-Content-Type-Options':'nosniff'};
 const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:cors});
 const origin=req.headers.get('origin');if(origin&&origin!==ORIGIN)return reply(403,{error:'Bu kaynak kullanılamaz.'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method!=='POST')return reply(405,{error:'POST gerekli.'});
 try{
 const b=await limitedBody(req);if(!b||typeof b.action!=='string')reject(400,'Geçersiz istek.');
 if(b.action==='health'&&shape(b,['action']))return reply(200,{ok:true,ranked:enabled,version:'word-v1'});
 if(!enabled)reject(503,'Sıralama henüz açık değil.');
 const addr=(req.headers.get('x-forwarded-for')||'unknown').split(',')[0].trim().slice(0,128);
 const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
 const bucket=hex(await crypto.subtle.sign('HMAC',k,new TextEncoder().encode(addr)));
 if(b.action==='consent'){
  if(!shape(b,['action','policy'])||b.policy!=='rank-v1')reject(400,'Açık katılım gerekiyor.');
  const t=rand(32),p=await rpc('kuzgun_rank_v1_guest_issue',{p_hash:await digest(t),p_bucket:bucket,p_policy:b.policy});
  return reply(200,{token:t,alias:p.alias});
 }
 const t=req.headers.get('x-kuzgun-guest');let u=null;
 if(t){if(!token(t))reject(401,'Misafir oturumu geçersiz.');u=await rpc('kuzgun_rank_v1_guest_verify',{p_hash:await digest(t)});if(!uuid(u))reject(401,'Misafir oturumu geçersiz.')}
 if(b.action==='list'){
  if(!shape(b,['action','mode','period'])||!mode(b.mode)||!period(b.period))reject(400,'Geçersiz sıralama.');
  if(!await rpc('kuzgun_rank_v1_quota',{p_key:'word-list-'+(u||bucket),p_max:300})||!await rpc('kuzgun_rank_v1_quota',{p_key:'word-list-global',p_max:2500}))reject(429,'Liste istek sınırı.');
  return reply(200,await rpc('kuzgun_word_v1_list',{p_user:u,p_mode:b.mode,p_period:b.period}));
 }
 if(!u)reject(401,'Misafir oturumu gerekli.');
 if(b.action==='remove'&&shape(b,['action']))return reply(200,{removed:await rpc('kuzgun_rank_v1_guest_remove',{p_user:u})});
 if(!await rpc('kuzgun_rank_v1_quota',{p_key:'word-api-'+u,p_max:1500})||!await rpc('kuzgun_rank_v1_quota',{p_key:'word-api-global',p_max:6000}))reject(429,'Günlük istek sınırı.');
 if(b.action==='read'&&shape(b,['action','mode'])&&mode(b.mode)){
  const r=await rpc('kuzgun_word_v1_read',{p_user:u,p_mode:b.mode});return reply(200,r?projection(r):null);
 }
 if(b.action==='start'&&shape(b,['action','mode','policy'])&&mode(b.mode)&&b.policy==='word-public-score-v1'){
  const c=await rpc('kuzgun_word_v1_challenge',{p_mode:b.mode});if(!validPuzzle(c.board))reject(503,'Hat hazır değil.');
  const s=fresh(c.board,b.mode,c.seed);
  const r=await rpc('kuzgun_word_v1_start',{p_user:u,p_mode:b.mode,p_policy:b.policy,p_day:c.day,p_state:s});return reply(200,projection(r));
 }
 if(b.action==='move'&&shape(b,['action','mode','id','revision','move'])&&mode(b.mode)&&uuid(b.id)&&Number.isInteger(b.revision)&&b.revision>=0&&b.revision<600){
  const r=await rpc('kuzgun_word_v1_read',{p_user:u,p_mode:b.mode});
  if(!r||r.id!==b.id||r.revision!==b.revision||r.status!=='playing')reject(409,'Sefer değişti; tekrar bağlan.');
  const m=step(r.board,r.state,b.move);if(!m)reject(400,'Geçersiz hamle.');
  const v=view(r.board,m.state);const saved=await rpc('kuzgun_word_v1_commit',{p_user:u,p_mode:b.mode,p_run:b.id,p_revision:b.revision,p_state:m.state,p_score:v.score,p_mistakes:v.mistakes,p_status:v.status});
  return reply(200,projection(saved,m.event));
 }
 reject(400,'Geçersiz işlem.');
 }catch(e){
 if(e instanceof Reject)return reply(e.status,{error:e.message});
 if(e?.kind==='quota')return reply(429,{error:'İstek sınırına ulaşıldı.'});
 if(e?.kind==='missing')return reply(404,{error:'Bugünkü hat henüz hazır değil veya süresi doldu.'});
 if(e?.kind==='stale')return reply(409,{error:'Sefer değişti; tekrar bağlan.'});
 if(e?.kind==='fast')return reply(409,{error:'Biraz bekleyip tekrar dene.'});
 return reply(503,{error:'Bağlantı kurulamadı; tekrar dene.'});
 }
 };
}
