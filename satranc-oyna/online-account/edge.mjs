// Separate account-only candidate. No test gate, no guest ranking, no private test state.
import {createHash} from 'node:crypto';
import {act} from './core.mjs';
const sha=s=>createHash('sha256').update(s).digest('hex');
export function createAccountHandler({rpc,verifyUser,allowedOrigins,ready=()=>true,allowUser=async()=>false}){
 const allowed=new Set(allowedOrigins);
 return async req=>{
  const origin=req.headers.get('origin')||'';
  const headers={'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Vary':'Origin'};
  if(allowed.has(origin)){headers['Access-Control-Allow-Origin']=origin;headers['Access-Control-Allow-Headers']='content-type,authorization,apikey';headers['Access-Control-Allow-Methods']='POST,OPTIONS'}
  const out=(n,x)=>new Response(JSON.stringify(x),{status:n,headers});
  if(!allowed.has(origin))return out(403,{error:'İzinli satranç adresi gerekli'});
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(req.method!=='POST')return out(405,{error:'POST gerekli'});
  const auth=req.headers.get('authorization')||'';
  if(!/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(auth)||auth.length>8192)return out(401,{error:'Hesabınla giriş yap'});
  let user;
  try{user=await verifyUser(auth.slice(7))}catch{return out(503,{error:'Kimlik doğrulama sunucusu erişilemiyor'})}
  if(!user||!user.email_confirmed_at||user.is_anonymous===true||!(/^[a-f0-9-]{36}$/i.test(user.id)))return out(401,{error:'Doğrulanmış hesabınla giriş yap'});
  if(!ready())return out(503,{error:'Hesaplı beta henüz açık değil'});
  if(Number(req.headers.get('content-length')||0)>4096)return out(413,{error:'İstek çok büyük'});
  let text='',reader=req.body?.getReader();if(!reader)return out(400,{error:'Geçersiz istek'});
  let total=0,decoder=new TextDecoder();
  try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>4096){await reader.cancel();return out(413,{error:'İstek çok büyük'})}text+=decoder.decode(value,{stream:true})}text+=decoder.decode()}catch{return out(400,{error:'Geçersiz istek'})}
  let j;try{j=JSON.parse(text)}catch{return out(400,{error:'Geçersiz JSON'})}
  if(!j||typeof j!=='object'||Array.isArray(j)||typeof j.action!=='string')return out(400,{error:'Geçersiz istek'});
  try{if(!await allowUser(user.id,user))return out(403,{error:'Google hesabın doğrulandı. Özel maç testi şu anda kapalı, dolu veya süresi sona erdi; misafir antrenmanı açık.'})}catch{return out(503,{error:'Hesap izin denetimi erişilemiyor'})}
  // UID is taken exclusively from verified GoTrue user response; browser token, profile and user_id are ignored.
  // This stable server-only mapping is never treated as an externally accepted bearer secret.
  const token=sha('kuzgun-chess-account-v1:'+user.id);
  const key=sha('kuzgun-chess-account-rate-v1:'+user.id);
  const input={...j,token};delete input.user_id;delete input.accountId;delete input.ranked;delete input.profile;
  if(['transfer-use','transfer-create'].includes(input.action))return out(403,{error:'Diğer cihazda aynı hesabınla giriş yap'});
  if(input.action==='capabilities')return out(200,{rankedControls:['10+0'],account:true});
  if(input.action==='queue'&&input.control!=='10+0')return out(400,{error:'İlk hesaplı beta 10+0 süre havuzuyla açılır'});
  try{
   for(let attempt=0;attempt<4;attempt++){
    const rows=await rpc('kuzgun_chess_account_read_v1',{});const current=rows?.[0];
    if(!current)return out(503,{error:'Beta kapasitesi kapalı veya günlük limit doldu'});
    const x=act(current.payload,input,key,token);
    const ok=await rpc('kuzgun_chess_account_cas_v1',{p_revision:current.revision,p_payload:x.data});
    if(ok){const body={...x.result};if('token' in body)body.token='account';return out(x.status,body)}
   }
   return out(409,{error:'Masa sürümü değişti, tekrar dene'});
  }catch{return out(503,{error:'Satranç sunucusu erişilemiyor'})}
 }
}
