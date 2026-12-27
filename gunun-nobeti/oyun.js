'use strict';
(()=>{
const M=window.NobetMotor,C=window.NobetCizim,S=window.NobetSoz,$=id=>document.getElementById(id),ses=ad=>window.Ses?.cal(ad),say=n=>n.toLocaleString('tr-TR');
const KAYIT='kuzgun-nobet-v2',ESKI='hrafel-gunun-nobeti-v1',PORTAL='kuzgun-portal-preferences-v1',az=matchMedia('(prefers-reduced-motion:reduce)').matches;
const oku=(a,y)=>{try{return JSON.parse(localStorage.getItem(a))??y}catch{return y}},yaz=(a,v)=>{try{localStorage.setItem(a,JSON.stringify(v))}catch{}};
const k=Object.assign({gun:{},yildiz:[],ogrendi:false,enIyi:0},oku(KAYIT,{}));if(!k.gun||typeof k.gun!=='object')k.gun={};if(!Array.isArray(k.yildiz))k.yildiz=[];const kaydet=()=>yaz(KAYIT,k);
const bugun=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const RUTBE=[[0,'Stajyer'],[4,'Bekçi'],[10,'Gece bekçisi'],[18,'Kıdemli bekçi'],[28,'Vardiya amiri'],[40,'Güvenlik şefi']];
const eski=oku(ESKI,{})||{},gunVar=g=>!!k.gun[g]||!!eski[g];
function seri(){let g=bugun(),n=0;if(!gunVar(g))g=M.gun(g,-1);while(gunVar(g)&&n<999){n++;g=M.gun(g,-1)}return n}
const puanRutbe=()=>k.yildiz.reduce((a,b)=>a+(b||0),0)+Object.values(k.gun).filter(x=>x.dogru>=x.adet-1).length;
const rutbe=p=>RUTBE.reduce((a,r,i)=>p>=r[0]?i:a,0);
const kacis=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const sec=a=>window.Kuzgo?window.Kuzgo.sec(a):a[Math.floor(Math.random()*a.length)];
// Daire adina gelen ekler sayinin okunusuna gore duzeltilir: A-12'ye, A-9'a
const SON={1:['de','e','in'],2:['de','ye','nin'],3:['te','e','ün'],4:['te','e','ün'],5:['te','e','in'],6:['da','ya','nın'],7:['de','ye','nin'],8:['de','e','in'],9:['da','a','un']},ON={10:['da','a','un'],20:['de','ye','nin'],30:['da','a','un'],40:['ta','a','ın']};
function ekle(s,z){const n=+z.fis.daire.split('-')[1],e=n%10?SON[n%10]:ON[n]||ON[10],d=z.fis.daire;return s.replace(/%d’(de|ye|nin)/g,(_,x)=>d+'’'+e[x==='de'?0:x==='ye'?1:2]).replace(/%d/g,d).replace(/%a/g,z.kimlik.ad)}

let N=null,mod='',no=0,i=0,evre='menu',kalan=0,puan=0,ihtar=0,soru=0,secili='',sonuclar=[],son=0,calisir=false,oyunNo=0,sonTik=99,kuzgoSordu=false;
const z=()=>N.ziyaretci[i];

/* ---- gorunum ---- */
function gorun(a){for(const x of ['menu','meslek','saha','bitis'])$(x).hidden=x!==a;document.body.dataset.gorunum=a;window.KuzgunMusic?.setActive(a==='saha',a!=='saha');$('geri').setAttribute('aria-label',a==='menu'?'Oyunlara dön':a==='saha'?'Nöbeti durdur':'Menüye dön');$('durum').hidden=a!=='saha';$('sure').hidden=a!=='saha';$('gizlilikYer').hidden=a!=='menu';scrollTo(0,0)}
function pencere(ic,sonra){const p=$('pencere');p.innerHTML=ic;$('perde').hidden=false;p.querySelectorAll('[data-is]').forEach(b=>b.onclick=()=>{ses('dokun');sonra(b.dataset.is)});p.querySelector('.dugme')?.focus({preventScroll:true})}
const kapat=()=>{$('perde').hidden=true};
function menu(){
 oyunNo++;evre='menu';calisir=false;kapat();gorun('menu');const g=bugun(),d=k.gun[g],p=puanRutbe(),r=rutbe(p),ust=RUTBE[r+1],m=Math.min(k.yildiz.length,11),dt=new Date(g+'T12:00:00Z');
 $('gunlukAlt').textContent=d?'Bugün '+say(d.puan)+' puan, '+d.dogru+' / '+d.adet+' doğru':eski[g]?'Bugün yeni nöbet var':M.tarihSoz(g).replace(/ \d{4}$/,'')+' '+['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'][dt.getUTCDay()]+', 8 ziyaretçi';$('gunluk').querySelector('b').textContent=d?'Serbest nöbet':'Günün nöbeti';$('gunluk').className='dugme iri '+(d?'koyu':'sari');
 $('meslekAc').className='dugme '+(d?'sari':'koyu')+' iki';$('meslekAlt').textContent=k.yildiz.length>11?'12 nöbet de tamam':(m+1)+'. nöbet: '+M.NOBET[m].ad;
 $('rutbe').innerHTML='<span class="arma a'+r+'" aria-hidden="true">'+'<i></i>'.repeat(Math.min(r,5))+'</span><span><b>'+RUTBE[r][1]+'</b><small>'+(ust?(ust[0]-p)+' yıldız sonra '+ust[1]:'En yüksek rütbe')+'</small></span><span class="seri"><b>'+seri()+'</b><small>gün üst üste</small></span>';
 const y=M.gunluk(g).ziyaretci;$('vitrin').innerHTML=[0,1,2].map(q=>'<i>'+C.yuz(y[q].yuz)+'</i>').join('');favori();
}
function meslekAc(){gorun('meslek');$('nobetler').replaceChildren(...M.NOBET.map((n,q)=>{const b=document.createElement('button'),kilit=q>k.yildiz.length,y=k.yildiz[q];b.type='button';b.className='nobet'+(q===k.yildiz.length?' sira':'');b.disabled=kilit;b.innerHTML='<b>'+(q+1)+'</b><span>'+n.ad+'<small>'+(kilit?'Kapalı':n.adet+' ziyaretçi, '+n.tur.length+' kural')+'</small></span><em aria-label="'+(y||0)+' yıldız">'+[1,2,3].map(v=>'<i class="'+(v<=y?'var':'')+'">★</i>').join('')+'</em>';b.onclick=()=>{ses('dokun');baslat('meslek',q)};return b}));$('nobetler').querySelector('.sira')?.scrollIntoView({block:'center'})}
function favori(cevir){const p=oku(PORTAL,{});let f=Array.isArray(p.favorites)?p.favorites:[],v=f.includes('nobet');if(cevir){p.favorites=v?f.filter(x=>x!=='nobet'):[...f,'nobet'];if(!Array.isArray(p.recent))p.recent=[];yaz(PORTAL,p);v=!v}$('fav').textContent=v?'Favorilerinde':'Favorilere ekle';$('fav').setAttribute('aria-pressed',String(v))}

/* ---- nobet ---- */
function baslat(m,q){window.HrafelGameSession?.restart();
 oyunNo++;mod=m;no=q||0;const g=bugun();N=m==='gun'?M.gunluk(g):m==='meslek'?M.meslek(no,(Math.random()*4294967296)>>>0,g):M.kur({tohum:(Math.random()*4294967296)>>>0,tarih:g,tur:serbestTur(),adet:8,sn:20});
 i=0;puan=0;ihtar=0;soru=3;sonuclar=[];kalan=N.sure;secili='';sonTik=99;evre='brifing';
 const p=oku(PORTAL,{});p.recent=['nobet',...(Array.isArray(p.recent)?p.recent:[]).filter(x=>x!=='nobet')].slice(0,8);if(!Array.isArray(p.favorites))p.favorites=[];yaz(PORTAL,p);
 gorun('saha');$('sahne').className='sahne';$('kisi').innerHTML='';$('arabaYer').innerHTML='';balon('');belgeler(null);talimat();hud();alt();
 const ad=m==='gun'?'Günün nöbeti':m==='meslek'?(no+1)+'. nöbet: '+M.NOBET[no].ad:'Serbest nöbet',bu=oyunNo;
 pencere('<h2>'+ad+'</h2><p>'+N.adet+' kişi gelecek. Bu gecenin talimatı:</p>'+kurallar(false)+'<div class="kz-satir"><img src="/portal/oyun/kuzgo-bas.webp" width="176" height="192" alt="Kuzgo"><p>Telsizdeyim. '+N.adet+' kişiden '+(N.yanlis===1?'birinde':'ikisinde')+' yanılırım, hangisi olduğunu söylemem.</p></div><button class="dugme sari iri" data-is="basla">Nöbeti başlat</button>',()=>{if(bu!==oyunNo)return;kapat();ses('gece');calistir();gelis()});
}
const serbestTur=()=>{const t=M.SIRA.slice(),c=[];while(c.length<6)c.push(t.splice(Math.floor(Math.random()*t.length),1)[0]);return M.SIRA.filter(x=>c.includes(x))};
function kurallar(tam){const l=N.tur.filter(t=>t!=='kapali').map(t=>'<li>'+M.TUR[t].kural+(t==='kart'?' <b>'+N.kayip.join(', ')+'</b>':'')+'</li>');if(N.kapali&&(tam||i>=N.kapaliDan&&evre!=='brifing'))l.push('<li class="yeni"><b>'+N.kapali+'</b> '+M.TUR.kapali.kural+'</li>');return '<ul class="kurallar">'+l.join('')+'</ul>'}
function talimat(){const a=N.tur.filter(t=>t!=='kapali'&&t!=='kart').map(t=>M.TUR[t].kisa).join(', '),e=[];if(N.kayip.length)e.push('<b>Kayıp: '+N.kayip.join(' ')+'</b>');if(N.kapali&&i>=N.kapaliDan)e.push('<b class="kirmizi">'+N.kapali+' blok kapalı</b>');$('talimat').innerHTML='<span>Bak: '+a+'</span>'+e.join('')}
function hud(){$('sayac').innerHTML=N.ziyaretci.map((_,q)=>{const s=sonuclar[q];return '<i class="'+(s?s.dogru?'d':'y':q===i?'simdi':'')+'"></i>'}).join('');$('puan').textContent=say(puan);$('ihtarlar').innerHTML=[0,1,2].map(q=>'<i class="'+(q<ihtar?'var':'')+'"></i>').join('');$('ihtarlar').setAttribute('aria-label',ihtar+' ihtar, üçte nöbet biter')}
function balon(s,kuzgo){const b=$('balon');b.innerHTML=s?(kuzgo?'<img src="/portal/oyun/kuzgo-bas.webp" width="176" height="192" alt="Kuzgo">':'')+'<span>'+kacis(s)+'</span>':'';b.className='balon'+(kuzgo?' kuzgo':'');if(s){void b.offsetWidth;b.classList.add('yeni')}}
const alan=(a,ic,ek='')=>'<button type="button" class="alan '+ek+'" data-alan="'+a+'">'+ic+'</button>';
function belgeler(v){
 $('masa').classList.toggle('bos',!v);if(!v){$('kimlik').innerHTML=$('fis').innerHTML='';$('defter').innerHTML='';return}
 $('kimlik').innerHTML='<h3>Kimlik</h3><div class="ic">'+alan('foto',C.yuz(v.kimlik.yuz,{govde:false,foto:true}),'foto')+'<div>'+alan('kad','<small>Ad</small>'+v.kimlik.ad)+alan('gecer','<small>Son günü</small>'+M.tarihYaz(v.kimlik.gecer))+'</div></div>';
 $('fis').innerHTML='<h3>Giriş fişi</h3>'+alan('fad','<small>Ad</small>'+v.fis.ad)+'<div class="cift">'+alan('daire','<small>Daire</small>'+v.fis.daire)+alan('is','<small>Geliş</small>'+S.is[v.is])+'</div><div class="cift">'+alan('kart','<small>Kart no</small>'+v.fis.kart)+(v.fis.plaka?alan('fplaka','<small>Plaka</small>'+v.fis.plaka):'')+'</div>';
 $('defter').innerHTML='<h3>Defter <span>'+M.tarihYaz(N.tarih)+'</span></h3>'+v.defter.map((d,q)=>'<div class="satir">'+alan('d'+q+'ad',d.ad)+alan('d'+q+'daire',d.daire)+alan('d'+q+'saat',M.saatYaz(d.saat[0])+'–'+M.saatYaz(d.saat[1]))+'</div>').join('');
}
function alt(){
 const a=$('alt');
 if(evre==='neden')a.innerHTML='<p class="neden">Yanlış olan yere dokun</p><button class="dugme koyu" data-is="vazgec">Vazgeç</button>';
 else if(evre==='sonuc')a.innerHTML='<button class="dugme sari genis" data-is="devam">'+(ihtar>=3||i+1>=N.adet?'Raporu gör':'Sıradaki')+'</button>';
 else{const kapali=evre!=='incele';a.innerHTML='<button class="dugme kirmizi" data-is="ret"'+(kapali?' disabled':'')+'>Geri çevir'+(secili?'<small>'+alanAd(secili)+'</small>':'')+'</button><button class="sor" data-is="sor" aria-label="Kuzgo\'ya sor, '+soru+' hak"'+(kapali||!soru||kuzgoSordu?' disabled':'')+'><img src="/portal/oyun/kuzgo-bas.webp" width="176" height="192" alt=""><b>'+soru+'</b></button><button class="dugme yesil" data-is="gec"'+(kapali?' disabled':'')+'>İçeri al</button>'}
}
const alanAd=a=>/ad$/.test(a)?'Ad':/saat$/.test(a)?'Saat':/daire$/.test(a)?'Daire':{gecer:'Tarih',foto:'Fotoğraf',yuz:'Fotoğraf',plaka:'Plaka',fplaka:'Plaka',kart:'Kart no',is:'Geliş'}[a]||'';
$('alt').addEventListener('click',e=>{const b=e.target.closest('[data-is]');if(!b||b.disabled)return;const q=b.dataset.is;if(q==='gec')karar(true);else if(q==='ret'){if(secili)karar(false);else{ses('dokun');evre='neden';$('saha').classList.add('neden-mod');alt()}}else if(q==='vazgec'){ses('dokun');evre='incele';$('saha').classList.remove('neden-mod');alt()}else if(q==='sor')sor();else if(q==='devam'){ses('dokun');ileri()}});
$('saha').addEventListener('click',e=>{const b=e.target.closest('[data-alan]');if(!b||b.disabled)return;const a=b.dataset.alan;if(evre==='neden'){secili=a;karar(false);return}if(evre!=='incele')return;ses('isaret');secili=secili===a?'':a;for(const x of document.querySelectorAll('[data-alan]'))x.classList.toggle('isaretli',x.dataset.alan===secili);alt()});

const bekle=ms=>new Promise(r=>setTimeout(r,az?Math.min(ms,250):ms));
async function gelis(){
 const bu=oyunNo;
 if(N.kapali&&i===N.kapaliDan){evre='telefon';alt();$('saha').classList.add('calar');ses('telefon');await bekle(1100);if(bu!==oyunNo)return;$('saha').classList.remove('calar');talimat();
  pencere('<h2>Telefon</h2><p class="telefon-soz">“Alo, kapı mı? <b>'+N.kapali+' blok</b> bu gece kapalı. Oraya yalnız görevli girsin, misafir ve kurye almayın.”</p><button class="dugme sari" data-is="t">Anlaşıldı</button>',()=>{if(bu!==oyunNo)return;ses('ahize');kapat();gelis2()});return}
 gelis2();
}
async function gelis2(){
 const bu=oyunNo,v=z();evre='gelis';secili='';kuzgoSordu=false;hud();talimat();alt();belgeler(null);balon('');$('panel').hidden=true;$('saat').textContent=M.saatYaz(v.saat);
 $('kisi').innerHTML=C.yuz(v.yuz);$('arabaYer').innerHTML=v.plaka?alan('plaka',C.araba((v.yuz.giysi+2)%6,v.plaka),'araba'):'';$('sahne').className='sahne gelir'+(v.plaka?' arabali':'');ses(v.plaka?'araba':'adim');
 await bekle(620);if(bu!==oyunNo)return;$('sahne').classList.remove('gelir');balon(ekle(sec(S[v.is]),v));ses('kagit');belgeler(v);$('masa').classList.remove('gelir');void $('masa').offsetWidth;$('masa').classList.add('gelir');
 if(!k.ogrendi&&i===0){k.ogrendi=true;kaydet();pencere('<h2>Nasıl bakılır?</h2><ol class="adimlar"><li><b>Kimlik, fiş ve defter</b> aynı şeyi söylemeli.</li><li>Yanlış bir yer görürsen <b>ona dokun</b>, sonra <b>Geri çevir</b>.</li><li>Her şey uyuyorsa <b>İçeri al</b>.</li></ol><p>Üç yanlış karar nöbeti bitirir.</p><button class="dugme sari" data-is="t">Anladım</button>',()=>{if(bu!==oyunNo)return;kapat();evre='incele';alt()});return}
 evre='incele';alt();
}
function sor(){if(evre!=='incele'||!soru||kuzgoSordu)return;soru--;kuzgoSordu=true;kalan=Math.max(5,kalan-4);ses('telsiz');setTimeout(()=>ses('gakMerak'),420);const v=z(),t=v.kuzgo.tur;balon(sec(S.kuzgo[t||'temiz']),true);alt()}
function neden(v){const h=v.defter[v.hedef],t=v.kusur;return {
 defter:'Defterde '+v.fis.ad+' yok. Benzer ada aldanma.',ad:'Kimlikte '+v.kimlik.ad+', fişte '+v.fis.ad+' yazıyor.',sure:'Kimliğin süresi '+M.tarihSoz(v.kimlik.gecer)+' günü dolmuş.',daire:'Fişte '+v.fis.daire+', defterde '+(h&&h.daire)+' yazıyor.',foto:'Kimlikteki kişi başkası.',
 saat:'Saat '+M.saatYaz(v.saat)+'. Defterdeki aralık '+(h?M.saatYaz(h.saat[0])+'–'+M.saatYaz(h.saat[1]):'')+'.',plaka:'Arabada '+v.plaka+', fişte '+v.fis.plaka+' yazıyor.',kart:v.fis.kart+' kayıp kartlar listesinde.',kapali:(N.kapali||'')+' blok kapalı, '+S.is[v.is].toLocaleLowerCase('tr')+' giremez.'}[t]||''}
function karar(kabul){
 if(evre!=='incele'&&evre!=='neden')return;const v=z(),r=M.karar(v,kabul,secili,Math.max(0,Math.min(1,kalan/(N.sn*(N.adet-i))))),bu=oyunNo;$('saha').classList.remove('neden-mod');evre='karar';
 puan+=r.puan;if(!r.dogru)ihtar++;sonuclar[i]={dogru:r.dogru,yer:r.yer,kabul,puan:r.puan,neden:r.dogru&&!v.kusur?'Her şey uyuyordu.':v.kusur?neden(v):'Belgelerin hepsi doğruydu.'};
 ses('kase');const d=$('damga');d.className='damga '+(kabul?'gecti':'ret');d.textContent=kabul?'GEÇER':'GEÇMEZ';d.hidden=false;alt();hud();
 if(v.kusur&&(!r.dogru||!r.yer))for(const x of document.querySelectorAll('[data-alan]'))if(M.dogruAlan(v,x.dataset.alan)&&(v.kusur!=='defter'||!/^d/.test(x.dataset.alan)))x.classList.add('hata');
 setTimeout(()=>{if(bu!==oyunNo)return;$('sahne').classList.add(kabul?'girer':'gider');if(kabul)ses('bariyer');balon(sec(kabul?S.gecti:S.dondu));if(r.dogru)ucan('+'+r.puan)},260);
 if(r.dogru&&(kabul||r.yer)){setTimeout(()=>bu===oyunNo&&ileri(),az?700:1250);return}
 setTimeout(()=>{if(bu!==oyunNo)return;evre='sonuc';const p=$('panel');p.className='panel '+(r.dogru?'yarim':'yanlis');p.innerHTML=r.dogru?'<h3>Doğru karar, sebep başka</h3><p>'+kacis(neden(v))+'</p>':'<h3>İhtar '+ihtar+' / 3</h3><p>'+kacis(v.kusur?neden(v)+' ':'Belgelerin hepsi doğruydu. ')+kacis(ekle(sec(v.kusur?S.aradi:S.bekledi),v))+'</p>';p.hidden=false;if(!r.dogru)ses('ihtar');alt();$('alt').querySelector('button').focus({preventScroll:true})},620);
}
function ucan(s){const u=document.createElement('i');u.className='ucan';u.textContent=s;$('sahne').append(u);setTimeout(()=>u.remove(),1100)}
function ileri(){$('damga').hidden=true;$('panel').hidden=true;if(ihtar>=3)return bitir('ihtar');if(i+1>=N.adet)return bitir('tamam');i++;gelis()}
function calistir(){if(calisir)return;calisir=true;son=performance.now();requestAnimationFrame(function f(t){if(!calisir)return;const dt=Math.min(.2,Math.max(0,(t-son)/1000));son=t;if((evre==='incele'||evre==='neden')&&$('perde').hidden){kalan-=dt;const q=Math.ceil(kalan);if(q<=10&&q<sonTik&&q>0){sonTik=q;ses('tik')}if(kalan<=0){kalan=0;sureYaz();return bitir('sure')}}sureYaz();requestAnimationFrame(f)})}
function sureYaz(){const o=Math.max(0,kalan/N.sure);$('sureCubuk').style.transform='scaleX('+o+')';$('sure').classList.toggle('az',kalan<=10)}

/* ---- sonuc ---- */
function bitir(sebep){
 calisir=false;evre='bitti';oyunNo++;kapat();$('saha').classList.remove('neden-mod');const dogru=sonuclar.filter(s=>s&&s.dogru).length,g=N.tarih,tam=dogru===N.adet,y=mod==='meslek'?(sebep==='tamam'?M.yildiz(dogru,N.adet,ihtar):0):0,r0=rutbe(puanRutbe());let not='';
 if(sebep==='tamam')puan+=ihtar?0:100;
 if(mod==='gun'){if(!k.gun[g]){k.gun[g]={puan,dogru,adet:N.adet,iz:sonuclar.map(s=>s.dogru?1:0)};not=seri()>1?seri()+' gündür nöbettesin':''}else not='İlk sonucun geçerli: '+say(k.gun[g].puan)+' puan'}
 else if(mod==='meslek'){if(y)k.yildiz[no]=Math.max(k.yildiz[no]||0,y);not=y?'':'Yıldız için '+Math.ceil(N.adet*.6)+' doğru gerek'}
 if(puan>k.enIyi)k.enIyi=puan;kaydet();const r1=rutbe(puanRutbe());if(r1>r0)not='Yeni rütben: '+RUTBE[r1][1];
 gorun('bitis');const h=sebep==='ihtar'?'Üç ihtar oldu':sebep==='sure'?'Sabah oldu':tam?'Kusursuz nöbet!':dogru>=N.adet*.75?'İyi nöbetti':'Nöbet bitti',devam=mod==='meslek'&&y&&no<11;
 $('bitis').innerHTML='<h2>'+h+'</h2><div id="kuzgoYer"></div><p class="puan">'+say(puan)+'<small>puan</small></p>'+(mod==='meslek'?'<p class="yildizlar" aria-label="'+y+' yıldız">'+[1,2,3].map(v=>'<i class="'+(v<=y?'var':'')+'" style="--i:'+v+'">★</i>').join('')+'</p>':'')+(not?'<p class="odul">'+not+'</p>':'')+'<div class="gelenler" role="list">'+N.ziyaretci.map((v,q)=>{const s=sonuclar[q];return '<button type="button" role="listitem" data-q="'+q+'" class="'+(s?s.dogru?'d':'y':'bos')+'" aria-label="'+(q+1)+'. ziyaretçi, '+(s?s.dogru?'doğru':'yanlış':'bakılmadı')+'">'+C.yuz(v.yuz,{govde:false,foto:true})+'</button>'}).join('')+'</div><p class="aciklama" id="aciklama">'+dogru+' / '+N.adet+' doğru. Ne olduğunu görmek için yüze dokun.</p><button class="dugme sari iri" data-is="'+(devam?'sonraki':'tekrar')+'">'+(devam?'Sonraki nöbet':mod==='gun'?'Serbest nöbet':'Tekrar oyna')+'</button><div class="ikili">'+(mod==='gun'?'<button class="dugme koyu" data-is="paylas">Paylaş</button>':devam?'<button class="dugme koyu" data-is="ayni">Tekrar oyna</button>':'<button class="dugme koyu" data-is="meslek">Meslek yolu</button>')+'<button class="dugme koyu" data-is="menu">Menü</button></div><a class="kulube" href="https://hrafel.com/#kulube"><b>Kulübe</b><span>Bu işin büyük oyunu geliyor. Gece gündüz, aynı kapı.</span></a>';
 const l=sebep==='ihtar'?'ihtar':tam?'kusursuz':dogru>=N.adet*.75?'iyi':dogru>=N.adet*.5?'orta':'kotu';window.Kuzgo?.kur($('kuzgoYer'),{boy:96}).soyle(S.kuzgoSon[l],{hal:tam?'uzgun':'guler'});ses(dogru>=N.adet*.6&&sebep!=='ihtar'?'kazan':'kaybet');
}
$('bitis').addEventListener('click',e=>{const f=e.target.closest('[data-q]');if(f){const v=N.ziyaretci[f.dataset.q],s=sonuclar[f.dataset.q];ses('dokun');for(const x of $('bitis').querySelectorAll('[data-q]'))x.classList.toggle('acik',x===f);$('aciklama').textContent=v.kimlik.ad+': '+(s?s.neden+(s.dogru?' +'+s.puan:''):'Sırası gelmedi.');return}
 const b=e.target.closest('[data-is]');if(!b)return;ses('dokun');const q=b.dataset.is;if(q==='sonraki')baslat('meslek',no+1);else if(q==='tekrar')baslat(mod==='gun'?'serbest':mod,no);else if(q==='ayni')baslat('meslek',no);else if(q==='meslek')meslekAc();else if(q==='menu')menu();else if(q==='paylas')paylas(b)});
async function paylas(b){const d=k.gun[N.tarih],m='Günün Nöbeti, '+M.tarihSoz(N.tarih)+': '+d.dogru+' / '+d.adet+' doğru, '+say(d.puan)+' puan\n'+(d.iz||[]).map(x=>x?'🟩':'🟥').join(''),u='https://kuzgungames.com.tr/gunun-nobeti/';try{if(navigator.share){await navigator.share({text:m,url:u});return}await navigator.clipboard.writeText(m+'\n'+u);b.textContent='Kopyalandı'}catch{}}

/* ---- dugmeler ---- */
function mola(){if($('saha').hidden||!$('perde').hidden||evre==='bitti')return;pencere('<h2>Çay molası</h2><button class="dugme sari iri" data-is="devam">Devam et</button><button class="dugme" data-is="kural">Talimata bak</button><button class="dugme" data-is="cik">Nöbeti bırak</button>',q=>{if(q==='devam')kapat();else if(q==='kural')kuralGoster();else menu()})}
function kuralGoster(){pencere('<h2>Bu gecenin talimatı</h2>'+kurallar(false)+'<button class="dugme sari" data-is="t">Tamam</button>',kapat)}
$('talimat').onclick=()=>{if(evre==='incele'||evre==='neden'){ses('dokun');kuralGoster()}};
$('geri').onclick=e=>{const a=document.body.dataset.gorunum;if(a==='menu')return;e.preventDefault();ses('dokun');a==='saha'?mola():menu()};
$('gunluk').onclick=()=>{ses('dokun');baslat(k.gun[bugun()]?'serbest':'gun')};$('meslekAc').onclick=()=>{ses('dokun');meslekAc()};$('fav').onclick=()=>{favori(true);ses('dokun')};
$('nasil').onclick=()=>{ses('dokun');pencere('<h2>Nasıl oynanır?</h2><ol class="adimlar"><li>Ziyaretçi kimliğini ve giriş fişini uzatır. Defterdeki kaydıyla karşılaştır.</li><li>Yanlış bir yer görürsen ona dokun, sonra <b>Geri çevir</b>. Doğru yeri gösterirsen daha çok puan alırsın.</li><li>Her şey uyuyorsa <b>İçeri al</b>. Üç yanlış karar nöbeti bitirir.</li><li>Kuzgo telsizde. Üç kez sorabilirsin ama bazen yanılır.</li></ol><button class="dugme sari" data-is="t">Tamam</button>',kapat)};
addEventListener('keydown',e=>{if($('saha').hidden||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key==='Escape'){e.preventDefault();$('perde').hidden?mola():0;return}if(!$('perde').hidden)return;const q={1:'ret',2:'sor',3:'gec'}[e.key];if(q&&evre==='incele'){e.preventDefault();$('alt').querySelector('[data-is='+q+']')?.click()}else if(e.key==='Enter'&&evre==='sonuc'&&e.target===document.body){e.preventDefault();ileri()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&evre==='incele')mola()});
// Eski hrafel.com baglantilari
const ESKI_ADRES=new Set(['#vizyon','#kulube','#arsiv','#gunluk','#kuzgo','#basin','#sss','#iletisim','#studyo','#kuzgo-not','#yayin']);const yonlen=()=>{if(ESKI_ADRES.has(location.hash))location.replace('https://hrafel.com/'+location.hash)};yonlen();addEventListener('hashchange',yonlen);
menu();if(location.hash==='#gizlilik')$('gizlilik').scrollIntoView();
window.__nobet={get N(){return N},get i(){return i},get evre(){return evre},get kalan(){return kalan},set kalan(v){kalan=v}};

// Optional analytics uses the actual game state; no game rules or stored records changed.
window.HrafelGameSession?.watch(()=>({phase:(document.body.dataset.gorunum==='bitis'?'result':document.body.dataset.gorunum==='saha'?(!$('perde').hidden?'pause':'play'):'menu'),mode:mod==='gun'?'daily':mod==='meslek'?'career':'standard',active:['incele','neden','sonuc'].includes(evre)&&$('perde').hidden,stage:i+1,turnBased:true}));
})();
