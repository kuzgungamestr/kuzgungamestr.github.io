'use strict';
(()=>{
const M=window.SeritMotor,C=window.SeritCizim,$=id=>document.getElementById(id),ses=(ad,n)=>window.Ses?.cal(ad,n),say=n=>Math.round(n).toLocaleString('tr-TR');
const KAYIT='kuzgun-serit-v2',PORTAL='kuzgun-portal-preferences-v1',az=matchMedia('(prefers-reduced-motion:reduce)').matches;
const oku=(a,y)=>{try{return JSON.parse(localStorage.getItem(a))??y}catch{return y}},yaz=(a,v)=>{try{localStorage.setItem(a,JSON.stringify(v))}catch{}};
const k=Object.assign({acik:0,et:{},gun:null,gunSeri:0,rekor:0,arac:0,bilir:{}},oku(KAYIT,{}));const kaydet=()=>yaz(KAYIT,k);
const tarih=(g=0)=>{const d=new Date();d.setDate(d.getDate()+g);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const ARAC_GEREK=[0,4,10,18,28],HEDEF=[1500,3500,7000],HEDEF_AD=['Bronz','Gümüş','Altın'],SON=M.ETAP.length-1;
const yildizlar=()=>Object.values(k.et).reduce((t,e)=>t+e.y.filter(Boolean).length,0);
const IK='<svg class="yildiz" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.8L12 17.7 5.9 21l1.2-6.8-5-4.8 6.9-.9z"/></svg>';

/* ---- tuval ---- */
const T=$('tuval'),c=T.getContext('2d');let W=0,H=0,ob=1;
function boyut(){const r=T.getBoundingClientRect();W=r.width||innerWidth;H=r.height||innerHeight;ob=Math.min(2,devicePixelRatio||1);T.width=Math.round(W*ob);T.height=Math.round(H*ob);C.temizle()}
addEventListener('resize',()=>{boyut();if(!donuyor)ciz()});
const karga=new Image();karga.src='/img/kuzgo.webp';
const kargaDur=(c,x,y,b,e)=>{if(karga.complete&&karga.naturalWidth){const w=b*karga.naturalWidth/karga.naturalHeight;c.save();c.translate(x,y);c.rotate(-e*.18);c.drawImage(karga,-w/2,-b*.97,w,b);c.restore()}};

/* ---- durum ---- */
// evre: vitrin (menu arkasi), kos, vardi, bitti, dur
let evre='vitrin',L,o,t=0,no=0,gun=false,evreT=0,son=0,biriken=0,donuyor=false,parca=[],sars=0,don=0,kz={u:0,x:0,d:0,y:2,yon:1},soylendi={},ipZ=0,cevizN=0,cevizZ=0,degisim=0,hizC=0,hazirdi=false,vit=0,motorZ=0;

const SOZ={
 ceviz:['Cevizleri ez, içi benim!','Ceviz attım, üstünden geç!','Çıtır çıtır, hadi!'],
 kacan:['Cevizlerim yolda kaldı!','Hepsini ıskaladın, hayret.'],
 kil:['Tüylerim diken diken!','Bir daha yapma. Ya da yap!','Oh! Az kalsın!'],
 carp:['Tavandan düşüyordum!','Kaportayı ben çizmedim.','Yola bak, bana değil!'],
 turbo:['Tutun, uçuyoruz!','Ben bu kadar hızlı uçmuyorum!','Yol açılsın!'],
 suru:['Koyun var! Arkalarından dolan.','Sürüye yol ver.'],
 az:['Benzin bitiyor! Kırmızı bidona sür.'],
 hediye:['Ceviz borcumu ödedim, depo doldu!'],
 rampa:['İşte benim işim bu, uçmak!','Kanadın yok, dikkat!'],
 iyi:['Fena sürmedin. Yanımda öğrendin.','Tavanda yerim hazır, devam!','Bu yolu bir de gece dene.'],
 tam:['Üç yıldız mı? Gak!','Seninle her yere giderim.'],
 kotu:['Arabaya da yazık oldu.','Bir dahakine ben süreyim.','Cevizler yine de güzeldi.'],
 yakit:['Bidonu gördüm, söyledim. Dinlemedin.','Buradan yürürüz artık.'],
 gun:['Yarın yol değişir, ben tavandayım.','Bir tur daha? Ben hazırım.']
};
const soz=(ad,hep)=>{if(!hep&&soylendi[ad])return;soylendi[ad]=1;window.Kuzgo?.bildir(SOZ[ad])};

/* ---- gorunum ---- */
function gorun(a){for(const x of ['menu','harita','saha','bitis'])$(x).hidden=x!==a;document.body.dataset.gorunum=a;const oyunda=a==='saha';window.KuzgunMusic?.setActive(oyunda,!oyunda);if(!oyunda)motor(false);$('geri').setAttribute('aria-label',a==='menu'?'Oyunlara dön':oyunda?'Oyunu durdur':'Menüye dön');$('baslik').hidden=!oyunda}
function motor(ac){if(!window.Ses?.dongu)return;if(!ac){window.Ses.dongu(null);return}window.Ses.dongu('motorDongu',.75+Math.min(.9,o.v/110),o.turboT>0?.9:.5)}
function vitrin(){evre='vitrin';gun=false;parca=[];no=Math.min(k.acik,SON);L=M.yol({tohum:71+vit++,hiz:40,ara:1.5,son:1.2,ek:['kamyon','dolmus'],iklim:M.ETAP[no].iklim});o=M.oyuncu();o.v=38;o.yakit=1;don=0;kz={u:0,x:0,d:0,y:2,yon:1}}
function vitrinSur(){o.yakit=1;o.can=3;if(o.t-degisim<.45)return;const s=[-1,0,1].map(s=>L.nes.reduce((a,n)=>{const dz=n.z-o.z;return dz<-6||!M.ENGEL.has(n.tip)||(Math.abs(n.x-s)>.7&&!(n.s1!=null&&Math.abs(n.s1-s)<.7))?a:Math.min(a,dz/Math.max(6,o.v-(n.v||0)))},9));if(s[o.serit+1]<1.6){const h=[-1,0,1].filter(q=>Math.abs(q-o.serit)===1).sort((a,b)=>s[b+1]-s[a+1])[0];if(s[h+1]>s[o.serit+1]){M.git(o,h-o.serit);degisim=o.t}}}

function menu(){
 gorun('menu');vitrin();const y=yildizlar(),bas=k.acik||y;$('basla').querySelector('b').textContent=bas?'Devam et':'Oyna';$('basla').querySelector('small').textContent=k.acik>SON?'Bütün yollar açık':M.ETAP[no].ad;
 $('yildizToplam').textContent=y+' / '+(SON+1)*3+' yıldız';const g=k.gun?.tarih===tarih()?k.gun:null;$('gunAlt').textContent=g?say(g.puan)+' puan'+(k.gunSeri>1?', '+k.gunSeri+' gün':''):'Herkese aynı yol';
 $('araclar').replaceChildren(...C.OYUNCU.map((a,i)=>{const b=document.createElement('button'),kilit=y<ARAC_GEREK[i];b.type='button';b.className='arac';b.disabled=kilit;b.setAttribute('aria-pressed',String(i===k.arac));b.setAttribute('aria-label',a.ad+(kilit?', '+ARAC_GEREK[i]+' yıldızda açılır':''));b.style.setProperty('--a',a.a);b.style.setProperty('--b',a.b);b.style.setProperty('--s',a.s);b.innerHTML='<svg viewBox="0 0 46 34" aria-hidden="true"><path d="M11 12l4-10h16l4 10z" fill="var(--b)"/><path d="M14.500 11l2.500-7h12l2.500 7z" fill="#26305e"/><rect x="5" y="26" width="8" height="7" rx="2" fill="#17132b"/><rect x="33" y="26" width="8" height="7" rx="2" fill="#17132b"/><rect x="2" y="11" width="42" height="17" rx="5" fill="var(--a)"/><path d="M17 11h4v17h-4zM25 11h4v17h-4z" fill="var(--s)"/><rect x="4" y="15" width="8" height="5" rx="1.500" fill="#ff5a4d"/><rect x="34" y="15" width="8" height="5" rx="1.500" fill="#ff5a4d"/></svg><span>'+(kilit?ARAC_GEREK[i]+' yıldız':a.ad)+'</span>';b.onclick=()=>{k.arac=i;kaydet();ses('dokun');for(const q of $('araclar').children)q.setAttribute('aria-pressed',String(q===b))};return b}));
 favori();calistir();
}
function harita(){
 gorun('harita');$('haritaIc').replaceChildren(...M.ETAP.map((e,i)=>{const b=document.createElement('button'),v=k.et[i],kilit=i>k.acik,y=v?.y||[0,0,0];b.type='button';b.className='etap i'+e.iklim+(i===k.acik?' sira':'');b.disabled=kilit;b.setAttribute('aria-label',(i+1)+'. '+e.ad+(kilit?', kapalı':', '+y.filter(Boolean).length+' yıldız'));b.innerHTML='<b class="no">'+(i+1)+'</b><span class="ad"><b>'+e.ad+'</b><small>'+(kilit?'Önceki yolu bitir':[['Var'],...e.gorev].map((g,q)=>'<span class="'+(y[q]?'ok':'')+'">'+(q?M.gorevSoz(g):'Var')+'</span>').join(''))+'</small></span><span class="yz">'+y.map(a=>'<i class="'+(a?'var':'')+'">'+IK+'</i>').join('')+'</span>';b.onclick=()=>{ses('dokun');basla(i)};return b}));
 $('haritaIc').querySelector('.sira')?.scrollIntoView({block:'center'});
}
function sonOynanan(){const p=oku(PORTAL,{});p.recent=['serit',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='serit')].slice(0,8);if(!Array.isArray(p.favorites))p.favorites=[];yaz(PORTAL,p)}
function favori(cevir){const p=oku(PORTAL,{});let f=Array.isArray(p.favorites)?p.favorites:[],v=f.includes('serit');if(cevir){f=v?f.filter(x=>x!=='serit'):[...f,'serit'];p.favorites=f;if(!Array.isArray(p.recent))p.recent=[];yaz(PORTAL,p);v=!v}$('fav').textContent=v?'Favorilerinde':'Favorilere ekle';$('fav').setAttribute('aria-pressed',String(v))}

/* ---- oyun akisi ---- */
function basla(n){window.HrafelGameSession?.restart();
 no=n==='gun'?0:n;gun=n==='gun';soylendi={};parca=[];sars=0;don=0;cevizN=0;degisim=0;hazirdi=false;L=gun?M.gunluk(tarih()):M.etap(n);o=M.oyuncu();kz={u:0,x:0,d:0,y:2,yon:1};sonOynanan();window.Kuzgo?.bildirSus();
 gorun('saha');evre='kos';evreT=0;biriken=0;$('gorevler').hidden=gun;hud(true);ses('motor');
 ipucu(k.bilir.dokun?(gun?'Günün yolu':M.ETAP[no].ad):'Sağa dokun sağa, sola dokun sola geç',k.bilir.dokun?1500:9000);calistir();
}
function ipucu(s,sure=2600){const i=$('ipucu');clearTimeout(ipZ);i.textContent=s||'';i.hidden=!s;if(s)ipZ=setTimeout(()=>i.hidden=true,sure)}
const ogret=(ad,s)=>{if(k.bilir[ad])return;k.bilir[ad]=1;kaydet();ipucu(s,3400)};
let hudE={};const koy=(id,a,v)=>{const q=id+a;if(hudE[q]===v)return;hudE[q]=v;if(a==='t')$(id).textContent=v;else if(a==='h')$(id).innerHTML=v;else $(id).style.setProperty(a,v)};
function hud(yeni){
 if(yeni)hudE={};koy('ad','t',gun?say(o.puan):M.ETAP[no].ad);koy('mesafe','t',gun?say(o.z)+' m':say(Math.max(0,L.uz-o.z))+' m kaldı');
 $('cubuk').hidden=gun;if(!gun)koy('ilerle','--p',(Math.min(1,o.z/L.uz)).toFixed(3));
 koy('yakit','--p',o.yakit.toFixed(2));$('yakit').classList.toggle('az',o.yakit<.22);koy('canlar','h',[0,1,2].map(i=>'<i class="'+(i<o.can?'var':'')+'"></i>').join(''));
 const tb=o.turboT>0?o.turboT/M.TURBO_SN:Math.min(1,o.turbo),hz=o.turbo>=1&&!o.turboT;koy('turbo','--p',tb.toFixed(2));$('turbo').classList.toggle('hazir',hz);$('turbo').classList.toggle('yanik',o.turboT>0);koy('turboYazi','t',o.turboT>0?'':o.turbo>=2?'x2':'');
 if(!gun)koy('gorevler','h',M.ETAP[no].gorev.map(g=>{const s=M.gorevSay(o,g),b=g[0]==='hasarsiz'?!o.hasar:M.gorevTamam(o,g);return '<li class="'+(b?'ok':g[0]==='hasarsiz'?'yok':'')+'">'+M.gorevSoz(g)+(g[1]&&!b?' <b>'+s+'</b>':'')+'</li>'}).join(''));
}
function toz(n,x,y,renk,hiz=120,b=7,duman){if(az)n=Math.ceil(n/3);for(let i=0;i<n;i++){const a=Math.random()*6.28,h=hiz*(.4+Math.random()*.8);parca.push({x,y,vx:Math.cos(a)*h,vy:Math.sin(a)*h-hiz*.5,g:duman?-40:420,t:0,s:.35+Math.random()*.4,b:b*(.6+Math.random()*.7),a,d:(Math.random()-.5)*14,renk:Array.isArray(renk)?renk[i%renk.length]:renk,duman})}}
const yazi=(s,x,y,renk='#fff',b=24)=>parca.push({yazi:s,x:Math.max(80,Math.min(W-80,x)),y,vx:0,vy:-70,g:0,t:0,s:.95,b,renk});
const yer=(X,z,y=0)=>C.nokta(W,H,o,X,z,y);
const titre=a=>{if(navigator.vibrate)try{navigator.vibrate(a)}catch{}};
function olaylar(l){for(const [e,n,p] of l){
 const q=n?yer(n.x,Math.max(o.z,n.z)):yer(o.x,o.z);
 if(e==='ceviz'){clearTimeout(cevizZ);cevizN++;cevizZ=setTimeout(()=>cevizN=0,900);ses('ceviz',Math.min(cevizN,6));toz(7,q.x,q.y-14,['#c98a4a','#7a4a24','#ffe9b8'],170,8);if(o.ceviz===1||o.ceviz%25===0)soz('ceviz',true);if(!hazirdi&&o.turbo>=1)hazir()}
 else if(e==='bidon'){ses('bidon');toz(9,q.x,q.y-20,['#e5484d','#ffd23f'],160,8);yazi('Benzin!',q.x,q.y-60,'#ffd23f',22)}
 else if(e==='kil'){ses('kil',Math.min(o.kombo,6));hizC=.6;yazi((o.kombo>1?'x'+o.kombo+' ':'')+'Kıl payı!',q.x,yer(o.x,o.z).y-110,'#ffd23f',o.kombo>2?30:25);if(o.kombo===3)soz('kil');if(!hazirdi&&o.turbo>=1)hazir()}
 else if(e==='sinyal'){ses('sinyal');ogret('sinyal','Sinyal veren şerit değiştirir')}
 else if(e==='savur'){ses(n.tip==='suru'?'koyun':'savur',1+o.savur%4);sars=az?0:.16;toz(10,q.x,q.y-24,['#fff','#ffd23f','#ff7a3c'],260,9);yazi('+60',q.x,q.y-50,'#fff',22);titre(15)}
 else if(e==='carp'){ses('carp');if(n.tip==='suru')ses('koyun');sars=az?0:.42;$('vur').classList.remove('acik');void $('vur').offsetWidth;$('vur').classList.add('acik');toz(18,q.x,q.y-24,['#fff','#e5484d','#ffb02e'],280,10);titre(60);if(o.can>0)soz('carp')}
 else if(e==='rampa'){ses('rampa');soz('rampa')}
 else if(e==='indi'){ses('indi');sars=az?0:.12;const y=yer(o.x,o.z);toz(8,y.x,y.y,'#ffffff90',130,9,true)}
 else if(e==='turboBitti')hazirdi=o.turbo>=1;
 else if(e==='azYakit'){ses('az');soz('az')}
 else if(e==='hediye'){ses('kanat');ses('bidon');soz('hediye',true);yazi('Kuzgo benzin getirdi',W/2,H*.46,'#7ff0a8',24)}
 else if(e==='yakitBitti')yazi('Benzin bitti',W/2,H*.46,'#ff8a80',30);
 else if(e==='bitti'){evre='bitti';evreT=0;motor(false);window.Kuzgo?.bildirSus()}
 else if(e==='vardi'){evre='vardi';evreT=0;ses('kazan');for(let i=0;i<5;i++)toz(9,W*(i+.5)/5,H*.32,['#ffd23f','#e5484d','#5be0d0','#fff'],260,11);yazi('Vardın!',W/2,H*.42,'#fff',46)}
}}
function hazir(){hazirdi=true;ses('hazir');ogret('turbo','Turbo doldu! Ortadaki düğmeye bas')}
function git(y){if(evre!=='kos')return;if(M.git(o,y)){ses('gec');degisim++;if(!k.bilir.dokun&&degisim>1){k.bilir.dokun=1;kaydet();ipucu('')}}}
function turboBas(){if(evre!=='kos')return;if(M.turbo(o)){ses('turbo');soz('turbo');hazirdi=o.turbo>=1;sars=az?0:.1;titre(20)}}
function kuzgoUc(dt){
 let a=null;if(o.evre==='kos')for(const n of L.nes)if(n.tip==='ceviz'&&!n.y&&!n.al){const dz=n.z-o.z;if(dz>16&&dz<95&&(!a||dz<a))a=n}
 const hedef=a?1:0;if(hedef&&kz.u===0&&evre==='kos'){ses('kanat');ogret('ceviz','Cevizleri ez, turbo dolsun')}
 kz.u+=(hedef-kz.u)*Math.min(1,dt*(hedef?3.4:4.5));if(!hedef&&kz.u<.05)kz.u=0;
 if(a){const h=a.x;kz.hx=(kz.hx??o.x)+(h-(kz.hx??o.x))*Math.min(1,dt*7);kz.hd=(kz.hd??24)+(Math.min(54,a.z-o.z+7)-(kz.hd??24))*Math.min(1,dt*3)}
 const u=kz.u;kz.x=o.x+((kz.hx??o.x)-o.x)*u;kz.d=(kz.hd??24)*u;kz.y=2+u*1.6+Math.sin(t*5)*.25*u;kz.egim=hedef?-.12:.16;kz.ustte=u===0;if(!u){kz.hx=o.x;kz.hd=6}
}
function adimla(dt){
 const l=[];
 if(evre==='kos'){M.adim(o,L,dt,l);if(l.length)olaylar(l)}
 else if(evre==='vitrin'){vitrinSur();M.adim(o,L,dt,l);if(o.evre!=='kos')vitrin()}
 else if(evre==='vardi'||evre==='bitti'){o.v=Math.max(0,o.v-(evre==='bitti'?26:4)*dt);o.z+=o.v*dt;o.t+=dt;for(const n of L.nes)if(n.v)n.z+=n.v*dt;if(evre==='bitti'&&o.neden==='hasar')o.egim=Math.sin(Math.min(1,evreT*1.6)*Math.PI)*1.6;o.hava=0;if(evreT>(evre==='bitti'?1.15:1.5))bitir()}
 don+=C.viraj(o.z)*o.v*dt;
}
function dongu(a){
 if(!donuyor)return;requestAnimationFrame(dongu);const dt=Math.min(.05,Math.max(0,(a-son)/1000));son=a;if(evre==='dur')return;
 t+=dt;evreT+=dt;sars=Math.max(0,sars-dt);hizC=Math.max(0,hizC-dt*1.6);biriken+=dt;const D=1/120;while(biriken>=D&&evre!=='dur'){biriken-=D;adimla(D)}
 for(const p of parca){p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}parca=parca.filter(p=>p.t<p.s);kuzgoUc(dt);
 if(evre==='kos'){hud();if((motorZ-=dt)<=0){motorZ=.1;motor(true)}if(o.kacan>=6&&o.kacan>o.ceviz)soz('kacan');if(!soylendi.suru&&L.nes.some(n=>n.tip==='suru'&&n.z-o.z<150))soz('suru');
  if(!az&&o.v>20&&!o.hava&&(o.turboT>0||Math.abs(o.serit-o.x)>.2)){const y=yer(o.x,o.z);if(Math.random()<.5)parca.push({x:y.x+(Math.random()<.5?-1:1)*y.s*.8,y:y.y,vx:(Math.random()-.5)*50,vy:20,g:0,t:0,s:.35,b:6,a:0,d:0,renk:L.iklim===3?'#ffffffb0':'#ffffff50',duman:true})}}
 ciz();
}
function calistir(){if(donuyor)return;donuyor=true;son=performance.now();requestAnimationFrame(dongu)}
function manzara(){const m=$('manzara').getBoundingClientRect();return m.height?{hor:Math.max(.12,(m.top+m.height*.12)/H),yer:Math.max(.3,(m.bottom-6)/H)}:null}
function ciz(){
 if(!W)return;c.setTransform(ob,0,0,ob,0,0);const q=sars>0?Math.sin(t*95)*sars*20:0;
 C.sahne(c,{L,o,t,W,H,ob,iklim:gun?(L.iklim+Math.floor(o.z/2500))%5:L.iklim,sars:q,don,parca,az,hizCizgi:hizC,arac:k.arac,pm:Math.max(30,Math.min(80,Math.round(Math.min(W*1.32,H*1.05)/C.GERI*ob))),kuzgo:kz,kuzgoCiz:window.Kuzgo?.ciz||(()=>{}),kargaDur,manzara:evre==='vitrin'?manzara():null});
}

/* ---- sonuc ---- */
function bitir(){
 const y=$('bitis'),vardi=evre==='vardi';motor(false);gorun('bitis');evre='dur';
 if(gun){
  const p=Math.round(o.puan),once=k.gun?.tarih===tarih()?k.gun.puan:0,rekor=p>k.rekor;if(!once)k.gunSeri=k.gun?.tarih===tarih(-1)?k.gunSeri+1:1;k.gun={tarih:tarih(),puan:Math.max(p,once),metre:Math.round(o.z)};k.rekor=Math.max(k.rekor,p);kaydet();
  const h=HEDEF.filter(x=>p>=x).length,ne=HEDEF[h];ses(h?'kazan':'kaybet');
  y.innerHTML='<h2>'+(o.neden==='yakit'?'Benzin bitti':'Araba pes etti')+'</h2><p class="puan" id="puan">0</p><p class="alt-yazi">'+(rekor?'Yeni rekorun':p<once?'Bugünkü en iyin '+say(once):'Bugünkü en iyin')+'</p><ol class="damgalar">'+HEDEF.map((x,i)=>'<li class="'+(p>=x?'var d'+i:'')+'"><b>'+HEDEF_AD[i]+'</b>'+say(x)+'</li>').join('')+'</ol><ul class="satirlar uc"><li>Yol <b>'+say(o.z)+' m</b></li><li>Kıl payı <b>'+o.kil+'</b></li><li>Ceviz <b>'+o.ceviz+'</b></li></ul><p class="alt-yazi">'+(ne?HEDEF_AD[h]+' için '+say(ne-p)+' puan daha':'Bugünün bütün madalyaları senin')+'</p><button class="dugme sari iri" data-is="tekrar">Tekrar sür</button><div class="ikili"><button class="dugme koyu" data-is="paylas">Paylaş</button><button class="dugme koyu" data-is="menu">Menü</button></div>';
  sayac($('puan'),p);kuzgoSonuc(o.neden==='yakit'?'yakit':'gun',!h);return;
 }
 const E=M.ETAP[no],e=k.et[no]||{y:[false,false,false]},n0=yildizlar(),al=vardi?[true,...E.gorev.map(g=>M.gorevTamam(o,g))]:[false,false,false],ilk=vardi&&no>=k.acik;
 if(vardi){k.et[no]={y:al.map((v,i)=>v||e.y[i])};if(ilk)k.acik=no+1}kaydet();
 const n1=yildizlar(),ar=ARAC_GEREK.findIndex(x=>x>n0&&x<=n1),sonE=no===SON,v=k.et[no]?.y||e.y;if(!vardi)ses('kaybet');
 const baslik=!vardi?(o.neden==='yakit'?'Benzin bitti':'Araba pes etti'):sonE&&ilk?'Bütün yollar senin!':al.every(Boolean)?'Üç yıldız!':'Vardın!';
 y.innerHTML='<h2>'+baslik+'</h2>'+(vardi?'<div class="iri-yildiz">'+v.map((a,i)=>'<i class="'+(al[i]?'var':a?'once':'')+'" style="--i:'+i+'">'+IK+'</i>').join('')+'</div>':'<p class="alt-yazi">'+E.ad+' yolunda '+say(L.uz-o.z)+' m kaldı</p><span class="yol-cubuk"><i style="width:'+Math.round(o.z/L.uz*100)+'%"></i></span>')+'<ul class="gorev-liste"><li class="'+(v[0]?'ok':'')+'">Yolu bitir</li>'+E.gorev.map((g,i)=>'<li class="'+(v[i+1]?'ok':'')+'">'+M.gorevSoz(g)+(vardi&&!v[i+1]&&g[1]?' <b>'+M.gorevSay(o,g)+' oldu</b>':'')+'</li>').join('')+'</ul>'+(ar>0?'<p class="odul">Yeni araba: '+C.OYUNCU[ar].ad+'</p>':'')+(!vardi?'<button class="dugme sari iri" data-is="tekrar">Tekrar dene</button>':sonE?'<button class="dugme sari iri" data-is="gun">Günün yolu</button>':'<button class="dugme sari iri" data-is="sonraki">Sonraki yol</button>')+'<div class="ikili">'+(vardi?'<button class="dugme koyu" data-is="tekrar">Tekrar sür</button>':'<button class="dugme koyu" data-is="menu">Menü</button>')+'<button class="dugme koyu" data-is="harita">Yollar</button></div>';
 kuzgoSonuc(!vardi?(o.neden==='yakit'?'yakit':'kotu'):al.every(Boolean)?'tam':'iyi',!vardi);
}
function kuzgoSonuc(ad,kotu){if(!window.Kuzgo)return;window.Kuzgo.bildirSus();const d=document.createElement('div');d.className='kuzgo-sonuc';$('bitis').querySelector('h2').after(d);window.Kuzgo.kur(d,{boy:96}).soyle(SOZ[ad],{hal:kotu?'uzgun':'guler'})}
function sayac(el,hedef){const t0=performance.now();(function f(a){const p=Math.min(1,Math.max(0,(a-t0)/900));el.textContent=say(hedef*(1-(1-p)**3));if(p<1&&el.isConnected)requestAnimationFrame(f)})(t0)}
async function paylas(b){const m='Şerit Kaçışı, günün yolu: '+say(k.gun.puan)+' puan. Sen kaç yaparsın?',u='https://kuzgungames.com.tr/serit-kacisi/';try{if(navigator.share){await navigator.share({text:m,url:u});return}await navigator.clipboard.writeText(m+' '+u);b.textContent='Kopyalandı'}catch{}}
$('bitis').addEventListener('click',e=>{const b=e.target.closest('[data-is]');if(!b)return;ses('dokun');const i=b.dataset.is;if(i==='tekrar')basla(gun?'gun':no);else if(i==='sonraki')basla(no+1);else if(i==='harita')harita();else if(i==='gun')basla('gun');else if(i==='menu')menu();else if(i==='paylas')paylas(b)});

/* ---- durdurma ---- */
let onceki='';
function durdur(){if(evre==='dur'||$('saha').hidden)return;onceki=evre;evre='dur';motor(false);$('perde').hidden=false;window.KuzgunMusic?.setActive(false,false);$('devam').focus()}
function surdur(){if($('perde').hidden)return;$('perde').hidden=true;evre=onceki;son=performance.now();window.KuzgunMusic?.setActive(true,false)}
$('devam').onclick=()=>{ses('dokun');surdur()};$('bastan').onclick=()=>{ses('dokun');$('perde').hidden=true;basla(gun?'gun':no)};$('cik').onclick=()=>{ses('dokun');$('perde').hidden=true;gun?menu():harita()};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!$('saha').hidden)durdur();donuyor=false;motor(false)}else calistir()});

