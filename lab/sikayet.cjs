// canli sitede bir deneme sikayeti gonderir
const {ac,chromium,O}=require('./ortak.cjs');
const ok=(ad,s)=>console.log(s?'GECTI':'KALDI',ad);
const bekle=async(p,f,ms=20000)=>{try{await p.waitForFunction(f,null,{timeout:ms});return true}catch{return false}};
const ad=(p,n)=>p.evaluate(n=>{const i=document.getElementById('name');i.value=n;i.dispatchEvent(new Event('input',{bubbles:true}))},n);
const gor=()=>window.KsDurum&&!document.getElementById('ks')?.hidden;
(async()=>{const t=await chromium.launch();try{
 const a=await ac(t,'A'),b=await ac(t,'B');
 await a.goto(O+'/online/?oyun=tavla');await ad(a,'Deneme A');await a.click('#create');await a.waitForSelector('.code',{timeout:20000});const kod=(await a.textContent('.code')).trim();
 await b.goto(O+'/online/#'+kod);await ad(b,'Deneme B');await b.click('#join button');
 ok('oda',await bekle(a,gor)&&await bekle(b,gor));
 for(const p of [a,b]){await p.click('#ks-soz');await p.click('text=Yazış');await p.click('text=15 ve üstü');await p.click('.ks-ikili .ks-altin')}
 await a.fill('#ks-yaz input','Deneme mesajı');await a.press('#ks-yaz input','Enter');ok('yazi',await bekle(b,()=>/Deneme mesajı/.test(document.getElementById('ks-liste')?.textContent||'')));
 await b.click('[aria-label^=Oyuncular]');await b.click('text=Şikayet et');await b.waitForTimeout(300);await b.kare('90-sikayet');await b.click('text=Rahatsız ediyor');ok('sikayet',await bekle(b,()=>/bize ulaştı/.test(document.getElementById('ks-panel')?.textContent||'')));await b.kare('91-sikayet');
 for(const p of [a,b]){await p.click('#ks-panel [aria-label=Kapat]').catch(()=>{});await p.click('#leave',{timeout:3000}).catch(()=>{});await p.context().close()}
}catch(e){console.log('KALDI',String(e.message).slice(0,500))}await t.close()})();
