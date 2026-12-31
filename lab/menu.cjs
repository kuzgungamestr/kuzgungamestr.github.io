const {ac,chromium,webkit,O}=require('./ortak.cjs');
(async()=>{const w=await webkit.launch();
for(const [ek,B] of [['-dik',{}],['-yatay',{en:844,boy:390}]]){
 try{const p=await ac(w,'A',B);await p.goto(O+'/iki-kisilik-futbol/');await p.waitForTimeout(5000);await p.locator('#online').click({timeout:15000});await p.waitForTimeout(600);await p.kare('n1-mac'+ek);await p.click('[data-go=ko-lobby]');await p.waitForURL('**/online/?oyun=mac',{timeout:15000});await p.waitForTimeout(1500);await p.kare('n2-online'+ek);console.log('GECTI mac girisi'+ek);
 await p.goto(O+'/iki-kisilik-futbol/');await p.waitForTimeout(4000);await p.locator('#online').click({timeout:15000});await p.fill('#ticket','123456');await p.click('[data-go=net-join]');await p.waitForFunction(()=>location.pathname==='/online/'&&document.getElementById('code')?.value==='123456',null,{timeout:15000});console.log('GECTI kodla giris'+ek)}catch(e){console.log('KALDI mac'+ek,e.message.slice(0,300))}
 try{const p=await ac(w,'A',B);await p.goto(O+'/mangala-oyna/');await p.waitForTimeout(4000);await p.kare('n3-mangala'+ek);await p.locator('a[href="/online/?oyun=mangala"]').first().click({timeout:15000});await p.waitForURL('**/online/?oyun=mangala',{timeout:15000});console.log('GECTI mangala girisi'+ek)}catch(e){console.log('KALDI mangala'+ek,e.message.slice(0,300))}
}await w.close()})();
