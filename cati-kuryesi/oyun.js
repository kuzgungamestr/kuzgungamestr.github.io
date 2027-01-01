'use strict';
(()=>{
const M=window.CatiMotor,C=window.CatiCizim,$=id=>document.getElementById(id),ses=(ad,n)=>window.Ses?.cal(ad,n),say=n=>n.toLocaleString('tr-TR');
const KAYIT='kuzgun-kurye-v2',PORTAL='kuzgun-portal-preferences-v1',az=matchMedia('(prefers-reduced-motion:reduce)').matches;
const oku=(a,y)=>{try{return JSON.parse(localStorage.getItem(a))??y}catch{return y}},yaz=(a,v)=>{try{localStorage.setItem(a,JSON.stringify(v))}catch{}};
const k=Object.assign({acik:0,bolum:{},sem:0,gun:null,gunSeri:0,rekor:0,yavas:false,mektup:0},oku(KAYIT,{}));const kaydet=()=>yaz(KAYIT,k);
const tarih=(g=0)=>{const d=new Date();d.setDate(d.getDate()+g);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const SEM_GEREK=[0,6,15,27,42,60],HEDEF=[250,500,900],HEDEF_AD=['Bronz','Gümüş','Altın'],SON=M.BOLUM.length-1;
const paketSay=()=>Object.values(k.bolum).reduce((t,b)=>t+b.p.filter(Boolean).length,0),metre=o=>Math.max(0,Math.floor(o.x/20));
const ad=i=>M.MAHALLE[Math.floor(i/5)]+' '+(i%5+1);

/* ---- tuval ---- */
const T=$('tuval'),c=T.getContext('2d');let en=0,boy=0,olcek=1,W=0,H=0,ob=1;
function boyut(){const r=T.getBoundingClientRect();en=r.width||innerWidth;boy=r.height||innerHeight;ob=Math.min(2,devicePixelRatio||1);T.width=Math.round(en*ob);T.height=Math.round(boy*ob);olcek=Math.max(en/900,Math.min(en/384,boy/440));W=en/olcek;H=boy/olcek}
addEventListener('resize',()=>{boyut();if(!donuyor)ciz()});

/* ---- durum ---- */
// evre: vitrin (menu arkasi), hazir, kos, dustu, teslim, dur
let evre='vitrin',L,o,t=0,no=0,gun=false,dusus=0,basili=false,parca=[],kam={x:0,y:0,sars:0},esne=0,semT=0,evreT=0,son=0,biriken=0,giden=null,soylendi={},tasi=null,donuyor=false,nokta=null,eskiden=[],can=0,dizi=0,ayni=0,seri=0,vit=0,arda=0;
const yeniO=()=>M.oyuncu(L,nokta);
function kamera(aninda,dt=0){const x=o.x-W*.21,taban=evre==='dustu'?kam.son:o.y*.35+o.taban*.65,y=taban-H*(evre==='vitrin'?vitrinY():H>W?.56:.68);kam.vy=taban-96;kam.x=x;if(aninda)kam.y=y;else kam.y+=(y-kam.y)*Math.min(1,dt*6);if(evre!=='dustu')kam.son=taban;kam.sars=Math.max(0,kam.sars-dt)}
const vitrinY=()=>{const a=$('manzara')?.getBoundingClientRect();return a&&a.height?Math.max(.05,(a.bottom-14)/boy):.4};
function toz(n,x,y,renk,hiz=70,b=6){if(az)n=Math.ceil(n/3);for(let i=0;i<n;i++)parca.push({x:x+(Math.random()-.5)*10,y,vx:(Math.random()-.5)*hiz*2,vy:-Math.random()*hiz,g:220,t:0,s:.35+Math.random()*.35,b:b*(.6+Math.random()*.7),a:Math.random()*6,d:(Math.random()-.5)*12,renk})}
const yazi=(s,renk='#fff',y=60)=>parca.push({tip:'yazi',yazi:s,x:o.x+16,y:o.y-y,vx:L.hiz*.8,vy:0,g:0,t:0,s:.9,renk}),halka=(x,y,renk,b=14)=>parca.push({tip:'halka',x,y,vx:0,vy:0,g:0,t:0,s:.35,b,renk});

/* ---- Kuzgo ---- */
const SOZ={
 kapti:['Parlak gördüm, aldım!','Gel de al bakalım!','Paket mi? Ne paketi?','Bu artık benim!'],
 kacti:['Iskaladın! Buradayım.','Az daha alıyordun.','Zıpla, zıpla!'],
 gitti:['Bunu yuvama götürüyorum.','Gak! Bende kaldı.'],
 yakala:['Tamam tamam, al!','Şaka yapmıştım canım.','Hızlıymışsın.'],
 tasi:['Tuttum seni!','Bir kerelik bu.','Ağırmışsın!'],
 kusursuz:['Bana hiç iş bırakmadın.','Bu mahallede senden hızlısı benim.','Kanadın mı var senin?'],
 tam:['Hepsini almışsın. Tüh.','Bir dahakine daha hızlı kaparım.'],
 eksik:['Kalan paket yuvamda duruyor.','Parlak bir şey unuttun galiba.','Ben olsam geri dönerdim.'],
 yol:['Yarın yol değişir, ben değişmem.','Bir daha? Ben buradayım.'],
 uzun:['Gak! Buralara ben bile uçmuyorum.','Tamam, bu iyiydi.']
};
const kuzgoSoz=ad=>{if(!gun&&soylendi[ad])return;soylendi[ad]=1;window.Kuzgo?.bildir(SOZ[ad])};
const yumusak=p=>p*p*(3-2*p);
function kuzgolar(){
 const l=[],z=o.kz,T0=o.t;
 if(evre==='vitrin'){l.push({x:o.x+Math.min(190,W*.42)+Math.sin(t*1.3)*14,y:kam.vy+Math.sin(t*2.1)*10,paket:true});return l}
 if(z&&evre!=='dustu'){
  if(z.evre===1){const p=Math.min(1,(T0-z.t)/.42),q=1-p;l.push({x:z.x+q*190,y:z.y-q*q*230,yon:-1,paket:false,egim:q*.5})}
  else if(z.evre===2){const p=yumusak(Math.min(1,(T0-z.t)/1.15));l.push({x:z.bx+(z.x-z.bx)*p,y:z.by+(z.y-z.by)*p-Math.sin(p*Math.PI)*90+(p===1?Math.sin(t*3)*4:0),paket:true,yon:p===1?-1:1})}
  else{const p=(T0-z.t)/1.6;l.push({x:z.bx+p*620,y:z.by-p*p*520,paket:true,egim:-.3})}
 }
 if(giden){const p=(t-giden.t)/1.3;if(p>1)giden=null;else l.push({x:giden.x+p*430,y:giden.y-p*p*460,egim:-.3})}
 if(tasi)l.push({x:o.x+4,y:o.y-48,egim:-.1});
 return l;
}

/* ---- gorunum ---- */
function gorun(a){for(const x of ['menu','harita','saha','bitis'])$(x).hidden=x!==a;document.body.dataset.gorunum=a;const oyunda=a==='saha';window.KuzgunMusic?.setActive(oyunda,!oyunda);$('geri').setAttribute('aria-label',a==='menu'?'Oyunlara dön':oyunda?'Oyunu durdur':'Menüye dön');$('baslik').hidden=!oyunda}
function hud(){
 $('ad').textContent=gun?say(metre(o))+' m':ad(no);
 $('paketler').innerHTML=(gun?[can>0,can>1,can>2]:[0,1,2].map(i=>o.alinan[i]?1:o.kac?.[i]?2:0)).map(v=>'<i class="'+(v===2?'kapti':v?'var':'')+'"></i>').join('');$('paketler').setAttribute('aria-label',gun?can+' can':Object.keys(o.alinan).length+' paket');
 $('cubuk').hidden=gun;
}
function vitrin(){evre='vitrin';gun=false;nokta=null;parca=[];const B=M.kurucu(77+vit++);L=B.L;L.no=0;L.hiz=150;B.cati(0,0,420);for(let i=0;i<400;i++){const g=B.r();if(g<.55)B.cati(62+g*20,g<.25?-14:12,190);else if(g<.75){B.cati(62,B.y<-60?20:-10,300);B.kus(170)}else if(g<.9){B.cati(62,0,330);B.baca(170,40)}else{B.ip(56,-8);B.cati(60,6,200)}if(B.y>80||B.y<-120)B.don()}M.sirala(L);L.kapi=Infinity;o=yeniO();kamera(true)}
function vitrinBas(){ // menudeki kurye kendi kendine kosar
 if(!o.yer)return o.vy<0&&vitrin.tut-->0;const p=o.p;if(!p)return false;const son=p.x+p.w-o.x;
 const eng=son<20||L.kus.some((q,i)=>!o.ezilen[i]&&q.x-o.x>0&&q.x-o.x<62)||L.plat.some(q=>q.tip==='baca'&&q.x-o.x>0&&q.x-o.x<46);if(eng&&!vitrin.once){vitrin.once=true;vitrin.tut=22;return true}vitrin.once=false;return false}

function menu(){
 gorun('menu');vitrin();const p=paketSay(),bit=k.acik>SON;$('basla').querySelector('b').textContent=k.acik||p?'Devam et':'Oyna';$('basla').querySelector('small').textContent=bit?'Bütün bölümler açık':ad(Math.min(k.acik,SON));
 $('paketToplam').textContent=p+' / '+(SON+1)*3+' paket';const g=k.gun?.tarih===tarih()?k.gun:null;$('gunAlt').textContent=g?say(g.metre)+' m'+(k.gunSeri>1?', '+k.gunSeri+' gün üst üste':''):'Herkese aynı yol';
 $('semsiyeler').replaceChildren(...C.SEMSIYE.map((s,i)=>{const b=document.createElement('button'),kilit=p<SEM_GEREK[i];b.type='button';b.className='semsiye';b.disabled=kilit;b.setAttribute('aria-pressed',String(i===k.sem));b.setAttribute('aria-label',s.ad+' şemsiye'+(kilit?', '+SEM_GEREK[i]+' pakette açılır':''));b.style.setProperty('--a',s.c[0]);b.style.setProperty('--b',s.c[1]);b.innerHTML='<i></i><span>'+(kilit?SEM_GEREK[i]+' paket':s.ad)+'</span>';b.onclick=()=>{k.sem=i;kaydet();ses('semsiye');menu()};return b}));
 favori();calistir();
}
function harita(){
 gorun('harita');const y=$('haritaIc');y.replaceChildren(...M.MAHALLE.map((m,q)=>{const s=document.createElement('section');s.className='mah m'+q;const al=[0,1,2,3,4].reduce((a,i)=>a+(k.bolum[q*5+i]?.p.filter(Boolean).length||0),0);s.innerHTML='<h2>'+m+' <small>'+al+' / 15 paket</small></h2>';const d=document.createElement('div');d.className='bolumler';
  for(let i=0;i<5;i++){const n=q*5+i,b=document.createElement('button'),v=k.bolum[n],kilit=n>k.acik;b.type='button';b.className='bolum'+(n===k.acik?' sira':'')+(v?.temiz?' temiz':'');b.disabled=kilit;b.setAttribute('aria-label',ad(n)+(kilit?', kapalı':', '+(v?v.p.filter(Boolean).length:0)+' paket'+(v?.temiz?', hiç düşmeden':'')));b.innerHTML='<b>'+(i+1)+'</b><span class="pk">'+[0,1,2].map(z=>'<i class="'+(v?.p[z]?'var':'')+'"></i>').join('')+'</span>';b.onclick=()=>{ses('dokun');basla(n)};d.append(b)}
  s.append(d);return s}));y.querySelector('.sira')?.scrollIntoView({block:'center'});
}
function sonOynanan(){const p=oku(PORTAL,{});p.recent=['kurye',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='kurye')].slice(0,8);if(!Array.isArray(p.favorites))p.favorites=[];yaz(PORTAL,p)}
function favori(cevir){const p=oku(PORTAL,{});let f=Array.isArray(p.favorites)?p.favorites:[],v=f.includes('kurye');if(cevir){f=v?f.filter(x=>x!=='kurye'):[...f,'kurye'];p.favorites=f;if(!Array.isArray(p.recent))p.recent=[];yaz(PORTAL,p);v=!v}$('fav').textContent=v?'Favorilerinde':'Favorilere ekle';$('fav').setAttribute('aria-pressed',String(v))}

/* ---- oyun akisi ---- */
function basla(n){window.HrafelGameSession?.restart();
 no=n;gun=n==='gun';nokta=null;giden=tasi=null;soylendi={};dusus=0;can=0;seri=0;ayni=0;parca=[];L=gun?M.sonsuz(M.gunTohumu(tarih())):M.bolum(n);if(gun)L.no=0;eskiden=gun?[]:k.bolum[n]?.p||[];o=yeniO();sonOynanan();
 gorun('saha');$('yavasla').hidden=true;evre='hazir';evreT=0;basili=false;kamera(true);hud();ipucu(gun?'Bugünün yolu herkese aynı. 3 paket bir can eder.':'Koşmak için dokun');calistir();
}
function ipucu(s){$('ipucu').textContent=s||'';$('ipucu').hidden=!s}
function yeniden(){ // dustukten sonra
 const eskiT=o.t;o=yeniO();o.t=eskiT;o.alinan={...nokta?.alinan};o.mek={...nokta?.mek};o.kz=nokta?.kz?{...nokta.kz}:null;o.kac={...nokta?.kac};giden=null;
 basili=false;evre='kos';evreT=0;parca=[];kamera(false);hud()}
function dustu(){
 dusus++;evre='dustu';evreT=0;kam.sars=az?0:.25;ses('dustu');toz(16,o.x,Math.min(o.y,kam.y+H-10)-16,o.oldu==='kiv'?'#8fe9ff':'#fff',150,7);if(navigator.vibrate)try{navigator.vibrate(40)}catch{}
 const yer=Math.round((nokta?.x||0));ayni=yer===arda?ayni+1:1;arda=yer;if(!gun&&ayni>=5&&!k.yavas)$('yavasla').hidden=false;
}
function dusmeSonu(){
 if(!gun)return yeniden();
 if(can>0){can--;const p=L.plat.filter(p=>p.tip==='cati'&&p.x+20<o.x).at(-1)||L.plat[0],q=L.plat.find(z=>z.tip==='cati'&&z.x>p.x+p.w)||p;nokta={x:q.x+24,y:q.y};for(let i=0;i<L.kus.length;i++)if(Math.abs(L.kus[i].x-nokta.x)<160)o.ezilen[i]=-9;const eski=o,z=o.t;o=yeniO();Object.assign(o,{t:z,ezilen:eski.ezilen,alinan:eski.alinan,mek:eski.mek,kac:eski.kac,kz:eski.kz&&eski.kz.x>nokta.x+80?eski.kz:null});tasi={x0:eski.x,y0:Math.min(eski.y,nokta.y+40),x1:nokta.x,y1:nokta.y,t:0,s:Math.min(1.5,.9+Math.abs(nokta.x-eski.x)/1400)};o.x=tasi.x0;o.y=tasi.y0;o.yer=false;evre='tasi';evreT=0;basili=false;parca=[];hud();window.Kuzgo?.bildir(SOZ.tasi,{ses:true});return}
 bitir();
}
const PAKET_SOZ=['Paket!','Kaptın!','Tamamdır!'];
function olaylar(l){for(const e of l){
 if(e==='zipla'){ses('zipla');esne=-.16;toz(4,o.x-4,o.y,'#ffffffcc',40,5);ipucu('')}
 else if(e==='semsiye'){ses('semsiye');semT=0}
 else if(e==='kon'||e==='ipKon'||e==='tirman'){ses(e==='ipKon'?'ip':'kon');esne=.18;toz(5,o.x,o.y,'#ffffffcc',50,5);dizi=0}
 else if(e==='tente'){ses('tente');esne=-.24;halka(o.x,o.y,'#ffd23f');toz(6,o.x,o.y,'#ffd23f',90,6)}
 else if(e==='kus'){ses('kus');esne=-.2;dizi++;halka(o.x,o.y,'#fff');toz(12,o.x,o.y+8,'#dfe3f5',110,8);if(dizi>1)yazi(dizi+' üst üste!','#ffd23f')}
 else if(e==='paket'){ses('paket');halka(o.x+8,o.y-22,'#ffd23f',22);toz(14,o.x+8,o.y-22,'#ffd23f',150,8);if(gun){if(++seri%3===0){if(can<3)can++;yazi('Bir can!','#7ff0a8');ses('can')}else yazi(seri%3+' / 3','#ffd23f')}else yazi(PAKET_SOZ[Object.keys(o.alinan).length-1]||'Paket!','#ffd23f');hud()}
 else if(e==='kuzgoGeldi'){ses('kanat');ses('gakMerak')}
 else if(e==='kuzgoKapti'){kuzgoSoz('kapti');ses('gakSevin');toz(8,o.kz.bx,o.kz.by,'#ffd23f',110,6);hud()}
 else if(e==='kuzgoKacti')kuzgoSoz('kacti');
 else if(e==='kuzgoGitti'){kuzgoSoz('gitti');ses('kanat');ses('gakSevin')}
 else if(e==='kuzgoYakala'){kuzgoSoz('yakala');ses('gakKiz');giden={x:o.x+6,y:o.y-20,t};toz(8,o.x+8,o.y-50,'#2450d8',120,8)}
 else if(e==='mektup'){seriM++;clearTimeout(seriZ);seriZ=setTimeout(()=>seriM=0,700);ses('mektup',seriM);toz(3,o.x+6,o.y-22,'#fffaf0',60,4)}
 else if(e==='oldu')dustu();
 else if(e==='bitti'){evre='teslim';evreT=0;window.Kuzgo?.bildirSus();ses('teslim');ses('kazan');for(let i=0;i<3;i++)toz(14,o.x+30+i*20,o.y-60,['#ffd23f','#ff7ab8','#5be0d0'][i],190,9)}
}}
let seriM=0,seriZ=0;
function adimla(dt){
 const l=[];const once=o.x;
 if(evre==='kos'){M.adim(o,L,basili,dt,l);olaylar(l);
  if(evre==='kos'&&!gun)for(const q of L.kontrol)if(once<q.x&&o.x>=q.x&&(!nokta||nokta.x<q.x)){nokta={x:q.x,y:q.y,alinan:{...o.alinan},mek:{...o.mek},kz:o.kz&&{...o.kz},kac:{...o.kac}};halka(q.x,q.y-34,'#ffd23f',20);yazi('Buradan devam','#fff',70);ses('kontrol')}
  if(gun){if(o.x>L.hazir-2200||!L.hazir){L.uzat(o.x+3600);L.hazir=o.x+3600}}
 }else if(evre==='vitrin'){M.adim(o,L,vitrinBas(),dt,l);for(const e of l)if(e==='kon'||e==='ipKon')esne=.14;else if(e==='kus')toz(8,o.x,o.y+8,'#dfe3f5',90,7);else if(e==='oldu')return vitrin();if(o.x>L.plat.at(-1).x-900)vitrin()}
 else if(evre==='dustu'){o.y+=dt*(evreT<.12?-260:420+evreT*700)*(o.oldu==='dus'?1:.8);if(evreT>.62)dusmeSonu()}
 else if(evre==='tasi'){tasi.t+=dt;const p=Math.min(1,tasi.t/tasi.s),q=yumusak(p);o.x=tasi.x0+(tasi.x1-tasi.x0)*q;o.y=tasi.y0+(tasi.y1-tasi.y0)*q-Math.sin(p*Math.PI)*110;o.taban=o.y;o.vy=0;if(p===1){const a=o.t;Object.assign(o,{x:tasi.x1,y:tasi.y1,taban:tasi.y1,yer:true,t:a});giden={x:o.x,y:o.y-48,t};tasi=null;evre='kos';esne=.2;toz(8,o.x,o.y,'#fff',60,5)}}
 else if(evre==='teslim'){if(evreT>1.25)bitir()}
}
function dongu(a){
 if(!donuyor)return;requestAnimationFrame(dongu);let dt=Math.min(.05,Math.max(0,(a-son)/1000));son=a;if(evre==='dur')return;
 dt*=k.yavas&&(evre==='kos')&&!gun?.82:1;t+=dt;evreT+=dt;semT+=dt;esne*=Math.exp(-dt*11);
 biriken+=dt;const D=1/120;while(biriken>=D){biriken-=D;adimla(D)}
 for(const p of parca){p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parca=parca.filter(p=>p.t<p.s);
 kamera(false,dt);if(gun&&evre==='kos'){const s=say(metre(o))+' m';if($('ad').textContent!==s)$('ad').textContent=s}
 if(!gun&&evre!=='vitrin')$('ilerle').style.transform='scaleX('+Math.min(1,o.x/L.kapi)+')';
 ciz();
}
function calistir(){if(donuyor)return;donuyor=true;son=performance.now();requestAnimationFrame(dongu)}
function mahalle(){return gun?Math.floor(o.x/9000)%4:evre==='vitrin'?Math.floor(Math.min(k.acik,SON)/5):Math.floor(no/5)}
function ciz(){
 if(!W)return;const s=olcek*ob;c.setTransform(s,0,0,s,0,0);const q=kam.sars>0?Math.sin(t*90)*kam.sars*22:0;
 C.sahne(c,{L,o,t:evre==='kos'||evre==='vitrin'?o.t:o.t+(evre==='hazir'?0:evreT),m:mahalle(),cx:kam.x+q,cy:kam.y+q*.6,W,H,sem:k.sem,parca,esne,semT,don:evre==='dustu'?evreT*9:0,dur:evre==='hazir'||evre==='teslim',sevin:evre==='teslim',eskiden,kuzgo:kuzgolar(),kuzgoCiz:window.Kuzgo?.ciz||(()=>{})});
}

/* ---- sonuc ---- */
function bitir(){
 const y=$('bitis');gorun('bitis');evre='dur';
 if(gun){
  const m=metre(o),once=k.gun?.tarih===tarih()?k.gun.metre:0,rekor=m>k.rekor;if(!once)k.gunSeri=k.gun?.tarih===tarih(-1)?k.gunSeri+1:1;k.gun={tarih:tarih(),metre:Math.max(m,once)};k.rekor=Math.max(k.rekor,m);kaydet();
  const h=HEDEF.filter(x=>m>=x).length,ne=HEDEF[h];ses(h?'kazan':'kaybet');
  y.innerHTML='<h2>'+(h?HEDEF_AD[h-1]+' damga!':'Yolun sonu')+'</h2><p class="puan" id="puan">0</p><p class="alt-yazi">'+(rekor&&m?'Yeni rekorun':m<once?'Bugünkü en iyin '+say(once)+' m':'Bugünkü en iyin')+'</p><ol class="damgalar">'+HEDEF.map((x,i)=>'<li class="'+(m>=x?'var d'+i:'')+'"><b>'+HEDEF_AD[i]+'</b>'+say(x)+' m</li>').join('')+'</ol><p class="alt-yazi">'+(ne?HEDEF_AD[h]+' için '+say(ne-m)+' m daha':'Bugünün bütün damgaları senin')+'</p><button class="dugme sari iri" data-is="tekrar">Tekrar koş</button><div class="ikili"><button class="dugme koyu" data-is="paylas">Paylaş</button><button class="dugme koyu" data-is="menu">Menü</button></div>';
  sayac($('puan'),m,' m');kuzgoSonuc(h>1?'uzun':'yol');return;
 }
 const al=[0,1,2].map(i=>!!o.alinan[i]),e=k.bolum[no]||{p:[false,false,false]},n0=paketSay(),ilk=no>=k.acik,temiz=dusus===0,yeniTemiz=temiz&&!e.temiz;
 k.bolum[no]={p:al.map((v,i)=>v||e.p[i]),temiz:e.temiz||temiz,mek:Math.max(e.mek||0,Object.keys(o.mek).length)};if(ilk)k.acik=no+1;kaydet();
 const n1=paketSay(),sem=SEM_GEREK.findIndex(x=>x>n0&&x<=n1),mah=ilk&&no%5===4&&no<SON?M.MAHALLE[(no+1)/5]:'',v=k.bolum[no],eksik=3-v.p.filter(Boolean).length,sonB=no===SON,odul=mah&&sem>0?'Yeni mahalle '+mah+', yeni şemsiye '+C.SEMSIYE[sem].ad:mah?'Yeni mahalle açıldı: '+mah:sem>0?'Yeni şemsiye: '+C.SEMSIYE[sem].ad:yeniTemiz?'Hiç düşmeden bitirdin':'';
 y.innerHTML='<h2>'+(sonB&&ilk?'Bütün mahalle senin!':al.every(Boolean)&&temiz?'Kusursuz teslimat!':'Teslim edildi!')+'</h2><div class="buyuk-paketler">'+al.map((a,i)=>'<i class="'+(a?'var':e.p[i]?'once':'')+'" style="--i:'+i+'"></i>').join('')+'</div><p class="alt-yazi">'+(eksik?eksik+' paket hâlâ çatılarda':'Üç paket de tamam')+'</p><ul class="satirlar"><li>Düşüş <b>'+(temiz?'hiç':dusus)+'</b></li><li>Mektup <b>'+Object.keys(o.mek).length+' / '+L.mektup.length+'</b></li></ul>'+(odul?'<p class="odul">'+odul+'</p>':'')+(sonB?'<button class="dugme sari iri" data-is="gun">Günün rotası</button>':'<button class="dugme sari iri" data-is="sonraki">Sonraki bölüm</button>')+'<div class="ikili"><button class="dugme koyu" data-is="tekrar">Tekrar oyna</button><button class="dugme koyu" data-is="harita">Bölümler</button></div>';
 kuzgoSonuc(al.every(Boolean)?temiz?'kusursuz':'tam':'eksik');
 al.forEach((a,i)=>a&&setTimeout(()=>!$('bitis').hidden&&ses('paket'),250+i*260));
}
function kuzgoSonuc(ad){if(!window.Kuzgo)return;window.Kuzgo.bildirSus();const d=document.createElement('div');d.className='kuzgo-sonuc';$('bitis').querySelector('h2').after(d);window.Kuzgo.kur(d,{boy:96}).soyle(SOZ[ad],{hal:ad==='eksik'||ad==='yol'?'guler':'uzgun'})}
function sayac(el,hedef,ek){const t0=performance.now();(function f(a){const p=Math.min(1,Math.max(0,(a-t0)/900));el.textContent=say(Math.round(hedef*(1-(1-p)**3)))+ek;if(p<1&&el.isConnected)requestAnimationFrame(f)})(t0)}
async function paylas(b){const m='Çatı Kuryesi, günün rotası: '+say(k.gun.metre)+' m. Sen ne kadar gidersin?',u='https://kuzgungames.com.tr/cati-kuryesi/';try{if(navigator.share){await navigator.share({text:m,url:u});return}await navigator.clipboard.writeText(m+' '+u);b.textContent='Kopyalandı'}catch{}}
$('bitis').addEventListener('click',e=>{const b=e.target.closest('[data-is]');if(!b)return;ses('dokun');const i=b.dataset.is;if(i==='tekrar')basla(gun?'gun':no);else if(i==='sonraki')basla(no+1);else if(i==='harita')harita();else if(i==='gun')basla('gun');else if(i==='menu')menu();else if(i==='paylas')paylas(b)});

/* ---- durdurma ---- */
let onceki='';
function durdur(){if(evre==='dur'||$('saha').hidden)return;onceki=evre;evre='dur';basili=false;$('perde').hidden=false;$('hizli').setAttribute('aria-pressed',String(k.yavas));$('hizli').hidden=gun;window.KuzgunMusic?.setActive(false,false);$('devam').focus()}
function surdur(){if($('perde').hidden)return;$('perde').hidden=true;evre=onceki;son=performance.now();window.KuzgunMusic?.setActive(true,false)}
$('devam').onclick=()=>{ses('dokun');surdur()};$('bastan').onclick=()=>{ses('dokun');$('perde').hidden=true;basla(gun?'gun':no)};$('cik').onclick=()=>{ses('dokun');$('perde').hidden=true;gun?menu():harita()};
$('hizli').onclick=()=>{k.yavas=!k.yavas;kaydet();$('hizli').setAttribute('aria-pressed',String(k.yavas));ses('dokun')};$('yavasla').onclick=()=>{k.yavas=true;kaydet();$('yavasla').hidden=true;ses('dokun')};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!$('saha').hidden)durdur();donuyor=false}else calistir()});addEventListener('blur',()=>{basili=false});

