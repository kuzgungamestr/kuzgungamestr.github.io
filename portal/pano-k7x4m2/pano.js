'use strict';
/* Durumlar bu dosyada degil, bes kucuk dosyada durur. Herkes yalniz kendi dosyasini yazar:
   portal/claude-oyunlar.json ve portal/gorevler.json (Claude); portal/dot-oyunlar.json, portal/dot-simdi.json ve portal/dot-gorev-durumu.json (Dot).
   Bozuk ya da yarim dosya panoyu bosaltmaz: okunabilen satirlar alinir, kalani son saglam halinde kalir. */
{
const $=i=>document.getElementById(i),e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const G=[['yapim','Yapımda'],['gorev','Dot’un görevleri'],['yeni','Yenilendi'],['sira','Sırada']],AY='Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara'.split(' ');
/* Sabit bilgiler ve hicbir dosya okunamazsa gorunecek ilk hal (26 Aralik 2026) */
const TEMEL={
  'gunun-nobeti':{ad:'Günün Nöbeti',sira:10,kim:'Claude',puan:'4,5',odak:'15%',durum:'yeni'},
  'cati-kuryesi':{ad:'Çatı Kuryesi',sira:20,kim:'Claude',puan:'4',odak:'90%',durum:'yeni'},
  'kutu-yarismasi':{ad:'Kutu Kapışması',sira:30,kim:'Claude',puan:'3,5',durum:'yeni'},
  'serit-kacisi':{ad:'Şerit Kaçışı',sira:40,kim:'Claude',puan:'5',odak:'50%',durum:'yeni'},
  'plaka-oyunu':{ad:'Plaka Kapışması',sira:50,kim:'Claude',puan:'6,5',odak:'85%',durum:'yeni'},
  'refleks-testi':{ad:'Yıldırım Refleks',sira:60,kim:'Claude',puan:'5',odak:'12%',durum:'yeni'},
  'bilgi-yarismasi':{ad:'Bilgi Merdiveni',sira:70,kim:'Claude',puan:'5',odak:'62%',durum:'yeni'},
  'kelime-bulmaca':{ad:'Kelime Rotası',sira:80,kim:'Dot',puan:'5,5',odak:'100%',durum:'yeni'},
  'sehir-dedektifi':{ad:'Şehir Dedektifi',sira:90,kim:'Dot',puan:'6',odak:'90%',durum:'sira'},
  'iki-kisilik-futbol':{ad:'Mahalle Maçı',sira:100,kim:'Dot',puan:'6,5',durum:'sira'},
  'dolmus-oyunu':{ad:'Mahalle Dolmuşu',sira:110,kim:'Dot',puan:'6,5',durum:'sira'},
  'mangala-oyna':{ad:'Mangala',sira:120,kim:'Dot',puan:'6,5',durum:'sira'},
  'okey-oyna':{ad:'Okey',sira:130,kim:'Dot',puan:'6,5',durum:'sira'},
  'fener-ve-poyraz':{ad:'Fener ve Poyraz',sira:140,kim:'Dot',puan:'7',odak:'8%',durum:'sira'},
  'tavla-oyna':{ad:'Klasik Tavla',sira:150,kim:'Dot',puan:'7,5',durum:'sira'}};
const DEPO='kuzgungamestr/kuzgungamestr.github.io';
const DOSYA={claude:'portal/claude-oyunlar.json',dot:'portal/dot-oyunlar.json',simdi:'portal/dot-simdi.json',gorev:'portal/gorevler.json',gdurum:'portal/dot-gorev-durumu.json',nostalji:'portal/dot-facebook-nostalji.json',oncelik:'portal/dot-oncelik.json',sonraki:'portal/dot-sonraki.json',ajan:'portal/ajan-gorevleri.json'},EK=['gorev','gdurum','nostalji','oncelik','sonraki','ajan'];
const YOL=/^[a-z0-9-]{2,40}$/,DURUM=['yeni','yapim','sira'],GD={alindi:'Sırada, Dot gördü',yapiliyor:'Dot yapıyor',bitti:'Bitti',takildim:'Dot takıldı'};
const zam=t=>typeof t==='string'?Date.parse(t)||0:0,ms=a=>zam(a.zaman),metin=x=>typeof x==='string'&&x.length<=300;

/* ---------- okuma: her satir ayri sinanir ---------- */
const satirOyun=(y,o)=>YOL.test(y)&&o&&typeof o==='object'&&!Array.isArray(o)&&DURUM.includes(o.durum);
const sade=o=>Object.fromEntries(Object.entries(o).filter(([k,v])=>['durum','not','tarih','zaman','ad','resim','taslak','odak','puan'].includes(k)?metin(v):k==='onay'||k==='sira'));
const satirAdim=a=>a&&typeof a==='object'&&YOL.test(a.yol)&&metin(a.adim)&&['Claude','Dot'].includes(a.kim)&&ms(a)>0;
const coz=t=>{t=String(t).replace(/^\uFEFF/,'').trim();try{return JSON.parse(t)}catch{}try{return JSON.parse(t.replace(/,(\s*[}\]])/g,'$1'))}catch{}return null};
/* {oyunlar,adimlar,saglam} : bozuk dosyada da okunabilen satirlar gelir */
const oyunOku=t=>{
  const j=coz(t),oyunlar={},adimlar=[];let saglam=!!j&&typeof j==='object'&&!Array.isArray(j);
  if(saglam){
    const o=j.oyunlar&&typeof j.oyunlar==='object'?j.oyunlar:j;
    for(const [y,k] of Object.entries(o))if(y!=='adimlar'){if(satirOyun(y,k))oyunlar[y]=sade(k);else saglam=false}
    if(Array.isArray(j.adimlar))for(const a of j.adimlar){if(satirAdim(a))adimlar.push(a);else saglam=false}
  }else for(const s of String(t).split('\n')){
    const m=s.match(/^\s*(?:"([a-z0-9-]+)"\s*:\s*)?(\{.*\})\s*,?\s*$/),k=m&&coz(m[2]);
    if(k&&m[1]&&satirOyun(m[1],k))oyunlar[m[1]]=sade(k);else if(k&&!m[1]&&satirAdim(k))adimlar.push(k)}
  if(!Object.keys(oyunlar).length)saglam=false;
  return {oyunlar,adimlar,saglam}};
