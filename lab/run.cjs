const {ac,oda,basla,chromium,webkit,O}=require('./ortak.cjs');
const {execSync}=require('child_process');
const D=p=>p.evaluate(()=>window.KsDurum?.());
const ok=(ad,s)=>console.log(s?'GECTI':'KALDI',ad);
const bekle=async(p,f,ms=15000,...a)=>{try{await p.waitForFunction(f,...(a.length?a:[null]),{timeout:ms});return true}catch{return false}};
const adim=async(ad,f)=>{try{await f()}catch(e){console.log('KALDI',ad,String(e.message).slice(0,400))}};
async function cift(t,g,secenek={}){const a=await ac(t,'A',secenek),b=await ac(t,'B',secenek);await oda(a,b,g);return [a,b]}
const son=async(...p)=>{for(const x of p){await x.click('#leave',{timeout:1500}).catch(()=>{});await x.context().close()}};
(async()=>{
 const t=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--autoplay-policy=no-user-gesture-required']});
 const w=await webkit.launch();
 await Promise.all([
 adim('pr1',async()=>{const S={acik:'{yazi:false,ses:false}'},[a,b]=await cift(t,'kutu',S);ok('pr1 cubuk',await bekle(a,()=>!document.getElementById('ks')?.hidden)&&await bekle(b,()=>!document.getElementById('ks')?.hidden));await a.evaluate(()=>{localStorage['ks.yas']='15'});
  ok('pr1 mikrofon yok',await a.locator('#ks-mik').isHidden());await a.click('#ks-soz');const m=await a.textContent('#ks-panel');ok('pr1 yazi yok',!/Yazış/.test(m));await a.waitForTimeout(300);await a.kare('70-pr1');await a.click('text=Selam komşu!');ok('pr1 soz',await bekle(b,()=>/Selam/.test(document.querySelector('.ks-soz')?.textContent||'')));
  await b.waitForTimeout(3000);await b.click('#ks-soz');await b.click('[aria-label^=Oyuncular]');await b.waitForTimeout(300);await b.kare('71-pr1');await b.click('text=Şikayet et');await b.waitForTimeout(300);await b.kare('72-pr1');await b.click('text=Başka bir şey');await b.click('.ks-ikili .ks-altin');ok('pr1 engel',await bekle(b,()=>/Engellendi/.test(document.getElementById('ks-panel')?.textContent||'')));await son(a,b)}),
 adim('pr2',async()=>{const S={acik:'{yazi:true,ses:false}'},[a,b]=await cift(t,'mangala',S);for(const p of [a,b]){await bekle(p,()=>!document.getElementById('ks')?.hidden);await p.evaluate(()=>{localStorage['ks.yas']='15'});await p.click('#ks-soz');await p.click('text=Yazış');await p.click('.ks-ikili .ks-altin')}
  ok('pr2 mikrofon yok',await a.locator('#ks-mik').isHidden());await a.waitForSelector('#ks-yaz input');await a.fill('#ks-yaz input','bak www.ornek.com');await a.press('#ks-yaz input','Enter');await a.waitForTimeout(900);await a.fill('#ks-yaz input','Selam');await a.press('#ks-yaz input','Enter');ok('pr2 yazi',await bekle(b,()=>/Selam/.test(document.getElementById('ks-liste')?.textContent||'')));await a.waitForTimeout(600);await a.kare('73-pr2');await son(a,b)}),
 adim('telsiz',async()=>{
  const [a,b]=await cift(t,'satranc');for(const p of [a,b]){await p.context().grantPermissions(['microphone'],{origin:O});await p.evaluate(()=>{localStorage['ks.yas']='15'})}
  await bekle(a,()=>!document.getElementById('ks')?.hidden);await bekle(b,()=>!document.getElementById('ks')?.hidden);
  // dogrudan baglantiyi boz: aday adresleri at
  for(const p of [a,b])await p.evaluate(()=>{const s=RTCPeerConnection.prototype.setRemoteDescription;RTCPeerConnection.prototype.setRemoteDescription=function(d){return s.call(this,{type:d.type,sdp:d.sdp.replace(/a=candidate.*\r\n/g,'').replace(/a=ice-pwd:.*/g,'a=ice-pwd:aaaaaaaaaaaaaaaaaaaaaaaa')})};addEventListener('ks-telsiz',e=>window.__tel=e.detail.n)});
  await a.click('#ks-mik');await a.click('.ks-ikili .ks-altin');await b.waitForSelector('#ks-istek');await b.click('#ks-istek button >> nth=0');await b.click('.ks-ikili .ks-altin');
  ok('telsize gecti',await bekle(a,()=>KsDurum().sesHal==='telsiz',45000)&&await bekle(b,()=>KsDurum().sesHal==='telsiz',20000));for(const p of [a,b])await p.click('[aria-label=Kapat]').catch(()=>{});await a.kare('40-telsiz');
  await a.click('#ks-mik');await a.waitForTimeout(1500);await a.kare('41-telsiz');const k=await a.locator('#ks-mik').boundingBox();await a.mouse.move(k.x+k.width/2,k.y+20);await a.mouse.down();await a.waitForTimeout(2500);await a.kare('42-kayit');await a.mouse.up();
  ok('telsiz geldi',await bekle(b,()=>window.__tel>20000));console.log('ornek',await b.evaluate(()=>window.__tel));await b.kare('43-telsizgeldi');await son(a,b)}),
 adim('okey',async()=>{
  const p=[];for(const n of 'ABCD')p.push(await ac(t,n));const [a,b,c,d]=p;await oda(a,b,'satranc').catch(()=>{});await a.click('#leave').catch(()=>{});await a.waitForTimeout(500);
  await a.goto(O+'/online/?oyun=okey');await a.fill('#name','Masa A');await a.click('#create');await a.waitForSelector('.code',{timeout:20000});const kod=(await a.textContent('.code')).trim();
  for(const [x,n] of [[b,'Masa B'],[c,'Masa C'],[d,'Masa D']]){await x.goto(O+'/online/#'+kod);await x.fill('#name',n);await x.click('#join button');await x.waitForTimeout(900)}
  ok('okey dort kisi',await bekle(a,()=>KsDurum?.().bilgi&&/4\/4/.test(document.getElementById('game').textContent)));
  for(const x of p){await x.evaluate(()=>{localStorage['ks.yas']='15';addEventListener('ks-telsiz',e=>window.__tel=e.detail.n)});await x.context().grantPermissions(['microphone'],{origin:O})}
  for(const x of [a,b,c]){await x.waitForTimeout(400);await x.click('#ks-soz');await x.click('text=Yazış');await x.click('.ks-ikili .ks-altin')}
  await a.waitForSelector('#ks-yaz input');await a.fill('#ks-yaz input','Herkese selam');await a.press('#ks-yaz input','Enter');
  ok('okey yazi acana gitti',await bekle(b,()=>/Herkese selam/.test(document.getElementById('ks-liste')?.textContent||''))&&await bekle(c,()=>/Herkese selam/.test(document.getElementById('ks-liste')?.textContent||'')));await c.kare('60-okey');ok('okey yazi acmayana gitmedi',(await d.evaluate(()=>KsDurum().satir))===0);
  for(const x of [a,b]){await x.click('[aria-label=Kapat]');await x.click('#ks-mik');await x.click('.ks-ikili .ks-altin');await x.waitForTimeout(500);await x.click('[aria-label=Kapat]').catch(()=>{})}
  ok('okey telsiz',await bekle(a,()=>KsDurum().sesHal==='telsiz'));await a.click('#ks-mik');await a.waitForTimeout(1200);const k=await a.locator('#ks-mik').boundingBox();await a.mouse.move(k.x+k.width/2,k.y+20);await a.mouse.down();await a.waitForTimeout(1800);await a.mouse.up();ok('okey telsiz geldi',await bekle(b,()=>window.__tel>9000));
  await a.kare('61-okey');for(const x of p)await x.context().close()}),
 adim('dar yatay',async()=>{const [a,b]=await cift(t,'mac',{en:740,boy:360});await basla(a,b);await a.waitForTimeout(1500);await a.click('#ks-soz');await a.waitForTimeout(400);await a.kare('65-yatay');await a.click('.ks-tepcay');await b.waitForTimeout(1300);await b.kare('66-yatay');await son(a,b)}),
 ]);
 await t.close();await w.close();
})();
