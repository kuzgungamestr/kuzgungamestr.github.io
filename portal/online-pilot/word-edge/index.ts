import {makeHandler} from './handler.mjs';
const url=Deno.env.get('SUPABASE_URL'),secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if(!url||!secret)throw Error('missing server configuration');
const rpc=async(name:string,args:Record<string,unknown>)=>{
 const r=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{'Content-Type':'application/json',apikey:secret,Authorization:'Bearer '+secret},body:JSON.stringify(args)});
 const j=await r.json();if(!r.ok){const m=String(j?.message||'');throw {kind:/quota/.test(m)?'quota':/challenge unavailable/.test(m)?'missing':/stale revision/.test(m)?'stale':/too fast/.test(m)?'fast':'server'}}
 return j;
};
// Fail closed unless an isolated, separately verified release explicitly enables it.
Deno.serve(makeHandler({rpc,secret,enabled:Deno.env.get('KUZGUN_WORD_RANK_ENABLED')==='true'}));
