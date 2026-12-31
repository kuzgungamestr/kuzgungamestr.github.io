/* Tam Bacadan: akis, girdi, sozler, sonuc. Kural motor.js'te, cizim cizim.js'te. */
'use strict';
(()=>{
const M=window.BacaMotor,C=window.BacaCizim,$=id=>document.getElementById(id),ses=(ad,n)=>window.Ses?.cal(ad,n),EN=document.documentElement.lang==='en';C.dil=EN?'en':'tr';
const KAYIT='kuzgun-tam-bacadan-v1',PORTAL='kuzgun-portal-preferences-v1',az=matchMedia('(prefers-reduced-motion:reduce)').matches;
const oku=(a,y)=>{try{return JSON.parse(localStorage.getItem(a))??y}catch{return y}},yaz=(a,v)=>{try{localStorage.setItem(a,JSON.stringify(v))}catch{}};
const k=Object.assign({rekor:0,tur:0,isabet:0},oku(KAYIT,{}));
/* Yilbasi haftalarinda gece yarisina, kisin geri kalaninda sabaha kadar oynanir. Yalniz yazilar degisir. */
const bugun=new Date(),ay=bugun.getMonth(),YILBASI=ay===11&&bugun.getDate()>14||ay===0&&bugun.getDate()<8,YIL=ay===11?bugun.getFullYear()+1:bugun.getFullYear();
const Y=EN?{
 dokun:'Tap to drop. Aim for the chimney!',altin:'Shiny! Tap twice',son:'Last ten! Two at a time!',soba:'Fire inside, skip it',
 baslik:YILBASI?'Happy New Year!':'Good morning!',adet:'presents down the chimney',rekor:'New record!',eniyi:n=>'Your best: '+n,tekrar:'One more go',meydan:'Challenge',menu:'Menu',kopya:'Link copied',
 geri:'Back to games',dur:'Pause',menuye:'Back to menu',hedef:n=>'Beat this: '+n,gectin:n=>'You beat your friend’s '+n+'!',kaldin:(n,f)=>'Your friend is still ahead by '+f,esit:'A perfect tie!',siradaki:(ad,n)=>n+' more for “'+ad+'”',zirve:'There is no higher rank',
 unvan:['Trainee wings','Attic courier','Chimney finder','Pride of the street','Midnight express','Legend of the chimneys'],
 iska:{kedi:'to the cat',anten:'on an aerial',canak:'off a dish',kardan:'on a snowman',guvercin:'to the pigeons',bekci:'on the watchman',soba:'in a stove',sokak:'in the snow'},temiz:'Not a single miss!',
 paylas:(n,b)=>'I dropped '+n+' presents down the chimneys with Kuzgo.'+(b?' '+b+' landed on the night watchman.':'')+' Can you beat me?',yanlis:'Where the rest went',
 komsu:{corap:['Socks. Again!','Red socks!'],tava:['Pancakes!','My kind of pan!'],ordek:['Quack quack!','Bath time!'],kaktus:['Ouch!','Do not hug it!'],top:['Match on!','I will not break it!'],terlik:['Flying slippers!','Warm feet!'],ayi:['Teddy! Mine!','Come here, you!'],radyo:['What a tune!','Turn it up!']},genel:['Through the chimney?','We have a door!','Fast delivery!','Who threw this?'],
 olay:{bekci:['Who threw that?','I am on duty here!','I will report this!'],kedi:['My box now.','Meow?!'],anten:['There goes the TV!','No signal!'],canak:['We missed the goal!','No signal!'],kardan:['Where is my head?','New head. Nice.'],guvercin:['Wrong bird!','We are not couriers!'],soba:['Toasted!','Well done, too well!']},
 kuzgo:{basla:['This sack is heavy!','Quick, before midnight!'],inat:['This one stays with me.','So shiny. No.','Just one more look.'],parlak:['Something shiny!','What is that glow?'],bozuldu:['That was the wind.','That one doesn’t count.'],seri:['Watch these wings!','I should open a firm!','No chimney escapes me!'],bitti:['My wings fell off.','Same time next year?','I kept one. Shh.']}
}:{
 dokun:'Dokun, bıraksın. Tam bacadan!',altin:'Parlak! İki kere dokun',son:'Son on! İkişer atıyor!',soba:'Soba yanıyor, geç',
 baslik:YILBASI?'Mutlu yıllar!':'Günaydın!',adet:'hediye tam bacadan',rekor:'Yeni rekorun!',eniyi:n=>'En iyin: '+n,tekrar:'Bir tur daha',meydan:'Meydan oku',menu:'Menü',kopya:'Bağlantı kopyalandı',
 geri:'Oyunlara dön',dur:'Oyunu durdur',menuye:'Menüye dön',hedef:n=>'Geçmen gereken: '+n,gectin:n=>'Arkadaşının '+n+' hediyesini geçtin!',kaldin:(n,f)=>'Arkadaşın hâlâ '+f+' hediye önde',esit:'Berabere kaldınız!',siradaki:(ad,n)=>'“'+ad+'” için '+n+' hediye daha',zirve:'Bundan yüksek unvan yok',
 unvan:['Acemi kanat','Çatı çırağı','Baca bulan','Mahallenin gururu','Gece yarısı ekspresi','Bacaların efsanesi'],
 iska:{kedi:'kediye',anten:'antene',canak:'çanağa',kardan:'kardan adama',guvercin:'güvercine',bekci:'bekçinin kafasına',soba:'sobaya',sokak:'karın içine'},temiz:'Bir tane bile boşa gitmedi!',
 paylas:(n,b)=>'Kuzgo ile '+n+' hediyeyi tam bacadan attım.'+(b?' '+b+' tanesi bekçinin kafasına düştü.':'')+' Sen kaç yaparsın?',yanlis:'Gerisi nereye gitti?',
 komsu:{corap:['Yine mi çorap?','Kırmızı çorap!'],tava:['Menemen vakti!','Tam yumurtalık!'],ordek:['Vak vak!','Küvet boş kalmaz!'],kaktus:['Ay, battı!','Sarılmayın, batıyor!'],top:['Maç var!','Camı kırmam, söz!'],terlik:['Uçan terlik!','Ayağım ısındı!'],ayi:['Ayıcık! Benim!','Gel buraya tombik!'],radyo:['Açın sesini!','Cızırtısı bile güzel!']},genel:['Bacadan mı geldi?','Kapımız vardı!','Kargo hızlıymış!','Kim attı bunu?'],
 olay:{bekci:['Kim attı onu?','Nöbetteyim burada!','Tutanak tutarım!'],kedi:['Bu kutu artık benim.','Miyav?!'],anten:['Yayın gitti!','Tam dizide koptu!'],canak:['Golü kaçırdık!','Yayın gitti!'],kardan:['Kafam nerede?','Yeni kafa, güzel.'],guvercin:['Yanlış kuş!','Biz kargocu değiliz!'],soba:['Kestane oldu!','Çok pişmiş!']},
 kuzgo:{basla:['Bu çuval da ağırmış!','Çabuk, gece bitiyor!'],inat:['Bu bende kalsın.','Parlak! Vermem.','Azıcık daha bakayım.'],parlak:['Parlak gördüm!','Şu ışıldayan ne?'],bozuldu:['O sayılmaz, rüzgâr vardı.','Baca yerinden oynadı!'],seri:['Kanada bak kanada!','Kargo şirketi açarım!','Benden baca kaçmaz!'],bitti:['Kanatlarım koptu.','Seneye yine çağırın.','Birini sakladım, söyleme.']}
};
const son={};const sec=(l,ad)=>{let i;do i=Math.floor(Math.random()*l.length);while(l.length>1&&son[ad]===i);son[ad]=i;return l[i]};
/* meydan okuma baglantisi: ayni sokak, gecilecek sayi */
const meydan=(()=>{const m=/^([0-9a-z]{1,7})-(\d{1,3})$/.exec(new URLSearchParams(location.search).get('meydan')||'');return m?{tohum:parseInt(m[1],36)>>>0,n:+m[2]}:null})();
let meydanli=!!meydan;

/* ---- tuval ---- */
const T=$('tuval'),c=T.getContext('2d',{alpha:false});let incelik=2,yuk=0;const PANEL=document.querySelector('#menu .panel');let en=0,boy=0,ob=1,ol=1,W=0,q=1;
function boyut(){const r=T.getBoundingClientRect(),e=r.width||innerWidth,b=r.height||innerHeight,o=Math.min(incelik,devicePixelRatio||1);if(e===en&&b===boy&&o===ob)return;en=e;boy=b;ob=o;T.width=Math.round(en*ob);T.height=Math.round(boy*ob);ol=boy/C.BOY;if(en/ol<300)ol=en/300;W=en/ol;const Q=Math.max(.5,Math.min(2,ol*ob));if(!q||Math.abs(Q-q)>q*.02){q=Q;C.evTemizle();C.kat.clear()}C.balonBoy=Math.max(15,Math.min(24,11.5/ol));fin&&(fin.duzen=null)}
const KX=()=>W<520?W*.385:Math.min(W*.34,420);

/* ---- durum ---- evre: vitrin, saha, dur, son */
let evre='vitrin',s,t=0,parca=[],balon=[],sars=0,sarsT=0,flas=0,onceki=0,donuyor=false,rehber=0,fin=null,bitisT=0,kamY=-64,kamHedef=-64,gorulen={},deneT=0,sonKomsu=-9,tohum=0;
const o=[];
const parcaEkle=p=>{if(parca.length<(az?60:240))parca.push(Object.assign({vx:0,vy:0,g:0,t:0,s:.6,a:Math.random()*6,d:(Math.random()-.5)*14,b:6,renk:'#fff'},p))};
const RENK=['#ff5d5d','#ffd23f','#5fe08a','#5fc4ff','#ff8ad0','#fff'];
function sac(n,x,y,h,l=RENK,b=8){if(az)n=Math.ceil(n/3);for(let i=0;i<n;i++)parcaEkle({x,y,vx:(Math.random()-.5)*h*1.6,vy:-h*(.4+Math.random()*.9),g:620,s:.7+Math.random()*.5,b:b*(.7+Math.random()*.6),renk:l[i%l.length]})}
function toz(n,x,y,h,renk='#f3f1ff',b=7,g=60){if(az)n=Math.ceil(n/3);for(let i=0;i<n;i++)parcaEkle({tip:'duman',x:x+(Math.random()-.5)*16,y,vx:(Math.random()-.5)*h*2,vy:-Math.random()*h,g,s:.45+Math.random()*.4,b:b*(.6+Math.random()*.7),renk})}
const yazi=(m,x,y,renk='#fff',b=26,sn=.8)=>parcaEkle({tip:'yazi',yazi:m,x,y,boy:b,s:sn,renk});
const soyle=(m,x,y,{bagli=null,sn=1.5,...r}={})=>{balon=balon.filter(b=>!(b.kim===r.kim&&r.kim));balon.push({yazi:m,x,y,bagli,t:0,s:sn,...r})};
const kuzgo=(ad,sn=1.7)=>soyle(sec(Y.kuzgo[ad],ad),34,-86,{bagli:s,sn,kim:'kuzgo',kuyruk:1,renk:'#231c3d',yaz:'#fff'});
const titre=(ms,g)=>{sars=az?0:g;sarsT=ms/1000;if(navigator.vibrate)try{navigator.vibrate(Math.min(60,ms/4))}catch{}};

/* ---- olaylar ---- */
function olay(l){for(const e of l){const p=e.p;
 if(e.ad==='basla'){kuzgo('basla');ses('kanat')}
 else if(e.ad==='birak'){ses('birak');toz(2,p.x,p.y+6,26,'#ffffffaa',4)}
 else if(e.ad==='inat'){ses('inat');kuzgo('inat',1)}
 else if(e.ad==='icine'){ses('iyi');toz(6,e.b.x,p.y-8,50,'#ff9a4a',6)}
 else if(e.ad==='kenar'){ses('kenar');yazi(EN?'Phew!':'Kıl payı!',p.x,p.y-34,'#fff',22)}
 else if(e.ad==='girdi'){
  const b=e.b,y=e.e.y-b.h,tam=e.nasil==='tam';e.e.cikan=p.tip==='altin'?6:Math.floor(Math.random()*8);
  ses(tam?'tam':'iyi',Math.min(e.seri,9));ses('isik');toz(tam?9:6,b.x,y-4,70,'#d8d4f2',8);sac(tam?16:9,b.x,y-6,tam?270:200);if(tam)parcaEkle({tip:'halka',x:b.x,y:y-2,b:26,duz:.36,s:.4,renk:'#ffd23f'});
  yazi((tam?(EN?'Perfect ':'Tam! '):'')+'+'+e.adet,b.x,y-34,p.tip==='altin'||tam?'#ffd23f':'#fff',e.adet>1?32:26);
  if(p.tip==='altin'){sac(22,b.x,y-10,330,['#ffd23f','#fff3b8','#ffb02e'],9);ses('altin')}
  if(e.seri===5||e.seri===10||e.seri===16||e.seri===24){kuzgo('seri');ses('gakSevin')}
  const kimse=s.saat-sonKomsu>2.1;if(kimse&&evre==='saha'){sonKomsu=s.saat;const ad=C.CIKAN[e.e.cikan],m=Math.random()<.7?sec(Y.komsu[ad],ad):sec(Y.genel,'genel');setTimeout(()=>evre==='saha'&&soyle(m,b.x+34,e.e.y+148,{sn:1.6,kuyruk:-1,kim:'komsu',boy:15}),170/((s.v||150)/150))}
  if(evre==='saha'&&k.isabet<99999)k.isabet++;hud(true)
 }
 else if(e.ad==='yan'){ses('yan');toz(3,p.x+10,p.y,40)}
 else if(e.ad==='cati'){ses('kar');toz(7,p.x,p.y+10,60)}
 else if(e.ad==='yerde'){toz(6,p.x,p.y+8,46);ses('kar')}
 else if(e.ad==='bozuldu'){if(evre==='saha')kuzgo('bozuldu',1.4);ses('gakKiz')}
 else if(e.ad==='sokak'){ses('kar');toz(9,p.x,p.y+10,70)}
 else if(Y.olay[e.ad]&&p){
  if(e.n)e.n.renk=p.renk;ses(e.ad);if(e.ad==='bekci'){ses('tok');titre(140,5)}else if(e.ad==='guvercin')for(let i=0;i<9;i++)parcaEkle({x:p.x,y:p.y,vx:(Math.random()-.5)*190,vy:-60-Math.random()*150,g:130,s:1.2,b:9,renk:i%2?'#c9cde6':'#9aa3cf',d:3});else if(e.ad==='soba'){toz(10,p.x,p.y,90,'#3a3450',10,-30);titre(100,3)}else toz(6,p.x,p.y+8,60);
  if(evre==='saha')soyle(sec(Y.olay[e.ad],e.ad),e.ad==='bekci'?s.bekci.x:p.x,e.ad==='bekci'?M.SOKAK-122:p.y-(e.ad==='soba'?-66:58),{sn:1.6,kim:'olay',kuyruk:1})
 }
 else if(e.ad==='cifte'){kuzgo('basla');balon.at(-1).yazi=Y.son;document.body.classList.add('son-on')}
 else if(e.ad==='say'){ses('say');sayim=e.n;sayimT=0}
 else if(e.ad==='bitti'){sayim=0;sayimT=0;ses('gong');flas=.55;bitisT=0;hud();document.body.classList.remove('son-on')}
}}
let sayim=null,sayimT=0;

/* ---- gorunum ---- */
function gorun(a){for(const x of ['menu','saha','bitis'])$(x).hidden=x!==a;document.body.dataset.gorunum=a;const oy=a==='saha';window.KuzgunMusic?.setActive(oy,!oy);$('geri').setAttribute('aria-label',a==='menu'?Y.geri:oy?Y.dur:Y.menuye);$('gosterge').hidden=!oy}
let sonSaat='',sonAdet=-1,sonSeri='';
function hud(zipla){const kal=Math.ceil(M.kalan(s)),x=YILBASI?(kal>0?'23:59:'+String(60-Math.min(60,kal)).padStart(2,'0').replace('60','59'):'00:00:00'):(kal>0?'05:59:'+String(Math.min(59,60-kal)).padStart(2,'0'):'06:00:00');if(x!==sonSaat)$('saat').textContent=sonSaat=x;if(s.hediye!==sonAdet){$('adet').textContent=sonAdet=s.hediye;if(zipla){const a=$('adet').parentNode;a.classList.remove('zip');void a.offsetWidth;a.classList.add('zip')}}const c=s.seri>2?'×'+s.seri:'';if(c!==sonSeri)$('seri').textContent=sonSeri=c}
function ipucu(m){if($('ipucu').textContent!==m)$('ipucu').textContent=m;$('ipucu').hidden=!m}
function vitrin(){evre='vitrin';s=M.yeni(4+Math.floor(Math.random()*40),{sure:1e9});s.x=300;s.basladi=true;parca=[];balon=[];kamY=kamHedef=-70;sayim=null}
function vitrinOyna(){const h=M.hedef(s);if(!s.elde)return;if(s.elde.tip==='altin'&&!s.elde.gevsek&&s.saat-s.elde.t>.3){M.birak(s,o);return}if(h&&h.fark<=(h.b.hata??=(Math.random()<.16?.2:0))){if(M.birak(s,o))h.b.atildi=1}}
function menu(){gorun('menu');fin=null;vitrin();document.body.classList.remove('son-on');$('altyazi').textContent=meydan&&meydanli?Y.hedef(meydan.n):k.rekor?Y.eniyi(k.rekor):'';favori();calistir()}
function sonOynanan(){const p=oku(PORTAL,{});p.recent=['bacadan',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='bacadan')].slice(0,8);if(!Array.isArray(p.favorites))p.favorites=[];yaz(PORTAL,p)}
function favori(cevir){const p=oku(PORTAL,{});let f=Array.isArray(p.favorites)?p.favorites:[],v=f.includes('bacadan');if(cevir){f=v?f.filter(x=>x!=='bacadan'):[...f,'bacadan'];p.favorites=f;if(!Array.isArray(p.recent))p.recent=[];yaz(PORTAL,p);v=!v}$('fav').textContent=EN?v?'In your favourites':'Add to favourites':v?'Favorilerinde':'Favorilere ekle';$('fav').setAttribute('aria-pressed',String(v))}
function basla(){
 window.HrafelGameSession?.restart();tohum=meydan&&meydanli?meydan.tohum:Math.floor(Math.random()*2176782335)+1;s=M.yeni(tohum);s.x=-40;parca=[];balon=[];fin=null;sayim=null;gorulen={};sonKomsu=-9;sonAdet=-1;rehber=k.isabet<3?0:9;kamHedef=0;evre='saha';C.kucukTemizle();gorun('saha');hud();ipucu(Y.dokun);sonOynanan();calistir()}

/* ---- dongu ---- */
function adimla(dt){
 o.length=0;if(evre==='vitrin')vitrinOyna();M.adim(s,dt,o);if(o.length)olay(o.slice());
 if(evre==='saha'){
  if(s.elde?.tip==='altin'&&!gorulen.altin&&k.tur<4){gorulen.altin=1;ipucu(Y.altin);setTimeout(()=>ipucu(''),2200)}
  if(k.tur<3&&!gorulen.soba&&s.L.ev.some(e=>e.baca.some(b=>b.tip==='soba'&&b.x-s.x<230&&b.x>s.x))){gorulen.soba=1;ipucu(Y.soba);setTimeout(()=>ipucu(''),2000)}
  const y=s.L.ev.find(e=>e.yildiz&&!e.goruldu&&e.x+e.w/2-s.x<210);if(y){y.goruldu=1;if(Math.random()<.75){kuzgo('parlak',1.2);ses('gakMerak')}}
  if(s.bitti&&!bitisT)ipucu('');
  if(s.bitti&&(bitisT+=dt)>1.5&&!s.paket.some(p=>p.evre==='dus'||p.evre==='kenar'||p.evre==='icte'))bitir();
 }
}
function dongu(a){
 if(!donuyor)return;requestAnimationFrame(dongu);const dt=Math.min(.05,Math.max(0,(a-onceki)/1000));onceki=a;if(evre==='dur')return;guncelle(dt);
 // cizim agir gelirse netlik iner, oyun akici kalir
 const b=performance.now();ciz();yuk=yuk*.7+(performance.now()-b)*.3;if(yuk>22&&incelik>1){incelik=incelik>1.5?1.4:1;yuk=0;boyut()}
}
function guncelle(dt){
 t+=dt;sayimT+=dt;flas=Math.max(0,flas-dt);sarsT=Math.max(0,sarsT-dt);
 if(evre!=='son'){let kal=dt;while(kal>0){const d=Math.min(kal,1/90);if(evre==='son')break;adimla(d);kal-=d}}
 kamY+=(kamHedef-kamY)*Math.min(1,dt*4);
 for(const p of parca){p.t+=dt;if(p.t<0)continue;p.vy+=p.g*dt;if(p.tip==='kivilcim'){p.vx*=1-dt*1.7;p.vy*=1-dt*1.7}p.x+=p.vx*dt;p.y+=p.vy*dt}parca=parca.filter(p=>p.t<p.s);
 for(const b of balon)b.t+=dt;balon=balon.filter(b=>b.t<b.s);
 if(evre==='saha')hud();
 if(evre==='son')finAdim(dt);
}
function calistir(){if(donuyor)return;donuyor=true;onceki=performance.now();requestAnimationFrame(dongu)}
function ciz(){
 if(!W)return;const z=ol*ob;c.setTransform(z,0,0,z,0,0);
 if(evre==='son'){C.yamac(c,fin);if(fin.k)C.kuzgo(c,fin.k.x,fin.k.y,fin.k.b,t,{ciz:window.Kuzgo?.ciz||(()=>{}),egim:fin.k.egim});for(const b of balon)C.balon(c,fin.k.x+b.x,fin.k.y+b.y,b.yazi,{W,renk:b.renk,yaz:b.yaz,kuyruk:1,a:Math.min(1,b.t*8)*Math.min(1,(b.s-b.t)*5)});if(flas>0){c.globalAlpha=flas;c.fillStyle='#fff';c.fillRect(0,0,W,C.BOY);c.globalAlpha=1}return}
 const q1=sarsT>0?Math.sin(t*95)*sars*Math.min(1,sarsT*8):0,ilk=evre==='saha'&&!s.bitti&&(!s.basladi||rehber<3),h=ilk?M.hedef(s):null,yk=h&&h.b.x-s.x<W?h:null;
 const vitrinde=evre==='vitrin';if(vitrinde){const p=PANEL.offsetTop+24;c.save();c.beginPath();c.rect(0,0,W,p/ol);c.clip()}
 C.sahne(c,{s,W,q,cx:s.x-KX()+q1,cy:kamY+q1*.5,parca,balon,az,sabir:evre==='vitrin',kuzgoCiz:window.Kuzgo?.ciz||(()=>{}),cifte:evre==='saha'&&M.cifte(s),yol:ilk&&s.elde?M.yol(s,.05,18):null,yolY:yk?yk.e.y-yk.b.h:SOL(s),hedef:yk,hazir:yk&&Math.abs(yk.fark)<.13,sayim:evre==='saha'?sayim:null,sayimT,yil:YILBASI?YIL:''});
 if(vitrinde)c.restore();
 if(flas>0){c.setTransform(z,0,0,z,0,0);c.globalAlpha=Math.min(1,flas*1.6);c.fillStyle='#fff';c.fillRect(0,0,W,C.BOY+80);c.globalAlpha=1}
 // siradaki evleri bos kareye yay: karede en cok bir ev boyanir
 C.hazirla(s,q,W);
}
const SOL=s=>{const e=M.evBul(s.L,s.x+60,40);return e?e.y:460};

/* ---- bitis ---- */
function bitir(){
 const eski=k.rekor,n=s.hediye;k.tur++;k.rekor=Math.max(k.rekor,n);yaz(KAYIT,k);evre='son';window.Kuzgo?.bildirSus?.();
 const ev=s.L.ev.filter(e=>e.x+e.w<s.x+40),u=M.unvan(n),ne=M.UNVAN[u+1],ek=Object.entries(s.sayac).filter(([,v])=>v).sort((a,b)=>b[1]-a[1]);
 const md=meydan&&meydanli?n>meydan.n?Y.gectin(meydan.n):n===meydan.n?Y.esit:Y.kaldin(meydan.n,meydan.n-n):'';
 $('sonBaslik').textContent=Y.unvan[u];$('sonUst').textContent=Y.baslik;$('sonSayi').textContent='0';$('sonAlt').textContent=Y.adet;
 $('sonRekor').textContent=md||(n>eski&&eski?Y.rekor:ne?Y.siradaki(Y.unvan[u+1],ne-n):Y.zirve);
 $('sayac').replaceChildren(...(ek.length?ek.slice(0,4).map(([a,v])=>{const d=document.createElement('li'),b=document.createElement('b');b.textContent=v;d.append(b,' '+Y.iska[a]);return d}):[Object.assign(document.createElement('li'),{textContent:n?Y.temiz:Y.eniyi(k.rekor)})]));
 gorun('bitis');$('bitis').classList.remove('hazir');parca=[];balon=[];flas=.7;
 fin={ev,W,ust:0,alt:0,q,kq:Math.max(.2,Math.min(.6,q*.3)),t:0,yakilan:0,top:ev.filter(e=>e.verilen>0).length,parca,az,n,fisek:.1,k:{x:-60,y:200,b:70,egim:0}};finYer();if(n)ses('kazan');else ses('kaybet');
}
function finYer(){const m=$('manzara2').getBoundingClientRect();fin.W=W;fin.H=boy/ol;fin.ust=(m.top)/ol+Math.min(30,m.height*.08);fin.alt=(m.bottom)/ol-6;fin.duzen=null;const a=$('ay').getBoundingClientRect();fin.ay={x:(a.left+a.width/2)/ol,y:(a.top+a.height/2)/ol,r:a.width/2/ol}}
function finAdim(dt){
 const f=fin;f.t+=dt;f.parca=parca;if(!f.duzen&&f.W!==W)finYer();
 const sure=Math.min(2.4,.6+f.top*.05),g=Math.min(1,Math.max(0,(f.t-.35)/sure)),once=Math.floor(f.yakilan);f.yakilan=g*(f.top+1);
 if(Math.floor(f.yakilan)>once&&g<1&&f.t-(f.tik||0)>.07){f.tik=f.t;ses('isik',1+Math.round(g*9))}
 $('sonSayi').textContent=Math.round(f.n*(1-(1-g)**2));if(g===1&&!f.hazir){f.hazir=1;$('bitis').classList.add('hazir');soyle(sec(Y.kuzgo.bitti,'bitti'),20,-58,{sn:3.4,kim:'kuzgo',renk:'#231c3d',yaz:'#fff'});ses('gakSevin')}
 // havai fisek: gece yarisi patlar, az harekette tek tuk
 if((f.fisek-=dt)<0&&f.t<14){f.fisek=(f.t<5?.42:1.1)+Math.random()*.5;const x=W*(.1+Math.random()*.8),y=70+Math.random()*Math.max(60,f.ust-60),r=RENK[Math.floor(Math.random()*5)],n=az?14:38,h=150+Math.random()*90;for(let i=0;i<n;i++){const a=i/n*6.283,z=h*(.75+Math.random()*.3);parcaEkle({tip:'kivilcim',x,y,vx:Math.cos(a)*z,vy:Math.sin(a)*z,g:70,s:1+Math.random()*.4,b:2.6,renk:i%4?r:'#fff'})}if(f.t<6)ses('fisek')}
 // Kuzgo isigi yanan evin ustunden gecer, sonra yamacin ustunde suzulur
 const ort=(f.ust+f.alt)/2,e=g<1&&f.sonEv,x=e?e[0]:W*.5+Math.sin(f.t*.5)*W*.27,y=e?Math.max(f.ust+34,e[1]-10):ort+Math.sin(f.t*1.1)*10,h=Math.min(1,dt*(e?6:1.8));
 f.k.egim=Math.sin(f.t*1.3)*.08;f.k.x+=(x-f.k.x)*h;f.k.y+=(y-f.k.y)*h;
}
/* paylasim resmi: ayni yamac, 1080x1350 */
async function kart(){
 const t2=document.createElement('canvas');t2.width=1080;t2.height=1350;const g=t2.getContext('2d'),z=1080/390,H=1350/z;g.scale(z,z);const p=[];
 for(const [x,y,r] of [[60,150,0],[330,120,3],[200,60,4]])for(let i=0;i<34;i++){const a=i/34*6.283,h=150*(.8+Math.random()*.3);p.push({tip:'kivilcim',x:x+Math.cos(a)*h*.28,y:y+Math.sin(a)*h*.28,vx:Math.cos(a)*h,vy:Math.sin(a)*h,t:.35,s:1.1,b:2.2,renk:i%4?RENK[r]:'#fff'})}
 C.kat.clear();C.yamac(g,{ev:fin.ev,W:390,H,ust:206,alt:432,q:z,kq:.62,t:3,yakilan:1e3,parca:p,az:false,ay:{x:195,y:104,r:82}});C.kat.clear();
 C.kuzgo(g,318,176,78,.9,{ciz:window.Kuzgo.ciz,egim:-.05});
 const m=(s,x,y,b,r,k=0)=>{g.font=b+"px 'Paytone One',Rubik,sans-serif";g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';if(k){g.strokeStyle='#17123a';g.lineWidth=k;g.strokeText(s,x,y)}g.fillStyle=r;g.fillText(s,x,y)};
 m(EN?'Chimney Crow':'Tam Bacadan',195,32,30,'#fff',8);m(String(fin.n),195,108,fin.n>99?74:92,'#231c5c');m(Y.adet,195,176,19,'#fff',6);
 g.fillStyle='#ffd23f';g.beginPath();g.roundRect(28,444,334,34,12);g.fill();m((EN?'Can you beat it?  ':'Sen kaç yaparsın?  ')+(/^(www\.)?[\w-]+(\.[\w-]+)+$/.test(location.hostname)&&!/claude/.test(location.hostname)?location.hostname.replace('www.',''):'kuzgungames.com.tr'),195,461.5,15,'#231c3d');
 return new Promise(r=>t2.toBlob(r,'image/jpeg',.9))}
async function paylas(b){
 const u='https://kuzgungames.com.tr'+(EN?'/en':'')+'/tam-bacadan/?meydan='+tohum.toString(36)+'-'+fin.n,m=Y.paylas(fin.n,s.sayac.bekci);
 try{if(navigator.share){let d={text:m+' '+u};try{const r=await kart(),f=new File([r],'tam-bacadan.jpg',{type:'image/jpeg'});if(navigator.canShare?.({files:[f]}))d={files:[f],text:m+' '+u}}catch{}await navigator.share(d);return}await navigator.clipboard.writeText(m+' '+u);b.textContent=Y.kopya;setTimeout(()=>b.textContent=Y.meydan,1800)}catch{}}

/* ---- durdurma ve girdi ---- */
function durdur(){if(evre!=='saha')return;evre='dur';$('perde').hidden=false;window.KuzgunMusic?.setActive(false,false);$('devam').focus()}
function surdur(){if($('perde').hidden)return;$('perde').hidden=true;evre='saha';onceki=performance.now();window.KuzgunMusic?.setActive(true,false)}
$('devam').onclick=()=>{ses('dokun');surdur()};$('bastan').onclick=()=>{ses('dokun');$('perde').hidden=true;basla()};$('cik').onclick=()=>{ses('dokun');$('perde').hidden=true;menu()};
$('tekrar').onclick=()=>{ses('dokun');basla()};$('meydan').onclick=e=>{ses('dokun');paylas(e.currentTarget)};$('sonMenu').onclick=()=>{ses('dokun');menu()};$('basla').onclick=()=>{ses('dokun');basla()};$('fav').onclick=()=>{favori(true);ses('dokun')};
function bas(){if(evre!=='saha'||s.bitti)return;if(!s.basladi)ipucu('');const l=[];if(M.birak(s,l))rehber++;olay(l)}
const S=$('saha');S.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();bas()});S.addEventListener('touchstart',e=>{if(!e.target.closest('button'))e.preventDefault()},{passive:false});S.addEventListener('contextmenu',e=>e.preventDefault());
const TUS=new Set(['Space','ArrowDown','Enter']);
addEventListener('keydown',e=>{if($('saha').hidden)return;if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();$('perde').hidden?durdur():surdur();return}if(!TUS.has(e.code)||!$('perde').hidden)return;e.target.closest?.('button')?.blur();e.preventDefault();if(!e.repeat)bas()});
$('geri').onclick=e=>{const g=document.body.dataset.gorunum;if(g==='menu')return;e.preventDefault();ses('dokun');g==='saha'?durdur():menu()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){durdur();donuyor=false}else if(!donuyor)calistir()});
addEventListener('resize',()=>{boyut();if(fin)finYer()});new ResizeObserver(()=>{boyut();if(fin)finYer()}).observe(T);
try{document.fonts?.load("22px 'Paytone One'",'AaĞğİıŞş').then(()=>C.evTemizle());document.fonts?.load('700 15px Rubik','AaĞğİıŞş')}catch{}
boyut();menu();
window.__baca={adimla,ciz,guncelle,temizle(){parca=[];balon=[]},get s(){return s},get evre(){return evre},get fin(){return fin},bas,basla,kart,M,set k(v){Object.assign(k,v)}};
window.HrafelGameSession?.watch(()=>({phase:evre==='son'?'result':evre==='dur'?'pause':evre==='saha'?'play':'menu',mode:meydan&&meydanli?'challenge':'standard',active:evre==='saha'&&s.basladi&&!s.bitti,stage:1,turnBased:false}));
})();
