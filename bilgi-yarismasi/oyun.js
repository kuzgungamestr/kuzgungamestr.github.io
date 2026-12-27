'use strict';
(()=>{
const M=window.BilgiMotor,C=window.BilgiCizim,$=id=>document.getElementById(id),ses=(ad,n)=>window.Ses?.cal(ad,n),say=n=>Math.round(n).toLocaleString('tr-TR');
const KAYIT='kuzgun-bilgi-v3',PORTAL='kuzgun-portal-preferences-v1',PID='merdiven',az=matchMedia('(prefers-reduced-motion:reduce)').matches;
const oku=(a,y)=>{try{return JSON.parse(localStorage.getItem(a))??y}catch{return y}},yaz=(a,v)=>{try{localStorage.setItem(a,JSON.stringify(v))}catch{}};
const k=Object.assign({acik:0,et:{},gun:null,gunSeri:0,rekor:0,gorulen:[],konu:{},bilir:{}},oku(KAYIT,{}));const kaydet=()=>yaz(KAYIT,k);
const tarih=(g=0)=>{const d=new Date();d.setDate(d.getDate()+g);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const MADALYA=[1000,2200,3400],MADALYA_AD=['Bronz','Gümüş','Altın'],SON=M.YER.length-1;
const yildizlar=()=>Object.values(k.et).reduce((a,b)=>a+b,0);
const s=(d,ek='')=>'<svg viewBox="0 0 24 24" aria-hidden="true" class="ik '+ek+'">'+d+'</svg>';
const IK={
 yildiz:s('<path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.8L12 17.7 5.9 21l1.2-6.8-5-4.8 6.9-.9z" fill="currentColor"/>','yildiz'),
 kalp:s('<path d="M12 21S2.500 14.600 2.500 8.300A5.300 5.300 0 0 1 12 5.200a5.300 5.300 0 0 1 9.500 3.100C21.500 14.600 12 21 12 21z" fill="currentColor"/>'),
 ceviz:s('<circle cx="12" cy="12" r="10" fill="#7a4a24"/><circle cx="11.700" cy="11.500" r="8.700" fill="#c98a4a"/><path d="M12 2.800c-4 5 4 8 0 18M6 9.500a3 3 0 0 0 5 0M13 9.500a3 3 0 0 0 5 0M6 15.500a3 3 0 0 1 5 0M13 15.500a3 3 0 0 1 5 0" fill="none" stroke="#8a5528" stroke-width="1.600"/>'),
 D:s('<path d="M4 20C3 9 10 3 21 3c0 11-6 18-15 16M4 21c2-6 6-9 11-12" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>'),
 C:s('<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/>'),
 T:s('<path d="M4 21h16M5 18h14M6 18V9M10 18V9M14 18V9M18 18V9M3 9h18L12 3z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/>'),
 B:s('<path d="M9 3h6M10 3v6L4.500 18.500A1.700 1.700 0 0 0 6 21h12a1.700 1.700 0 0 0 1.500-2.500L14 9V3M7.500 15h9" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round" stroke-linecap="round"/>'),
 S:s('<path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><circle cx="6" cy="18" r="3" fill="currentColor"/><circle cx="17" cy="16" r="3" fill="currentColor"/>'),
 P:s('<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M12 7.500l4.300 3.100-1.600 5h-5.400l-1.600-5z" fill="currentColor"/>'),
 M:s('<path d="M4 8h7M7.500 4.500v7M14 8h6M5 14.500l5 5M10 14.500l-5 5M14 15.500h6M14 19h6" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round"/>'),
 Y:s('<path d="M4 10h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11h1.500a2.500 2.500 0 0 1 0 5H17M8 3.500c-1.500 1.500 1.500 2 0 3.500M13 3.500c-1.500 1.500 1.500 2 0 3.500" fill="none" stroke="currentColor" stroke-width="2.100" stroke-linecap="round" stroke-linejoin="round"/>'),
 can:'',joker:s('<rect x="5" y="3" width="14" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2.200"/><path d="M12 7.500l1.400 3 3.200.4-2.300 2.200.6 3.200-2.900-1.600-2.900 1.600.6-3.200-2.300-2.200 3.200-.4z" fill="currentColor"/>'),
 zaman:s('<path d="M6 3h12M6 21h12M7 3c0 6 5 6 5 9s-5 3-5 9M17 3c0 6-5 6-5 9s5 3 5 9" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>'),
 ip:s('<path d="M12 2v6M8 11a4 4 0 0 1 8 0c0 3-8 4-8 7a4 4 0 0 0 8 0" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/>'),
 yari:'<b class="ik yari">50</b>',kuzgo:'<img class="ik" src="/portal/oyun/kuzgo-bas.webp" alt="">',degis:s('<path d="M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round"/>')
};IK.can=IK.kalp;
const SOZ={
 basla:[['İlk merdiven alçak, düşsen acımaz.','Yukarıda ceviz var, çabuk tırman.'],['Üçüncü katta teyze börek yapıyor.','Balkonlara bakma, soruya bak.'],['Hezarfen buradan uçtu. Sen tırman.','Yukarıdan İstanbul görünür, söz.'],['Rüzgâr sert, sıkı tutun.','Tepede ışık var, ben yandım bir kere.'],['Aşağı bakma. Ben baktım, yüksek.','Tepede radyo çeker, haber veririm.'],['Aya kadar çıkarsan bana taş getir.','Oraya ben bile uçamadım.']],
 gun:['Bugün herkese aynı kartlar.','Bugünkü merdiveni ben seçtim.'],
 ceviz:['Cevizli olanı seç! Zor ama hızlı.','Cevizimi koydum, alabilirsen al.'],
 dogru:['Tık! Bir basamak daha.','Bunu ben de biliyordum. Yani, galiba.','Kafan çalışıyor, sevdim.','Gak! Doğru.'],
 cevizDogru:['İki basamak birden! Cevizin yarısı benim.','Uçtun resmen!'],
 seri:['Üst üste biliyorsun, ansiklopedi misin?','Durdurulamıyorsun, gak!'],
 yanlis:['Ben de öyle sanıyordum.','Tüh! Kanadın olsa düşmezdin.','Olur öyle, tırman yine.','Kitap başka söylüyor.'],
 ip:['İp tuttu! Hediyem işe yaradı.','Ucuz kurtuldun, ipi ben bağladım.'],
 sure:['Zaman uçtu, ben yetişemedim.','Süre bitti! Düşünmek serbest, uyumak yasak.'],
 emin2:['Bunu bilirim: ','Eminim, cevap '],emin1:['Galiba ','Yanılmıyorsam '],emin0:['Sallıyorum: ','Bu konu bende zayıf, belki '],
 hediye:['Sahanlıktayız. Bir hediye seç.','Nefes al, birini kap.'],
 zirve:['Tepedeyiz! Manzara benden sayılır.','Çıktın! Aşağısı karınca gibi.'],
 tam:['Hiç düşmeden! Kuş musun sen?','Üç yıldız. Yuvamı sana göstereyim.'],
 kotu:['Merdiven kaçmıyor, bir daha dene.','Az kalmıştı, vallahi.'],
 gunSon:['Yarın yeni merdiven dayarım.','Yarın aynı saatte, aynı basamakta.']
};

/* ---- tuval ---- */
const T=$('tuval'),c=T.getContext('2d');let W=0,H=0,ob=1,genis=false;
function boyut(){const r=T.getBoundingClientRect();W=r.width||innerWidth;H=r.height||innerHeight;ob=Math.min(2,devicePixelRatio||1);T.width=Math.round(W*ob);T.height=Math.round(H*ob);genis=W>=820||(W>H&&W>=620)}
addEventListener('resize',()=>{boyut();if(!donuyor)ciz()});

/* ---- durum ---- */
// evre: menu, sec, soru, acilis, cevap, tirman, hediye, son, dur
let evre='menu',o=null,yerNo=0,gun=false,t=0,son=0,donuyor=false,cam=0,cocuk={b:0,p:0},hedefB=0,hareket=null,kalan=0,sonTik=99,kz={x:112,b:1.2},parca=[],zamanlar=[],konus=0,sonrasi=null,tabanY=0,sarsinti=0;
const bekle=(f,ms)=>{const z=setTimeout(()=>{zamanlar=zamanlar.filter(x=>x!==z);f()},az?Math.min(ms,350):ms);zamanlar.push(z)};
const temizle=()=>{for(const z of zamanlar)clearTimeout(z);zamanlar=[];sonrasi=null};

/* ---- gorunum ---- */
function gorun(a){for(const x of ['menu','yerler','konular','saha','bitis'])$(x).hidden=x!==a;document.body.dataset.gorunum=a;const oy=a==='saha';window.KuzgunMusic?.setActive(oy,!oy);$('geri').setAttribute('aria-label',a==='menu'?'Oyunlara dön':oy?'Oyunu durdur':'Menüye dön');$('durum').hidden=!oy;if(a!=='menu')scrollTo(0,0)}
function menu(){
 temizle();evre='menu';gorun('menu');gun=false;yerNo=Math.min(k.acik,SON);o=null;const y=yildizlar();cocuk={b:2,p:0};cam=1.6;hareket=null;parca=[];kz={x:112,b:3.1};
 $('basla').querySelector('b').textContent=k.acik||y?'Devam et':'Tırman';$('basla').querySelector('small').textContent=k.acik>SON?'Bütün merdivenler senin':M.YER[yerNo].ad;
 $('yildizToplam').textContent=y+' / '+(SON+1)*3+' yıldız';const g=k.gun?.tarih===tarih()?k.gun:null;$('gunAlt').textContent=g?say(g.puan)+' puan'+(k.gunSeri>1?', '+k.gunSeri+' gün':''):'Herkese aynı kartlar';
 const top=Object.values(k.konu).reduce((a,b)=>a+b[0],0);$('konuAlt').textContent=top?top+' doğru cevap':'Rütbeni topla';favori();calistir();
}
function yerler(){
 gorun('yerler');$('yerIc').replaceChildren(...M.YER.map((e,i)=>{const b=document.createElement('button'),kilit=i>k.acik,y=k.et[i]||0;b.type='button';b.className='yer y'+i+(i===k.acik?' sira':'');b.disabled=kilit;b.setAttribute('aria-label',(i+1)+'. '+e.ad+(kilit?', kapalı':', '+y+' yıldız'));b.innerHTML='<b class="no">'+(i+1)+'</b><span class="ad"><b>'+e.ad+'</b><small>'+(kilit?'Önceki tepeye çık':e.n+' basamak, soru başına '+e.sure+' saniye')+'</small></span><span class="yz">'+[0,1,2].map(a=>'<i class="'+(a<y?'var':'')+'">'+IK.yildiz+'</i>').join('')+'</span>';b.onclick=()=>{ses('dokun');basla(i)};return b}));
 $('yerIc').querySelector('.sira')?.scrollIntoView({block:'center'});
}
function konular(){
 gorun('konular');$('konuIc').replaceChildren(...M.HARF.map(h=>{const K=M.KONU[h],n=k.konu[h]?.[0]||0,r=M.rutbe(n),sn=M.sonrakiRutbe(n),d=document.createElement('div');d.className='konu';d.style.setProperty('--r',K.renk);const p=sn?(n-r[0])/(sn[0]-r[0]):1;d.innerHTML=IK[h]+'<span class="ad"><b>'+K.ad+'</b><small>'+r[1]+', '+n+' doğru'+(sn?'. '+sn[1]+' için '+(sn[0]-n)+' daha':'')+'</small><span class="cubuk"><i style="width:'+Math.round(p*100)+'%"></i></span></span><span class="kzbil">Kuzgo<b>'+(K.bilir>=.75?'iyi bilir':K.bilir>=.55?'eh işte':'sallar')+'</b></span>';return d}));
}
function sonOynanan(){const p=oku(PORTAL,{});p.recent=[PID,...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!==PID)].slice(0,8);if(!Array.isArray(p.favorites))p.favorites=[];yaz(PORTAL,p)}
function favori(cevir){const p=oku(PORTAL,{});let f=Array.isArray(p.favorites)?p.favorites:[],v=f.includes(PID);if(cevir){f=v?f.filter(x=>x!==PID):[...f,PID];p.favorites=f;if(!Array.isArray(p.recent))p.recent=[];yaz(PORTAL,p);v=!v}$('fav').textContent=v?'Favorilerinde':'Favorilere ekle';$('fav').setAttribute('aria-pressed',String(v))}
function soyle(l,{hal='',otus=''}={}){const b=$('kzSoz');b.textContent=window.Kuzgo?window.Kuzgo.sec(l):Array.isArray(l)?l[0]:l;b.hidden=false;b.classList.remove('acik');void b.offsetWidth;b.classList.add('acik');if(otus)ses(otus)}
const susKz=()=>$('kzSoz').hidden=true;

/* ---- oyun akisi ---- */
function basla(n){window.HrafelGameSession?.restart();
 temizle();gun=n==='gun';yerNo=gun?new Date().getDate()%6:n;const Y=gun?M.GUN:M.YER[n];o=M.basla(Y,gun?'gun'+tarih():'s'+Date.now()+Math.random(),gun?[]:k.gorulen);cocuk={b:0,p:0};cam=0;hareket=null;parca=[];kz={x:112,b:1.4};konus=0;sonOynanan();gorun('saha');ust();soyle(gun?SOZ.gun:SOZ.basla[n],{otus:'gakMerak'});secim();calistir();
}
function ust(){
 $('canlar').innerHTML=[0,1,2].map(i=>'<i class="'+(i<o.can?'var':'')+'">'+IK.kalp+'</i>').join('');$('canlar').setAttribute('aria-label',o.can+' can');$('basamak').textContent=o.b+' / '+o.yer.n;$('puan').textContent=say(o.puan);
 $('ekler').innerHTML=(o.ip?'<i>'+IK.ip+'</i>':'')+(o.ekCeviz?'<i>'+IK.ceviz+'</i>':'')+(o.zaman>0?'<i>'+IK.zaman+'<b>'+o.zaman+'</b></i>':'');
}
const P=$('panel');
function panel(html,sinif){P.className='panel-alt '+sinif;P.innerHTML=html;P.scrollTop=0}
function secim(){
 evre='sec';const l=M.kartlar(o),cv=l.some(x=>x.ceviz);panel('<p class="yonerge">Konunu seç</p><div class="kartlar">'+l.map((x,i)=>'<button type="button" class="kart'+(x.ceviz?' cevizli':'')+'" data-kart="'+i+'" style="--r:'+M.KONU[x.konu].renk+'">'+IK[x.konu]+'<b>'+M.KONU[x.konu].ad+'</b><small>'+(x.ceviz?IK.ceviz+'Zor, 2 basamak':'1 basamak')+'</small></button>').join('')+'</div>','p-sec');ses('kart');
 if(cv&&!k.bilir.ceviz){k.bilir.ceviz=1;kaydet();soyle(SOZ.ceviz)}else if(evre==='sec'&&o.adim&&++konus%4===0&&cv)soyle(SOZ.ceviz);
}
function soruYaz(){
 const q=o.soru,uz=Math.max(...q.sik.map(x=>x.length));panel('<div class="sure"><i id="sureBar"></i></div><p class="konu-ad" style="--r:'+M.KONU[q.konu].renk+'">'+IK[q.konu]+M.KONU[q.konu].ad+(q.ceviz?'<span>'+IK.ceviz+'2 basamak</span>':'')+'</p><h2 class="soru'+(q.soru.length>74?' uzun':'')+'">'+q.soru+'</h2><div class="siklar'+(uz<=15?' ikiser':'')+'">'+q.sik.map((x,i)=>'<button type="button" class="sik" data-sik="'+i+'"'+(q.ele.includes(i)?' disabled':'')+'><i>'+'ABCD'[i]+'</i><span>'+x+'</span></button>').join('')+'</div><div class="jokerler">'+['yari','kuzgo','degis'].map(j=>'<button type="button" class="jk" data-joker="'+j+'"'+(o.joker[j]?'':' disabled')+' aria-label="Joker: '+M.JOKER[j]+'">'+IK[j]+'<small>'+M.JOKER[j]+'</small></button>').join('')+'</div>','p-soru');
}
function sor(i){if(evre!=='sec')return;const q=M.kartSec(o,i);if(!q)return;susKz();if(!gun){k.gorulen=k.gorulen.filter(x=>x!==q.id);k.gorulen.push(q.id);k.gorulen=k.gorulen.slice(-260);kaydet()}ust();soruYaz();kalan=o.sure;sonTik=6;evre='soru';ses('soru')}
function joker(ad){if(evre!=='soru'||!o.joker[ad]||(ad==='yari'&&o.soru.ele.length))return;if(!M.jokerKullan(o,ad))return;ses('joker');if(ad==='degis'){if(!gun){k.gorulen.push(o.soru.id);kaydet()}kalan=o.sure;sonTik=6;susKz()}soruYaz();
 if(ad==='kuzgo'){const e=o.oneri,b=P.querySelector('[data-sik="'+e.sik+'"]');b?.classList.add('oneri');const bas=window.Kuzgo?.sec(SOZ['emin'+e.emin])||SOZ['emin'+e.emin][0];soyle(bas+o.soru.sik[e.sik]+'.',{otus:e.emin===2?'gakSevin':e.emin?'gakMerak':'gakKisa'})}}
function cevap(i){
 if(evre!=='soru'||(i!=null&&o.soru.ele.includes(i)))return;evre='acilis';const kl=kalan,b=i!=null&&P.querySelector('[data-sik="'+i+'"]');P.classList.add('kilitli');if(b)b.classList.add('secili');if(i==null)ses('sure');else{ses('sec');ses('gerilim')}
 bekle(()=>{const r=M.cevapla(o,i,kl);if(!r)return;evre='cevap';const q=r.soru;P.querySelector('[data-sik="'+q.dog+'"]')?.classList.add('dogru');if(b&&!r.dogru){b.classList.remove('secili');b.classList.add('yanlis')}
  const K=k.konu[q.konu]||(k.konu[q.konu]=[0,0]);K[1]++;const e=M.rutbe(K[0])[1];if(r.dogru)K[0]++;const y=M.rutbe(K[0])[1],rut=y!==e?M.KONU[q.konu].ad+' rütben: '+y:'';kaydet();
  if(r.dogru){ses('dogru',Math.min(6,o.ust));if(o.ust>=3&&o.ust%3===0)soyle(SOZ.seri,{otus:'gakSevin'});else if(q.ceviz)soyle(SOZ.cevizDogru,{otus:'gakSevin'});else soyle(SOZ.dogru);titre(12)}
  else{ses('yanlis');soyle(i==null?SOZ.sure:r.ip?SOZ.ip:SOZ.yanlis,{otus:r.ip?'gakSevin':'gakKisa'});sarsinti=az?0:.35;titre(45)}
  const d=P.querySelector('.jokerler');d.className='neden '+(r.dogru?'iyi':'kotu');d.innerHTML='<p><b>'+(r.dogru?'Doğru, +'+say(r.kazanc):i==null?'Süre bitti':r.ip?'İp seni tuttu':'Yanlış')+'</b> '+q.neden+(rut?' <em>'+rut+'</em>':'')+'</p><button type="button" class="dugme sari" data-devam>'+(r.bitti&&!r.vardi?'Sonucu gör':r.dogru?'Tırman':r.dustu?'Düş bakalım':'Devam')+'</button>';
  sonrasi=()=>gec(r);d.querySelector('button').focus({preventScroll:true})},i==null?250:750);
}
function gec(r){
 if(evre!=='cevap')return;evre='tirman';sonrasi=null;susKz();P.classList.add('inik');ust();
 const bit=()=>{hareket=null;cocuk.b=o.b;cocuk.p=0;cocuk.dus=0;ust();P.classList.remove('inik');if(r.vardi)zirve();else if(r.bitti)bitir();else if(r.hediye)hediye();else secim()};
 if(r.yeni===r.eski){bekle(r.bitti?()=>{hareket={tip:'dus',e:r.eski,y:Math.max(0,r.eski-1),t:0,s:.7,bit}}:bit,250);return}
 if(r.dogru){hareket={tip:'cik',e:r.eski,y:r.yeni,t:0,s:.42*(r.yeni-r.eski)+.1,adim:-1,bit}}else{ses('dusus');hareket={tip:'dus',e:r.eski,y:r.yeni,t:0,s:.55+.08*(r.eski-r.yeni),bit}}
}
function hediye(){
 evre='hediye';ses('sahanlik');soyle(SOZ.hediye,{otus:'gakMerak'});panel('<p class="yonerge">'+M.sahanlik(o.b)+'. basamak artık güvende. Hediyeni seç</p><div class="kartlar">'+o.hediye.map((h,i)=>'<button type="button" class="kart hediye" data-hediye="'+i+'">'+IK[h]+'<b>'+M.HEDIYE[h].ad+'</b><small>'+M.HEDIYE[h].alt+'</small></button>').join('')+'</div>','p-sec');
}
function hediyeAl(i){if(evre!=='hediye')return;const h=M.hediyeAl(o,i);if(!h)return;ses(h==='can'?'kalp':'hediye');susKz();ust();secim()}
function zirve(){evre='son';ses('zirve');soyle(o.can===3?SOZ.tam:SOZ.zirve,{otus:'gakSevin'});P.classList.add('inik');for(let i=0;i<4;i++)bekle(()=>konfeti(18),i*220);titre([12,40,12]);bekle(bitir,1900)}
function konfeti(n){if(az)n=4;for(let q=0;q<n;q++){const a=-Math.PI/2+(Math.random()-.5)*2.2,h=240+Math.random()*340;parca.push({x:sahneX()+(Math.random()-.5)*120,y:tabanY-60,vx:Math.cos(a)*h,vy:Math.sin(a)*h,t:0,s:1+Math.random()*.5,b:7+Math.random()*7,r:['#ffd23f','#fff','#43e07a','#ff7a3c','#5a9bff'][q%5],a:Math.random()*6})}}
const titre=a=>{if(navigator.vibrate)try{navigator.vibrate(a)}catch{}};

/* ---- dongu ---- */
const sahneX=()=>genis&&evre!=='menu'?W*.27:W/2;
function adim(dt){
 t+=dt;sarsinti=Math.max(0,sarsinti-dt);
 if(evre==='soru'){kalan-=dt;const b=$('sureBar');if(b){b.style.transform='scaleX('+Math.max(0,kalan/o.sure).toFixed(3)+')';b.classList.toggle('az',kalan<5)}const n=Math.ceil(kalan);if(n<sonTik&&n<=5&&n>0){sonTik=n;ses('tik',1+n%2)}if(kalan<=0)cevap(null)}
 if(hareket){const h=hareket;h.t+=dt/h.s;const p=Math.min(1,h.t);if(h.tip==='cik'){cocuk.b=h.e+(h.y-h.e)*p;cocuk.p=(h.y-h.e)*p;const a=Math.floor(p*(h.y-h.e)*2);if(a!==h.adim&&p<1){h.adim=a;ses('basamak',1+a%4)}}else{const q=p*p;cocuk.b=h.e+(h.y-h.e)*q;cocuk.dus=p<1?p+.01:0;if(p>=1&&!az){sarsinti=.25}}if(p>=1)h.bit()}
 const ust=o?Math.max(0,o.yer.n+1.5-(tabanY-70)/sonR):0,hc=evre==='menu'?1.6:Math.max(0,Math.min(cocuk.b-.4,ust));cam+=(hc-cam)*Math.min(1,dt*(hareket?7:4));
 const u=(evre==='menu'?2:cocuk.b)+1.15+Math.sin(t*2.1)*.12;kz.b+=(u-kz.b)*Math.min(1,dt*2.6);kz.x=112+Math.sin(t*1.3)*7;kz.hiz=Math.abs(u-kz.b)>.4?11:6;
 for(const p of parca){p.t+=dt;p.vy+=560*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parca=parca.filter(p=>p.t<p.s);
}
let tabanSon=0;var sonR=60;
function ciz(){
 if(!W)return;c.setTransform(ob,0,0,ob,0,0);const m=evre==='menu',en=genis&&!m?W*.54:W;
 let alt=H;if(m){const r=$('manzara').getBoundingClientRect();alt=(r.bottom||H*.45)+20}else if(!genis){const r=P.getBoundingClientRect();alt=P.classList.contains('inik')||$('saha').hidden?H*.78:Math.max(H*.26,r.top||H*.5)}
 const R=Math.max(44,Math.min(72,(alt-60)/4.4)),hedef=(sonR=R,m)?alt-R*.9:genis?H*.68:alt-R*.55;tabanSon=tabanSon&&!m?tabanSon+(hedef-tabanSon)*.16:hedef;tabanY=tabanSon;
 c.save();if(sarsinti>0)c.translate(Math.sin(sarsinti*70)*sarsinti*22,0);
 C.sahne(c,{W,H,en,R,x:sahneX(),taban:tabanY,cam,n:o?o.yer.n:M.YER[yerNo].n,yer:yerNo,t,yazisiz:m,enY:o?o.enY:2,cocuk:{...cocuk,ip:o?.ip},ceviz:evre==='soru'&&o.soru?.ceviz&&o.b+2<=o.yer.n,kuzgo:kz,parca},window.Kuzgo?.ciz||(()=>{}));c.restore();
 const b=$('kzSoz');if(!b.hidden){b.style.left=Math.round(Math.min(W-12,sahneX()+kz.x+58))+'px';b.style.top=Math.round(Math.max((alcak()?8:66)+(b.offsetHeight||60),tabanY-(kz.b-cam)*R-44))+'px'}
}
const alcak=()=>H<520;
function dongu(){if(!donuyor)return;const now=performance.now(),dt=Math.min(.05,(now-son)/1000);son=now;if(evre!=='dur')adim(dt);ciz();if($('bitis').hidden===false&&!parca.length){donuyor=false;return}requestAnimationFrame(dongu)}
function calistir(){if(donuyor)return;donuyor=true;son=performance.now();requestAnimationFrame(dongu)}

/* ---- sonuc ---- */
function kuzgoSonuc(l,kotu){if(!window.Kuzgo)return;const d=document.createElement('div');d.className='kuzgo-sonuc';$('bitis').querySelector('h2').after(d);window.Kuzgo.kur(d,{boy:96}).soyle(l,{hal:kotu?'uzgun':'guler'})}
const izler=()=>'<div class="izler" role="img" aria-label="'+o.dogru+' doğru, '+(o.gecmis.length-o.dogru)+' yanlış">'+o.gecmis.map(x=>'<i class="g'+x+'"></i>').join('')+'</div>';
function bitir(){
 temizle();susKz();const y=$('bitis');gorun('bitis');evre='son';const satir='<ul class="satirlar"><li>Doğru <b>'+o.dogru+' / '+o.gecmis.length+'</b></li><li>En uzun seri <b>'+o.enUst+'</b></li></ul>';
 if(gun){
  const p=o.puan,once=k.gun?.tarih===tarih()?k.gun.puan:0,rekor=p>k.rekor;if(!once)k.gunSeri=k.gun?.tarih===tarih(-1)?k.gunSeri+1:1;k.gun={tarih:tarih(),puan:Math.max(p,once),iz:p>=once?o.gecmis.slice():k.gun?.iz||[],b:p>=once?o.b:k.gun?.b};k.rekor=Math.max(k.rekor,p);kaydet();const h=MADALYA.filter(x=>p>=x).length,ne=MADALYA[h];ses(h?'kazan':'kaybet');
  y.innerHTML='<h2>'+(o.vardi?'Tepeye çıktın!':(o.enY?o.enY+'. basamağı gördün':'Bu sefer olmadı'))+'</h2><p class="puan" id="sonPuan">0</p><p class="alt-yazi">'+(rekor?'Yeni rekorun':p<once?'Bugünkü en iyin '+say(once):'Bugünkü en iyin')+'</p>'+izler()+'<ol class="damgalar">'+MADALYA.map((x,i)=>'<li class="'+(p>=x?'var d'+i:'')+'"><b>'+MADALYA_AD[i]+'</b>'+say(x)+'</li>').join('')+'</ol>'+satir+'<p class="alt-yazi">'+(ne?MADALYA_AD[h]+' için '+say(ne-p)+' puan daha':'Bugünün bütün madalyaları senin')+'</p><button class="dugme sari iri" data-is="tekrar">Tekrar tırman</button><div class="ikili"><button class="dugme koyu" data-is="paylas">Paylaş</button><button class="dugme koyu" data-is="menu">Menü</button></div>';
  sayac($('sonPuan'),p);kuzgoSonuc(SOZ.gunSon,!h);return;
 }
 const n=M.yildiz(o),e=k.et[yerNo]||0,ilk=n&&yerNo>=k.acik;if(n){k.et[yerNo]=Math.max(e,n);if(ilk)k.acik=yerNo+1}kaydet();ses(n?'kazan':'kaybet');const sonY=yerNo===SON;
 y.innerHTML='<h2>'+(n?(sonY&&ilk?'Aya çıktın!':M.YER[yerNo].ad+' senin!'):'Bu sefer olmadı')+'</h2>'+(n?'<div class="iri-yildiz">'+[0,1,2].map(a=>'<i class="'+(a<n?'var':a<e?'once':'')+'" style="--i:'+a+'">'+IK.yildiz+'</i>').join('')+'</div>':'<p class="alt-yazi">En yüksek '+o.enY+'. basamak, tepe '+o.yer.n+'</p><span class="yol-cubuk"><i style="width:'+Math.round(o.enY/o.yer.n*100)+'%"></i></span>')+izler()+satir+(n&&n<3?'<p class="alt-yazi">Üç yıldız için tepeye üç canla çık</p>':'')+(!n?'<button class="dugme sari iri" data-is="tekrar">Tekrar dene</button>':sonY?'<button class="dugme sari iri" data-is="gun">Günün merdiveni</button>':'<button class="dugme sari iri" data-is="sonraki"><b>Sıradaki</b><small>'+M.YER[yerNo+1].ad+'</small></button>')+'<div class="ikili"><button class="dugme koyu" data-is="'+(n?'tekrar':'menu')+'">'+(n?'Tekrar tırman':'Menü')+'</button><button class="dugme koyu" data-is="yerler">Merdivenler</button></div>';
 kuzgoSonuc(!n?SOZ.kotu:n===3?SOZ.tam:SOZ.zirve,!n);
}
function sayac(el,hedef){const a0=performance.now();(function f(){const p=Math.min(1,(performance.now()-a0)/900);el.textContent=say(hedef*(1-(1-p)**3));if(p<1&&el.isConnected)requestAnimationFrame(f)})()}
async function paylas(b){const g=k.gun,m='Bilgi Merdiveni, günün merdiveni: '+g.b+' / '+M.GUN.n+' basamak, '+say(g.puan)+' puan.\n'+g.iz.map(x=>x===2?'🌰':x?'🟩':'🟥').join('')+'\nSen kaça çıkarsın?',u='https://kuzgungames.com.tr/bilgi-yarismasi/';try{if(navigator.share){await navigator.share({text:m,url:u});return}await navigator.clipboard.writeText(m+' '+u);b.textContent='Kopyalandı'}catch{}}
const arka=()=>{const y=yerNo;temizle();o=null;evre='menu';yerNo=y;cocuk={b:2,p:0};calistir()};
$('bitis').addEventListener('click',e=>{const b=e.target.closest('[data-is]');if(!b)return;ses('dokun');const q=b.dataset.is;if(q==='tekrar')basla(gun?'gun':yerNo);else if(q==='sonraki')basla(yerNo+1);else if(q==='gun')basla('gun');else if(q==='yerler'){arka();yerler()}else if(q==='menu')menu();else if(q==='paylas')paylas(b)});

/* ---- durdurma ---- */
let onceki='',askida=[];
function durdur(){if($('saha').hidden||!['sec','soru','cevap','hediye'].includes(evre))return;onceki=evre;evre='dur';$('perde').hidden=false;window.KuzgunMusic?.setActive(false,false);$('devam').focus()}
function surdur(){if($('perde').hidden)return;$('perde').hidden=true;evre=onceki;window.KuzgunMusic?.setActive(true,false);calistir()}
$('devam').onclick=()=>{ses('dokun');surdur()};$('bastan').onclick=()=>{ses('dokun');$('perde').hidden=true;basla(gun?'gun':yerNo)};$('cik').onclick=()=>{ses('dokun');$('perde').hidden=true;menu()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!$('saha').hidden)durdur();donuyor=false}else calistir()});