/* ---- girdi: yarim ekrana dokun ya da kaydir ---- */
const S=$('saha'),dok=new Map();
const uygula=(id,y)=>{const d=dok.get(id);if(!d||d.bitti)return;d.bitti=true;clearTimeout(d.z);git(y)};
S.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button>0)return;e.preventDefault();const id=e.pointerId,y=e.clientX<W/2?-1:1;dok.set(id,{x:e.clientX,y:e.clientY,yon:y,bitti:false,z:setTimeout(()=>uygula(id,y),65)})});
S.addEventListener('pointermove',e=>{const d=dok.get(e.pointerId);if(!d)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;if(!d.bitti&&Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy))uygula(e.pointerId,Math.sign(dx));else if(!d.bitti&&dy<-26){d.bitti=true;clearTimeout(d.z);turboBas()}else if(d.bitti&&!d.ters&&Math.abs(dx)>30&&Math.sign(dx)!==d.yon&&Math.abs(dx)>Math.abs(dy)){d.ters=true;git(Math.sign(dx));git(Math.sign(dx))}});
for(const a of ['pointerup','pointercancel'])addEventListener(a,e=>{const d=dok.get(e.pointerId);if(!d)return;if(a==='pointerup')uygula(e.pointerId,d.yon);clearTimeout(d.z);dok.delete(e.pointerId)});
S.addEventListener('touchstart',e=>{if(!e.target.closest('button'))e.preventDefault()},{passive:false});S.addEventListener('contextmenu',e=>e.preventDefault());
$('turbo').addEventListener('pointerdown',e=>{e.preventDefault();turboBas()});$('turbo').addEventListener('click',e=>{if(e.detail===0)turboBas()});
addEventListener('keydown',e=>{if($('saha').hidden)return;if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();$('perde').hidden?durdur():surdur();return}if(!$('perde').hidden)return;const y={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1}[e.code];if(y){e.preventDefault();if(!e.repeat)git(y)}else if(['Space','ArrowUp','KeyW'].includes(e.code)){if(e.target.closest?.('button'))e.target.blur();e.preventDefault();if(!e.repeat)turboBas()}});
$('geri').onclick=e=>{const g=document.body.dataset.gorunum;if(g==='menu')return;e.preventDefault();ses('dokun');g==='saha'?durdur():menu()};
$('basla').onclick=()=>{ses('dokun');k.acik>SON?harita():basla(k.acik)};$('gunluk').onclick=()=>{ses('dokun');basla('gun')};$('yollarAc').onclick=()=>{ses('dokun');harita()};$('fav').onclick=()=>{favori(true);ses('dokun')};
try{document.fonts?.load("22px 'Paytone One'",'AaĞğİıŞş')?.then(()=>C.temizle())}catch{}
boyut();menu();
window.__serit={get o(){return o},get L(){return L},get evre(){return evre},get kz(){return kz},git,turboBas,k};

// Optional analytics uses the actual game state; no game rules or stored records changed.
window.HrafelGameSession?.watch(()=>({phase:(document.body.dataset.gorunum==='bitis'?'result':document.body.dataset.gorunum==='saha'?(evre==='dur'?'pause':'play'):'menu'),mode:gun?'daily':'level',active:evre==='kos',stage:Number.isInteger(no)?no+1:1,turnBased:false}));
})();
