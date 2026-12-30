// Only active for an explicitly configured account candidate, not the old private code beta.
export async function openChessAccount({url,key}) {
 if(!/^https:\/\/[a-z0-9.-]+\.supabase\.co$/i.test(url)||!/^sb_publishable_/.test(key))throw Error('Hesap bağlantısı yapılandırılmadı');
 const {createChessAuth}=await import('./vendor/chess-auth.mjs');
 return createChessAuth({url,key});
}
