/* Kuzgun Online sohbet: hazir sozler (herkes), yazisma ve mikrofon (yalniz kodla girilen oda, iki taraf acarsa).
   Oyun koduna dokunmaz: oyunun WebSocket'ini yalniz dinler. app.js'ten once yuklenir. Sunucu: kuzgun-sohbet-v1. */
'use strict';
(()=>{
const SUNUCU='https://zlzxqfovwymihraukyui.supabase.co',ANAHTAR='sb_publishable_lFUjmp_vfXuYWmHWCQlrag_rsGflat2';
// Tek tek kapatilabilir: false olan ozellik hic gorunmez.
const ACIK={yazi:true,ses:true};
const YUZ=['🦊','🐺','🐼','🦉','🐯','🐸'],TEPKI=['👏','😂','😮','🥲','🔥','👍'];
const ORTAK={o1:'Selam komşu!',o2:'İyi oyunlar!',o3:'Eline sağlık',o4:'Helal olsun!',o5:'Kıl payı!',o6:'Eyvah!',o7:'Nasıl ya?',o8:'Gülmekten öldüm',o9:'Hadi bakalım',o10:'Rövanş isterim!',o11:'Bir saniye',o12:'Kolay gelsin'};
const OYUN={
 kutu:{kutu1:'Kuzgo yalan söylüyor',kutu2:'Teklifi alma sakın',kutu3:'Kutum çok ağır',kutu4:'Yüz bin bende!',kutu5:'Boş kutu çıktı ya',kutu6:'Pazarlık yaptım'},
 mac:{mac1:'Hakem nerede?',mac2:'Direkten döndü!',mac3:'Şans golü o',mac4:'Top nerede ya?',mac5:'Kaleye bak kaleye',mac6:'Bu maç benim'},
 fener:{fener1:'Bekle beni!',fener2:'Üfle!',fener3:'Buraya gel',fener4:'Işıkta dur',fener5:'Şimdi zıpla!',fener6:'Kapıya koş'},
 plaka:{plaka1:'Burası neresi ya?',plaka2:'Memleketim çıktı!',plaka3:'Bu kolaydı',plaka4:'Coğrafyam zayıf',plaka5:'Salladım, tuttu',plaka6:'81 ilin hepsi bende'},
 satranc:{satranc1:'Güzel hamle',satranc2:'Düşünüyorum',satranc3:'Atıma dikkat',satranc4:'Bunu görmedim',satranc5:'Şah geliyor',satranc6:'Vezir gitti ya'},
 tavla:{tavla1:'Düşeş gel!',tavla2:'Zar tutma!',tavla3:'Kapıyı kaptım',tavla4:'Kırdım seni',tavla5:'Bu zar neydi?',tavla6:'Mars geliyor'},
 mangala:{mangala1:'Bir hamle daha!',mangala2:'Kuyumu boşalttın',mangala3:'Sayıyorum, bekle',mangala4:'Hazinem doldu',mangala5:'Bunu görmedim',mangala6:'Son taş benim'},
 okey:{okey1:'Okey bende',okey2:'Taş at artık',okey3:'Çifte gidiyorum',okey4:'Bir taş kaldı',okey5:'O taş bana lazımdı',okey6:'Istakam karıştı'}
};
const CAYSOZ='Çay güzeldi, sağ ol!',HEPSI=Object.assign({c1:CAYSOZ},ORTAK,...Object.values(OYUN));
const NEDEN=[['kufur','Küfür veya hakaret'],['rahatsiz','Rahatsız ediyor'],['bilgi','Kişisel bilgi istiyor'],['diger','Başka bir şey']];
const oku=k=>{try{return localStorage.getItem(k)}catch{return null}},yaz=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const el=(ad,sinif,metin)=>{const e=document.createElement(ad);if(sinif)e.className=sinif;if(metin!=null)e.textContent=metin;return e};
const dugme=(metin,is,sinif)=>{const b=el('button',sinif,metin);b.type='button';b.onclick=is;return b};
const IKON={
 cay:'<svg viewBox="0 0 54 62" aria-hidden="true"><path d="M13 5h28c-1 10-6 14-6 20s8 9 8 19c0 7-6 11-16 11S11 51 11 44c0-10 8-13 8-19S14 15 13 5Z" fill="#fff" fill-opacity=".35"/><path d="M15.500 13h23c-2 5-4.500 8-4.500 12 0 7 8 10 8 19 0 5-5 9-15 9s-15-4-15-9c0-9 8-12 8-19 0-4-2.500-7-4.500-12Z" fill="#c2411c"/><path d="M15.500 13h23l-1.500 4H17Z" fill="#ee8a3c"/><path d="M13 5h28c-1 10-6 14-6 20s8 9 8 19c0 7-6 11-16 11S11 51 11 44c0-10 8-13 8-19S14 15 13 5Z" fill="none" stroke="#fff6e2" stroke-width="2.600"/><ellipse cx="27" cy="57" rx="21" ry="4" fill="#fff6e2"/></svg>',
 mik:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2.500" width="6" height="11.500" rx="3" fill="currentColor" stroke="none"/><path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21M8.500 21h7"/><path class="ks-kapali" d="M4 3.500 20 20" stroke-width="2.600"/></svg>'
};
const bardak=yudum=>'<svg viewBox="0 0 74 98" aria-hidden="true"><g class="ks-buhar" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path d="M27 22c-5-6 4-9 0-16"/><path d="M38 20c-5-6 4-9 0-16"/><path d="M48 22c-5-6 4-9 0-16"/></g><ellipse cx="37" cy="90" rx="33" ry="6.500" fill="#fff6e2"/><ellipse cx="37" cy="88.500" rx="24" ry="4" fill="#d9583b"/><path d="M20 28h34c-1 12-8 17-8 25s9 10 9 21c0 8-7 13-18 13S19 82 19 74c0-11 9-13 9-21s-7-13-8-25Z" fill="#fff" fill-opacity=".4"/>'+
 (yudum?'<path d="M28.500 55h17c1 7 8 9 8 19 0 6-6 10.500-16.500 10.500S20.500 80 20.500 74c0-10 7-12 8-19Z" fill="#b83a18"/><ellipse cx="37" cy="55" rx="8.500" ry="2" fill="#ee8a3c"/>':'<path d="M22.500 36h29c-2 7-7 11-7 17 0 9 9 11 9 21 0 6-6 10.500-16.500 10.500S20.500 80 20.500 74c0-10 9-12 9-21 0-6-5-10-7-17Z" fill="#b83a18"/><ellipse cx="37" cy="36" rx="14.500" ry="2.800" fill="#ee8a3c"/>')+
 '<path d="M20 28h34c-1 12-8 17-8 25s9 10 9 21c0 8-7 13-18 13S19 82 19 74c0-11 9-13 9-21s-7-13-8-25Z" fill="none" stroke="#fff" stroke-width="2.200" stroke-opacity=".9"/><path d="M26 34c1 8 7 12 7 19s-8 10-8 20" fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" stroke-opacity=".65"/></svg>';

let kok,cubuk,soz,cay,mik,nokta,sahne,panel=null,sekme='soz',istek=null,sesKutu=null;
let oda=null,bilgi=null,anahtar='',satirlar=[],okunmadi=0,sustur=new Set(),dusen=new Set(),nesil=0,yorgun=0,yorgunZ=0;
const ad=j=>{const p=oda?.players?.[j];return p?(YUZ[p.icon]||'')+' '+p.name:'Komşu'};
const ozel=()=>!!oda&&!oda.random&&!!bilgi&&!bilgi.random&&!bilgi.banned&&oku('ks.yas')!=='0';
const ikili=k=>!!bilgi&&bilgi[k].includes(bilgi.seat)&&bilgi[k].some(j=>j!==bilgi.seat&&!bilgi.shut.includes(j));
const ben=k=>!!bilgi&&bilgi[k].includes(bilgi.seat);
const karsi=k=>bilgi?bilgi[k].filter(j=>j!==bilgi.seat&&!bilgi.shut.includes(j)):[];

/* ---------- sunucu ---------- */
async function iste(op,ek={}){
 const code=oda?.code,token=oku('ko1.token');if(!code||!token)return {hata:'oda'};
 try{
  const r=await fetch(SUNUCU+'/functions/v1/kuzgun-sohbet-v1',{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({op,code,token,...ek}),signal:AbortSignal.timeout(9000)});
  return await r.json()
 }catch{return {hata:'ag'}}
}
function isle(b){
 if(!b||!b.topic)return false;
 bilgi={...b,seat:b.seat};for(const j of b.shut)dusen.add(j);return true
}
let hat=null,hatKonu='',hatNabiz=0,hatZ=0,hatGec=800;
function dinle(topic){
 if(hat&&hatKonu===topic)return;
 birak();hatKonu=topic;
 const ws=hat=new WebSocket(SUNUCU.replace('https','wss')+'/realtime/v1/websocket?vsn=1.0.0&apikey='+ANAHTAR);let ref=1;
 const at=(topic,event,payload)=>{if(ws.readyState===1)ws.send(JSON.stringify({topic,event,payload,ref:String(++ref),join_ref:topic==='phoenix'?null:'1'}))};
 ws.onopen=()=>{ws.send(JSON.stringify({topic:'realtime:'+topic,event:'phx_join',payload:{config:{broadcast:{self:false,ack:false},presence:{enabled:false},private:false}},ref:'1',join_ref:'1'}));hatNabiz=setInterval(()=>at('phoenix','heartbeat',{}),24000)};
 ws.onmessage=e=>{
  if(hat!==ws)return;let m;try{m=JSON.parse(e.data)}catch{return}
  if(m.event==='phx_reply'&&m.ref==='1'){if(m.payload?.status==='ok'){hatGec=800;hatHazir?.();hatHazir=null}else ws.close();return}
  if(m.event==='broadcast'&&m.payload?.event==='ks')gelen(m.payload.payload)
 };
 ws.onclose=()=>{if(hat!==ws)return;clearInterval(hatNabiz);hat=null;const n=nesil;hatZ=setTimeout(()=>{if(n===nesil&&oda)katil()},hatGec);hatGec=Math.min(15000,hatGec*2)}
}
let hatHazir=null;
function birak(){clearInterval(hatNabiz);clearTimeout(hatZ);const w=hat;hat=null;hatKonu='';try{w?.close()}catch{}}
async function katil(){
 const n=nesil,b=await iste('join');if(n!==nesil||!oda)return;
 if(!isle(b)){if(b.oda!==false)hatZ=setTimeout(()=>{if(n===nesil&&oda)katil()},3000);return}
 dinle(b.topic);durumDegisti()
}

/* ---------- oyunu dinle ---------- */
const Asil=window.WebSocket;
window.WebSocket=class extends Asil{
 constructor(u,p){
  p===undefined?super(u):super(u,p);
  if(String(u).includes('/kuzgun-online-v'))this.addEventListener('message',e=>{
   if(typeof e.data!=='string'||e.data.startsWith('{"t":"frame"'))return;
   let m;try{m=JSON.parse(e.data)}catch{return}
   if(m.t==='room')odaGeldi(m);else if(m.t==='home')odaBitti()
  })
 }
};
function odaGeldi(m){
 const yeni=m.code+'/'+m.seat,kisi=m.players.length,onceki=oda?.players?.length||0;
 if(yeni!==anahtar){odaBitti();anahtar=yeni}
 const basladi=m.phase==='play'&&oda&&oda.phase!=='play';
 oda=m;if(!kok)kur();
 if(basladi&&panel&&sekme==='ses')kapat();
 if(kisi<2){goster();return}
 if(onceki!==kisi||!hat)katil();
 goster()
}
function odaBitti(){
 nesil++;birak();istiyor='';micIste=false;sesKapat(true);oda=bilgi=null;anahtar='';satirlar=[];okunmadi=0;sustur.clear();dusen.clear();
 kapat();istekSil();document.getElementById('ks-bardak')?.remove();goster()
}

/* ---------- gorunum ---------- */
function yukle(src){return new Promise(r=>{const s=el('script');s.src=src;s.onload=s.onerror=r;document.head.append(s)})}
function kur(){
 kok=el('div');kok.id='ks';kok.hidden=true;
 cubuk=el('div');cubuk.id='ks-cubuk';cubuk.setAttribute('role','toolbar');cubuk.setAttribute('aria-label','Sohbet');
 soz=dugme('',()=>panel?kapat():ac('soz'));soz.id='ks-soz';soz.setAttribute('aria-label','Söz gönder');soz.innerHTML='<img src="/portal/oyun/kuzgo-bas.webp" alt=""><span>Söz gönder</span>';
 nokta=el('span','ks-nokta');nokta.hidden=true;soz.append(nokta);
 cay=dugme('',caySun,'ks-yuvar');cay.id='ks-cay';cay.innerHTML=IKON.cay;cay.setAttribute('aria-label','Çay ısmarla');cay.title='Çay ısmarla';
 mik=el('button','ks-yuvar');mik.type='button';mik.id='ks-mik';mik.innerHTML=IKON.mik+'<span></span>';mikBagla();
 cubuk.append(soz,cay,mik);
 sahne=el('div');sahne.id='ks-sahne';sahne.setAttribute('role','status');sahne.setAttribute('aria-live','polite');
 kok.append(cubuk,sahne);document.body.append(kok);
 document.documentElement.dataset.sesPaket='sohbet';
 yukle('/portal/oyun/kuzgo.js?v=2');yukle('/portal/oyun/ses.js?v=18');
 new MutationObserver(goster).observe(document.getElementById('room'),{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel)kapat()});
 window.addEventListener('pagehide',()=>sesKapat(true));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)mikrofonKis();else{if(oda&&oda.players.length>1&&!hat)katil();if(micIste&&(sesHal==='hazir'||sesHal==='telsiz'))mikrofonAl(true)}})
}
/* Bekleme ve bitis ekraninda acik yazili mikrofon satiri: kimse kucuk ikonu aramasin.
   istiyor: bu odada "Ac" dedim. micIste: mikrofonum acik kalsin. Ikisi de yalniz oyuncunun dokunusuyla acilir. */
