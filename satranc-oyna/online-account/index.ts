import {createAccountHandler} from './edge.mjs';
import {autoAdmission} from './admission.mjs';
const url=Deno.env.get('SUPABASE_URL');
const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const anon=Deno.env.get('SUPABASE_ANON_KEY');
if(!url||!service||!anon)throw new Error('Server environment missing');
const rpc=async(name:string,args:object)=>{
 const res=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{'Content-Type':'application/json','apikey':service,'Authorization':'Bearer '+service},body:JSON.stringify(args),signal:AbortSignal.timeout(7000)});
 if(!res.ok)throw new Error('RPC unavailable');return await res.json();
};
const verifyUser=async(jwt:string)=>{
 const response=await fetch(url+'/auth/v1/user',{headers:{apikey:anon,Authorization:'Bearer '+jwt},signal:AbortSignal.timeout(7000)});
 if(response.status===401||response.status===403)return null;
 if(!response.ok)throw new Error('Identity service unavailable');
 return await response.json();
};
// Candidate remains closed until exact authorized origin and verified release gates are set.
const origins:string[]=[];
// Existing QA allowlist preserved. Auto-admission is bounded and default-off.
const allowUser=autoAdmission(rpc);
Deno.serve(createAccountHandler({rpc,verifyUser,allowedOrigins:origins,allowUser}));