const AJAN_DURUM={sirada:'Sırada',yapimda:'Yapımda',test:'Test ediliyor',takildi:'Engel var',onay:'Onay bekliyor',bitti:'Bitti'};
const satirAjan=k=>k&&typeof k.id==="string"&&typeof k.oyun==="string"&&YOL.test(k.id)&&YOL.test(k.oyun)&&Object.hasOwn(AJAN_DURUM,k.durum)&&zam(k.guncel)>0&&[k.ajan,k.baslik,k.not,k.sonraki].every(x=>metin(x)&&x.trim());
const simdiOku=t=>{const j=coz(t);return j&&YOL.test(j.oyun)&&metin(j.is)&&zam(j.basladi)>0&&['yapimda','bitti','bosta'].includes(j.durum)?j:null};

/* gorevler: Claude'un listesi; gdurum: Dot'un her gorev icin tek satiri. Bozuksa okunan satirlar alinir. */
const satirGorev=k=>k&&typeof k==='object'&&YOL.test(k.id)&&metin(k.baslik)&&metin(k.ozet)&&typeof k.yap==='string';
const gorevOku=t=>{const j=coz(t);let l=j&&Array.isArray(j.gorevler)?j.gorevler:null,saglam=!!l;
  if(!l)l=String(t).split('\n').map(s=>/^\s*\{.*\}\s*,?\s*$/.test(s)?coz(s.trim().replace(/,$/,'')):null);
  const x=l.filter(satirGorev);return {liste:x,saglam:saglam&&x.length===l.length}};
const satirGd=k=>k&&typeof k==='object'&&GD[k.durum];
const gdOku=t=>{const j=coz(t),d={};let saglam=!!j&&typeof j==='object'&&!Array.isArray(j);
  const al=(y,k)=>{if(YOL.test(y)&&satirGd(k))d[y]={durum:k.durum,not:metin(k.not)?k.not:'',zaman:k.zaman};else saglam=false};
  if(saglam)for(const [y,k] of Object.entries(j))al(y,k);
  else for(const s of String(t).split('\n')){const m=s.match(/^\s*"([a-z0-9-]+)"\s*:\s*(\{.*\})\s*,?\s*$/);if(m)al(m[1],coz(m[2]))}
  return {d,saglam}};