let kart=null,ipucu='',istiyor='',micIste=false,aciliyor=false;
const yalniz=()=>!!oda&&oda.players.length<2,actim=()=>!!anahtar&&istiyor===anahtar||ben('voice');
function kartYaz(){
 if(!ACIK.ses)return;
 const goruyor=!!oda&&(oda.phase==='wait'||oda.phase==='done')&&!document.getElementById('room').hidden;
 if(!goruyor){if(kart&&!kart.hidden){kart.hidden=true;sesKutuYaz()}return}
 if(!kart){kart=el('div');kart.id='ks-kart';document.getElementById('game').after(kart)}
 kart.hidden=false;
 let yazi='',d='',is=()=>ac('ses');
 if(oda.random||bilgi?.random)yazi='Tanımadığın oyuncularla mikrofon yok. Arkadaşınla oda kurarsan konuşabilirsiniz.';
 else if(oku('ks.yas')==='0')yazi='Mikrofon ve yazışma 15 yaş ve üstü için.';
 else if(bilgi?.banned)yazi='Mikrofon ve yazışma sana bir süre kapalı.';
 else if(yalniz()){
  if(actim()){d='Mikrofonu kapat';is=sesVazgec;yazi='Arkadaşın girince ses kendiliğinden bağlanır.'}
  else{d='Mikrofonla konuş';yazi='Arkadaşın girince açılır. İstersen şimdiden aç.'}
 }
 else if(!bilgi)yazi='Mikrofon hazırlanıyor…';
 else if(!actim()){d='Mikrofonla konuş';yazi=karsi('voice').length?ad(karsi('voice')[0])+' açtı, seni bekliyor.':ikiKisi()?'İkiniz de açınca başlar.':'En az iki kişi açınca başlar.'}
 else if(!ikili('voice')){d='Mikrofonu kapat';is=sesVazgec;yazi='Hazırsın. '+(ikiKisi()?ad(digeri())+' da':'Biri daha')+' açınca konuşursunuz.'}
 else if(sesHal==='telsiz'){d=akis?'':'Telsizi aç';is=micDegis;yazi=akis?'Alttaki mikrofonu basılı tutup konuş, bırakınca gider.':'Sonra basılı tutup konuşursun.'}
 else if(sesHal==='hazir'){d=micIste&&akis?'Mikrofonu kapat':'Mikrofonu aç';is=micDegis;yazi=sesYazi()||'Ses hattı hazır, mikrofonun kapalı.'}
 else yazi='Ses bağlanıyor…';
 const iz=d+'|'+yazi;if(kart.dataset.iz===iz)return;kart.dataset.iz=iz;kart.classList.toggle('acik',d==='Mikrofonu kapat');
 const eski=kart.querySelector('button');
 if(d&&eski){eski.onclick=is;eski.lastChild.textContent=d;kart.querySelector('p').textContent=yazi;return}
 kart.replaceChildren();
 if(d){const b=dugme('',is);b.innerHTML=IKON.mik;b.append(el('span','',d));kart.append(b)}
 kart.append(el('p','',yazi))
}
function goster(){
 kartYaz();
 if(!kok)return;
 const odada=!!oda&&!document.getElementById('room').hidden,var_=odada&&oda.players.length>1&&!!bilgi;
 kok.hidden=!odada;cubuk.hidden=!var_;document.body.classList.toggle('ks-var',var_);
 if(!var_)return;
 mik.hidden=!ACIK.ses||!ozel();mikYaz();
 const sahnede=oda.phase==='play'&&(oda.game==='mac'||oda.game==='fener'||oda.game==='okey'||oda.game==='plaka'&&!!oda.data?.tohum||oda.game==='kutu'&&!!oda.data?.g);
 if(sahnede&&ACIK.ses&&ozel()&&!actim()&&ipucu!==anahtar){ipucu=anahtar;setTimeout(()=>{if(ipucu===anahtar&&!actim())balon(oda.game==='okey'||oda.game==='kutu'?'Mikrofon sağ üstteki düğmede.':'Mikrofon sağdaki düğmede.','Kuzgo')},1800)}
 nokta.hidden=!okunmadi;nokta.textContent=okunmadi>9?'9+':okunmadi
}
function durumDegisti(){
 goster();
 if(!ozel()){sesKapat(true);if(panel&&sekme!=='kisi')ac('soz');return}
 // odada tek basinayken acmistim: arkadasim girdi, izin burada gecerli olur
 if(ACIK.ses&&istiyor===anahtar&&!ben('voice')&&!aciliyor){aciliyor=true;kipAc('voice',true).then(o=>{aciliyor=false;if(!o){istiyor='';goster()}});return}
 if(ACIK.ses&&ben('voice')&&ikili('voice')){yokla=0;sesKur()}
 else{
  sesKapat(false);clearTimeout(yoklaZ);
  // ikisi ayni anda basarsa haber cevaptan once gelip ezilebilir: beklerken durumu yeniden sor
  if(ben('voice')&&oda.players.length>1&&yokla<12){const n=nesil;yoklaZ=setTimeout(()=>{if(n===nesil&&oda&&!ikili('voice')&&!document.hidden)katil()},Math.min(15000,1500*2**yokla++))}
 }
 // arkadas girdi: iki tarafa da bekleme ekraninda bir kez ayni soru
 if(ACIK.ses&&oda.phase==='wait'&&!actim()&&!sorulan.has(anahtar+'voice')&&!panel){sorulan.add(anahtar+'voice');ac('ses');return}
 // karsi taraf acti, ben acmadim: bir kez sor
 for(const k of ['text','voice'])if(ACIK[k==='text'?'yazi':'ses']&&!ben(k)&&karsi(k).length&&!sorulan.has(anahtar+k+'+')){sorulan.add(anahtar+k+'+');istekGoster(k,karsi(k)[0]);break}
 if(panel&&sekme==='yaz')ac('yaz');
 if(panel&&sekme==='ses'&&!panel.dataset.adim){if(ikili('voice'))kapat();else ac('ses')}
}
const sorulan=new Set();let yokla=0,yoklaZ=0;
function istekSil(){istek?.remove();istek=null}
function istekGoster(k,j){
 istekSil();istek=el('div');istek.id='ks-istek';istek.setAttribute('role','alert');
 istek.append(el('span','',ad(j)+(k==='text'?' yazışmak istiyor':' mikrofonla konuşmak istiyor')),dugme(k==='text'?'Bak':'Aç',()=>{istekSil();k==='voice'&&oku('ks.yas')==='15'&&sorulan.has(anahtar+'voice')?sesAc():ac(k==='text'?'yaz':'ses')}),dugme('✕',istekSil));
 istek.lastChild.setAttribute('aria-label','Kapat');kok.append(istek);const bu=istek;setTimeout(()=>{if(istek===bu)istekSil()},14000)
}
function kapat(){panel?.remove();panel=null;const o=document.querySelector('.stage #game iframe');o?.focus()}
function ac(hangi){
 const taze=!panel;panel?.remove();sekme=hangi;istekSil();
 panel=el('section');panel.id='ks-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Sohbet');if(!taze)panel.style.animation='none';
 const bas=el('div','ks-bas'),govde=el('div','ks-govde');
 const sek=(k,t)=>{const b=dugme(t,()=>ac(k));b.setAttribute('aria-selected',String(sekme===k));b.setAttribute('role','tab');bas.append(b)};
 sek('soz','Hazır sözler');if(ACIK.yazi&&ozel())sek('yaz','Yazış');
 const kisi=dugme('⋯',()=>ac('kisi'),'ks-son');kisi.setAttribute('aria-label','Oyuncular: sustur, engelle, şikayet et');
 const son=dugme('✕',kapat);son.setAttribute('aria-label','Kapat');bas.append(kisi,son);
 panel.append(bas,govde);kok.append(panel);
 if(hangi==='ses')bas.hidden=true;
 ({soz:sozler,yaz:yazis,ses:sesSor,kisi:kisiler})[hangi](govde)
}
function sozler(g){
 const t=el('div','ks-tepki');TEPKI.forEach((x,i)=>{const b=dugme(x,()=>gonder('tepki',{id:i},x));b.setAttribute('aria-label','Tepki '+x);t.append(b)});
 const tc=dugme('',()=>{kapat();caySun()},'ks-tepcay');tc.innerHTML=IKON.cay;tc.setAttribute('aria-label','Çay ısmarla');t.append(tc);
 const s=el('div','ks-sozler');
 for(const [id,m] of Object.entries(OYUN[oda.game]||{}))s.append(dugme(m,()=>gonder('soz',{id},m),'ks-oyun'));
 for(const [id,m] of Object.entries(ORTAK))s.append(dugme(m,()=>gonder('soz',{id},m)));
 g.append(t,s)
}
/* Kuzgo yorulursa sozleri bir sure tasimaz: ust uste yazmanin siniri oyunun icinde kalir */
function yoruldu(sn=6){
 yorgun=Date.now()+sn*1000;soz.classList.add('ks-yorgun');clearTimeout(yorgunZ);yorgunZ=setTimeout(()=>soz.classList.remove('ks-yorgun'),sn*1000);
 balon('Yavaş, kanadım yoruldu.','Kuzgo');Ses_('gakKiz')
}
const Ses_=a=>window.Ses?.cal(a);
async function gonder(op,ek,metin){
 kapat();if(Date.now()<yorgun){yoruldu(Math.ceil((yorgun-Date.now())/1000));return}
 uc(false);Ses_('kanat');
 const r=await iste(op,ek);
 if(r.dur)yoruldu();else if(r.hata||r.oda===false)balon('Yolda düşürdüm, bir daha dener misin?','Kuzgo')
}
async function caySun(){
 if(Date.now()<yorgun){yoruldu(Math.ceil((yorgun-Date.now())/1000));return}
 uc(false,true);Ses_('cay');const r=await iste('cay');
 if(r.dur)balon('Çaydanlık boşaldı, demleniyor.','Kuzgo');else if(r.hata||r.oda===false)balon('Tepsi devrildi, bir daha dener misin?','Kuzgo');else balon(oda?.players.length>2?'Çaylar geldi!':'Çayı götürdüm.','Kuzgo')
}
let balonlar=[],balonZ=0;
function balon(metin,kim,buyuk){
 balonlar.push([metin,kim,buyuk]);if(balonlar.length>4)balonlar.shift();if(!balonZ)siradaki()
}
function siradaki(){
 const b=balonlar.shift();if(!b||!sahne){balonZ=0;return}
 const [metin,kim,buyuk]=b,d=el('div','ks-soz'+(buyuk?' ks-buyuk':'')),i=el('img'),k=el('div');i.src='/portal/oyun/kuzgo-bas.webp';i.alt='';
 if(!buyuk)k.append(el('small','',kim));k.append(document.createTextNode(metin));if(buyuk)d.setAttribute('aria-label',kim+' '+metin);d.append(i,k);sahne.append(d);
 balonZ=setTimeout(()=>{d.classList.add('ks-git');setTimeout(()=>d.remove(),230);balonZ=setTimeout(siradaki,160)},Math.min(3600,1500+metin.length*45))
}
/* Kuzgo kanat cirparak gelir ya da gider */
let tuval=null,ucan=0;
function uc(gelis,tepsi){
 if(!window.Kuzgo||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 if(!tuval){tuval=el('canvas');tuval.id='ks-tuval';sahne.append(tuval)}
 const w=innerWidth,h=innerHeight,o=Math.min(2,devicePixelRatio||1);tuval.width=w*o;tuval.height=h*o;tuval.style.width=w+'px';tuval.style.height=h+'px';
 const c=tuval.getContext('2d'),t0=performance.now(),sure=gelis?520:760,bu=++ucan,r=cubuk.getBoundingClientRect(),a=gelis?[w+60,h*.18]:[r.left+30,r.top],b=gelis?[w*.32,125]:[w+70,h*.1];
 const cizim=t=>{
  if(bu!==ucan)return;const u=Math.min(1,(t-t0)/sure),e=gelis?1-(1-u)**2:u*u*.6+u*.4,x=a[0]+(b[0]-a[0])*e,y=a[1]+(b[1]-a[1])*e-Math.sin(u*Math.PI)*(gelis?-20:46);
  c.setTransform(o,0,0,o,0,0);c.clearRect(0,0,w,h);if(u>=1){return}
  window.Kuzgo.ciz(c,x,y,62,t/1000,{yon:gelis?-1:1,kanat:11,egim:gelis?.06:-.14});
  if(tepsi){c.save();c.translate(x+4,y+34);c.fillStyle='#d9e2ee';c.strokeStyle='#0a0d1c';c.lineWidth=2;c.beginPath();c.ellipse(0,8,20,4.500,0,0,7);c.fill();c.stroke();c.fillStyle='#b83a18';c.beginPath();c.roundRect(-6,-9,12,16,4);c.fill();c.stroke();c.restore()}
  requestAnimationFrame(cizim)
 };
 requestAnimationFrame(cizim)
}

/* ---------- gelenler ---------- */
function gelen(m){
 if(!oda||!bilgi||!m)return;
 if(m.k==='yenile'){katil();return}
 if(m.k==='durum'){bilgi.text=Array.isArray(m.text)?m.text:[];bilgi.voice=Array.isArray(m.voice)?m.voice:[];durumDegisti();return}
 const s=m.s;if(!Number.isInteger(s)||s===bilgi.seat||!oda.players[s]||bilgi.shut.includes(s))return;
 if(m.k==='sinyal'){sinyalGeldi(m.d);return}
 if(sustur.has(s))return;
 if(m.k==='soz'&&Object.hasOwn(HEPSI,m.id)){uc(true);setTimeout(()=>{balon(HEPSI[m.id],ad(s));Ses_('gakKisa')},430)}
 else if(m.k==='tepki'&&TEPKI[m.id]){uc(true);setTimeout(()=>{balon(TEPKI[m.id],ad(s),true);Ses_('gakKisa')},430)}
 else if(m.k==='cay')cayGeldi(s,m.yudum);
 else if(m.k==='yaz'&&typeof m.x==='string'&&ozel()&&ikili('text')){
  satirlar.push({s,x:m.x.slice(0,120),at:m.at,sig:m.sig});if(satirlar.length>60)satirlar.shift();
  if(panel&&sekme==='yaz')listele();else{okunmadi++;goster();uc(true);setTimeout(()=>{balon(m.x.slice(0,120),ad(s));Ses_('gakKisa')},260)}
 }
 else if(m.k==='telsiz'&&ozel()&&ikili('voice'))telsizGeldi(s,m.d,m.n)
}
function cayGeldi(s,yudum){
 document.getElementById('ks-bardak')?.remove();uc(true,true);Ses_('cay');
 const b=dugme('',()=>{b.remove();Ses_('cay');gonder('soz',{id:'c1'})});b.id='ks-bardak';b.innerHTML=bardak(yudum)+'<span>İç</span>';b.setAttribute('aria-label',ad(s)+' çay ısmarladı. İç');kok.append(b);
 balon(yudum?'Çay getirdim. Bir yudum aldım, gak.':'Sana çay ısmarladı!',yudum?'Kuzgo':ad(s));
 setTimeout(()=>b.remove(),20000)
}

/* ---------- yas ve acma ---------- */
function yasSor(g,sonra){
 const d=el('div','ks-sor');d.append(el('h2','','Hangi yaş grubundasın?'),el('p','','Bir kez soruyoruz. Cevabın yalnız bu tarayıcıda kalır.'));
 const i=el('div','ks-ikili');
 i.append(dugme('14 ve altı',()=>{yaz('ks.yas','0');istiyor='';micIste=false;sesKapat(true);if(ben('text'))iste('ac',{kind:'text',on:false});if(ben('voice'))iste('ac',{kind:'voice',on:false});goster();kapat();balon('Tamam! Hazır sözlerle devam.','Kuzgo')}),dugme('15 ve üstü',()=>{yaz('ks.yas','15');sonra()}));
 d.append(i);g.append(d)
}
async function kipAc(k,on){
 const r=await iste('ac',{kind:k,on});if(!isle(r)){balon(r.dur?'Biraz bekleyip yeniden dene.':'Açamadım, bir daha dener misin?','Kuzgo');return false}
 durumDegisti();return true
}
function yazis(g){
 okunmadi=0;goster();
 if(oku('ks.yas')!=='15'){yasSor(g,()=>ac('yaz'));return}
 if(!ben('text')){
  const d=el('div','ks-sor');d.append(el('h2','','Yazışmayı aç'),el('p','','Yalnız tanıdığın biriyle aç. Adres, okul ve telefon yazma. Yazılar oda kapanınca silinir.'));
  const i=el('div','ks-ikili');i.append(dugme('Şimdi değil',kapat,'ks-soluk'),dugme('Aç',async e=>{e.target.disabled=true;await kipAc('text',true)},'ks-altin'));d.append(i);g.append(d);return
 }
 const l=el('div');l.id='ks-liste';l.setAttribute('role','log');g.append(l);
 if(ikili('text')){
  const f=el('form');f.id='ks-yaz';const i=el('input');i.maxLength=120;i.placeholder='Bir şey yaz';i.setAttribute('aria-label','Mesaj');i.autocomplete='off';i.enterKeyHint='send';
  const b=el('button','','Yolla');f.append(i,b);panel.append(f);
  f.onsubmit=async e=>{
   e.preventDefault();const x=i.value.trim();if(!x)return;i.value='';i.focus({preventScroll:true});
   const satir={s:bilgi.seat,x,bekle:true};satirlar.push(satir);listele();
   const r=await iste('yaz',{x});satir.bekle=false;
   if(r.x)satir.x=r.x;else{satir.not=r.red==='baglanti'?'Kuzgo bağlantı taşımaz.':r.red==='numara'?'Kuzgo numara taşımaz.':r.dur?'Yavaş, kanadım yoruldu.':r.kapali?'Karşı taraf yazışmayı kapattı.':'Gitmedi, bir daha dene.'}
   listele()
  };
  if(matchMedia('(hover:hover)').matches)i.focus()
 }
 listele()
}
function listele(){
 const l=document.getElementById('ks-liste');if(!l)return;l.replaceChildren();
 if(!ikili('text'))l.append(el('p','ks-bilgi',karsiSayi()>1?'Diğerlerinin de açması bekleniyor.':'Açtın. '+ad(digeri())+' da açınca yazışırsınız.'));
 else if(!satirlar.length)l.append(el('p','ks-bilgi','İlk sözü sen yaz.'));
 for(const m of satirlar){const p=el('p',m.s===bilgi.seat?'ks-ben':'');if(oda.players.length>2&&m.s!==bilgi.seat)p.append(el('b','',ad(m.s)));p.append(document.createTextNode(m.x));if(m.bekle||m.not)p.style.opacity=.55;l.append(p);if(m.not)l.append(el('p','ks-bilgi',m.not))}
 l.parentNode.scrollTop=1e6
}
const digeri=()=>oda.players.findIndex((_,j)=>j!==bilgi.seat),karsiSayi=()=>oda.players.length-1;

/* ---------- sustur, engelle, sikayet ---------- */
function kisiler(g){
 oda.players.forEach((p,j)=>{
  if(j===bilgi.seat)return;const d=el('div','ks-kisi'),kapali=bilgi.shut.includes(j);d.append(el('b','',ad(j)));
  if(kapali)d.append(el('span','','Engelli. Sözü ve sesi sana gelmez.'));
  else d.append(dugme(sustur.has(j)?'Sesini aç':'Sustur',()=>{sustur.has(j)?sustur.delete(j):sustur.add(j);if(uzak)uzak.muted=sustur.has(j);ac('kisi')}),dugme('Engelle',()=>engelle(j)));
  d.append(dugme('Şikayet et',()=>sikayet(j)));g.append(d)
 });
 if(ben('text')||ben('voice')){
  const d=el('div','ks-kisi');d.append(el('b','','Bu odadaki izinlerin'));
  if(ben('text'))d.append(dugme('Yazışmayı kapat',async()=>{await kipAc('text',false);satirlar=[];ac('kisi')}));
  if(ben('voice'))d.append(dugme('Sesi kapat',async()=>{istiyor='';micIste=false;sesKapat(true);await kipAc('voice',false);ac('kisi')}));
  g.append(d)
 }
 if(bilgi.shut.length)g.append(dugme('Engellediklerimin hepsini kaldır',async()=>{dusen.clear();isle(await iste('temizle'));durumDegisti();ac('kisi')},'ks-duz'));
}
async function engelle(j){
 const r=await iste('engelle',{seat:j});if(!isle(r)){balon('Olmadı, bir daha dener misin?','Kuzgo');return}
 satirlar=satirlar.filter(x=>x.s!==j);istiyor='';micIste=false;sesKapat(true);durumDegisti();
 const g=govdeTemiz(),d=el('div','ks-sor');d.append(el('h2','','Engellendi'),el('p','','Bu oyuncunun sözü, yazısı ve sesi artık sana gelmez.'));
 const i=el('div','ks-ikili');i.append(dugme('Oyuna dön',kapat,'ks-soluk'),dugme('Odadan çık',()=>{kapat();document.getElementById('leave').click()},'ks-altin'));d.append(i);g.append(d)
}
const govdeTemiz=()=>{const g=panel.querySelector('.ks-govde');g.replaceChildren();panel.querySelector('#ks-yaz')?.remove();return g};
function sikayet(j){
 const g=govdeTemiz(),d=el('div','ks-sor');d.append(el('h2','',ad(j)+' için şikayet'),el('p','',ACIK.yazi?'Sana yazdığı son mesajlar da bize gelir ve 30 gün saklanır. Karşı tarafa haber gitmez.':'Şikayet bize gelir ve 30 gün saklanır. Karşı tarafa haber gitmez.'));
 const n=el('div','ks-neden');
 for(const [k,t] of NEDEN)n.append(dugme(t,async()=>{
  const r=await iste('sikayet',{seat:j,neden:k,satir:satirlar.filter(x=>x.s===j&&x.sig).slice(-10).map(({x,at,sig})=>({x,at,sig}))});
  const g2=govdeTemiz(),e=el('div','ks-sor');
  if(!isle(r)){e.append(el('h2','','Gönderilemedi'),el('p','',r.dur?'Kısa sürede çok şikayet geldi. Biraz sonra dene.':'Bağlantını kontrol edip yeniden dene.'),dugme('Kapat',kapat,'ks-duz'));g2.append(e);return}
  e.append(el('h2','','Şikayetin bize ulaştı'),el('p','','İstersen bu oyuncuyu engelleyebilirsin. Sözü ve sesi sana bir daha gelmez.'));
  const i=el('div','ks-ikili');i.append(dugme('Oyuna dön',kapat,'ks-soluk'),dugme('Engelle',()=>engelle(j),'ks-altin'));e.append(i);g2.append(e)
 }));
 d.append(n);g.append(d)
}

/* ---------- ses: dogrudan baglanti, olmazsa telsiz ---------- */
let pc=null,yol=null,uzak=null,akis=null,verici=null,sesHal='kapali',sesZ=0,seviyeZ=0,pcNo='',deneme=0,karsiMik=false,telsizCtx=null,islemci=null,kayit=null,basili=false,bosZ=0;
const Baglanti=window.RTCPeerConnection,ikiKisi=()=>oda?.players.length===2;
function sesHalYap(h){sesHal=h;mikYaz()}
function mikYaz(){
 kartYaz();if(!mik)return;const y=mik.lastChild,h=sesHal==='telsiz'&&kayit?'kayit':sesHal==='hazir'&&akis?'acik':sesHal==='kapali'&&actim()?'bekle':sesHal;mik.dataset.hal=h;
 y.textContent={kapali:'Konuş',bekle:'Bekliyor',bagla:'Bağlanıyor',hazir:'Kapalı',acik:'Açık',telsiz:akis?'Basılı tut':'Telsizi aç',kayit:'Dinliyorum'}[h];
 mik.setAttribute('aria-label',{kapali:'Mikrofonla konuş',bekle:'Mikrofonun hazır, karşı tarafın açması bekleniyor',bagla:'Ses bağlanıyor',hazir:'Mikrofonun kapalı. Aç',acik:'Mikrofonun açık. Kapat',telsiz:akis?'Basılı tutup konuş':'Telsizi aç',kayit:'Bırakınca gider'}[h]);mik.title=mik.getAttribute('aria-label')
}
function mikBagla(){
 mik.onclick=()=>{
  if(sesHal==='telsiz'){if(!akis)micDegis();return}
  if(sesHal==='hazir'){micDegis();return}
  if(sesHal==='bagla')return;
  panel&&sekme==='ses'?kapat():ac('ses')
 };
 const bas=e=>{if(sesHal!=='telsiz'||!akis)return;e.preventDefault();try{mik.setPointerCapture(e.pointerId)}catch{}telsizBas()},cek=()=>{if(basili)telsizBirak()};
 mik.addEventListener('pointerdown',bas);mik.addEventListener('pointerup',cek);mik.addEventListener('pointercancel',cek);
 mik.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&sesHal==='telsiz'&&akis){e.preventDefault();if(!basili)telsizBas()}});
 mik.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter')cek()});
 mik.addEventListener('contextmenu',e=>e.preventDefault())
}
function micDegis(){if(akis){micIste=false;mikrofonKis()}else{micIste=true;mikrofonAl()}}
/* Tek soru: "Ac" hem izni ister hem ses hattini kurar. Yas bilinmiyorsa arada bir kez sorulur. */
function sesSor(g){
 const d=el('div','ks-sor'),i=el('div','ks-ikili');
 if(!actim()){
  const isteyen=bilgi?karsi('voice')[0]:null;
  d.append(el('h2','',isteyen!=null?ad(isteyen)+' seninle konuşmak istiyor':yalniz()?'Mikrofonla konuşun':'Mikrofonla konuşalım mı?'),
   el('p','',(yalniz()?'Arkadaşın girince ses kendiliğinden bağlanır. ':isteyen!=null?'Aç’a basınca konuşmaya başlarsınız. ':ikiKisi()?'İkiniz de Aç’a basınca konuşursunuz. ':'Düğmeyi basılı tutup konuşursun, bırakınca masaya gider. ')+'Yalnız tanıdığınla aç. Ses kaydedilmez, iki cihaz birbirinin internet adresini görebilir.'));
  i.append(dugme('Şimdi değil',kapat,'ks-soluk'),dugme('Aç',()=>{
   if(oku('ks.yas')==='15'){sesAc();return}
   panel.dataset.adim='yas';yasSor(govdeTemiz(),sesAc)
  },'ks-altin'))
 }else{
  d.append(el('h2','','Mikrofonun hazır'),el('p','',yalniz()?'Arkadaşın girince ses kendiliğinden bağlanır.':ikili('voice')?'Hat kuruluyor.':(ikiKisi()?ad(digeri())+' da':'Biri daha')+' Aç’a basınca konuşursunuz.'));
  i.append(dugme('Vazgeç',()=>{kapat();sesVazgec()},'ks-soluk'),dugme('Tamam',kapat,'ks-altin'))
 }
 d.append(i);g.append(d)
}
async function sesAc(){
 const bu=anahtar;istiyor=bu;micIste=true;sesUyandir();kapat();mikYaz();
 const izin=mikrofonAl(); // izin penceresi dokunusun icinde istenir, iPhone baska turlu vermez
 if(!yalniz()&&bilgi&&!ben('voice')&&!aciliyor){aciliyor=true;const o=await kipAc('voice',true);aciliyor=false;if(!o&&istiyor===bu){istiyor='';micIste=false}}
 await izin;mikYaz()
}
async function sesVazgec(){istiyor='';micIste=false;sesKapat(true);if(bilgi&&ben('voice'))await kipAc('voice',false);mikYaz()}
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1,ANDROID=/Android/.test(navigator.userAgent);
// Instagram gibi uygulamalarin icindeki tarayici mikrofonu acmayabilir: odaya girmeden once soyle
const GOMULU=/Instagram|FBAN|FBAV|FB_IAB|Line\/|; wv\)/.test(navigator.userAgent),TARAYICI=IOS?'Safari’de':'Chrome’da';
if(ACIK.ses&&/^#\d{6}$/.test(location.hash)&&(GOMULU||!navigator.mediaDevices?.getUserMedia)){
 const u=location.href,d=el('div');d.id='ks-uyari';const b=dugme('Bağlantıyı kopyala',async()=>{try{await navigator.clipboard.writeText(u);b.textContent='Kopyalandı'}catch{b.replaceWith(el('p','',u))}});
 d.append(el('p','','Mikrofonla konuşmak için bağlantıyı '+TARAYICI+' aç.'),b);document.addEventListener('DOMContentLoaded',()=>document.getElementById('join')?.after(d))
}
/* Acilmayinca sebebi ve cikis yolu */
function sorun(ad_){
 if(ad_==='NotAllowedError'&&GOMULU)ad_='yok';
 const m={
  NotAllowedError:['Mikrofon izni kapalı',IOS?(/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent)?'iPhone’da Ayarlar’ı aç, bu tarayıcıyı bul ve Mikrofon’a izin ver.':'Adres çubuğundaki sayfa simgesine dokun, Web Sitesi Ayarları’nda Mikrofon’a izin ver.'):ANDROID?'Adres çubuğunun solundaki simgeye dokun, İzinler’den Mikrofon’u aç.':'Adres çubuğundaki simgeye tıkla, Mikrofon’a izin ver.'],
  NotReadableError:['Mikrofon meşgul','Başka bir uygulama ya da telefon görüşmesi kullanıyor olabilir. Onu kapatıp yeniden dene.'],
  NotFoundError:['Mikrofon bulunamadı','Mikrofonunu ya da kulaklığını takıp yeniden dene.'],
  yok:['Burada mikrofon açılmıyor','Bu sayfa başka bir uygulamanın içinde açık. '+TARAYICI+' aç, arkadaşın yeni davet göndersin.']
 }[ad_]||['Mikrofon açılmadı','Birazdan yeniden dene. Olmazsa sayfayı yenile, odan 60 saniye seni bekler.'];
 ac('ses');panel.dataset.adim='sorun';const g=govdeTemiz(),d=el('div','ks-sor'),i=el('div','ks-ikili');
 d.append(el('h2','',m[0]),el('p','',m[1]+(ikili('voice')?' Arkadaşını yine de duyarsın.':'')));
 i.append(dugme('Tamam',kapat,'ks-soluk'),dugme('Yeniden dene',()=>{kapat();micIste=true;mikrofonAl()},'ks-altin'));d.append(i);g.append(d)
}
let tikali=false;
const cal=()=>uzak?.play().then(()=>{if(tikali){tikali=false;sesKutuYaz()}}).catch(e=>{
 if(e?.name!=='NotAllowedError'||!uzak?.srcObject)return;tikali=true;sesKutuYaz();document.addEventListener('pointerdown',()=>{if(tikali)cal()},{once:true,capture:true})
});
/* iPhone sesi yalniz dokunusla baslatir: Ac dugmesinde hazirlanir */
function sesUyandir(){
 if(!uzak){uzak=el('audio');uzak.autoplay=true;uzak.setAttribute('playsinline','');uzak.id='ks-uzak';kok.append(uzak)}
 cal();
 const C=window.AudioContext||window.webkitAudioContext;if(!telsizCtx&&C)telsizCtx=new C();telsizCtx?.resume().catch(()=>{})
}
function sesKur(){
 if(sesHal==='bagla'||sesHal==='hazir'||sesHal==='telsiz')return;
 if(!ikiKisi()||!Baglanti){telsizeGec(!Baglanti);return}
 sesHalYap('bagla');deneme=0;clearTimeout(sesZ);
 if(bilgi.seat===0)teklif();else sesZ=setTimeout(()=>{if(sesHal==='bagla'){iste('sinyal',{d:JSON.stringify({t:'yeniden'})});sesZ=setTimeout(()=>{if(sesHal==='bagla')telsizeGec()},12000)}},2500)
}
function pcYap(no){
 pcKapat();pcNo=no;const p=pc=new Baglanti({iceServers:[{urls:'stun:stun.cloudflare.com:3478'},{urls:'stun:stun.l.google.com:19302'}]});
 p.ontrack=e=>{if(!uzak)sesUyandir();uzak.muted=sustur.has(digeri());uzak.srcObject=e.streams[0]||new MediaStream([e.track]);cal()};
 p.ondatachannel=e=>kanalKur(e.channel);
 p.onconnectionstatechange=()=>{
  if(p!==pc)return;const s=p.connectionState;
  if(s==='connected'){clearTimeout(sesZ);sesHalYap('hazir');if(akis)parcaTak();else if(micIste)mikrofonAl(true);seviyeBasla()}
  if(s==='failed')koptu(p);
  if(s==='disconnected')setTimeout(()=>{if(p===pc&&p.connectionState!=='connected')koptu(p)},5000)
 };
 return p
}
function kanalKur(c){yol=c;c.onopen=()=>mikBildir();c.onmessage=e=>{const x=String(e.data);if(x[0]==='d')karsiDuyuyor=x==='d1';else karsiMik=x==='1';sesKutuYaz();kartYaz()}}
let karsiDuyuyor=false,duyuyorum=false,acilis=0;
const mikBildir=()=>{try{if(yol?.readyState==='open'){yol.send(akis?'1':'0');yol.send(duyuyorum?'d1':'d0')}}catch{}};
const topla=p=>new Promise(r=>{if(p.iceGatheringState==='complete')return r();const z=setTimeout(r,2200);p.addEventListener('icegatheringstatechange',()=>{if(p.iceGatheringState==='complete'){clearTimeout(z);r()}})});
async function teklif(){
 deneme++;const no=String(Date.now()),p=pcYap(no);
 try{
  p.addTransceiver('audio',{direction:'sendrecv'});kanalKur(p.createDataChannel('m'));
  await p.setLocalDescription(await p.createOffer());await topla(p);if(p!==pc)return;
  await iste('sinyal',{d:JSON.stringify({t:'teklif',no,s:p.localDescription.sdp})});
  clearTimeout(sesZ);sesZ=setTimeout(()=>{if(p===pc&&p.connectionState!=='connected')koptu(p)},10000)
 }catch{if(p===pc)telsizeGec(true)}
}
function koptu(p){
 if(p!==pc||!ikili('voice'))return;
 // cevap geldi ama yol yoksa (farkli internetler) ikinci deneme bekletir, dogrudan telsize gecilir
 if(bilgi.seat===0&&deneme<2&&p.signalingState!=='stable'){sesHalYap('bagla');teklif()}
 else if(bilgi.seat===0)telsizeGec(true);
 else{sesHalYap('bagla');clearTimeout(sesZ);sesZ=setTimeout(()=>{if(sesHal==='bagla')telsizeGec()},14000)}
}
async function sinyalGeldi(d){
 let m;try{m=JSON.parse(d)}catch{return}if(!ikiKisi())return;
 if(!ikili('voice')){if(ben('voice'))katil();return}
 if(m.t==='telsiz'){if(sesHal!=='telsiz')telsizeGec();return}
 if(m.t==='yeniden'&&bilgi.seat===0){if(sesHal!=='telsiz'&&pc?.connectionState!=='connected'){deneme=0;sesHalYap('bagla');teklif()}else if(sesHal==='telsiz')iste('sinyal',{d:'{"t":"telsiz"}'});else{sesHalYap('bagla');deneme=0;teklif()}return}
 try{
  if(m.t==='teklif'&&bilgi.seat===1&&Baglanti){
   clearTimeout(sesZ);if(sesHal!=='hazir')sesHalYap('bagla');const p=pcYap(m.no);
   await p.setRemoteDescription({type:'offer',sdp:m.s});for(const t of p.getTransceivers())t.direction='sendrecv';
   await p.setLocalDescription(await p.createAnswer());await topla(p);if(p!==pc)return;
   await iste('sinyal',{d:JSON.stringify({t:'cevap',no:m.no,s:p.localDescription.sdp})});
   sesZ=setTimeout(()=>{if(p===pc&&p.connectionState!=='connected')koptu(p)},16000)
  }else if(m.t==='cevap'&&bilgi.seat===0&&m.no===pcNo&&pc?.signalingState==='have-local-offer')await pc.setRemoteDescription({type:'answer',sdp:m.s})
 }catch{telsizeGec(true)}
}
function pcKapat(){const p=pc;pc=null;yol=null;karsiMik=karsiDuyuyor=duyuyorum=tikali=false;clearInterval(seviyeZ);clearInterval(olcZ);try{p?.close()}catch{}if(uzak)uzak.srcObject=null;sesKutuYaz()}
function parcaTak(){const t=akis?.getAudioTracks()[0]||null;const s=pc?.getTransceivers()[0]?.sender;s?.replaceTrack(t).catch(()=>{});mikBildir()}
let aliyor=false;
async function mikrofonAl(kendi){
 if(!kendi)sesUyandir();if(aliyor||akis)return;aliyor=true;const n=nesil;
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw {name:'yok'};
  try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch{}
  const al=k=>navigator.mediaDevices.getUserMedia({audio:k}),a=await al({echoCancellation:true,noiseSuppression:true,autoGainControl:true}).catch(e=>{if(e?.name==='OverconstrainedError'||e?.name==='TypeError')return al(true);throw e});
  // karsi taraf daha acmadi: izin alindi, mikrofon bosuna acik durmasin
  if(n!==nesil||!micIste||!ikili('voice')||document.hidden){a.getTracks().forEach(t=>t.stop());oturumBirak();return}
  akis=a;acilis=Date.now();const iz=a.getAudioTracks()[0];iz.onended=()=>{if(akis===a)mikrofonKis()};
  iz.onmute=()=>{if(akis===a)balon('Telefon mikrofonu durdurdu. Kapatıp yeniden aç.','Kuzgo')};
  if(sesHal==='telsiz'){await telsizHazirla();if(!kendi)balon('Basılı tut, konuş, bırak.','Kuzgo')}else parcaTak()
 }catch(e){
  akis?.getTracks().forEach(t=>t.stop());akis=null;oturumBirak();micIste=false;if(n!==nesil)return;
  if(kendi)balon('Konuşmak için mikrofon düğmesine dokun.','Kuzgo');else sorun(e?.name)
 }finally{aliyor=false;mikYaz();sesKutuYaz();if(micIste&&!akis&&ikili('voice')&&(sesHal==='hazir'||sesHal==='telsiz')&&!document.hidden&&n===nesil)mikrofonAl(true)}
}
/* Dinlerken "playback": iPhone'un sessiz tusu arkadasin sesini kesmesin. Ses kapaninca telefona birakilir */
function oturumBirak(){try{if(navigator.audioSession)navigator.audioSession.type=sesHal==='hazir'||sesHal==='telsiz'?'playback':'auto'}catch{}}
function mikrofonKis(){
 if(!akis&&!basili)return;if(basili)telsizBirak(true);
 const a=akis;akis=null;a?.getTracks().forEach(t=>t.stop());islemci?.kaynak.disconnect();islemci=null;if(pc)parcaTak();oturumBirak();mikYaz();sesKutuYaz()
}
function sesKapat(tam){
 clearTimeout(sesZ);const vardi=sesHal!=='kapali';mikrofonKis();pcKapat();sesHalYap('kapali');if(vardi)oturumBirak();
 if(tam){uzak?.remove();uzak=null}
}
/* kim konusuyor, karsi taraf beni duyuyor mu */
let olcZ=0,paket=0,gelmeyen=0,sessiz=0,uyarildi='',kutuZ=0;
function seviyeBasla(){
 clearInterval(seviyeZ);clearInterval(olcZ);paket=gelmeyen=sessiz=0;
 seviyeZ=setInterval(()=>{
  const k=pc?.getReceivers()[0]?.getSynchronizationSources?.()[0],v=karsiMik&&k?k.audioLevel||0:0;
  sesKutu?.querySelectorAll('i').forEach((x,i)=>x.style.height=4+Math.min(12,v*[60,95,70,45][i])+'px')
 },120);
 const p=pc;olcZ=setInterval(()=>olc(p),1200);olc(p)
}
async function olc(p){
 if(p!==pc)return;let yeni=0,benim=null;
 try{(await p.getStats()).forEach(x=>{const t=x.kind||x.mediaType;if(x.type==='inbound-rtp'&&t==='audio')yeni+=x.packetsReceived||0;if(x.type==='media-source'&&t==='audio')benim=x.audioLevel})}catch{return}
 if(p!==pc)return;const akiyor=yeni>paket;paket=yeni;
 if(karsiMik&&uzak?.paused&&uzak.srcObject)cal();
 const d=karsiMik&&akiyor&&!!uzak&&!uzak.paused&&!uzak.muted;if(d!==duyuyorum){duyuyorum=d;mikBildir()}
 gelmeyen=karsiMik&&!akiyor?gelmeyen+1:0;sessiz=akis&&benim===0?sessiz+1:0;
 if(gelmeyen===5)balon(ad(digeri())+' duyulmuyor. Mikrofonunu kapatıp açsın.','Kuzgo');
 if(sessiz===12&&uyarildi!==anahtar){uyarildi=anahtar;balon('Sesin çıkmıyor. Mikrofonunun önü kapalı mı?','Kuzgo')}
 sesKutuYaz();kartYaz()
}
function sesYazi(){
 if(sesHal!=='hazir')return '';const k=ad(digeri());
 if(tikali)return 'Sesi duymak için buraya dokun';
 if(akis)return karsiDuyuyor?k+' seni duyuyor':Date.now()-acilis<6000?'Sesin bağlanıyor…':k+' seni henüz duymuyor';
 return karsiMik?k+' konuşuyor, seninki kapalı':''
}
function sesKutuYaz(){
 if(!kok)return;const yazi=oda&&pc&&(tikali||!kart||kart.hidden)?sesYazi():'';
 if(!yazi){sesKutu?.remove();sesKutu=null;return}
 if(!sesKutu){sesKutu=dugme('',()=>cal());sesKutu.id='ks-ses';const d=el('span','ks-dalga');d.append(el('i'),el('i'),el('i'),el('i'));sesKutu.append(d,el('span'));kok.append(sesKutu)}
 sesKutu.firstChild.hidden=!karsiMik;sesKutu.classList.toggle('ks-dokun',tikali);
 if(sesKutu.lastChild.textContent===yazi)return;
 // macta sahayi kapatmasin: yeni durum birkac saniye yazar, sonra kuculur
 sesKutu.lastChild.textContent=yazi;sesKutu.classList.remove('ks-kucuk');clearTimeout(kutuZ);if(!tikali)kutuZ=setTimeout(()=>sesKutu?.classList.add('ks-kucuk'),4500)
}
/* telsiz: basili tut, konus, birak. 16 kHz, 4 bit ADPCM; her tarayicida ayni calisir */
function telsizeGec(haber){
 clearTimeout(sesZ);pcKapat();if(sesHal==='telsiz')return;mikrofonKis();sesHalYap('telsiz');oturumBirak();if(micIste)mikrofonAl(true);
 if(haber&&ikiKisi())iste('sinyal',{d:'{"t":"telsiz"}'});
 if(ikiKisi())balon('Doğrudan hat çekmedi. Mikrofonu basılı tutup konuş, bırakınca gider.','Kuzgo')
}
const ISCI='class K extends AudioWorkletProcessor{process(g){const k=g[0][0];if(k)this.port.postMessage(k.slice(0));return true}}registerProcessor("ks-k",K)';
async function telsizHazirla(){
 sesUyandir();const c=telsizCtx;
 if(!c.ksIsci){const u=URL.createObjectURL(new Blob([ISCI],{type:'text/javascript'}));await c.audioWorklet.addModule(u);URL.revokeObjectURL(u);c.ksIsci=true}
 const kaynak=c.createMediaStreamSource(akis),d=new AudioWorkletNode(c,'ks-k',{numberOfOutputs:0});kaynak.connect(d);islemci={kaynak,d};
 d.port.onmessage=e=>{if(kayit){kayit.p.push(e.data);kayit.n+=e.data.length;if(kayit.n>c.sampleRate*10)telsizBirak()}}
}
function telsizBas(){basili=true;kayit={p:[],n:0};clearTimeout(bosZ);Ses_('telsiz');mikYaz()}
async function telsizBirak(iptal){
 basili=false;const k=kayit;kayit=null;mikYaz();clearTimeout(bosZ);bosZ=setTimeout(()=>{if(sesHal==='telsiz')mikrofonKis()},45000);
 const hiz=telsizCtx?.sampleRate||48000;if(iptal||!k||k.n<hiz*.35)return;
 const ham=new Float32Array(k.n);let o=0;for(const x of k.p){ham.set(x,o);o+=x.length}
 const x=indir(ham,hiz);let en=0;for(const v of x)en=Math.max(en,Math.abs(v));
 if(en<.004){balon('Ses duyamadım, mikrofonuna bakar mısın?','Kuzgo');return}
 const kat=Math.min(6,.85/en);for(let i=0;i<x.length;i++)x[i]*=kat;
 uc(false);const r=await iste('telsiz',{d:b64(kodla(x)),n:x.length});
 if(r.dur)yoruldu();else if(!r.ok)balon('Hat cızırdadı, bir daha söyler misin?','Kuzgo')
}
function indir(x,hiz){const r=hiz/16000,n=Math.floor(x.length/r),y=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.floor(i*r),b=Math.min(x.length,Math.max(a+1,Math.floor((i+1)*r)));let t=0;for(let j=a;j<b;j++)t+=x[j];y[i]=t/(b-a)}return y}
const ADIM=[];for(let i=0,v=7;i<89;i++){ADIM.push(Math.min(32767,Math.floor(v)));v=Math.max(v*1.1,v+1)}
const KAY=[-1,-1,-1,-1,2,4,6,8];
function coz4(d,c){const a=ADIM[d.i];let f=a>>3;if(c&4)f+=a;if(c&2)f+=a>>1;if(c&1)f+=a>>2;d.v=Math.max(-32768,Math.min(32767,d.v+(c&8?-f:f)));d.i=Math.max(0,Math.min(88,d.i+KAY[c&7]));return d.v}
function kodla(x){const o=new Uint8Array((x.length+1)>>1),d={v:0,i:0};for(let i=0;i<x.length;i++){let f=Math.max(-32768,Math.min(32767,Math.round(x[i]*32767)))-d.v,c=0;if(f<0){c=8;f=-f}let a=ADIM[d.i];if(f>=a){c|=4;f-=a}a>>=1;if(f>=a){c|=2;f-=a}a>>=1;if(f>=a)c|=1;coz4(d,c);o[i>>1]|=i&1?c<<4:c}return o}
function ayir(o,n){const y=new Float32Array(Math.min(n,o.length*2)),d={v:0,i:0};for(let i=0;i<y.length;i++)y[i]=coz4(d,i&1?o[i>>1]>>4:o[i>>1]&15)/32768;return y}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)};
let calinan=0;
function telsizGeldi(s,d,n){
 if(typeof d!=='string'||d.length>150000||!telsizCtx)return;let x;try{x=ayir(Uint8Array.from(atob(d),c=>c.charCodeAt(0)),n)}catch{return}
 const c=telsizCtx;c.resume().catch(()=>{});const b=c.createBuffer(1,x.length,16000);b.getChannelData(0).set(x);
 const k=c.createBufferSource();k.buffer=b;k.connect(c.destination);const t=Math.max(c.currentTime+.3,calinan+.15);calinan=t+b.duration;k.start(t);Ses_('telsiz');uc(true);balon('Telsizden konuşuyor',ad(s));
 window.dispatchEvent(new CustomEvent('ks-telsiz',{detail:{n:x.length}}))
}
window.KsDurum=()=>({kod:oda?.code,bilgi,sesHal,mik:!!akis,micIste,karsiMik,karsiDuyuyor,duyuyorum,tikali,pc:pc?.connectionState||null,satir:satirlar.length});
})();