/* ---- girdi ---- */
const bas=()=>{if($('saha').hidden||evre==='dur')return;if(evre==='hazir'){evre='kos';evreT=0;ipucu(gun||no?'':'Dokun: zıpla');basili=false;ses('dokun');return}if(evre==='kos')basili=true},birak=()=>{basili=false};
const S=$('saha');S.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();bas()});for(const a of ['pointerup','pointercancel'])addEventListener(a,birak);
S.addEventListener('touchstart',e=>{if(!e.target.closest('button'))e.preventDefault()},{passive:false});S.addEventListener('contextmenu',e=>e.preventDefault());
const TUS=new Set(['Space','ArrowUp','KeyW','Enter']);
addEventListener('keydown',e=>{if($('saha').hidden)return;if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();$('perde').hidden?durdur():surdur();return}if(!TUS.has(e.code)||!$('perde').hidden)return;if(e.target.closest?.('button')&&e.code!=='ArrowUp')e.target.blur();e.preventDefault();if(!e.repeat)bas()});
addEventListener('keyup',e=>{if(TUS.has(e.code))birak()});
$('geri').onclick=e=>{const g=document.body.dataset.gorunum;if(g==='menu')return;e.preventDefault();ses('dokun');g==='saha'?durdur():menu()};
$('basla').onclick=()=>{ses('dokun');k.acik>SON?harita():basla(k.acik)};$('gunluk').onclick=()=>{ses('dokun');basla('gun')};$('bolumlerAc').onclick=()=>{ses('dokun');harita()};$('fav').onclick=()=>{favori(true);ses('dokun')};
// Tabelalardaki Turkce harfler icin yazi tipinin iki parcasi da bastan istenir.
try{document.fonts?.load("22px 'Paytone One'",'AaĞğİıŞş')}catch{}
boyut();menu();
window.__cati={get o(){return o},get L(){return L},get evre(){return evre},set can(v){can=v},bas,birak};

// Optional analytics uses the actual game state; no game rules or stored records changed.
window.HrafelGameSession?.watch(()=>({phase:(document.body.dataset.gorunum==='bitis'?'result':document.body.dataset.gorunum==='saha'?(evre==='dur'?'pause':'play'):'menu'),mode:gun?'daily':'level',active:evre==='kos',stage:Number.isInteger(no)?no+1:1,turnBased:false}));
})();
