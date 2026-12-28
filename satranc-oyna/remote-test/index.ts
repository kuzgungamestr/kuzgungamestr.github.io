import{createHandler}from'./edge.mjs';
const url=Deno.env.get('SUPABASE_URL');
const service=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
if(!url||!service)throw new Error('Server environment missing');
const rpc=async(name:string,args:object)=>{
 const res=await fetch(url+'/rest/v1/rpc/'+name,{method:'POST',headers:{'Content-Type':'application/json','apikey':service,'Authorization':'Bearer '+service},body:JSON.stringify(args)});
 if(!res.ok)throw new Error('RPC unavailable');return await res.json();
};
// Set exact private preview origin before deploy; no wildcard CORS.
const origins:string[]=[]; // deliberately closed in source candidate
Deno.serve(createHandler({rpc,allowedOrigins:origins}));
