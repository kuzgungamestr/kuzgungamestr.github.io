// PRIVATE TEST ONLY. Endpoint gate is typed by the tester; never embedded in source.
import{createHash}from'node:crypto';
import{act}from'./core.mjs';
export function createHandler({rpc,allowedOrigins,clock=Date.now}){
const allowed=new Set(allowedOrigins);
return async req=>{
 const origin=req.headers.get('origin')||'';
 const header={'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
 if(allowed.has(origin)){header['Access-Control-Allow-Origin']=origin;header['Vary']='Origin';header['Access-Control-Allow-Headers']='content-type,x-kuzgun-chess-test,authorization,apikey';header['Access-Control-Allow-Methods']='POST,OPTIONS'}
 const respond=(status,data)=>new Response(JSON.stringify(data),{status,headers:header});
 if(origin&&!allowed.has(origin))return respond(403,{error:'İzinli test adresi gerekli'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:header});
 if(req.method!=='POST')return respond(405,{error:'POST gerekli'});
 const gate=req.headers.get('x-kuzgun-chess-test')||'';
 if(!/^[a-f0-9]{48}$/.test(gate))return respond(403,{error:'Özel test kodu gerekli'});
 if(Number(req.headers.get('content-length')||0)>4096)return respond(413,{error:'İstek çok büyük'});
 let text='',reader=req.body?.getReader();if(!reader)return respond(400,{error:'Geçersiz istek'});
 let total=0,decoder=new TextDecoder();try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>4096){await reader.cancel();return respond(413,{error:'İstek çok büyük'})}text+=decoder.decode(value,{stream:true})}text+=decoder.decode()}catch{return respond(400,{error:'Geçersiz istek'})}
 let j;try{j=JSON.parse(text)}catch{return respond(400,{error:'Geçersiz JSON'})}
 // No raw address or test gate stored in application state.
 const key=createHash('sha256').update(gate).digest('hex');
 try{
  for(let attempt=0;attempt<4;attempt++){
   let rows=await rpc('kuzgun_chess_test_read_v1',{p_gate:key});let current=rows?.[0];if(!current)return respond(403,{error:'Test kodu geçersiz, süre veya istek hakkı doldu'});
   const clientKey=typeof j?.token==='string'?createHash('sha256').update(j.token).digest('hex').slice(0,20):'unregistered';
   const x=act(current.payload,j,clientKey);
   const ok=await rpc('kuzgun_chess_test_cas_v1',{p_gate:key,p_revision:current.revision,p_payload:x.data});
   if(ok)return respond(x.status,x.result);
  }
  return respond(409,{error:'Masa sürümü değişti, yeniden dene'});
 }catch{return respond(503,{error:'Özel test sunucusu erişilemiyor'})}
}
}