/* ---------- eldeki son saglam hal ---------- */
let bilgi={claude:{},dot:{},adimlar:[],simdi:null,gorevler:[],gd:{},yeniOyun:{},nostalji:{},oncelik:{},sonraki:null,ajan:[]},bozuk=[],hal='bekle',ilk=true,elde=false,oyunlar=[],adimlar=[],dotAktif=false;
const isle=m=>{
  bozuk=[];
  const c=oyunOku(m.claude),d=oyunOku(m.dot),s=simdiOku(m.simdi);
  Object.assign(bilgi.claude,c.oyunlar);Object.assign(bilgi.dot,d.oyunlar);
  if(c.saglam||c.adimlar.length>=bilgi.adimlar.length)bilgi.adimlar=c.adimlar;
  if(s)bilgi.simdi=s;
  const cj=coz(m.claude),y=cj&&cj.yeniOyunlar;if(cj)bilgi.yeniOyun={};
  if(y&&typeof y==='object')for(const [i,k] of Object.entries(y))if(YOL.test(i)&&k&&metin(k.ad)&&metin(k.not))bilgi.yeniOyun[i]={ad:k.ad,not:k.not,sira:+k.sira||999};
  if(m.nostalji!=null){const j=coz(m.nostalji),l=j?.oyunlar;if(Array.isArray(l)&&l.every(k=>k&&YOL.test(k.id)&&metin(k.ad)&&metin(k.not)&&metin(k.dal)&&Array.isArray(k.esin)&&k.esin.every(metin))){bilgi.nostalji=Object.fromEntries(l.map(k=>[k.id,{ad:k.ad,not:k.not,dal:k.dal,esin:k.esin,sira:+k.sira||9999}]))}}
  if(m.oncelik!=null){const j=coz(m.oncelik),l=j?.sira;if(Array.isArray(l)&&l.length&&new Set(l.map(k=>k?.id)).size===l.length&&new Set(l.map(k=>k?.sira)).size===l.length&&l.every(k=>k&&YOL.test(k.id)&&Number.isInteger(k.sira)&&k.sira>0&&metin(k.not))){bilgi.oncelik=Object.fromEntries(l.map(k=>[k.id,{sira:k.sira,not:k.not}]))}}
  if(m.sonraki!=null){const p=coz(m.sonraki);bilgi.sonraki=p&&YOL.test(p.oyun)&&Array.isArray(p.adimlar)&&p.adimlar.length<=6&&p.adimlar.every(x=>metin(x)&&x.trim())?p:null}
  if(m.ajan!=null){const j=coz(m.ajan),l=j?.gorevler;
    if(j?.surum===1&&Array.isArray(l)&&l.every(satirAjan)&&new Set(l.map(k=>k.id)).size===l.length){const locks=l.filter(k=>k.oyun!=='portal'&&['yapimda','test','takildi','onay'].includes(k.durum)).map(k=>k.oyun);if(new Set(locks).size===locks.length)bilgi.ajan=l;else bozuk.push('Ortak ajan çakışması');}
    else bozuk.push('Ortak ajan görevleri')}
  let cs=c.saglam,ds=d.saglam&&!!s;
  if(m.gorev!=null){const x=gorevOku(m.gorev);if(x.saglam||x.liste.length>=bilgi.gorevler.length)bilgi.gorevler=x.liste;if(!x.saglam)cs=false}
  if(m.gdurum!=null){const x=gdOku(m.gdurum);if(x.saglam)bilgi.gd=x.d;else{Object.assign(bilgi.gd,x.d);ds=false}}
  if(!cs)bozuk.push('Claude');if(!ds)bozuk.push('Dot')};
const kur=()=>{
  const hepsi={};
  for(const y in TEMEL)hepsi[y]={...TEMEL[y],yol:y};
  /* Bir oyunun durumunu sahibinin dosyasi soyler; oteki dosya yalniz listede olmayan oyunu ekler */
  for(const [kim,k] of [['Claude',bilgi.claude],['Dot',bilgi.dot]])for(const y in k){
    const t=TEMEL[y];if(t?t.kim!==kim:hepsi[y]||!k[y].ad)continue;
    hepsi[y]={sira:999,...t,...k[y],kim,yol:y}}
  /* Sitede daha olmayan, Dot'un sonra yapacagi oyunlar */
  for(const y in bilgi.yeniOyun)if(!hepsi[y])hepsi[y]={...bilgi.yeniOyun[y],yol:y,kim:'Dot',durum:'sira',gelecek:true};
  /* Batuhan'ın ayrıca onayladığı Facebook nostaljisi geliştirme havuzu. */
  for(const y in (bilgi.nostalji||{}))if(!hepsi[y])hepsi[y]={...bilgi.nostalji[y],yol:y,kim:'Dot',durum:'sira',gelecek:true,nostalji:true};
  oyunlar=Object.values(hepsi);
  for(const o of oyunlar)if(o.kim==='Dot'&&o.durum==='sira'&&bilgi.oncelik?.[o.yol])o.oncelik=bilgi.oncelik[o.yol];
  const gun=t=>new Date(t).toLocaleDateString('tr-TR',{day:'numeric',month:'long',timeZone:'Europe/Istanbul'});
  for(const o of oyunlar)if(zam(o.zaman))o.tarih=gun(zam(o.zaman));
  adimlar=[...bilgi.adimlar];
  for(const y in bilgi.dot){const o=bilgi.dot[y];if(o.durum==='yeni'&&zam(o.zaman))adimlar.push({yol:y,kim:'Dot',adim:'Yeni hali siteye kondu.',zaman:o.zaman})}
  const s=bilgi.simdi,h=s&&hepsi[s.oyun];
  if(s)adimlar.push({yol:s.oyun,kim:'Dot',adim:s.is,zaman:s.basladi});
  adimlar.sort((a,b)=>ms(b)-ms(a));
  /* Oyun, adim basladiktan sonra "yeni" yazildiysa o adim bitmistir */
  dotAktif=!!(h&&s.durum==='yapimda'&&!(h.durum==='yeni'&&zam(h.zaman)>zam(s.basladi)));
  if(dotAktif){h.kim='Dot';h.durum='yapim'}
  oyunlar.sort((a,b)=>(a.oncelik?.sira??a.sira??9999)-(b.oncelik?.sira??b.sira??9999))};

