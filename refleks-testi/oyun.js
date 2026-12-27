'use strict';
(()=>{
const M=window.RefleksMotor,C=window.RefleksCizim,$=id=>document.getElementById(id),ses=(ad,n)=>window.Ses?.cal(ad,n),say=n=>Math.round(n).toLocaleString('tr-TR');
const KAYIT='kuzgun-refleks-v2',ESKI='kuzgun-portal-records-v1',PORTAL='kuzgun-portal-preferences-v1',az=matchMedia('(prefers-reduced-motion:reduce)').matches;
const oku=(a,y)=>{try{return JSON.parse(localStorage.getItem(a))??y}catch{return y}},yazK=(a,v)=>{try{localStorage.setItem(a,JSON.stringify(v))}catch{}};
const k=Object.assign({acik:0,et:{},gun:null,gunSeri:0,rekor:0,test:0,bilir:{}},oku(KAYIT,{}));{const e=+oku(ESKI,{})?.refleks;if(!k.test&&e>80&&e<2000)k.test=Math.round(e)}
const kaydet=()=>yazK(KAYIT,k);
const tarih=(g=0)=>{const d=new Date();d.setDate(d.getDate()+g);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const MADALYA=[450,700,950],MADALYA_AD=['Bronz','Gümüş','Altın'],SON=M.LIG.length-1,IKILI_HEDEF=5;
const yildizlar=()=>Object.values(k.et).reduce((a,b)=>a+b,0);
const IK='<svg class="yildiz" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.8L12 17.7 5.9 21l1.2-6.8-5-4.8 6.9-.9z"/></svg>';

/* ---- tuval ---- */
const T=$('tuval'),c=T.getContext('2d');let W=0,H=0,ob=1,sat=0,sab=0;
function boyut(){const r=T.getBoundingClientRect();W=r.width||innerWidth;H=r.height||innerHeight;ob=Math.min(2,devicePixelRatio||1);T.width=Math.round(W*ob);T.height=Math.round(H*ob);const q=getComputedStyle(document.documentElement);sat=parseFloat(q.getPropertyValue('--sat'))||0;sab=parseFloat(q.getPropertyValue('--sab'))||0;const m=masaH();document.documentElement.style.setProperty('--masa',m+'px');document.documentElement.style.setProperty('--sw',C.en(W,H-ustH()-m)+'px')}
const alcak=()=>H<520&&W>H,masaH=()=>Math.round(alcak()?H*.24:Math.max(116,Math.min(186,H*.2))+sab*.7),ustH=()=>alcak()?0:100+sat;
addEventListener('resize',()=>{boyut();if(!donuyor)ciz()});
const karga=new Image();karga.src='/img/kuzgo.webp';const kbas=new Image();kbas.src='/portal/oyun/kuzgo-bas.webp';
const kargaCiz=(x,y,b,e)=>{if(!karga.complete||!karga.naturalWidth)return;const w=b*karga.naturalWidth/karga.naturalHeight;c.save();c.translate(x,y);c.rotate(e);c.scale(-1,1);c.drawImage(karga,-w/2,-b*.97,w,b);c.restore()};

/* ---- durum ---- */
// mod: lig, gun, test, iki. evre: menu, tanit, bekle, canli, sonuc, son, dur
let mod='',evre='menu',L=[],i=0,no=0,g=null,sen=0,kz=0,puan=0,izler=[],msler=[],bitT=0,basT=0,canT=0,sonT=0,donuyor=false,t0=0,son=0,parca=[],sars=0,simsek=0,senB=0,kzB=0,kzEgim=0,iki=[0,0],ikiSon=null,konustu=0,baloncuk=0,kaptigi=0;

const SOZ={
 bas:[['Esnerken bile yenerim seni.','Uyumuyorum, gözümü dinlendiriyorum.'],['Baklavaya konan sinek benim!','Açken daha hızlıyım, bilesin.'],['Bu düğme ne yapıyor? Aa!','Neye bastığını merak ediyorum.'],['Bugün tersimden kalktım.','Bana bak, gözünü kaçırma!'],['Kanadım gözünden hızlı.','Göz kırpma, kaçırırsın.'],['Bas dersem basma. Belki.','Sana bir numaram var.'],['Şimşekten önce ben varım.','Gök gürlemeden biter bu iş.'],['Beni kimse geçemedi. Gak!','Son maç. Kanatlar hazır.']],
 kapti:['Benim!','Gördün mü kanadı?','Çok bekledin, aldım.','Bir gözüm sende, bir gözüm düğmede.'],
 yendin:['Hile var bunda!','Tüyüm gözüme girdi.','Bunu saymıyoruz.','Şans o, şans.'],
 kandi:['Bas dedim, bastın!','Numaramı yedin. Gak!','Ben dedim diye mi bastın?'],
 erken:['Acele eden ceviz kaçırır.','Daha ışık yanmadı ki!','Sabır, sabır.'],
 elim:['Elim kaydı! Sen basma!','Of, erken bastım.'],
 simsek:['Gözüm bile görmedi!','Sen de mi kuşsun?'],
 kaldi:['Bas bas bas!','Kırmızı güzelmiş, dokunsana.','Bir kere bas, bir şey olmaz.'],
 yildiz3:['Tamam, sen geç öne.','Bunu kimseye anlatma.'],
 kazandin:['Bu sefer aldın. Bir daha gel.','Yoruldum, ondan oldu.'],
 kaybettin:['Rövanş ister misin? Ben hazırım.','Az daha hızlansan yeterdi.'],
 gun:['Yarın yeni turlar var, gelirim.','Herkese aynı turlar, ona göre.'],
 test:['Benimki 345. Üstüne çıkma.','Bir daha dene, ısınmışsındır.']
};

/* ---- gorunum ---- */
function gorun(a){for(const x of ['menu','rakipler','saha','bitis'])$(x).hidden=x!==a;document.body.dataset.gorunum=a;const oyunda=a==='saha';window.KuzgunMusic?.setActive(oyunda,!oyunda);$('geri').setAttribute('aria-label',a==='menu'?'Oyunlara dön':oyunda?'Oyunu durdur':'Menüye dön');$('skor').hidden=!oyunda||mod==='iki';$('noktalar').hidden=!oyunda||mod==='iki'}
function menu(){
 window.HrafelGameMetrics?.stop('exit');
 mod='';evre='menu';i=0;parca=[];gorun('menu');const y=yildizlar(),n=Math.min(k.acik,SON);vitrin();
 $('basla').querySelector('b').textContent=k.acik||y?'Devam et':'Oyna';$('basla').querySelector('small').textContent=k.acik>SON?'Bütün Kuzgolar yenildi':'Rakip: '+M.LIG[n].ad;
 $('yildizToplam').textContent=y+' / '+(SON+1)*3+' yıldız';const gu=k.gun?.tarih===tarih()?k.gun:null;$('gunAlt').textContent=gu?say(gu.puan)+' puan'+(k.gunSeri>1?', '+k.gunSeri+' gün':''):'Herkese aynı 12 tur';
 $('testAlt').textContent=k.test?'En iyin '+k.test+' ms':'Kaç ms?';favori();calistir();
}
function vitrin(){g={z:{tur:'isik',hiz:1,bekle:1500,sahte:[],kz:330},t:0,c:0,canli:false};basT=performance.now()}
function rakipler(){
 gorun('rakipler');$('rakipIc').replaceChildren(...M.LIG.map((r,q)=>{const b=document.createElement('button'),kilit=q>k.acik,y=k.et[q]||0;b.type='button';b.className='rakip r'+q%4+(q===k.acik?' sira':'');b.disabled=kilit;b.setAttribute('aria-label',(q+1)+'. '+r.ad+(kilit?', kapalı':', '+y+' yıldız'));
  b.innerHTML='<img src="/portal/oyun/kuzgo-bas.webp" alt="" width="54" height="59"><span class="ad"><b>'+r.ad+'</b><small>'+(kilit?'Öncekini yen':'Yeşilde '+Math.round(M.TUR.isik.kz*r.c)+' ms, '+r.n+' turda '+M.hedef(r.n)+' alan kazanır')+'</small></span><span class="yz">'+[0,1,2].map(a=>'<i class="'+(a<y?'var':'')+'">'+IK+'</i>').join('')+'</span>';b.onclick=()=>{ses('dokun');basla('lig',q)};return b}));
 $('rakipIc').querySelector('.sira')?.scrollIntoView({block:'center'});
}
function sonOynanan(){const p=oku(PORTAL,{});p.recent=['refleks',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='refleks')].slice(0,8);if(!Array.isArray(p.favorites))p.favorites=[];yazK(PORTAL,p)}
function favori(cevir){const p=oku(PORTAL,{});let f=Array.isArray(p.favorites)?p.favorites:[],v=f.includes('refleks');if(cevir){f=v?f.filter(x=>x!=='refleks'):[...f,'refleks'];p.favorites=f;if(!Array.isArray(p.recent))p.recent=[];yazK(PORTAL,p);v=!v}$('fav').textContent=v?'Favorilerinde':'Favorilere ekle';$('fav').setAttribute('aria-pressed',String(v))}
function soyle(s,{sure=1700,bagir=false}={}){const b=$('kzSoz');clearTimeout(baloncuk);b.textContent=window.Kuzgo?window.Kuzgo.sec(s):Array.isArray(s)?s[0]:s;b.classList.toggle('bagir',bagir);b.hidden=false;b.classList.remove('acik');void b.offsetWidth;b.classList.add('acik');baloncuk=setTimeout(()=>b.hidden=true,sure)}
const susKz=()=>{clearTimeout(baloncuk);$('kzSoz').hidden=true};

/* ---- oyun akisi ---- */
function basla(m,n=0){
 if(new URLSearchParams(location.search).get('hrafel_qa')==='1'&&window.HrafelGameMetrics?.canStart?.()!==true){menu();if(window.HrafelGameMetrics?.showConsent)window.HrafelGameMetrics.showConsent();else window.alert('Test ölçümünü açmak için menüdeki izin düğmesine bas. Bağlantı kullanılamıyorsa normal oyuna geç.');return}
 window.HrafelGameMetrics?.start(m);
 mod=m;no=n;sen=kz=puan=0;izler=[];msler=[];iki=[0,0];parca=[];konustu=0;kaptigi=0;sonOynanan();
 const toh=Math.floor(Math.random()*1e6);L=m==='lig'?M.lig(n,toh):m==='gun'?M.gunluk(tarih()):m==='test'?M.olcum(toh):M.ikili(toh);
 i=0;gorun('saha');susKz();skorYaz();if(m==='lig'){soyle(SOZ.bas[n],{sure:2300});ses('gakMerak')}tur();calistir();
}
function skorYaz(){
 $('skorSen').textContent=mod==='test'?'':sen;$('skorKz').textContent=mod==='test'?'':kz;$('skorOrta').textContent=mod==='gun'?say(puan):mod==='test'?'Refleks testi':'';$('skor').className='skor '+mod;
 const n=mod==='test'?5:mod==='lig'?M.LIG[no].n:L.length;$('noktalar').innerHTML=Array.from({length:n},(_,q)=>'<i class="'+(izler[q]||'')+(q===izler.length?' sira':'')+'"></i>').join('');
}
function tur(){
 window.HrafelGameMetrics?.stage(i+1);
 const z=L[i],T=M.TUR[z.tur];g={z,t:0,c:0,canli:false,sahteler:[],on:new Set(),iska:0,kart:0};evre='tanit';bitT=performance.now()+(k.bilir[z.tur]?i?950:1500:2100);if(!i&&mod==='lig')bitT+=900;ikiSon=null;
 $('band').hidden=true;$('sonuc').hidden=true;$('tanit').hidden=mod==='iki';const h=mod==='lig'?M.hedef(M.LIG[no].n):0,mac=h&&(sen===h-1||kz===h-1);
 $('tanitAd').textContent=mod==='test'?(i?'Bir daha':'Hazır ol'):T.ad;$('tanitKural').textContent=T.kural;$('tanitUst').textContent=mac?(sen===h-1&&kz===h-1?'Son tur':sen===h-1?'Bunu al, bitir':'Kaçırma, bitiyor'):'';ses('tur',1+i%3);
}
function kzBas(erken){if(kzB>.6||g.kzBasti)return;g.kzBasti=true;kzB=1;if(mod==='iki'||mod==='test')return;ses('vurus',2);if(erken){soyle(SOZ.elim,{sure:1500});g.kzErken=true;ses('gakKiz')}}
function sahteler(){
 const z=g.z;for(const [q,s] of z.sahte.entries())if(!g.on.has(q)&&g.t>=s.t){g.on.add(q);
  if(s.tip==='soz'){g.kandi=g.t;if(mod==='iki')g.bagir=g.t;else soyle('BAS!',{sure:750,bagir:true});ses('gakKisa')}
  else if(s.tip==='sari'||s.tip==='salla'){g.sahte={tip:s.tip,son:g.t+(s.tip==='sari'?430:520)};if(s.tip==='salla')ses('salla')}
  else g.sahteler.push({tip:s.tip,yer:s.yer,bas:g.t,sure:620/z.hiz,c:0})}
 if(g.sahte&&g.t>g.sahte.son)g.sahte=null;for(const s of g.sahteler)s.c=g.t-s.bas;g.sahteler=g.sahteler.filter(s=>s.c<s.sure);
}
function adim(now,dt){
 window.HrafelGameMetrics?.sample(evre==='bekle'||evre==='canli');
 senB=Math.max(0,senB-dt*3);kzB=Math.max(0,kzB-dt*3);kzEgim+=((kzB>.4?-.2:0)-kzEgim)*Math.min(1,dt*16);sars=Math.max(0,sars-dt);simsek=Math.max(0,simsek-dt*2.4);
 for(const p of parca){p.t+=dt;p.vy+=600*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parca=parca.filter(p=>p.t<p.s);
 if(evre==='menu'){if(!g)return;g.t=now-basT;if(!g.canli&&g.t>g.z.bekle){g.canli=true;canT=now}if(g.canli){g.c=now-canT;if(g.c>g.z.kz&&!g.kzBasti){g.kzBasti=true;kzB=1}if(g.c>1500)vitrin()}return}
 if(evre==='tanit'){if(now>=bitT){evre='bekle';basT=now;$('tanit').hidden=true;if(!k.bilir[g.z.tur]){k.bilir[g.z.tur]=1;kaydet()}if(g.z.tur==='dokunma'&&mod!=='iki')soyle(SOZ.kaldi,{sure:1500})}return}
 if(evre==='bekle'){
  g.t=now-basT;sahteler();if(g.z.tur==='ikiz'){const a=Math.floor(g.t/g.z.adim);if(a!==g.kart&&a<g.z.kart.length-1){g.kart=a;ses('kart',1+a%4)}}
  if(g.z.erken&&!g.kzBasti&&g.t>g.z.bekle*.55&&(mod==='lig'||mod==='gun'))kzBas(true);
  if(g.t>=g.z.bekle){if(g.z.tur==='dokunma'){mod==='iki'?ikiBitti(-1,'sabir'):turBitti({bekledi:true});return}g.canli=true;canT=now;g.c=0;g.sahteler=[];g.sahte=null;evre='canli';susKz2()}
  return}
 if(evre==='canli'){
  g.c=now-canT;g.t=now-basT;const z=g.z,T=M.TUR[z.tur];
  if(!T.sapma&&z.kz&&!z.erken&&g.c>=z.kz&&(mod==='lig'||mod==='gun')&&!g.kzBasti){kzBas();ses('gakSevin')}
  if(g.c>=(z.tur==='bardak'?z.sure:T.sapma?z.tur2*3:T.sifir+180))mod==='iki'?ikiBitti(-1,'gec'):turBitti({hata:'gec'});return}
 if(evre==='sonuc'){if(g.kirikT)g.kirik=now-g.kirikT;if(now>=bitT)sonraki()}
}
const susKz2=()=>{if($('kzSoz').classList.contains('bagir'))susKz()};
/* x,y: tuval, ms: olay ani */
function dokun(x,y,ms,tus){
 const now=ms||performance.now();if(evre==='sonuc'){if(performance.now()-sonT>520)sonraki();return}
 if(mod==='iki')return ikiDokun(tus!=null&&tus>=100?tus-100:H>W?(y>H/2?0:1):(x<W/2?0:1),now);
 if(evre!=='bekle'&&evre!=='canli')return;const z=g.z,tu=z.tur,sh=H-ustH()-masaH(),sw=C.en(W,sh),sx=x-(W-sw)/2,sy=y-ustH();
 if(evre==='bekle'){if(g.t<130||tu==='sinek')return;senB=1;if(tu==='dokunma')return turBitti({hata:'dokundu'});
  if(tu==='ceviz'){const p=tus!=null?tus:C.pencere(sw,sh,sx,sy);return turBitti({hata:g.sahteler.some(s=>s.yer===p)?'yanlis':'erken'})}
  return turBitti({hata:'erken'})}
 const a=Math.max(0,now-canT);
 if(tu==='ceviz'){const p=tus!=null?tus:C.pencere(sw,sh,sx,sy);if(p<0)return;senB=1;g.don=a;return turBitti(p===z.yer?{ms:a}:{hata:'yanlis'})}
 if(tu==='sinek'){if(tus!=null)return;senB=1;const r=Math.max(48,Math.min(sw/360,sh/440)*52),tut=[a,a-45,a+15].some(q=>{const p=C.sinekYeri(z,Math.max(0,q),sw,sh);return Math.hypot(p.x-sx,p.y-sy)<r});ses('sap');if(tut){g.don=a;return turBitti({ms:a})}if(++g.iska>=3)return turBitti({hata:'yanlis'});return}
 if(tus!=null&&tus!==99)return;senB=1;
 if(tu==='ibre'){if(a<140)return;g.don=a;const d=M.sapma(z,a);return turBitti({sapma:d})}
 if(a<90)return turBitti({hata:'erken'});g.don=a;turBitti({ms:a});
}
function turBitti(d){
 const z=g.z,T=M.TUR[z.tur],s=M.sonuc(z,d);evre='sonuc';sonT=performance.now();g.iyi=!d.hata;let bas='',sinif='kotu',sure=1450;
 if(mod==='test'){
  if(d.hata){L.splice(i+1,0,{...z,bekle:1200+Math.round(Math.random()*2200)});bas=d.hata==='erken'?'Erken bastın':'Geç kaldın';ses('yanlis')}
  else{msler.push(d.ms);izler.push('sen');bas=Math.round(d.ms)+' ms';sinif='iyi';ses('vurus');if(d.ms<235){simsek=1;ses('simsek')}else ses('sen')}
  $('sonuc').className='sonuc '+sinif;$('sonuc').textContent=bas;$('sonuc').hidden=false;bitT=sonT+1300;skorYaz();return;
 }
 const birim=T.sapma?'':' ms',de=v=>T.sapma?(v<=9?'Yeşilde':v<=26?'Sarıda':'Kırmızıda'):say(v)+birim;
 if(T.sapma)g.kzYer=Math.max(0,Math.min(100,z.orta+(z.orta>50?-1:1)*z.kz));
 const pu=M.turPuani(s);puan+=pu;if(d.ms)msler.push(d.ms);if(s.sen){sen++;izler.push('sen')}else{kz++;izler.push('kz')}
 if(!s.sen&&!g.kzBasti&&d.hata!=='dokundu'){g.kzBasti=true;kzB=1}
 const sim=s.sen&&s.puan>=88&&!T.sabir;
 if(s.sen){sinif='iyi';bas=T.sabir?'Sabrettin!':sim?'Şimşek!':g.kzErken?'Kuzgo erken bastı!':z.tur==='bardak'?'Tuttun!':z.tur==='sinek'?'Yakaladın!':'Kaptın!';if(!T.sabir&&z.tur!=='sinek')ses(z.tur==='bardak'?'tuttu':z.tur==='ceviz'?'ceviz':z.tur==='ibre'?'ibre':'vurus');if(sim){simsek=1;ses('simsek')}ses('sen');konfeti(sim?26:14);titre(sim?[12,30,12]:12)}
 else{bas=d.hata==='erken'?'Erken!':d.hata==='yanlis'?'Yanlış yer!':d.hata==='gec'?(z.tur==='bardak'?'Kırıldı!':'Geç kaldın!'):d.hata==='dokundu'?'Dokunma dedik!':'Kuzgo kaptı!';if(z.tur==='bardak'&&d.hata==='gec'){g.kirikT=sonT;g.kirik=1;g.don=null;g.c=z.sure;ses('kirildi')}else if(d.hata)ses('yanlis');else ses('vurus');if(d.hata){sars=az?0:.3;titre(45)}if(d.hata!=='gec'||z.tur!=='bardak')ses(d.hata?'gakSevin':'gakKisa')}
 const kandi=d.hata==='erken'&&g.kandi!=null&&g.t-g.kandi<900;
 if(kandi)soyle(SOZ.kandi);else if(d.hata==='erken')soyle(SOZ.erken);else if(sim)soyle(SOZ.simsek);else if(++konustu%3===1)soyle(s.sen?SOZ.yendin:SOZ.kapti);else susKz();
 if(d.hata||T.sabir)sure=1650;
 $('sonuc').className='sonuc '+sinif;$('sonuc').textContent=bas;$('sonuc').hidden=false;
 const goster=!T.sabir;$('band').hidden=!goster;if(goster){$('bandSen').textContent=d.hata?'Olmadı':de(s.deger);$('bandKz').textContent=z.erken?'Erken':de(z.kz);$('bandSen').className=s.sen?'kazandi':'';$('bandKz').className=s.sen?'':'kazandi'}
 $('bandPuan').textContent=mod==='gun'?'+'+pu:'';$('bandPuan').hidden=mod!=='gun'||!goster;bitT=sonT+sure;skorYaz();
}
function sonraki(){
 if(evre!=='sonuc')return;
 if(mod==='iki'){if(Math.max(...iki)>=IKILI_HEDEF)return ikiSonuc();if(++i>=L.length)L.push(...M.ikili(Math.floor(Math.random()*1e6)));return tur()}
 if(mod==='test'){if(msler.length>=5)return bitir();i++;return tur()}
 if(mod==='lig'){const h=M.hedef(M.LIG[no].n);if(sen>=h||kz>=h)return bitir()}
 if(++i>=L.length)return bitir();tur();
}
function konfeti(n){if(az)n=5;const w=C.en(W,H),x=(W-w)/2+w*.24,y=H-masaH()*.6;for(let q=0;q<n;q++){const a=-Math.PI/2+(Math.random()-.5)*1.5,h=260+Math.random()*320;parca.push({x,y,vx:Math.cos(a)*h,vy:Math.sin(a)*h,t:0,s:.7+Math.random()*.4,b:7+Math.random()*7,r:['#ffd23f','#fff','#43e07a','#ff7a3c'][q%4],a:Math.random()*6})}}
const titre=a=>{if(navigator.vibrate)try{navigator.vibrate(a)}catch{}};

/* ---- iki kisi ---- */
function ikiDokun(p,now){
 if(evre==='bekle'){if(g.t<130)return;return ikiBitti(1-p,g.z.tur==='dokunma'?'dokundu':'erken',p)}
 if(evre!=='canli')return;const a=Math.max(0,now-canT);if(a<90)return ikiBitti(1-p,'erken',p);g.don=a;ikiBitti(p,'iyi',p,a);
}
function ikiBitti(kazanan,neden,basan,ms){
 evre='sonuc';sonT=performance.now();bitT=sonT+1700;g.iyi=neden==='iyi';ikiSon={kazanan,neden,basan,ms};if(kazanan>=0)iki[kazanan]++;
 if(g.z.tur==='bardak'&&neden==='gec'){g.kirikT=sonT;g.kirik=1;g.c=g.z.sure;ses('kirildi')}else if(neden==='iyi'){ses(g.z.tur==='bardak'?'tuttu':'vurus');ses('sen');titre(12)}else if(neden==='sabir')ses('sen');else{ses('yanlis');titre(45)}
}
function ikiSonuc(){
 window.HrafelGameMetrics?.stop('complete');
 const w=iki[0]>iki[1]?0:1,ad=ikiAd(w);gorun('bitis');evre='son';ses('kazan');
 $('bitis').innerHTML='<h2>'+ad+' kazandı!</h2><p class="puan">'+iki[w]+' : '+iki[1-w]+'</p><button class="dugme sari iri" data-is="tekrar">Rövanş</button><div class="ikili"><button class="dugme koyu" data-is="menu">Menü</button><button class="dugme koyu" data-is="gun">Kuzgo\'ya karşı</button></div>';kuzgoSonuc(['Kaybedenle ben oynarım.','İkinizi de yenerim.'],false);
}
const ikiAd=p=>p?'Mavi':'Sarı';
function ikiCiz(){
 const dik=H>W,bw=dik?W:W/2,bh=dik?H/2:H;
 for(const p of [0,1]){
  c.save();if(dik){if(p===0)c.translate(0,H/2);else{c.translate(W,H/2);c.rotate(Math.PI)}}else c.translate(p?W/2:0,0);c.beginPath();c.rect(0,0,bw,bh);c.clip();
  const cb=(dik?46:50)+(dik&&p?sat:sab*.6),w=C.en(bw,bh-cb-(dik?34:0));C.arka(c,bw,bh,g);c.save();c.translate((bw-w)/2,dik?34:0);C.SAHNE[g.z.tur](c,w,bh-cb-(dik?34:0),g);c.restore();
  C.kut(c,0,bh-cb,bw,cb+4,0,p?'#3f7ff0':'#ffd23f');const by0=bh-cb+23,kx=dik&&p?68:18;const f=p?'#fff':'#231c3d';C.yaz(c,ikiAd(p)+(dik||window.matchMedia?.('(pointer:coarse)').matches?'':p?', L tuşu':', A tuşu'),kx,by0,20,f,'left');C.yaz(c,iki[p]+' : '+iki[1-p],bw-kx,by0,26,f,'right');
  let ust='',alt='',renk='#120f2ec8';if(evre==='tanit'){ust=M.TUR[g.z.tur].ad;alt=M.TUR[g.z.tur].kural}
  else if(evre==='sonuc'&&ikiSon){const s=ikiSon,benim=s.kazanan===p;renk=benim?'#1f8a55e0':s.kazanan<0?'#120f2ec8':'#a3262fe0';ust=s.kazanan<0?(s.neden==='sabir'?'İkiniz de sabırlısınız':'Kimse basmadı'):benim?'Senin!':s.basan===p?(s.neden==='dokundu'?'Dokunma dedik!':'Erken bastın'):'Kaçtı!';alt=benim&&s.ms?Math.round(s.ms)+' ms':benim&&s.basan!==p?'Rakibin hata yaptı':''}
  if(ust){const y=bh*.44;C.kut(c,bw/2-Math.min(bw*.45,190),y-46,Math.min(bw*.9,380),alt?98:80,22,renk);C.yaz(c,ust,bw/2,alt?y-12:y-5,ust.length>16?23:36,'#fff');if(alt){c.font="600 17px Rubik,sans-serif";c.fillStyle='#fff';c.textAlign='center';c.fillText(alt,bw/2,y+26)}}
  if(g.bagir!=null&&evre==='bekle'&&g.t-g.bagir<700){const by=dik?64:bh*.2;C.kut(c,bw/2-62,by-28,124,56,22,'#fff');C.yaz(c,'BAS!',bw/2,by,32,'#231c3d')}
  c.restore();
 }
 const r=31;C.dair(c,W/2,H/2,r+4,'#120f2e');C.dair(c,W/2,H/2,r,'#ffd23f');if(kbas.complete&&kbas.naturalWidth)c.drawImage(kbas,W/2-23,H/2-27,46,50);
}

/* ---- cizim ---- */
function ciz(){
 if(!W||!g)return;c.setTransform(ob,0,0,ob,0,0);if(evre==='son')return;
 if(mod==='iki'){ikiCiz();return}
 const u=evre==='menu',m=u?$('manzara').getBoundingClientRect():null,mh=u?86:masaH(),y0=u?0:ustH(),alt=u?Math.max(200,(m?.bottom||H*.45)):H,sh=alt-y0-mh,w=C.en(W,u?420:sh),ox=(W-w)/2;
 c.save();if(sars>0)c.translate(Math.sin(sars*70)*sars*26,0);
 if(u){C.zemin(c,W,H,'menu');const iy=m?.top||110,ih=alt-mh-iy;c.save();c.translate(ox,iy);C.SAHNE.isik(c,w*.72,ih+34,g);c.restore()}
 else{C.arka(c,W,H,g);c.save();c.translate(ox,y0);c.beginPath();c.rect(-ox-40,-y0,W+80,y0+sh+1);c.clip();C.SAHNE[g.z.tur](c,w,sh,g);c.restore()}
 c.save();c.translate(ox,0);C.masa(c,w,alt-mh,u?mh+400:mh,{sen:senB,kz:kzB,r:u?34:0});c.restore();
 if(mod!=='test'){const b=u?Math.min(190,sh*.62):mh*(alcak()?1.15:1.02);kargaCiz(ox+w*.87-kzB*12,alt-mh*.34,b,kzEgim+Math.sin(performance.now()/900)*.02)}else kargaCiz(ox+w*.87,alt-mh*.34,mh*.9,Math.sin(performance.now()/900)*.02);
 for(const p of parca){c.save();c.globalAlpha=Math.min(1,(p.s-p.t)*3);c.translate(p.x,p.y);c.rotate(p.a+p.t*7);c.fillStyle=p.r;c.fillRect(-p.b/2,-p.b/3,p.b,p.b*.66);c.restore()}
 if(simsek>0){c.fillStyle='rgba(255,255,255,'+(simsek*(az?.12:.4)).toFixed(2)+')';c.fillRect(-40,0,W+80,H);const x=ox+w*.24;c.globalAlpha=Math.min(1,simsek*1.6);c.fillStyle='#fff36b';c.strokeStyle='#fff';c.lineWidth=5;c.lineJoin='round';c.beginPath();const y1=H-mh*.72,q=y1-y0;[[70,0],[14,.42],[52,.42],[-4,1],[14,.55],[-26,.55],[22,0]].forEach(([a,b],j)=>c[j?'lineTo':'moveTo'](x+a,y0+q*b));c.closePath();c.stroke();c.fill();c.globalAlpha=1}
 c.restore();
}
function dongu(){if(!donuyor)return;const now=performance.now(),dt=Math.min(.05,(now-son)/1000);son=now;if(evre!=='dur')adim(now,dt);ciz();if(evre==='son'){donuyor=false;return}requestAnimationFrame(dongu)}
function calistir(){if(donuyor)return;donuyor=true;son=performance.now();requestAnimationFrame(dongu)}

/* ---- sonuc ekrani ---- */
const noktalar=()=>'<div class="noktalar iri-nokta" role="img" aria-label="'+sen+' tur senin, '+kz+' tur Kuzgo\'nun">'+izler.map(x=>'<i class="'+x+'"></i>').join('')+'</div>';
function kuzgoSonuc(s,kotu){if(!window.Kuzgo)return;const d=document.createElement('div');d.className='kuzgo-sonuc';$('bitis').querySelector('h2').after(d);window.Kuzgo.kur(d,{boy:96}).soyle(s,{hal:kotu?'uzgun':'guler'})}
function bitir(){
 window.HrafelGameMetrics?.stop('complete');
 const y=$('bitis');susKz();gorun('bitis');evre='son';const ort=msler.length?msler.reduce((a,b)=>a+b,0)/msler.length:0;
 if(mod==='test'){
  const o=Math.round(ort),once=k.test,rekor=!once||o<once;if(rekor)k.test=o;kaydet();const r=oku(ESKI,{});if(!(+r.refleks>0)||o<r.refleks){r.refleks=o;yazK(ESKI,r)}ses(rekor?'kazan':'sen');const yer=Math.max(2,Math.min(98,(o-150)/(500-150)*100)),ky=(345-150)/350*100;
  y.innerHTML='<h2>'+M.unvan(o)+'</h2><p class="puan"><span id="puan">'+o+'</span> <small>ms</small></p><p class="alt-yazi">'+(rekor?(once?'Yeni rekorun, eskisi '+once+' ms':'5 denemenin ortalaması'):'En iyin '+once+' ms')+'</p><div class="cetvel" role="img" aria-label="Sen '+o+' ms, Kuzgo 345 ms"><i class="ben" style="left:'+yer+'%"><b>Sen</b></i><i class="kus" style="left:'+ky+'%"><b>Kuzgo</b></i></div><ol class="satirlar bes">'+msler.map(v=>'<li><b>'+Math.round(v)+'</b></li>').join('')+'</ol><p class="kucuk">Ekran ve cihaz gecikmesi birkaç on ms ekleyebilir. Oyun içindir, sağlık ölçümü değildir.</p><button class="dugme sari iri" data-is="tekrar">Tekrar ölç</button><div class="ikili"><button class="dugme koyu" data-is="paylas">Paylaş</button><button class="dugme koyu" data-is="menu">Menü</button></div>';
  kuzgoSonuc(o<345?['Benden hızlısın. Kimseye söyleme.','345 bana yetiyordu, demek yetmiyor.']:SOZ.test,o<345);return;
 }
 const hiz=ort?'<ul class="satirlar"><li>En hızlı dokunuş <b>'+say(Math.min(...msler))+' ms</b></li><li>Alınan tur <b>'+sen+' / '+izler.length+'</b></li></ul>':'';
 if(mod==='gun'){
  const once=k.gun?.tarih===tarih()?k.gun.puan:0,rekor=puan>k.rekor;if(!once)k.gunSeri=k.gun?.tarih===tarih(-1)?k.gunSeri+1:1;k.gun={tarih:tarih(),puan:Math.max(puan,once),iz:puan>=once?izler.slice():k.gun?.iz||[]};k.rekor=Math.max(k.rekor,puan);kaydet();
  const h=MADALYA.filter(x=>puan>=x).length,ne=MADALYA[h];ses(h?'kazan':'kaybet');
  y.innerHTML='<h2>'+(sen>kz?'Kuzgo\'yu geçtin!':sen===kz?'Berabere!':'Kuzgo kaptı!')+'</h2><p class="puan" id="puan">0</p><p class="alt-yazi">'+(rekor?'Yeni rekorun':puan<once?'Bugünkü en iyin '+say(once):'Bugünkü en iyin')+'</p>'+noktalar()+'<ol class="damgalar">'+MADALYA.map((x,q)=>'<li class="'+(puan>=x?'var d'+q:'')+'"><b>'+MADALYA_AD[q]+'</b>'+say(x)+'</li>').join('')+'</ol>'+hiz+'<p class="alt-yazi">'+(ne?MADALYA_AD[h]+' için '+say(ne-puan)+' puan daha':'Bugünün bütün madalyaları senin')+'</p><button class="dugme sari iri" data-is="tekrar">Tekrar oyna</button><div class="ikili"><button class="dugme koyu" data-is="paylas">Paylaş</button><button class="dugme koyu" data-is="menu">Menü</button></div>';
  sayac($('puan'),puan);kuzgoSonuc(SOZ.gun,sen>kz);return;
 }
 const R=M.LIG[no],n=M.yildiz(sen,kz,R.n),e=k.et[no]||0,ilk=n&&no>=k.acik;if(n){k.et[no]=Math.max(e,n);if(ilk)k.acik=no+1}kaydet();ses(n?'kazan':'kaybet');
 y.innerHTML='<h2>'+(!n?R.ad+' kazandı':no===SON&&ilk?'Bütün Kuzgolar yenildi!':R.ad+' yenildi!')+'</h2>'+(n?'<div class="iri-yildiz">'+[0,1,2].map(a=>'<i class="'+(a<n?'var':a<e?'once':'')+'" style="--i:'+a+'">'+IK+'</i>').join('')+'</div>':'')+'<p class="puan">'+sen+' : '+kz+'</p>'+noktalar()+hiz+(n&&n<3?'<p class="alt-yazi">Üç yıldız için Kuzgo en çok '+Math.floor(M.hedef(R.n)/4)+' tur almalı</p>':'')+(!n?'<button class="dugme sari iri" data-is="tekrar">Rövanş</button>':no===SON?'<button class="dugme sari iri" data-is="gun">Günün kapışması</button>':'<button class="dugme sari iri" data-is="sonraki"><b>Sıradaki</b><small>'+M.LIG[no+1].ad+'</small></button>')+'<div class="ikili"><button class="dugme koyu" data-is="'+(n?'tekrar':'menu')+'">'+(n?'Tekrar oyna':'Menü')+'</button><button class="dugme koyu" data-is="rakip">Rakipler</button></div>';
 kuzgoSonuc(!n?SOZ.kaybettin:n===3?SOZ.yildiz3:SOZ.kazandin,!!n);
}
function sayac(el,hedef){const a0=performance.now();(function f(){const p=Math.min(1,(performance.now()-a0)/900);el.textContent=say(hedef*(1-(1-p)**3));if(p<1&&el.isConnected)requestAnimationFrame(f)})()}
async function paylas(b){const m=mod==='test'?'Yıldırım Refleks testinde '+k.test+' ms yaptım. Seninki kaç?':'Yıldırım Refleks, günün kapışması: '+say(k.gun.puan)+' puan.\n'+k.gun.iz.map(x=>x==='sen'?'🟨':'🟦').join('')+'\nSen kaç yaparsın?',u='https://kuzgungames.com.tr/refleks-testi/';try{if(navigator.share){await navigator.share({text:m,url:u});return}await navigator.clipboard.writeText(m+' '+u);b.textContent='Kopyalandı'}catch{}}
$('bitis').addEventListener('click',e=>{const b=e.target.closest('[data-is]');if(!b)return;ses('dokun');const q=b.dataset.is;if(q==='tekrar')basla(mod,no);else if(q==='sonraki')basla('lig',no+1);else if(q==='gun')basla('gun');else if(q==='rakip'){arka();rakipler()}else if(q==='menu')menu();else if(q==='paylas')paylas(b)});
const arka=()=>{mod='';evre='menu';vitrin();calistir()};

/* ---- durdurma: tur bastan baslar ---- */
let onceki='';
function durdur(){window.HrafelGameMetrics?.pause();if(evre==='dur'||$('saha').hidden)return;onceki=evre;evre='dur';$('perde').hidden=false;window.KuzgunMusic?.setActive(false,false);$('devam').focus()}
function surdur(){window.HrafelGameMetrics?.pause();if($('perde').hidden)return;$('perde').hidden=true;window.KuzgunMusic?.setActive(true,false);calistir();if(onceki==='sonuc'){evre='sonuc';sonraki()}else tur()}
$('devam').onclick=()=>{ses('dokun');surdur()};$('bastan').onclick=()=>{ses('dokun');$('perde').hidden=true;basla(mod,no)};$('cik').onclick=()=>{ses('dokun');$('perde').hidden=true;susKz();menu()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!$('saha').hidden)durdur();donuyor=false}else if(evre!=='son')calistir()});

