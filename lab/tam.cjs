const {ac,chromium,webkit,O}=require('./ortak.cjs');
const ok=(ad,s)=>console.log(s?'GECTI':'KALDI',ad);
const bekle=async(p,f,ms=20000,a)=>{try{await p.waitForFunction(f,a,{timeout:ms});return true}catch{return false}};
const adi=(p,n)=>p.evaluate(n=>{const i=document.getElementById('name');i.value=n;i.dispatchEvent(new Event('input',{bubbles:true}))},n);
const adim=async(ad,f)=>{const t=Date.now();try{await f()}catch(e){console.log('KALDI',ad,String(e.message).slice(0,260))}console.log('sure',ad,((Date.now()-t)/1000).toFixed(0))};
const kart=p=>p.textContent('#ks-kart').catch(()=>''),dur=p=>p.evaluate(()=>JSON.stringify({...KsDurum(),bilgi:0}));
const ustte=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return 'yok';const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;if(!r.width||r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight)return 'ekran disi '+JSON.stringify(r);const u=document.elementFromPoint(x,y);return u===e||e.contains(u)?true:'ortulu '+(u?.id||u?.className||u?.tagName)},s);
// oyunun dugmeleriyle cakisiyor mu (mac ve fener cercevenin icinde)
async function cakisma(p){const c=await p.locator('#ks-cubuk').boundingBox();const f=p.frames().find(f=>f!==p.mainFrame()&&/seat=/.test(f.url()));if(!f)return [];
 const l=await f.evaluate(()=>[...document.querySelectorAll('button,a')].map(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width&&s.visibility!=='hidden'&&s.opacity!=='0'&&e.checkVisibility?.()!==false?[(e.id||e.textContent).trim().slice(0,14),r.x,r.y,r.right,r.bottom]:0}).filter(Boolean));
 return l.filter(([,x,y,x2,y2])=>x<c.x+c.width&&x2>c.x&&y<c.y+c.height&&y2>c.y).map(x=>x[0])}
// Playwright WebKit'te gercek mikrofon yok: yerine ses ureten bir akis verilir, geri kalan her sey WebKit'in kendisi
const sahteMik=p=>p.addInitScript(()=>{const C=window.AudioContext||window.webkitAudioContext;let c,o;const ac=()=>{if(!c){c=new C();o=c.createOscillator();const g=c.createGain();g.gain.value=.3;o.connect(g);o.start();c.g=g}c.resume().catch(()=>{})};
 for(const e of ['pointerdown','click','touchend'])document.addEventListener(e,ac,true);const f=async()=>{if(!c)ac();const d=c.createMediaStreamDestination();c.g.connect(d);return d.stream};
 const M=window.MediaDevices;if(M&&navigator.mediaDevices)M.prototype.getUserMedia=f;else Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:f},configurable:true})});
