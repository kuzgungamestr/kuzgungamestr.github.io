import {makeHandler} from './handler.mjs';
const url=Deno.env.get('SUPABASE_URL'),secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if(!url||!secret)throw Error('missing server configuration');
const rpc=async(name:string,args:Record<string,unknown>)=>{
 const r=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{'Content-Type':'application/json',apikey:secret,Authorization:'Bearer '+secret},body:JSON.stringify(args)});
 const j=await r.json();if(!r.ok){const m=String(j?.message||'');throw {kind:/quota/.test(m)?'quota':/challenge unavailable/.test(m)?'missing':/stale revision/.test(m)?'stale':/too fast/.test(m)?'fast':'server'}}
 return j;
};
// Staging only: public ranking remains disabled while gateway and DB controls are verified.
// Production activation requires the final verification/approval.
Deno.serve(makeHandler({rpc,secret,enabled:false}));