/* ---- girdi ---- */
const S=$('saha'),an=e=>{const n=performance.now(),t=e.timeStamp;return t>0&&t<=n&&n-t<250?t:n};
S.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button>0||evre==='dur')return;e.preventDefault();dokun(e.clientX,e.clientY,an(e))});
S.addEventListener('touchstart',e=>{if(!e.target.closest('button'))e.preventDefault()},{passive:false});S.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if($('saha').hidden)return;if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();$('perde').hidden?durdur():surdur();return}if(!$('perde').hidden||e.repeat)return;
 if(mod==='iki'){const p={KeyA:0,KeyL:1}[e.code];if(p!=null){e.preventDefault();dokun(0,0,an(e),100+p)}return}
 const r=/^(?:Numpad|Digit)([1-9])$/.exec(e.code);if(r&&g?.z.tur==='ceviz'){const n=+r[1]-1;dokun(0,0,an(e),e.code.startsWith('N')?(2-Math.floor(n/3))*3+n%3:n);return}
 if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(e.target.closest?.('button'))e.target.blur();if(g?.z.tur==='ceviz'&&evre!=='sonuc')return;dokun(0,0,an(e),99)}});
$('geri').onclick=e=>{const a=document.body.dataset.gorunum;if(a==='menu')return;e.preventDefault();ses('dokun');a==='saha'?durdur():menu()};
$('basla').onclick=()=>{ses('dokun');k.acik>SON?rakipler():basla('lig',k.acik)};$('gunluk').onclick=()=>{ses('dokun');basla('gun')};$('rakipAc').onclick=()=>{ses('dokun');rakipler()};$('testAc').onclick=()=>{ses('dokun');basla('test')};$('ikiAc').onclick=()=>{ses('dokun');basla('iki')};$('fav').onclick=()=>{favori(true);ses('dokun')};
try{document.fonts?.load("22px 'Paytone One'",'AaĞğİıŞş')}catch{}
boyut();menu();
window.__refleks={get g(){return g},get evre(){return evre},get mod(){return mod},get canT(){return canT},get skor(){return [sen,kz,puan]},get iki(){return iki},dokun,k,masaH,ustH};
})();