const dinle=p=>p.addInitScript(()=>{const R=window.RTCPeerConnection;if(R)window.RTCPeerConnection=class extends R{constructor(...a){super(...a);window.__pc=this}}})&&p.addInitScript(()=>addEventListener('ks-telsiz',e=>window.__tel=e.detail.n));
async function sayfa(tar,ad,B,w){const p=await ac(tar,ad,B);if(w)await sahteMik(p);else await p.context().grantPermissions(['microphone'],{origin:O});await dinle(p);return p}
const kur=async(a,g)=>{await a.goto(O+'/online/?oyun='+g);await adi(a,'Deneme A');await a.click('#create');await a.waitForSelector('.code',{timeout:25000});return (await a.textContent('.code')).trim()};
const gir=async(b,kod,n)=>{await b.goto(O+'/online/#'+kod);await adi(b,'Deneme '+n);await b.click('#join button')};
const soru=async(p,ad)=>{const v=await bekle(p,()=>!!document.querySelector('#ks-panel .ks-altin')&&/konuş/i.test(document.querySelector('#ks-panel h2').textContent),20000);ok(ad+' soru kendiliginden',v);await p.click('#ks-panel .ks-altin');await p.click('text=15 ve üstü',{timeout:8000}).catch(()=>{})};
const bas=async(p,ms)=>{const k=await p.locator('#ks-mik').boundingBox();await p.mouse.move(k.x+k.width/2,k.y+k.height/2);await p.mouse.down();await p.waitForTimeout(ms);await p.mouse.up()};
const canliMi=p=>bekle(p,()=>{const d=KsDurum();return d.sesHal==='hazir'&&d.mik&&d.karsiMik&&d.karsiDuyuyor&&d.duyuyorum},35000);
(async()=>{const t=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']}),w=await webkit.launch();
const hazir=async p=>{for(const x of p)await x.click('[data-op=ready]',{timeout:8000}).catch(()=>{})};
// tur 1: iki Chromium, canli hat
const canli=(g,onden,B={},ek='')=>adim(g+' canli'+ek,async()=>{const a=await sayfa(t,'A',B),b=await sayfa(t,'B',B),n=g+ek;
 const kod=await kur(a,g);await a.waitForTimeout(400);ok(n+' tek basina dugme',/Mikrofonla konuş/.test(await kart(a)));
 if(onden){await a.locator('#ks-kart button').click();if(g==='mac')await a.kare('p0-'+n);await a.click('#ks-panel .ks-altin');await a.click('text=15 ve üstü');ok(n+' onceden acildi',await bekle(a,()=>/Mikrofonu kapat/.test(document.getElementById('ks-kart').textContent))&&!(await a.evaluate(()=>KsDurum().mik)));if(g==='mac')await a.kare('p1-'+n)}
 await gir(b,kod,'B');if(!onden)await soru(a,n+' A');if(g==='mac'){await b.waitForSelector('#ks-panel .ks-altin');await b.waitForTimeout(400);await b.kare('p2-'+n)}await soru(b,n+' B');
 const c=await canliMi(a)&&await canliMi(b);ok(n+' iki taraf duyuyor',c);if(!c)console.log(await dur(a),await dur(b));if(g==='mac'||g==='tavla')await a.kare('p3-'+n);
 await hazir([a,b]);await a.waitForTimeout(g==='mac'||g==='fener'?4500:2500);await a.kare('p4-'+n);const u=await ustte(a,'#ks-mik');ok(n+' oyunda dugme '+u,u===true);ok(n+' oyunda Açık yaziyor',/Açık/.test(await a.textContent('#ks-mik')));const cak=await cakisma(a);ok(n+' cakisma '+cak,!cak.length);ok(n+' oyunda ses surer',await canliMi(b));
 await a.click('#ks-mik');ok(n+' kapatinca belli',await bekle(b,()=>!KsDurum().karsiMik)&&/Kapalı/.test(await a.textContent('#ks-mik')));if(g==='mac'){await a.waitForTimeout(500);await a.kare('p5-'+n)}
 for(const x of [a,b])await x.context().close()});
// tur 2: biri WebKit biri Chromium
const karma=(g,B={},ek='')=>adim(g+' webkit'+ek,async()=>{const N=g==='okey'?4:2,n=g+ek+' webkit+chromium',a=await sayfa(w,'A',B,1),d=[a];for(let i=1;i<N;i++)d.push(await sayfa(t,'BCD'[i-1]));const b=d[1];
 const kod=await kur(a,g);if(g==='mac')console.log('webkit RTC',await a.evaluate(()=>typeof RTCPeerConnection),'AudioWorklet',await a.evaluate(()=>typeof AudioWorkletNode));
 for(let i=1;i<N;i++){await gir(d[i],kod,'BCD'[i-1]);await d[i].waitForTimeout(500)}
 await soru(a,n+' A');await soru(b,n+' B');const v=await bekle(a,()=>['telsiz','hazir'].includes(KsDurum().sesHal),45000)&&await bekle(b,()=>['telsiz','hazir'].includes(KsDurum().sesHal),30000);const h=await a.evaluate(()=>KsDurum().sesHal);ok(n+' baglandi: '+h,v);
 for(const x of d.slice(2)){await x.click('#ks-panel .ks-soluk',{timeout:3000}).catch(()=>{})}
 await hazir(d);await a.waitForTimeout(g==='mac'||g==='fener'?4500:2500);await a.kare('q1-'+g+ek);const u=await ustte(a,'#ks-mik');ok(n+' oyunda dugme '+u,u===true);const cak=await cakisma(a);ok(n+' cakisma '+cak,!cak.length);
 if(h==='telsiz'){for(const x of [a,b])if(!(await x.evaluate(()=>KsDurum().mik))){await x.click('#ks-mik');await x.waitForTimeout(900)}
  await bas(a,1800);ok(n+' iPhone tarafindan ses gitti',await bekle(b,()=>window.__tel>9000));await b.waitForTimeout(2200);await bas(b,1800);ok(n+' iPhone tarafi duydu',await bekle(a,()=>window.__tel>9000));if(!(await a.evaluate(()=>window.__tel)))console.log(await dur(a),await dur(b))}
 else{const c=await canliMi(a)&&await canliMi(b);ok(n+' iki taraf duyuyor',c);if(!c)for(const x of [a,b])console.log(await dur(x),await x.evaluate(async()=>{const l=[];const s=window.__pc&&await window.__pc.getStats();s?.forEach(r=>{if(/rtp|media-source/.test(r.type))l.push([r.type,r.kind,r.packetsReceived,r.packetsSent,r.audioLevel])});return JSON.stringify(l)}))}
 for(const x of d)await x.context().close()});
const TUR=process.env.TUR||'123';
if(TUR.includes('1')){
await Promise.all([canli('mac',1),canli('fener',0),canli('kutu',1),canli('tavla',0)]);
await Promise.all([canli('plaka',0),canli('satranc',1),canli('mangala',0),canli('mac',0,{en:844,boy:390},'-yatay')]);
}
if(TUR==='d')await Promise.all([karma('mac'),karma('tavla')]);
if(TUR.includes('2')){
await Promise.all([karma('mac'),karma('fener'),karma('kutu'),karma('okey')]);
await Promise.all([karma('plaka'),karma('satranc'),karma('mangala'),karma('tavla')]);
await Promise.all([karma('fener',{en:844,boy:390},'-yatay'),karma('mac',{en:844,boy:390},'-yatay')]);
}
if(TUR.includes('3'))await Promise.all([
 adim('izin yok',async()=>{const a=await sayfa(t,'A'),b=await sayfa(t,'B');await a.addInitScript(()=>{navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('x',window.__izin||'NotAllowedError')}});const kod=await kur(a,'mac');await gir(b,kod,'B');await soru(a,'izin A');await soru(b,'izin B');
  ok('izin kapali mesaji',await bekle(a,()=>/izni kapalı/.test(document.getElementById('ks-panel')?.textContent||'')));await a.waitForTimeout(1500);await a.kare('r1-izin');ok('izin yokken de duyuyor',await bekle(a,()=>KsDurum().karsiMik&&KsDurum().duyuyorum,30000));for(const [ad,re] of [['NotReadableError','meşgul'],['NotFoundError','bulunamadı']]){await a.evaluate(x=>window.__izin=x,ad);await a.click('#ks-panel .ks-altin');ok(ad,await bekle(a,r=>new RegExp(r).test(document.getElementById('ks-panel')?.textContent||''),8000,re))}for(const p of [a,b])await p.context().close()}),
 adim('farkli internet',async()=>{const a=await sayfa(t,'A'),b=await sayfa(t,'B');for(const p of [a,b])await p.addInitScript(()=>{const s=RTCPeerConnection.prototype.setRemoteDescription;RTCPeerConnection.prototype.setRemoteDescription=function(d){return s.call(this,{type:d.type,sdp:d.sdp.replace(/a=candidate.*\r\n/g,'').replace(/a=ice-pwd:.*/g,'a=ice-pwd:aaaaaaaaaaaaaaaaaaaaaaaa')})}});
  const kod=await kur(a,'tavla');await gir(b,kod,'B');await soru(a,'hat A');await soru(b,'hat B');const z=Date.now();const v=await bekle(a,()=>KsDurum().sesHal==='telsiz',40000)&&await bekle(b,()=>KsDurum().sesHal==='telsiz',20000);ok('dogrudan hat yokken telsiz, '+((Date.now()-z)/1000).toFixed(0)+' sn',v);await a.waitForTimeout(1200);await a.kare('r2-telsiz');await bas(a,1800);ok('telsiz gitti',await bekle(b,()=>window.__tel>9000));await b.waitForTimeout(2200);await bas(b,1800);ok('telsiz geldi',await bekle(a,()=>window.__tel>9000));for(const p of [a,b])await p.context().close()}),
 adim('ses engelli',async()=>{const a=await sayfa(t,'A'),b=await sayfa(t,'B');await a.addInitScript(()=>{const o=HTMLMediaElement.prototype.play;window.__kapali=true;Object.defineProperty(HTMLMediaElement.prototype,'autoplay',{set(){},get(){return false},configurable:true});HTMLMediaElement.prototype.play=function(){if(this.id==='ks-uzak'&&window.__kapali)return Promise.reject(new DOMException('x','NotAllowedError'));return o.call(this)}});
  const kod=await kur(a,'mac');await gir(b,kod,'B');await soru(a,'ses A');await soru(b,'ses B');ok('sesi duymak icin dokun yazisi',await bekle(a,()=>/dokun/.test(document.getElementById('ks-ses')?.textContent||''),30000));await hazir([a,b]);await a.waitForTimeout(4500);await a.kare('r3-dokun');ok('macta dokun dugmesi',await ustte(a,'#ks-ses')===true);await a.evaluate(()=>window.__kapali=false);await a.click('#ks-ses');ok('dokununca acildi',await bekle(a,()=>!KsDurum().tikali&&KsDurum().duyuyorum));for(const p of [a,b])await p.context().close()}),
 adim('yabanci',async()=>{const a=await sayfa(t,'A'),b=await sayfa(t,'B');for(const p of [a,b]){await p.goto(O+'/online/?oyun=mangala');await adi(p,'Yabanci');await p.click('#matchKutu')}ok('yabanci satiri',await bekle(a,()=>/Tanımadığın/.test(document.getElementById('ks-kart')?.textContent||'')&&!document.getElementById('ks-cubuk').hidden,30000)&&!(await a.$('#ks-kart button'))&&await a.isHidden('#ks-mik')&&!(await a.$('#ks-panel')));for(const p of [a,b])await p.context().close()}),
 adim('kucuk',async()=>{const a=await sayfa(t,'A'),b=await sayfa(t,'B');const kod=await kur(a,'tavla');await a.click('#ks-kart button');await a.click('#ks-panel .ks-altin');await a.click('text=14 ve altı');await gir(b,kod,'B');await a.waitForTimeout(3500);ok('14 alti kapali',/15 yaş ve üstü/.test(await kart(a))&&await a.isHidden('#ks-mik')&&!(await a.evaluate(()=>KsDurum().micIste)));for(const p of [a,b])await p.context().close()})]);
if(TUR.includes('4'))await Promise.all([
 ...[1,2,3].map(i=>adim('ayni anda '+i,async()=>{const a=await sayfa(t,'A'),b=await sayfa(t,'B');const kod=await kur(a,'plaka');await gir(b,kod,'B');for(const p of [a,b]){await p.waitForSelector('#ks-panel .ks-altin',{timeout:20000});await p.click('#ks-panel .ks-altin')}
  if(i>1)await a.route('**/kuzgun-sohbet-v1',async r=>{const c=await r.fetch();await new Promise(z=>setTimeout(z,1200));await r.fulfill({response:c})});
  await Promise.all([a,b].map(p=>p.click('text=15 ve üstü')));ok('ayni anda basinca '+i,await canliMi(a)&&await canliMi(b));for(const x of [a,b])await x.context().close()})),
 adim('whatsapp',async()=>{const a=await sayfa(w,'A',{},1),b=await sayfa(t,'B');const kod=await kur(a,'mac');
  // B'nin elinde eski bos bir odasi da olsun
  const eski=await kur(b,'tavla');await a.goto('about:blank');await a.waitForTimeout(65000);
  await b.goto('about:blank');await b.goto(O+'/online/?oyun=mac#'+kod);await b.waitForTimeout(3500);await b.kare('s1-davet');ok('davet ekrani',await b.isVisible('#join button')&&/Odaya gir/.test(await b.textContent('#join button')));await b.click('#join button');
  ok('kuran 65 sn uzaktayken girdi',await bekle(b,k=>KsDurum().kod===k,15000,kod));await b.waitForTimeout(1500);await b.kare('s2-bekliyor');await a.goto(O+'/online/?oyun=mac');ok('kuran odasina dondu',await bekle(a,k=>KsDurum().kod===k,20000,kod));
  await soru(a,'wa A');await soru(b,'wa B');ok('whatsapp sonrasi iki taraf duyuyor',await canliMi(a)&&await canliMi(b));await hazir([a,b]);await a.waitForTimeout(4000);await a.kare('s3-mac');for(const x of [a,b])await x.context().close()}),
 ...[0,300,1200,2500].map(ms=>adim('eski oda '+ms,async()=>{const a=await sayfa(t,'A'),b=await sayfa(t,'B');const kod=await kur(a,'mac');await kur(b,'tavla');await b.goto('about:blank');await b.waitForTimeout(500);await b.goto(O+'/online/?oyun=mac#'+kod);await b.waitForTimeout(ms);await b.click('#join button');ok('eski odadan davete '+ms,await bekle(b,k=>KsDurum().kod===k,15000,kod));for(const x of [a,b])await x.context().close()})),
 adim('kopma',async()=>{const a=await sayfa(t,'A'),b=await sayfa(t,'B');await a.addInitScript(()=>{const W=WebSocket;window.__s=[];window.WebSocket=class extends W{constructor(...x){super(...x);__s.push(this);if(window.__uyku)setTimeout(()=>this.close(),0)}}});
  const kod=await kur(a,'fener');await a.click('#ks-kart button');await a.click('#ks-panel .ks-altin');await a.click('text=15 ve üstü');await a.waitForTimeout(500);await a.evaluate(()=>{window.__uyku=1;__s.forEach(x=>x.close())});await a.waitForTimeout(20000);await gir(b,kod,'B');ok('kopukken girdi',await bekle(b,k=>KsDurum().kod===k,15000,kod));await a.evaluate(()=>{window.__uyku=0});await soru(b,'kopma B');ok('donunce kendiliginden acildi',await canliMi(a)&&await canliMi(b));for(const x of [a,b])await x.context().close()}),
 adim('gomulu',async()=>{const c=await t.newContext({viewport:{width:390,height:844},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0'});const p0=await sayfa(t,'X');const kod='123456';await c.route(O+'/**',async r=>{const q=await p0.evaluate(async u=>{const r=await fetch(u);return [await r.text(),r.headers.get('content-type')]},r.request().url()).catch(()=>['','text/plain']);r.fulfill({body:q[0],contentType:q[1]||'text/html'})});await p0.goto(O+'/online/');const p=await c.newPage();await p.goto(O+'/online/?oyun=mac#'+kod);await p.waitForTimeout(2500);await p.screenshot({path:'out/s4-gomulu-A.png'});ok('gomulu uyari',/Safari’de aç/.test(await p.textContent('#ks-uyari')));await c.close();await p0.context().close()})]);
await t.close();await w.close()})();