/* ---- girdi ---- */
P.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled||evre==='dur')return;const d=b.dataset;if(d.kart!=null)sor(+d.kart);else if(d.sik!=null)cevap(+d.sik);else if(d.joker)joker(d.joker);else if(d.hediye!=null)hediyeAl(+d.hediye);else if(d.devam!=null&&sonrasi){ses('dokun');sonrasi()}});
addEventListener('keydown',e=>{if($('saha').hidden||e.repeat)return;if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();$('perde').hidden?durdur():surdur();return}if(!$('perde').hidden)return;const n={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Numpad1:0,Numpad2:1,Numpad3:2,Numpad4:3,KeyA:0,KeyB:1,KeyC:2,KeyD:3}[e.code];if(n==null)return;e.preventDefault();if(evre==='sec'&&n<2)sor(n);else if(evre==='soru')cevap(n);else if(evre==='hediye'&&n<2)hediyeAl(n)});
$('geri').onclick=e=>{const a=document.body.dataset.gorunum;if(a==='menu')return;e.preventDefault();ses('dokun');a==='saha'?durdur():menu()};
$('basla').onclick=()=>{ses('dokun');k.acik>SON?yerler():basla(k.acik)};$('gunluk').onclick=()=>{ses('dokun');basla('gun')};$('yerAc').onclick=()=>{ses('dokun');yerler()};$('konuAc').onclick=()=>{ses('dokun');konular()};$('fav').onclick=()=>{favori(true);ses('dokun')};
try{document.fonts?.load("17px 'Paytone One'",'0123')}catch{}
boyut();menu();
window.__bilgi={get o(){return o},get evre(){return evre},get kalan(){return kalan},set kalan(v){kalan=v},k,cevap,sor};

// Optional analytics uses the actual game state; no game rules or stored records changed.
window.HrafelGameSession?.watch(()=>({phase:(document.body.dataset.gorunum==='bitis'?'result':document.body.dataset.gorunum==='saha'?(evre==='dur'?'pause':'play'):'menu'),mode:gun?'daily':'level',active:['sec','soru','cevap','hediye'].includes(evre),stage:Number.isInteger(o?.adim)?o.adim+1:1,turnBased:true}));
})();