/* ---------- cizim ---------- */
const once=t=>{const d=Math.max(0,Date.now()-t)/6e4,x=new Date(t);return d<1?'az önce':d<60?Math.floor(d)+' dk önce':d<360?Math.floor(d/60)+' saat önce':`${x.getDate()} ${AY[x.getMonth()]} ${String(x.getHours()).padStart(2,0)}.${String(x.getMinutes()).padStart(2,0)}`};
const zaman=t=>`<span data-z="${t}">${once(t)}</span>`;
const yaz=(id,k)=>{const x=$(id);if(x._k!==k){x._k=k;x.innerHTML=k}};
const al=d=>oyunlar.filter(o=>o.durum===d);
/* Yeni oyunların tek sırası portal/dot-oncelik.json. Orada yeri olan oyun sayaca girer; yayınlanmadan bağlantı verilmez. */
const siradaOnayli=o=>!o.gelecek||o.nostalji||!!o.oncelik;
/* gorevler.json'da once:true olan iş, Dot'un yeni oyunlarından önce gelir (Batuhan, 1 Ocak). Testteki işler öteki ajanların. */
const onceki=()=>bilgi.gorevler.filter(k=>k.once===true&&!k.iptal&&bilgi.gd[k.id]?.durum!=='bitti').sort((a,b)=>(a.sira||0)-(b.sira||0));
const testte=()=>(bilgi.ajan||[]).filter(k=>k.durum==='test').sort((x,y)=>zam(y.guncel)-zam(x.guncel));
const say=d=>al(d).filter(o=>d!=='sira'||siradaOnayli(o)).length;
const bekler=o=>!!o.onay&&String(o.taslak).startsWith('https://claude.ai/');
const adimi=o=>{const a=adimlar.find(a=>a.yol===o.yol);return a?`<p class="adim${!ilk&&Date.now()-ms(a)<18e4?' taze':''}">${e(a.adim)}<small>${zaman(ms(a))} yazıldı</small></p>`:''};
const KAPAK_ESKI={"bilgi-yarismasi":"","cati-kuryesi":"","dolmus-oyunu":"/dolmus-oyunu/kapak-v3.webp","fener-ve-poyraz":"/fener-ve-poyraz/kapak-v3.webp","gunun-nobeti":"","hafiza-oyunu":"","isiklari-sondur":"","iki-kisilik-futbol":"/iki-kisilik-futbol/kapak-v3.webp","kazi-var":"/kazi-var/kapak-v1.webp","kelime-bulmaca":"","kutu-yarismasi":"","mangala-oyna":"/mangala-oyna/kapak-v3.webp","okey-oyna":"/okey-oyna/kapak-v3.webp","plaka-oyunu":"","refleks-testi":"","sehir-dedektifi":"/sehir-dedektifi/kapak-v3.webp","serit-kacisi":"","tam-bacadan":"","tavla-oyna":"/tavla-oyna/kapak-v3.webp","kedi-kuyrugu":"/kedi-kuyrugu/kapak-v1.webp","salkim-sacak":"/salkim-sacak/kapak-v1.webp","sekerci-dukkani":"/sekerci-dukkani/kapak-v1.webp","satranc-aksam-masasi":"","kozbekci":""};
const onayli=o=>Object.hasOwn(KAPAK_ESKI,o.yol)&&(!o.resim||o.resim===KAPAK_ESKI[o.yol]||/^\/kapaklar\/v[23]\//.test(o.resim)&&o.resim.endsWith(`/${o.yol}.webp`));
const resim=o=>onayli(o)?`/kapaklar/v3/${o.yol}.webp`:/^\/[\w./-]+\.(jpe?g|png|webp|svg)(\?[\w=.-]*)?$/.test(o.resim||'')&&!o.resim.startsWith('//')?o.resim:TEMEL[o.yol]?`img/${o.yol}.jpg`:'img/simge.png';
const yeniKart=o=>`<li><b>${o.oncelik?e(o.oncelik.sira)+'. ':''}${e(o.ad)}</b><span>${o.nostalji&&o.esin?.length?`<small class="esin-notu">Esin: ${e(o.esin.join(' · '))}</small>`:''}${e(o.not)}${o.oncelik?`<small class="talep-notu">Neden: ${e(o.oncelik.not)}</small>`:''}</span></li>`;
const gorevKart=(k,i)=>{
  const d=bilgi.gd[k.id],b=d&&d.durum==='bitti',t=d&&zam(d.zaman),h=k.hazir===false?'Tarif hazırlanıyor':d?GD[d.durum]:'Dot henüz görmedi';
  const c=k.hazir===false?'bos':!d?'yok':d.durum,s=d&&!b&&t&&zam(k.zaman)>t+6e4&&k.hazir!==false;
  return `<li class="is ${c}"><span class="no" aria-hidden="true">${b?'✓':i+1}</span><div><h3>${e(k.baslik)}</h3><p>${e(k.ozet)}</p><p class="hal"><b>${h}</b>${k.hazir!==false&&d&&d.not?` <span>${e(d.not)}</span>`:''}</p><p class="alt">${[!b&&k.nezaman?'Ne zaman: '+e(k.nezaman):'',t&&k.hazir!==false?`${zaman(t)} yazdı`:'',s?'Görev sonra güncellendi, Dot yeniden bakacak':''].filter(Boolean).join(' · ')}</p><details><summary>Dot’a yazılan</summary><p>${e(k.yap)}</p></details></div></li>`};
const gorevler=()=>{const l=bilgi.gorevler.filter(k=>!k.iptal).sort((a,b)=>(a.sira||0)-(b.sira||0)),bt=k=>bilgi.gd[k.id]?.durum==='bitti';
  return [...l.filter(k=>!bt(k)),...l.filter(bt).slice(-3).reverse()]};
const kart=o=>{
  const site=`/${e(o.yol)}/`,b=bekler(o),alt=[`<b>${e(o.kim)}</b>`,o.puan&&o.durum!=='yeni'?e(o.puan)+' puan':'',e(o.tarih)].filter(Boolean).join(' · ');
  return `<article class="oyun${b?' bekler':''}"><img src="${e(resim(o))}" data-yedek="${TEMEL[o.yol]?`img/${e(o.yol)}.jpg`:'img/simge.png'}" alt="" style="object-position:${e(onayli(o)?'50%':/^\d{1,3}%$/.test(o.odak)?o.odak:'50%')} 50%"><div>${b?'<span class="et">Onayını bekliyor</span>':''}${o.gelecek?`<span class="ad">${e(o.ad)}</span>`:`<a class="ad" href="${b?e(o.taslak):site}">${e(o.ad)}</a>`}<p class="not">${e(o.not)}</p>${o.durum==='yapim'&&!b?adimi(o):''}<p class="alt">${alt}</p>${b?`<a class="eski" href="${site}">Sitedeki eski hali</a>`:''}</div></article>`};
const liste=a=>`<div class="liste${a.length===2||a.length===4?' iki':''}">${a.map(kart).join('')}</div>`;
const haber=t=>`<p class="haber">${t}</p>`;
const dotSoz=()=>{const s=bilgi.simdi,o=s&&oyunlar.find(o=>o.yol===s.oyun);return !s?haber('Henüz haber vermedi. Bir oyuna başlayınca burada görünecek.'):s.durum!=='bosta'&&o?haber(`${e(o.ad)} işini ${zaman(Math.max(zam(s.basladi),zam(o.zaman)))} bitirdi, yenisine başlamadı.`):haber('Şu an bir oyunla uğraşmıyor.')};
const kisi=k=>{const x=al('yapim').filter(o=>o.kim===k).sort((a,b)=>bekler(a)-bekler(b));return `<div class="kisi${x.length?'':' bos'}"><h3>${k} şu an</h3>${x.length?x.map(kart).join(''):k==='Dot'?dotSoz():haber('Şu an yapımda oyun yok.')}</div>`};
const son=()=>adimlar.length?`<h3>Son adımlar</h3><ul class="son">${adimlar.slice(0,5).map(a=>{const o=oyunlar.find(o=>o.yol===a.yol);return `<li>${o?`<b>${e(o.ad)}:</b> `:''}${e(a.adim)}<small>${e(a.kim)} · ${zaman(ms(a))}</small></li>`}).join('')}</ul>`:'';
const sonraki=()=>{
  const s=bilgi.simdi,o=s&&oyunlar.find(x=>x.yol===s.oyun),p=bilgi.sonraki;
  const aktif=dotAktif&&o&&p?.oyun===o.yol?p.adimlar:[];
  const kuyruk=al('sira').filter(x=>x.kim==='Dot'&&siradaOnayli(x)&&x.yol!==s?.oyun).slice(0,3),test=testte(),isler=onceki();
  return `<div class="sonraki" id="sonraki"><h3>Sonraki adımlar</h3>${aktif.length?`<p class="sonraki-baslik">${e(o.ad)} · tamamlanacak işler</p><ol class="sonraki-liste">${aktif.map(a=>`<li>${e(a)}</li>`).join('')}</ol>`:dotAktif?`<p class="haber">Bu oyunun sonraki adımları henüz yazılmadı.</p>`:''}${kuyruk.length||isler.length?`<p class="sonraki-baslik">Dot’un sıradaki işleri</p><ol class="sonraki-liste">${isler.map(k=>`<li><b>${e(k.baslik)}</b></li>`).join('')}${kuyruk.map(x=>`<li><b>${e(x.ad)}</b> <small>Yeni oyun</small></li>`).join('')}</ol>`:''}${test.length?`<p class="sonraki-baslik">Öteki ajanlarda testte · ${test.length} iş</p><ul class="sonraki-liste">${test.map(x=>`<li>${e(x.baslik)} <small>${e(x.ajan)}</small></li>`).join('')}</ul>`:''}${kuyruk.length?`<a class="sonraki-link" href="#sira">Tüm sırayı gör ↓</a>`:''}</div>`};
const nostaljiListe=()=>{const all=al('sira').filter(o=>o.nostalji),groups=[...new Set(all.map(o=>o.dal))];return all.length?`<h3 id="facebook-nostaljisi">Facebook Nostaljisi · ${all.length} oyun fikri</h3><p class="haber">Mevcut oyunlar bittikten sonra, sıra ile. Henüz yayında değiller. <a href="/portal/FACEBOOK-NOSTALJISI.md">Senaryolar ve araştırma dosyası</a></p>${groups.map((g,i)=>`<details class="nostalji-grup"${i===0?' open':''}><summary>${e(g)} · ${all.filter(o=>o.dal===g).length}</summary><ul class="gelecek">${all.filter(o=>o.dal===g).map(yeniKart).join('')}</ul></details>`).join('')}`:''};
const talepSirasi=()=>{const all=al('sira').filter(o=>o.gelecek&&siradaOnayli(o));if(!all.length||!all.some(o=>o.oncelik))return null;
 const sorted=[...all].sort((a,b)=>(a.oncelik?.sira??9999)-(b.oncelik?.sira??9999)),n=all.filter(o=>o.nostalji).length;
 return `<h3>Dot’un sırası · Yeni oyunlar · Talebe göre</h3><p class="haber">${onceki().length?`Dot önce şunu bitirir: ${e(onceki().map(k=>k.baslik).join(', '))}. Sonra bu sırayla başlar. `:''}Arama sayıları Türkiye'deki aylık tahminlerdir, bizim oyuncu sayımız değil. <a href="/portal/TALEP-SIRASI.md">Araştırma ve ölçümler</a> · <span id="facebook-nostaljisi">Facebook Nostaljisi · ${n} oyun fikri</span> · <a href="/portal/FACEBOOK-NOSTALJISI.md">Senaryolar</a></p><ul class="gelecek">${sorted.map(yeniKart).join('')}</ul>`};
const ajanListe=()=>{
  const l=bilgi.ajan||[],a=l.filter(x=>x.durum!=='bitti'),b=l.filter(x=>x.durum==='bitti').sort((x,y)=>zam(y.guncel)-zam(x.guncel)).slice(0,5);
  const sirala={yapimda:0,test:1,takildi:2,onay:3,sirada:4,bitti:5};
  return `<div class="ortak-ajan" id="ortak-ajan"><h3>Ortak ajan görevleri · ${a.length} açık</h3><p class="haber">Ajanların GitHub'a kaydettiği görev ve gerçek durumlar. Kayıt yoksa görev başlamış sayılmaz. HRAFEL OS eşitlemesi ayrıca doğrulanır.</p>${l.length?`<ul class="isler">${[...a.sort((x,y)=>sirala[x.durum]-sirala[y.durum]||zam(y.guncel)-zam(x.guncel)),...b].map(x=>`<li class="is ${x.durum==='takildi'?'takildim':x.durum==='bitti'?'bitti':x.durum==='yapimda'?'yapiliyor':'alindi'}"><div><h3>${e(x.baslik)}</h3><p class="hal"><b>${e(AJAN_DURUM[x.durum])}</b> ${e(x.ajan)}${x.durum==='sirada'&&bilgi.oncelik?.[x.oyun]&&oyunlar.some(o=>o.yol===x.oyun&&o.oncelik)?` · Yeni oyun sırası: ${bilgi.oncelik[x.oyun].sira}`:''}</p><p>${e(x.not)}</p><p class="alt">Sırada: ${e(x.sonraki)}</p><small class="alt">${zaman(zam(x.guncel))} güncellendi</small></div></li>`).join('')}</ul>`:haber('Henüz ortak görev kaydı alınmadı.')}</div>`};
const icerik={yapim:()=>`${ajanListe()}<div class="simdi">${kisi('Claude')}<div>${kisi('Dot')}${son()}${sonraki()}</div></div>`,gorev:()=>gorevler().length?`<ol class="isler">${gorevler().map(gorevKart).join('')}</ol>`:haber('Bekleyen görev yok.'),yeni:()=>liste(al('yeni')),
  sira:()=>['Claude','Dot'].map(k=>{const x=al('sira').filter(o=>o.kim===k&&!o.gelecek);return x.length?`<h3>${k==='Dot'?'Dot’un':'Claude’un'} sırası</h3>${liste(x)}`:''}).join('')+(talepSirasi()??((x=>x.length?`<h3>Dot’un sırası · Yeni oyunlar</h3><ul class="gelecek">${x.map(yeniKart).join('')}</ul>`:'')(al('sira').filter(o=>o.gelecek&&!o.nostalji&&siradaOnayli(o)))+(x=>x.length?`<h3>Sonra gelecek yeni oyunlar</h3><ul class="gelecek">${x.map(yeniKart).join('')}</ul>`:'')(al('sira').filter(o=>o.gelecek&&!siradaOnayli(o)))+nostaljiListe()))};
const renk=['#ef6a50','#1fa79a','#ffc93c','#2c6fd6','#6a4bc4','#2f7d4f'],boy=[74,100,82,64,92,70,86,60,78,66,88,72,58,80,68];
$('ana').innerHTML=G.map(([d])=>`<section class="${d}" id="${d}"></section>`).join('');
/* Kapak acilmazsa eski kapaga don */
$('ana').addEventListener('error',x=>{const i=x.target;if(i.tagName==='IMG'&&i.dataset.yedek){const y=i.dataset.yedek;delete i.dataset.yedek;i.src=y}},true);
const ust=()=>{
  const t=Math.max(0,...adimlar.map(ms),...(bilgi.ajan||[]).map(k=>zam(k.guncel))),x=$('tarih'),u=$('uyari');x.className='tarih'+(hal==='canli'?' canli':'');
  x.lastChild.textContent=hal==='canli'?(t?'Canlı, son yazı '+once(t):'Canlı'):hal==='bekle'?'Bağlanıyor':'Şu an bağlanamadı, son bilinen hali';
  u.hidden=!bozuk.length;u.textContent=bozuk.length?`${bozuk.join(' ve ')} dosyasında yazım hatası var, son sağlam hali duruyor.`:'';
  document.querySelectorAll('[data-z]').forEach(z=>{z.textContent=once(+z.dataset.z)})};
let nostaljiKonumlandi=false;
const ciz=()=>{
  kur();
  yaz('say',G.filter(g=>g[0]!=='gorev').map(([d,t])=>`<a class="${d}" href="#${d}"><b>${hal==='bekle'&&!elde?'–':say(d)}</b>${t}</a>`).join(''));
  yaz('sokak',['yeni','yapim','sira'].flatMap(al).filter(o=>!o.gelecek).map((o,i)=>`<span class="ev ${o.durum}" style="height:${boy[i%15]}%;background:${renk[i%6]}"><i style="--t:14%"></i><i style="--t:44%"></i><i style="--t:74%"></i></span>`).join(''));
  const b=al('yapim').filter(bekler);$('onay').hidden=!b.length;
  yaz('onay',b.map(o=>`<div class="ic"><div><h2>${e(o.ad)} onayını bekliyor</h2><p>Taslağı oyna. Beğenirsen sohbette “${e(o.ad)}: siteye koy” yaz.</p></div><a class="dugme" href="${e(o.taslak)}">Taslağı oyna</a></div>`).join(''));
  if(hal!=='bekle'||elde)for(const [d,t] of G)yaz(d,`<h2>${t} <span>${d==='gorev'?gorevler().filter(k=>bilgi.gd[k.id]?.durum!=='bitti').length:say(d)}</span></h2>${icerik[d]()}`);
  ust();
  // Eski paylaşılan bağlantıyı sıralama geldikten sonra yalnız bir kere konumlandır.
  if(!nostaljiKonumlandi&&typeof location!=='undefined'&&location.hash==='#facebook-nostaljisi'){
    const hedef=document.getElementById('facebook-nostaljisi');
    if(hedef&&typeof hedef.scrollIntoView==='function'){nostaljiKonumlandi=true;
      if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>hedef.scrollIntoView({block:'start'}));else hedef.scrollIntoView({block:'start'});
    }
  }
};

