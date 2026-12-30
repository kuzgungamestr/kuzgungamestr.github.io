// Authentication facts are server-side GoTrue metadata, never request-provided claims.
export function googleVerified(user){
 const m=user?.app_metadata;
 return !!(user?.email_confirmed_at && user.is_anonymous!==true &&
   (m?.provider==='google'||(Array.isArray(m?.providers)&&m.providers.includes('google'))));
}
export function autoAdmission(rpc){
 return async (id,user)=>await rpc('kuzgun_chess_account_admit_v2',{p_user_id:id,p_google_verified:googleVerified(user)})===true;
}
