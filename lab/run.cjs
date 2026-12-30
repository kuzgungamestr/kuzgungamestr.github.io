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
 adim('sozler+yazi+ses',async()=>{
  const [a,b]=await cift(t,'kutu');await a.context().grantPermissions(['microphone'],{origin:O});await b.context().grantPermissions(['microphone'],{origin:O});
  ok('cubuk',await bekle(a,()=>!document.getElementById('ks')?.hidden)&&await bekle(b,()=>!document.getElementById('ks')?.hidden));
  await a.waitForTimeout(1500);await a.kare('1-cubuk');
  await a.click('#ks-soz');await a.waitForTimeout(400);await a.kare('2-panel');
  await a.click('text=Selam komşu!');await a.waitForTimeout(260);await a.kare('3-ucus');
  ok('soz geldi',await bekle(b,()=>/Selam komşu/.test(document.querySelector('.ks-soz')?.textContent||'')));await b.kare('4-soz');
  await b.waitForTimeout(3200);await b.click('#ks-soz');await b.click('.ks-tepki button >> nth=1');ok('tepki geldi',await bekle(a,()=>!!document.querySelector('.ks-buyuk')));await a.kare('5-tepki');
  await a.click('#ks-cay');ok('cay geldi',await bekle(b,()=>!!document.getElementById('ks-bardak')));await b.waitForTimeout(900);await b.kare('6-cay');
  await b.click('#ks-bardak');ok('sag ol',await bekle(a,()=>/sağ ol/.test(document.getElementById('ks-sahne').textContent)));
  await a.click('[data-op=ready]');await a.waitForTimeout(600);await b.click('[data-op=ready]');await a.waitForTimeout(2500);await a.kare('7-oyunda');
  // yazi
  await a.click('#ks-soz');await a.click('text=Yazış');await a.waitForTimeout(300);await a.kare('8-yas');await a.click('text=15 ve üstü');await a.waitForTimeout(300);await a.kare('9-ac');
  await a.click('.ks-ikili .ks-altin');ok('istek gitti',await bekle(b,()=>/yazışmak istiyor/.test(document.getElementById('ks-istek')?.textContent||'')));await b.kare('10-istek');await a.kare('10b-bekliyor');
  await b.click('#ks-istek button >> nth=0');await b.click('text=15 ve üstü');await b.click('.ks-ikili .ks-altin');
  ok('iki taraf acik',await bekle(a,()=>!!document.querySelector('#ks-yaz input'))&&await bekle(b,()=>!!document.querySelector('#ks-yaz input')));
  const yazdir=async(p,x)=>{await p.fill('#ks-yaz input',x);await p.press('#ks-yaz input','Enter');await p.waitForTimeout(1100)};
  await yazdir(a,'Hangi kutuyu seçtin?');await yazdir(b,'Söylemem 😄');await yazdir(b,'amk çok iyi');await yazdir(a,'0532 123 45 67');await yazdir(a,'bak www.ornek.com');
  await a.kare('11-yazi');await b.kare('11-yazi');
  const am=await a.textContent('#ks-liste'),bm=await b.textContent('#ks-liste');ok('yazi iki yonlu',/Hangi kutuyu/.test(bm)&&/Söylemem/.test(am));ok('kufur gak oldu',/gak çok iyi/.test(am)&&!/amk/.test(am));ok('numara gitmedi',!/0532/.test(bm)&&/numara taşımaz/.test(am));ok('link gitmedi',!/ornek/.test(bm));
  // ses
  await a.click('[aria-label=Kapat]');await b.click('[aria-label=Kapat]');
  await a.click('#ks-mik');await a.waitForTimeout(300);await a.kare('12-sesac');await a.click('.ks-ikili .ks-altin');
  ok('ses istegi',await bekle(b,()=>/mikrofonla/.test(document.getElementById('ks-istek')?.textContent||'')));await b.click('#ks-istek button >> nth=0');await b.click('.ks-ikili .ks-altin');
  ok('p2p baglandi',await bekle(a,()=>KsDurum().pc==='connected',25000)&&await bekle(b,()=>KsDurum().pc==='connected'));console.log(JSON.stringify([await D(a),await D(b)]));
  ok('mikrofon kapali basliyor',!(await D(a)).mik&&!(await D(b)).mik);
  await a.click('[aria-label=Kapat]').catch(()=>{});await b.click('[aria-label=Kapat]').catch(()=>{});
  await a.click('#ks-mik');ok('karsi mik gorunur',await bekle(b,()=>KsDurum().karsiMik===true));
  await b.waitForTimeout(3500);
  const ses=await b.evaluate(async()=>{const el=document.getElementById('ks-uzak'),c=new AudioContext(),s=c.createMediaStreamSource(el.srcObject),n=c.createAnalyser();s.connect(n);let en=0;const d=new Float32Array(2048);for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,50));n.getFloatTimeDomainData(d);for(const v of d)en=Math.max(en,Math.abs(v))}return {en,caliyor:!el.paused,muted:el.muted}});console.log('ses',JSON.stringify(ses));ok('ses gercekten geliyor',ses.en>.01&&ses.caliyor);
  await b.kare('13-konusuyor');await a.kare('13-mikacik');
  await a.click('#ks-mik');await a.waitForTimeout(800);ok('mikrofon kapandi',!(await D(a)).mik&&!(await D(b)).karsiMik);
  // sustur, sikayet, engelle
  await b.click('#ks-soz');await b.click('[aria-label^=Oyuncular]');await b.waitForTimeout(300);await b.kare('14-kisi');await b.click('text=Şikayet et');await b.waitForTimeout(200);await b.kare('15-sikayet');await b.click('text=Rahatsız ediyor');ok('sikayet',await bekle(b,()=>/bize ulaştı/.test(document.getElementById('ks-panel')?.textContent||'')));await b.kare('16-sikayet');
  await b.click('.ks-ikili .ks-altin');ok('engellendi',await bekle(b,()=>/Engellendi/.test(document.getElementById('ks-panel')?.textContent||'')));
  await a.waitForTimeout(600);await a.click('#ks-soz');await a.click('text=Eyvah!');await b.waitForTimeout(1800);ok('engelli sozu gelmiyor',!/Eyvah/.test(await b.textContent('#ks-sahne')));console.log(JSON.stringify([await D(a),await D(b)]));
  await son(a,b)}),
 adim('mac ustunde',async()=>{
  const [a,b]=await cift(t,'mac');await basla(a,b);await a.waitForTimeout(1500);await a.kare('20-mac');await a.click('#ks-soz');await a.waitForTimeout(300);await a.kare('21-macpanel');await a.click('text=Direkten döndü!');ok('mac soz',await bekle(b,()=>/Direkten/.test(document.querySelector('.ks-soz')?.textContent||'')));await b.kare('22-macsoz');await a.click('#leave').catch(()=>{});await son(a,b)}),
 adim('fener',async()=>{
  const [a,b]=await cift(t,'fener',{en:844,boy:390});await basla(a,b);await a.waitForTimeout(3000);await a.kare('25-fener');await a.click('#ks-soz');await a.waitForTimeout(300);await a.kare('26-fenerpanel');await a.click('text=Üfle!');ok('fener soz',await bekle(b,()=>/Üfle/.test(document.querySelector('.ks-soz')?.textContent||'')));await b.kare('27-fenersoz');await son(a,b)}),
 adim('yabanci',async()=>{
  const a=await ac(t,'A'),b=await ac(t,'B');for(const p of [a,b]){await p.goto(O+'/online/?oyun=mangala');await p.fill('#name','Yabanci');await p.click('#match')}
  ok('eslesme',await bekle(a,()=>!document.getElementById('ks')?.hidden,30000));await a.click('#ks-soz');const m=await a.textContent('#ks-panel');ok('yabancida yazi yok',!/Yazış/.test(m));ok('yabancida mikrofon yok',await a.locator('#ks-mik').isHidden());await a.kare('30-yabanci');
  const r=await a.evaluate(async()=>{const code=document.querySelector('.code')?.textContent;return {code}});
  const zorla=await a.evaluate(async()=>{const o=[];for(const m of [{op:'ac',kind:'text',on:true},{op:'yaz',x:'merhaba'}]){const c=KsDurum().kod;const r=await fetch('https://zlzxqfovwymihraukyui.supabase.co/functions/v1/kuzgun-sohbet-v1',{method:'POST',body:JSON.stringify({...m,code:c,token:localStorage['ko1.token']})});o.push([r.status,await r.text()])}return o});console.log('zorla',JSON.stringify(zorla));
  await son(a,b)}),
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
 adim('kucuk yas + yenileme + yorgun',async()=>{
  const [a,b]=await cift(t,'tavla');await bekle(a,()=>!document.getElementById('ks')?.hidden);await bekle(b,()=>!document.getElementById('ks')?.hidden);
  await a.click('#ks-soz');await a.click('text=Yazış');await a.click('text=14 ve altı');await a.waitForTimeout(500);ok('14 altinda mikrofon yok',await a.locator('#ks-mik').isHidden());await a.click('#ks-soz');ok('14 altinda yazi yok',!/Yazış/.test(await a.textContent('#ks-panel')));await a.click('[aria-label=Kapat]');
  await b.click('#ks-soz');await b.click('text=Yazış');await b.click('text=15 ve üstü');await b.click('.ks-ikili .ks-altin');await a.waitForTimeout(1500);ok('kucuk yasa istek gosterilmez',await a.locator('#ks-istek').count()===0);await b.kare('62-bekler');await b.click('[aria-label=Kapat]');
  await b.reload();ok('yenileyince geri geldi',await bekle(b,()=>window.KsDurum&&!document.getElementById('ks')?.hidden,25000));await b.waitForTimeout(1200);
  await b.click('#ks-soz');await b.click('text=İyi oyunlar!');ok('yenileme sonrasi soz',await bekle(a,()=>/İyi oyunlar/.test(document.getElementById('ks-sahne').textContent)));
  for(let i=0;i<8;i++){await a.click('#ks-soz');await a.click('.ks-tepki button >> nth=0',{timeout:2000}).catch(()=>{});await a.waitForTimeout(150)}ok('kuzgo yoruldu',await bekle(a,()=>/kanadım yoruldu/.test(document.getElementById('ks-sahne').textContent)));await a.kare('63-yorgun');
  await basla(a,b);await a.waitForTimeout(3000);await a.kare('64-tavla');await son(a,b)}),
 adim('ses yenileme + safari motoru',async()=>{
  const [a,b]=await cift(t,'plaka');for(const p of [a,b]){await p.context().grantPermissions(['microphone'],{origin:O});await p.evaluate(()=>{localStorage['ks.yas']='15'});await bekle(p,()=>!document.getElementById('ks')?.hidden);await p.click('#ks-mik');await p.click('.ks-ikili .ks-altin')}
  ok('ses bagli',await bekle(a,()=>KsDurum().pc==='connected',25000));await b.reload();ok('b yenileyince ses geri geldi',await bekle(b,()=>window.KsDurum?.().pc==='connected',40000));await b.click('#ks-mik');ok('yeniden konusuyor',await bekle(a,()=>KsDurum().karsiMik,8000));
  await a.click('#ks-soz').catch(()=>{});await a.click('[aria-label^=Oyuncular]');await a.click('text=Engelle');await a.waitForTimeout(2500);ok('engelde ses kesildi',(await D(b)).pc===null&&!(await D(b)).mik);console.log(JSON.stringify(await D(b)));await son(a,b);
  const x=await ac(t,'A'),y=await ac(w,'B');await oda(x,y,'plaka');for(const p of [x,y]){await p.evaluate(()=>{localStorage['ks.yas']='15'});await bekle(p,()=>!document.getElementById('ks')?.hidden);await p.click('#ks-mik');await p.click('.ks-ikili .ks-altin')}
  ok('chrome-safari motoru ses hatti',await bekle(x,()=>KsDurum().pc==='connected',30000));console.log(JSON.stringify([await D(x),await D(y)]));await son(x,y)}),
 adim('dar yatay',async()=>{const [a,b]=await cift(t,'mac',{en:740,boy:360});await basla(a,b);await a.waitForTimeout(1500);await a.click('#ks-soz');await a.waitForTimeout(400);await a.kare('65-yatay');await a.click('.ks-tepcay');await b.waitForTimeout(1300);await b.kare('66-yatay');await son(a,b)}),
 adim('webkit',async()=>{
  const [a,b]=await cift(w,'tavla');ok('wk cubuk',await bekle(a,()=>!document.getElementById('ks')?.hidden));await bekle(b,()=>!document.getElementById('ks')?.hidden);await a.click('#ks-soz');await a.waitForTimeout(500);await a.kare('50-wk');await a.click('text=Düşeş gel!');ok('wk soz',await bekle(b,()=>/Düşeş/.test(document.querySelector('.ks-soz')?.textContent||'')));await b.kare('51-wk');console.log('wk rtc',await a.evaluate(()=>typeof RTCPeerConnection));await son(a,b)})
 ]);
 await t.close();await w.close();
})();
