import {makeHandler} from './handler.mjs';
const url=Deno.env.get('SUPABASE_URL');
const secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if(!url||!secret)throw new Error('missing server configuration');
const rpc=async (name:string,args:Record<string,unknown>)=>{
 const response=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{'Content-Type':'application/json',apikey:secret,Authorization:'Bearer '+secret},body:JSON.stringify(args)});
 const data=await response.json();
 if(!response.ok){
  const msg=String(data?.message||'');
  const kind=/quota/.test(msg)?'quota':/room unavailable/.test(msg)?'room':/stale revision|not your turn/.test(msg)?'move':'server';
  throw {kind};
 }
 return data;
};
Deno.serve(makeHandler({rpc,secret,enabled:true}));
