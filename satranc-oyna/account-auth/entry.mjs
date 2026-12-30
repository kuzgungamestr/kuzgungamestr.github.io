import { GoTrueClient } from '@supabase/auth-js';
export function createChessAuth({url,key,storage=globalThis.sessionStorage}) {
 const client=new GoTrueClient({url:url.replace(/\/$/,'')+'/auth/v1',headers:{apikey:key,Authorization:'Bearer '+key},storage,storageKey:'kzg-chess-account-auth-v1',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'});
 return client;
}