/* ---------- cekme ----------
   Sitenin kendi kopyasi yayindan sonra gecikebilir. Once GitHub'a son kaydin numarasi sorulur (saatte 60 soru hakki),
   dosyalar o numarayla alinir: boylece hic eski kopya gelmez. Olmazsa sitedeki dosyalar okunur. */
let sha='',ghBekle=0,ghSon=0,surer=false,sonIstek=0;
const cek=async(u,o={})=>{const k=new AbortController(),z=setTimeout(()=>k.abort(),12000);try{const r=await fetch(u,{cache:'no-store',credentials:'omit',signal:k.signal,...o});if(!r.ok)throw Object.assign(Error(r.status),{r});return await r.text()}finally{clearTimeout(z)}};
const ucu=async f=>{const a=Object.keys(DOSYA),t=await Promise.all(a.map(k=>EK.includes(k)?cek(f(DOSYA[k])).catch(()=>null):cek(f(DOSYA[k]))));return Object.fromEntries(a.map((k,i)=>[k,t[i]]))};
const bak=async()=>{
  if(surer||Date.now()-sonIstek<8000)return;surer=true;sonIstek=Date.now();
  let m=null,tamam=false;
  if(Date.now()>=ghBekle)try{
    const y=(await cek(`https://api.github.com/repos/${DEPO}/commits/main`,{headers:{Accept:'application/vnd.github.sha'}})).trim();
    if(!/^[0-9a-f]{40}$/.test(y))throw Error('numara');
    if(y!==sha){m=await ucu(d=>`https://raw.githubusercontent.com/${DEPO}/${y}/${d}`);sha=y}
    tamam=true;ghSon=Date.now()
  }catch(h){const s=+h.r?.headers.get('x-ratelimit-reset')*1000;ghBekle=[403,429].includes(h.r?.status)?Math.min(Math.max(s||0,Date.now()+3e5),Date.now()+36e5):Date.now()+12e4}
  if(!tamam)try{m=await ucu(d=>`/${d}?k=${Date.now()}`);tamam=true;
    if(Date.now()-ghSon<3e5)m=null;else sha=''}catch{}
  if(m){isle(m);try{localStorage.setItem('oyun-panosu',JSON.stringify(bilgi))}catch{}}
  hal=tamam?'canli':'yok';ciz();surer=false;if(tamam)setTimeout(()=>{ilk=false},3000)};

try{const k=JSON.parse(localStorage.getItem('oyun-panosu'));if(k&&k.claude&&k.dot&&Array.isArray(k.adimlar))bilgi={claude:k.claude,dot:k.dot,adimlar:k.adimlar.filter(satirAdim),simdi:k.simdi||null,gorevler:Array.isArray(k.gorevler)?k.gorevler.filter(satirGorev):[],gd:k.gd||{},yeniOyun:k.yeniOyun||{},nostalji:k.nostalji||{},oncelik:k.oncelik||{},sonraki:k.sonraki||null,ajan:Array.isArray(k.ajan)?k.ajan.filter(satirAjan):[]};elde=!!(k&&k.simdi)}catch{}
ciz();bak();
setInterval(ust,20000);setInterval(()=>{if(!document.hidden)bak()},70000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)bak()});addEventListener('pageshow',bak);addEventListener('online',bak);
}
