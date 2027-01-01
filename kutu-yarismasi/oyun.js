'use strict';
(()=>{
const K=window.KutuMotor,$=id=>document.getElementById(id),say=n=>n.toLocaleString('tr-TR'),bekle=ms=>new Promise(r=>setTimeout(r,ms)),ses=ad=>window.Ses?.cal(ad);
const KAYIT='kuzgun-kutu-v2',SURER='kuzgun-kutu-surer',PORTAL='kuzgun-portal-preferences-v1',azHareket=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Arkadasla online: bu sayfa /online/ icinde ?ko=1 ile acilinca ayni kutulari iki kisi acar. Kutularin ici sunucuda durur, ekler arkadas.js'te.
const ARKADAS=parent!==window&&new URLSearchParams(location.search).get('ko')==='1';let AG=null;
const yap=(ad,...a)=>AG?AG.hamle(ad,...a):K[ad](s,...a),kalanlar=()=>AG?AG.kalan(s):K.kalan(s);
let s=null,mod='serbest',isaret={},mesgul=false,gec=null,oyunNo=0,seciliSeviye=0;
const oku=(a,y)=>{try{return JSON.parse(localStorage.getItem(a))??y}catch{return y}},yaz=(a,v)=>{try{v===null?localStorage.removeItem(a):localStorage.setItem(a,JSON.stringify(v))}catch{}};
const kayit={rekor:0,sen:0,kuzgo:0,seri:0,galibiyet:[0,0,0],gun:null,gunSeri:0,tanidi:false,...oku(KAYIT,{})};
const kaydet=()=>yaz(KAYIT,kayit);
const GEREK=[0,2,3];
const acikMi=n=>n===0||kayit.galibiyet[n-1]>=GEREK[n];
const bugun=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dun=()=>{const d=new Date();d.setDate(d.getDate()-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const no=i=>i+1,sec=a=>a[Math.floor(Math.random()*a.length)];
const SOZ={
 ac:['Hadi bakalım.','Elin titremesin.','Dikkatli seç.','Ben bir şey demedim.'],
 iyi:['Tüh. O küçüktü.','Şanslısın.','Neyse, daha çok kutu var.','Canımı sıkma.'],
 kotu:['Ohh! Güle güle büyük puan.','Gak gak gak!','Teşekkür ederim, bunu sevdim.','Teklifim az önce düştü.'],
 orta:['Fena değil.','Eh işte.','Devam et.'],
 devam:['Pişman olursun.','Cesur musun, inatçı mı?','Peki. Sen bilirsin.']
};
function sozYazi(z){
 if(z.tur==='az')return 'Kutundaki puan '+say(z.n)+"'"+ek(z.n)+' az.';
 if(z.tur==='cok')return 'Kutunda en az '+say(z.n)+' var.';
 if(z.tur==='uc')return 'Kutunda '+z.liste.map(say).slice(0,2).join(', ')+' ya da '+say(z.liste[2])+' var.';
 return 'Kutunda '+say(z.n)+' yok.';
}
// Turkce ayrilma eki: sayinin okunusuna gore.
function ek(n){const h={1:'den',5:'ten',10:'dan',25:'ten',50:'den',100:'den',250:'den',500:'den',750:'den',40000:'den',60000:'den'};return h[n]||'den'}

function konus(yazi,hal=''){const b=$('balon');b.textContent=yazi;b.classList.remove('yeni');void b.offsetWidth;b.classList.add('yeni');const k=$('kuzgo');k.className='kuzgo '+hal;if(hal&&hal!=='dusunur')setTimeout(()=>{if(k.classList.contains(hal))k.className='kuzgo'},1500);if(hal&&Math.random()<.6)setTimeout(()=>k.classList.contains(hal)&&ses({guler:'gakSevin',uzgun:'gakKiz',dusunur:'gakMerak'}[hal]),hal==='dusunur'?150:750)}
function gorun(ad){window.KuzgunMusic?.setActive(ad==='saha',ad!=='saha');for(const x of ['menu','saha','bitis'])$(x).hidden=x!==ad;$('durum').hidden=ad!=='saha';document.body.dataset.gorunum=ad;$('geri').setAttribute('aria-label',ad==='menu'?'Oyunlara dön':'Menüye dön')}
function sakla(){if(ARKADAS){AG?.sakla(isaret);return}yaz(SURER,s&&s.evre!=='bitti'?{s,mod,isaret}:null)}

/* ---- menu ---- */
function menu(){
 oyunNo++;mesgul=false;gorun('menu');
 if(!acikMi(seciliSeviye))seciliSeviye=0;
 $('seviyeler').replaceChildren(...K.SEVIYELER.map((v,i)=>{const b=document.createElement('button'),kilit=!acikMi(i);b.type='button';b.className='seviye';b.disabled=kilit;b.setAttribute('aria-pressed',String(i===seciliSeviye));
  const a=document.createElement('b'),t=document.createElement('span');a.textContent=v.ad.split(' ')[0];t.textContent=kilit?(GEREK[i]-kayit.galibiyet[i-1])+' galibiyet kaldı':v.yalan+' yalan, hedef '+say(v.hedef);b.append(a,t);b.onclick=()=>{seciliSeviye=i;ses('dokun');menu()};return b}));
 const d=oku(SURER,null);$('surdur').hidden=!(d&&d.s&&d.s.evre!=='bitti');
 const g=kayit.gun;$('gunlukAlt').textContent=g&&g.tarih===bugun()?say(g.puan)+' puan'+(kayit.gunSeri>1?', '+kayit.gunSeri+' gün üst üste':''):'Herkese aynı kutular';
 const k=[['Rekor',say(kayit.rekor)],['Sen – Kuzgo',kayit.sen+' – '+kayit.kuzgo],['Seri',String(kayit.seri)]];
 $('karne').hidden=!(kayit.sen+kayit.kuzgo);$('karne').innerHTML=k.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('');
}
function basla(m){window.HrafelGameSession?.restart();
 oyunNo++;mod=m;isaret={};mesgul=false;
 const p=oku(PORTAL,{});p.recent=['kutu',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='kutu')].slice(0,8);if(!Array.isArray(p.favorites))p.favorites=[];yaz(PORTAL,p);
 s=m==='gun'?K.yeni(K.gunTohumu(bugun()),1):K.yeni((Math.random()*4294967296)>>>0,seciliSeviye);
 sahaKur();const v=K.SEVIYELER[s.seviye];
 konus('Bir kutu seç, senin olsun. İçinde ne olduğunu ben biliyorum!');ses('gak');
 if(!kayit.tanidi)nasil();
}
function surdur(d){window.HrafelGameSession?.restart();oyunNo++;mesgul=false;s=d.s;mod=d.mod;isaret=d.isaret||{};sahaKur();if(s.evre==='teklif')teklifGoster(true);else if(s.evre==='son')sonGoster();else konus(s.evre==='sec'?'Bir kutu seç, senin olsun.':'Nerede kalmıştık?')}
function sahaKur(){
 gorun('saha');$('teklif').hidden=true;$('acilis').hidden=true;$('telefon').classList.remove('calar');
 $('degerler').innerHTML=K.DEGERLER.map((v,i)=>'<li data-v="'+v+'" style="--s:'+(i%10)+'">'+say(v)+'</li>').join('');
 $('kutular').replaceChildren(...s.kutular.map((_,i)=>{const b=document.createElement('button');b.type='button';b.className='kutu';b.style.setProperty('--i',i);b.append(document.createElement('span'));b.onclick=()=>kutuBas(i);return b}));
 ciz();
}
function ciz(){
 const kal=new Set(kalanlar()),v=K.SEVIYELER[s.seviye];
 $('hedefYazi').textContent='Hedef '+say(v.hedef);
 $('noktalar').innerHTML=K.TURLAR.map((_,i)=>'<i class="'+(i<s.tur?'gecti':i===s.tur&&s.evre!=='sec'?'simdi':'')+'"></i>').join('');
 for(const li of $('degerler').children){const d=+li.dataset.v;li.classList.toggle('gitti',!kal.has(d));li.classList.toggle('cikmaz',kal.has(d)&&!uyar(d))}
 $('kutular').classList.toggle('secim',s.evre==='sec');
 [...$('kutular').children].forEach((b,i)=>{const git=s.acilan.includes(i),sende=i===s.benim;b.className='kutu'+(git?' gitti':'')+(sende?' sende':'');b.disabled=git||sende;b.firstChild.textContent=git?say(s.kutular[i]):no(i);b.setAttribute('aria-label',git?no(i)+' numaralı kutu açıldı, '+say(s.kutular[i]):sende?no(i)+' numaralı kutu senin':no(i)+' numaralı kutu')});
 $('benim').innerHTML=s.benim===null?'<span>Kutunu seç</span>':'<i class="koli"><b>'+no(s.benim)+'</b></i><span>'+(s.evre==='ac'?'<b>'+(K.TURLAR[s.tur]-s.turda)+' kutu aç</b><br>sonra teklif gelir':'<b>Senin kutun</b>')+'</span>';
 $('sozSayi').textContent=s.sozler.length;$('sozlerAc').disabled=!s.sozler.length;AG?.gosterge();
}
// Oyuncunun isaretlerine uymayan degerler soluk gorunur.
const uyar=d=>s.sozler.every((z,i)=>!isaret[i]||K.dogruMu(z,d)===(isaret[i]==='d'));

async function kutuBas(i){
 if(mesgul||!s)return;
 if(s.evre==='sec'){if(AG){const bu=oyunNo;mesgul=true;ses('sec');$('kutular').children[i].classList.add('bekler');const y=await yap('sec',i);if(!y||bu!==oyunNo)return;s=y;mesgul=false}else{s=K.sec(s,i);ses('sec')}ciz();sakla();const y=K.SEVIYELER[s.seviye].yalan;konus(no(i)+' numara senin. Bu oyunda '+(y===1?'bir':y===2?'iki':'üç')+' kere yalan söyleyeceğim. Şimdi '+K.TURLAR[0]+' kutu aç.');return}
 if(s.evre!=='ac'||i===s.benim||s.acilan.includes(i))return;
 mesgul=true;const bu=oyunNo,once=kalanlar(),turu=d=>d>=25000||d===once.at(-1)&&d>=5000?'kotu':d<1000?'iyi':'orta';let d=s.kutular[i],gelen=null;
 if(AG)gelen=yap('ac',i).then(y=>{if(!y||bu!==oyunNo)return null;s=y;d=s.kutular[i];return[d,turu(d)]});else{s=K.ac(s,i);sakla()}
 const acik=s.acilan.length+(AG?1:0),buyukKalan=once.filter(x=>x>=25000).length,gerilim=(acik>5?1:0)+(acik>11?1:0)+(once.length<=8&&buyukKalan?1:0)+(once.length<=4?1:0);
 await acilis(i,d,gerilim,AG?'':turu(d),bu,gelen);if(bu!==oyunNo)return;
 ciz();const li=[...$('degerler').children].find(x=>+x.dataset.v===d);li.classList.add('vur');
 if(s.evre==='teklif'){await bekle(350);if(bu===oyunNo)await telefon(bu);return}
 mesgul=false;
}
// gelen: kutunun ici sunucudan gelecekse [deger, tur] sozu. Kutu o gelene dek sallanir.
async function acilis(i,d,gerilim,tur,bu,gelen=null){
 const a=$('acilis'),k=$('buyukKutu');a.className='acilis '+tur;a.hidden=false;$('acilan').textContent=gelen?'':say(d);$('buyukNo').textContent=no(i);
 let gecildi=false;const atla=new Promise(r=>{gec=()=>{gecildi=true;r()}});const dur=ms=>gecildi?null:Promise.race([bekle(azHareket?ms/3:ms),atla]);
 k.className='buyuk-kutu titrer';ses('salla');
 await dur([330,480,620,700,760][gerilim]);
 for(let x=1;x<gerilim;x++){if(gecildi||bu!==oyunNo)break;ses('kalp');if(x===gerilim-1)k.className='buyuk-kutu cok-titrer';await dur(620)}
 if(bu!==oyunNo)return;
 if(gelen){const x=await gelen;if(!x||bu!==oyunNo)return;[d,tur]=x;a.classList.add(tur);$('acilan').textContent=say(d)}
 k.className='buyuk-kutu';a.classList.add('acik');k.classList.add('acik');ses('kapak');ses(tur);
 if(tur==='kotu')konus(sec(SOZ.kotu),'guler');else if(tur==='iyi'){if(Math.random()<.6||gerilim>1)konus(sec(SOZ.iyi),'uzgun')}else if(Math.random()<.35)konus(sec(SOZ.orta));
 gecildi=false;const atla2=new Promise(r=>{gec=r});await Promise.race([bekle(tur==='orta'?620:760+gerilim*140),atla2]);gec=null;
 if(bu===oyunNo)a.hidden=true;
}
$('acilis').addEventListener('pointerdown',()=>gec?.());

/* ---- teklif ---- */
async function telefon(bu){
 $('telefon').classList.add('calar');konus('Telefon çalıyor…');ses('telefon');await bekle(azHareket?300:1150);if(bu!==oyunNo)return;
 $('telefon').classList.remove('calar');ses('ahize');teklifGoster(false,bu);
}
const say2=(el,a,b,ms,bu)=>new Promise(r=>{const t0=performance.now();let son=0;(function adim(t){if(bu!==oyunNo)return r();const p=Math.min(1,Math.max(0,(t-t0)/ms)),e=1-(1-p)**3;el.textContent=say(Math.round(a+(b-a)*e));if(t-son>60&&p<1){son=t;ses('say')}p<1?requestAnimationFrame(adim):r()})(t0)});
async function teklifGoster(hemen,bu=oyunNo){
 const z=s.sozler.at(-1),t=s.teklifler.at(-1),v=K.SEVIYELER[s.seviye],k=$('teklif');mesgul=true;
 konus('“'+sozYazi(z)+'”');ciz();
 k.innerHTML='<h2>'+(s.tur+1)+'. teklifim</h2><div class="tutar" id="tutar">0</div><p class="fark" id="fark">&nbsp;</p><div class="cubuk" id="cubuk"><i style="width:0"></i></div><button class="pazar" id="pazar" type="button">Pazarlık et (oyunda bir kez)</button><div class="ikili"><button class="dugme yesil" id="al" type="button">Teklifi al</button><button class="dugme kirmizi" id="devam" type="button">Devam et</button></div>';
 k.hidden=false;const dugmeler=[...k.querySelectorAll('button')];dugmeler.forEach(b=>b.disabled=true);
 if(!hemen){await bekle(azHareket?50:500);await say2($('tutar'),0,t,azHareket?1:650,bu);if(bu!==oyunNo)return}
 tutarYaz(t);if(!hemen)ses('para');mesgul=false;dugmeler.forEach(b=>b.disabled=false);pazarHal();
 $('al').onclick=()=>kararVer(true);$('devam').onclick=()=>kararVer(false);$('pazar').onclick=umutsuz()?()=>{ses('dokun');birak()}:pazarlik;
}
// Kalan en buyuk puan da hedefe yetmiyorsa oyunu uzatmadan yenisine gecilebilir.
const umutsuz=()=>!AG&&kalanlar().at(-1)<K.SEVIYELER[s.seviye].hedef;
function birak(){if(mod!=='gun'){kayit.kuzgo++;kayit.seri=0;kaydet();yaz(SURER,null);seciliSeviye=s.seviye;basla('serbest')}else kararVer(true)}
function tutarYaz(t){const h=K.SEVIYELER[s.seviye].hedef,g=t>=h;$('tutar').textContent=say(t);$('fark').textContent=g?(t===h?'Tam hedefte':'Hedefi '+say(t-h)+' geçiyor'):umutsuz()?'Hedefe yetecek kutu kalmadı':'Hedefe '+say(h-t)+' eksik';$('fark').className='fark'+(g?' gecti':'');$('cubuk').className='cubuk'+(g?' gecti':'');$('cubuk').firstChild.style.width=Math.min(100,t/h*100)+'%'}
function pazarHal(){const p=s.pazarlik,b=$('pazar');if(umutsuz()){b.disabled=false;b.textContent=mod==='gun'?'Bu teklifle bitir':'Yeni oyuna geç';return}if(!p)return;b.disabled=true;b.textContent=p.tur===s.tur?(p.tuttu?'Pazarlık tuttu':'Pazarlık tutmadı'):'Pazarlık hakkın bitti'}
async function pazarlik(){
 if(mesgul||s.pazarlik)return;const bu=oyunNo;mesgul=true;for(const b of $('teklif').querySelectorAll('button'))b.disabled=true;
 const eski=s.teklifler.at(-1),y=yap('pazarlik');if(!AG){s=y;sakla()}konus('Hmm… Dur bir düşüneyim.','dusunur');ses('kalp');await bekle(azHareket?200:900);if(bu!==oyunNo)return;if(AG){const z=await y;if(!z||bu!==oyunNo)return;s=z}const p=s.pazarlik;ses('kalp');await bekle(azHareket?100:700);if(bu!==oyunNo)return;
 $('tutar').className='tutar '+(p.tuttu?'cikti':'dustu');await say2($('tutar'),eski,p.yeni,500,bu);if(bu!==oyunNo)return;
 tutarYaz(p.yeni);konus(p.tuttu?'Peki, biraz artırdım. Kimseye söyleme.':'Açgözlü! Teklifi düşürdüm.',p.tuttu?'uzgun':'guler');ses(p.tuttu?'iyi':'kotu');
 mesgul=false;for(const b of $('teklif').querySelectorAll('button'))b.disabled=false;pazarHal();
}
async function kararVer(al){
 if(mesgul||s.evre!=='teklif')return;const bu=oyunNo;if(AG){mesgul=true;for(const b of $('teklif').querySelectorAll('button'))b.disabled=true;const y=await yap('karar',al);if(!y||bu!==oyunNo)return;s=y;mesgul=false}else s=K.karar(s,al);sakla();$('teklif').hidden=true;
 if(!al){ses('sec');ciz();if(s.evre==='son'){sonGoster();return}konus(sec(SOZ.devam)+' '+K.TURLAR[s.tur]+' kutu daha aç.');return}
 ses('para');mesgul=true;konus('Anlaştık! Bakalım kutunda ne varmış…');ciz();await bekle(azHareket?300:1100);if(bu!==oyunNo)return;
 const x=s.sonuc;await acilis(s.benim,x.kutu,4,x.kutu>x.puan?'kotu':'iyi',bu);if(bu!==oyunNo)return;bitir();
}
function sonGoster(){
 const o=K.oteki(s),h=kalanlar(),k=$('teklif');ciz();konus('İki kutu kaldı. Birinde '+say(h[1])+', ötekinde '+say(h[0])+' var. Kutunu değiştirir misin?');
 k.innerHTML='<h2>Son karar</h2><div class="son-kutular"><div><i class="koli"><b>'+no(s.benim)+'</b></i>Senin kutun</div><div><i class="koli"><b>'+no(o)+'</b></i>Öteki kutu</div></div><button class="pazar" id="bakSoz" type="button">Kuzgo\'nun sözlerine bak</button><div class="ikili"><button class="dugme mavi" id="tut" type="button">Bende kalsın</button><button class="dugme sari" id="degis" type="button">Değiştir</button></div>';
 k.hidden=false;$('bakSoz').onclick=sozPencere;$('tut').onclick=()=>sonKarar(false);$('degis').onclick=()=>sonKarar(true);
}
async function sonKarar(d){if(mesgul||s.evre!=='son')return;const bu=oyunNo,o=K.oteki(s),i=d?o:s.benim;mesgul=true;const y=yap('son',d);if(!AG)s=y;sakla();ses('sec');$('teklif').hidden=true;konus('Emin misin? Açıyorum…','dusunur');await bekle(azHareket?200:800);if(bu!==oyunNo)return;if(AG){const z=await y;if(!z||bu!==oyunNo)return;s=z}const x=s.sonuc;await acilis(i,x.puan,4,x.puan===Math.max(x.kutu,x.diger)?'iyi':'kotu',bu);if(bu===oyunNo)bitir()}

/* ---- bitis ---- */
function bitir(){
 if(AG)return AG.bitir();
 const x=s.sonuc,v=K.SEVIYELER[s.seviye],bu=oyunNo;let gunSayildi=false;yaz(SURER,null);
 const tekrarGun=mod==='gun'&&kayit.gun?.tarih===bugun();let rekor=false,yeniSeviye=-1;
 if(!tekrarGun){
  if(x.kazandi){kayit.sen++;kayit.seri++}else{kayit.kuzgo++;kayit.seri=0}
  if(x.puan>kayit.rekor){rekor=kayit.rekor>0;kayit.rekor=x.puan}
  if(mod==='gun'){kayit.gunSeri=kayit.gun?.tarih===dun()?kayit.gunSeri+1:1;kayit.gun={tarih:bugun(),puan:x.puan,kazandi:x.kazandi};gunSayildi=true}
  else if(x.kazandi){const once=[1,2].map(acikMi);kayit.galibiyet[s.seviye]++;[1,2].forEach((n,i)=>{if(!once[i]&&acikMi(n))yeniSeviye=n})}
  kaydet();
 }
 const enCok=Math.max(...s.teklifler),b=$('bitis');gorun('bitis');b.className='bitis'+(x.kazandi?' kazandi':'');
 const aciklama=x.tur==='teklif'?(x.kutu>x.puan?'Kutunda '+say(x.kutu)+' vardı. '+(x.kazandi?'Daha da büyüktü ama hedef tamam.':'Kuzgo ucuza kapattı.'):'Kutunda '+say(x.kutu)+' vardı. '+(x.kazandi?'Tam zamanında sattın.':'İyi sattın ama hedefe yetmedi.')):(x.puan===Math.max(x.kutu,x.diger)?'Doğru kutuyu seçtin. Ötekinde '+say(Math.min(x.kutu,x.diger))+' vardı.':'Öteki kutuda '+say(Math.max(x.kutu,x.diger))+' vardı.');
 b.innerHTML='<h2 tabindex="-1" id="bitisBaslik">'+(x.kazandi?'Kuzgo\'yu yendin!':'Kuzgo kazandı')+'</h2><div class="kuzgo '+(x.kazandi?'uzgun':'guler')+'"><img src="'+$('kuzgoResim').getAttribute('src')+'" alt="" width="432" height="700"></div><div class="puan" id="sonPuan">0</div><p>Hedef '+say(x.hedef)+'. '+aciklama+'</p>'+
 (rekor?'<p class="rekor">Yeni rekorun</p>':'')+(yeniSeviye>0?'<p class="rekor">'+K.SEVIYELER[yeniSeviye].ad+' açıldı</p>':'')+(tekrarGun?'<p>Günün puanı ilk oyunundan: '+say(kayit.gun.puan)+'</p>':'')+
 '<button class="dugme sari iri" id="yine" type="button">'+(yeniSeviye>0?K.SEVIYELER[yeniSeviye].ad+' ile oyna':'Bir daha')+'</button><div class="ikili"><button class="dugme koyu" id="paylas" type="button">Paylaş</button><button class="dugme koyu" id="menuye" type="button">Menü</button></div>'+
 '<section class="ozet"><h3>Teklifler</h3><div class="grafik">'+K.TURLAR.map((_,i)=>{const t=s.teklifler[i];return '<div class="'+(x.tur==='teklif'&&x.hangi===i+1?'aldin':'')+'">'+(t===undefined?'<span>–</span>':'<span>'+kisa(t)+'</span><i style="height:'+Math.max(5,t/enCok*78)+'px"></i>')+'</div>'}).join('')+'</div></section>'+
 '<section class="ozet"><h3>Kuzgo\'nun sözleri</h3>'+s.sozler.map(z=>'<div class="gercek"><span>'+sozYazi(z)+'</span><b class="'+(z.dogru?'d':'y')+'">'+(z.dogru?'Doğru':'Yalan')+'</b></div>').join('')+'</section>';
 say2($('sonPuan'),0,x.puan,azHareket?1:900,bu).then(()=>{if(bu!==oyunNo)return;ses(x.kazandi?'kazan':'kaybet');if(x.kazandi)konfeti()});
 $('yine').onclick=()=>{if(yeniSeviye>0)seciliSeviye=yeniSeviye;ses('dokun');basla('serbest')};$('menuye').onclick=()=>{ses('dokun');menu()};
 $('paylas').onclick=async e=>{const metin='Kutu Kapışması'+(mod==='gun'&&!tekrarGun||gunSayildi?', günün kutuları':'')+': '+say(x.puan)+' puan. '+(x.kazandi?'Kuzgo\'yu yendim.':'Kuzgo bu sefer kazandı.')+' Sen kaç yaparsın? https://kuzgungames.com.tr/kutu-yarismasi/';const d=e.currentTarget;try{if(navigator.share)await navigator.share({text:metin});else throw 0}catch(h){if(h?.name==='AbortError')return;try{await navigator.clipboard.writeText(metin);d.textContent='Kopyalandı'}catch{d.textContent='Paylaşılamadı'}}};
 $('bitisBaslik').focus({preventScroll:true});b.scrollTop=0;mesgul=false;
}
const kisa=say;
function konfeti(){if(azHareket)return;const k=document.createElement('div');k.className='konfeti';const r=['#ffd23f','#e5484d','#2fb36a','#3f7ff0','#fff'];k.innerHTML=Array.from({length:46},(_,i)=>'<i style="left:'+Math.random()*100+'%;background:'+r[i%5]+';--s:'+(1.8+Math.random()*1.6)+'s;--g:'+Math.random()*.6+'s;--x:'+(Math.random()*120-60)+'px"></i>').join('');document.body.append(k);setTimeout(()=>k.remove(),4300)}

/* ---- pencereler ---- */
let donus=null;
function pencere(html){donus=document.activeElement;$('pencere').innerHTML=html;$('perde').hidden=false;$('pencere').focus()}
function kapat(){$('perde').hidden=true;donus?.focus?.({preventScroll:true})}
$('perde').addEventListener('click',e=>{if(e.target===$('perde'))kapat()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('perde').hidden)kapat()});
function nasil(){pencere('<h2>Kuzgo\'yu yen</h2><ol class="adimlar"><li>Bir kutu tut. Ötekileri aç, büyük puanlar içeride kalsın.</li><li>Her turun sonunda Kuzgo arar: puan teklif eder, kutun hakkında bir şey söyler.</li><li>Sözlerinden kaçının yalan olduğu bellidir. Hangisi olduğunu sen bul.</li><li>'+(ARKADAS?'Arkadaşının önünde de aynı kutular var. Puanı yüksek olan kazanır.':'Hedef puana ulaşırsan Kuzgo\'yu yenersin.')+'</li></ol><p>Puanların para karşılığı yoktur.</p><button class="dugme sari" id="tamam" type="button">Anladım</button>');$('tamam').onclick=()=>{kayit.tanidi=true;kaydet();ses('dokun');kapat()}}
function sozPencere(){
 if(!s?.sozler.length)return;const L=K.SEVIYELER[s.seviye].yalan;
 const y=Object.values(isaret).filter(x=>x==='y').length,uyan=kalanlar().filter(uyar);
 const alt=y>L?'Fazla yalan işaretledin. Kuzgo '+L+' kere yalan söyler.':uyan.length?(Object.keys(isaret).length?'Kutunda şunlar olabilir: '+uyan.map(say).join(', '):'Emin olduklarını işaretle, uymayan puanlar solar.'):'Bu işaretlere uyan puan kalmadı. Birini değiştir.';
 pencere('<h2>Kuzgo\'nun sözleri</h2><p>Bu oyunda '+L+' yalan var.</p><div>'+s.sozler.map((z,i)=>'<div class="soz"><span><small>'+(i+1)+'. tur</small><br>'+sozYazi(z)+'</span><span class="isaretler"><button type="button" class="d" data-i="'+i+'" data-k="d" aria-pressed="'+(isaret[i]==='d')+'">Doğru</button><button type="button" class="y" data-i="'+i+'" data-k="y" aria-pressed="'+(isaret[i]==='y')+'">Yalan</button></span></div>').join('')+'</div><p>'+alt+'</p><button class="dugme sari" id="tamam" type="button">Tamam</button>');
 $('tamam').onclick=kapat;for(const b of $('pencere').querySelectorAll('[data-i]'))b.onclick=()=>{const i=b.dataset.i;isaret[i]===b.dataset.k?delete isaret[i]:isaret[i]=b.dataset.k;ses('dokun');ciz();sakla();const e=donus;sozPencere();donus=e;$('pencere').querySelector('[data-i="'+i+'"][data-k="'+b.dataset.k+'"]')?.focus()};
}
function kalp(){const v=oku(PORTAL,{}).favorites?.includes?.('kutu')===true;$('fav').setAttribute('aria-pressed',String(v));$('fav').textContent=v?'Favorilerden çıkar':'Favorilere ekle'}
$('fav').onclick=()=>{const p=oku(PORTAL,{}),f=Array.isArray(p.favorites)?p.favorites:[];p.favorites=f.includes('kutu')?f.filter(x=>x!=='kutu'):[...f,'kutu'];if(!Array.isArray(p.recent))p.recent=[];yaz(PORTAL,p);ses('dokun');kalp()};kalp();
$('sozlerAc').onclick=()=>{if(!mesgul)sozPencere()};$('nasil').onclick=nasil;
$('basla').onclick=()=>{ses('dokun');basla('serbest')};$('gunluk').onclick=()=>{ses('dokun');basla('gun')};$('surdur').onclick=()=>{const d=oku(SURER,null);if(d)surdur(d)};
$('geri').addEventListener('click',e=>{if(ARKADAS){e.preventDefault();ses('dokun');AG?.cikis();return}if(document.body.dataset.gorunum!=='menu'){e.preventDefault();ses('dokun');sakla();menu()}});
const sicak=window.claude?.hot;sicak?.snapshot?.(()=>!ARKADAS&&s&&s.evre!=='bitti'&&!$('saha').hidden?{s,mod,isaret}:{});
function ilk(d){if(d?.s)surdur(d);else menu()}
if(ARKADAS){
 document.body.classList.add('ag');const e=document.createElement('script');e.src='/kutu-yarismasi/arkadas.js?v=1';
 e.onload=()=>{AG=window.KutuArkadas({K,$,ses,say,say2,sec,konus,ciz,gorun,sahaKur,teklifGoster,sonGoster,sozYazi,konfeti,pencere,kapat,nasil,azHareket,no,
  durum:()=>s,durumYap:x=>{s=x},isaretYap:x=>{isaret=x},isaretler:()=>isaret,mesgul:()=>mesgul,serbest:()=>{mesgul=false},kosu:()=>oyunNo,kosuArt:()=>++oyunNo,tanidi:()=>kayit.tanidi})};document.head.append(e)
}else sicak?.ready?sicak.ready(ilk):ilk(sicak?.data);
window.__kutu={durum:()=>s};

// Optional analytics uses the actual game state; no game rules or stored records changed.
if(!ARKADAS)window.HrafelGameSession?.watch(()=>({phase:(document.body.dataset.gorunum==='bitis'?'result':document.body.dataset.gorunum==='saha'?(!!document.querySelector('dialog[open]')||!$('perde')?.hidden&&!!$('perde')?'pause':'play'):'menu'),mode:mod==='gun'?'daily':'standard',active:!!s&&!mesgul,stage:Number.isInteger(s?.tur)?s.tur+1:1,turnBased:true}));
})();
