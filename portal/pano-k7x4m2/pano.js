'use strict';
/* Durumlar bu dosyada degil, uc kucuk dosyada durur. Herkes yalniz kendi dosyasini yazar:
   portal/claude-oyunlar.json (Claude), portal/dot-oyunlar.json ve portal/dot-simdi.json (Dot).
   Bozuk ya da yarim dosya panoyu bosaltmaz: okunabilen satirlar alinir, kalani son saglam halinde kalir. */
{
const $=i=>document.getElementById(i),e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const G=[['yapim','Yapımda'],['yeni','Yenilendi'],['sira','Sırada']],AY='Oca Şub Mar Nis May Haz Tem Ağu Eyl Eki Kas Ara'.split(' ');
const AYLAR='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' ');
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
const DOSYA={claude:'portal/claude-oyunlar.json',dot:'portal/dot-oyunlar.json',simdi:'portal/dot-simdi.json'};
const YOL=/^[a-z0-9-]{2,40}$/,DURUM=['yeni','yapim','sira'];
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
const simdiOku=t=>{const j=coz(t);return j&&YOL.test(j.oyun)&&metin(j.is)&&zam(j.basladi)>0&&['yapimda','bitti','bosta'].includes(j.durum)?j:null};

/* ---------- eldeki son saglam hal ---------- */
let bilgi={claude:{},dot:{},adimlar:[],simdi:null},bozuk=[],hal='bekle',ilk=true,elde=false,oyunlar=[],adimlar=[],dotAktif=false;
const isle=m=>{
  bozuk=[];
  const c=oyunOku(m.claude),d=oyunOku(m.dot),s=simdiOku(m.simdi);
  Object.assign(bilgi.claude,c.oyunlar);Object.assign(bilgi.dot,d.oyunlar);
  if(c.saglam||c.adimlar.length>=bilgi.adimlar.length)bilgi.adimlar=c.adimlar;
  if(s)bilgi.simdi=s;
  if(!c.saglam)bozuk.push('Claude');if(!d.saglam||!s)bozuk.push('Dot')};
const kur=()=>{
  const hepsi={};
  for(const y in TEMEL)hepsi[y]={...TEMEL[y],yol:y};
  /* Bir oyunun durumunu sahibinin dosyasi soyler; oteki dosya yalniz listede olmayan oyunu ekler */
  for(const [kim,k] of [['Claude',bilgi.claude],['Dot',bilgi.dot]])for(const y in k){
    const t=TEMEL[y];if(t?t.kim!==kim:hepsi[y]||!k[y].ad)continue;
    hepsi[y]={sira:999,...t,...k[y],kim,yol:y}}
  oyunlar=Object.values(hepsi);
  const gun=t=>{const x=new Date(t);return x.getDate()+' '+AYLAR[x.getMonth()]};
  for(const o of oyunlar)if(zam(o.zaman))o.tarih=gun(zam(o.zaman));
  adimlar=[...bilgi.adimlar];
  for(const y in bilgi.dot){const o=bilgi.dot[y];if(o.durum==='yeni'&&zam(o.zaman))adimlar.push({yol:y,kim:'Dot',adim:'Yeni hali siteye kondu.',zaman:o.zaman})}
  const s=bilgi.simdi,h=s&&hepsi[s.oyun];
  if(s)adimlar.push({yol:s.oyun,kim:'Dot',adim:s.is,zaman:s.basladi});
  adimlar.sort((a,b)=>ms(b)-ms(a));
  /* Oyun, adim basladiktan sonra "yeni" yazildiysa o adim bitmistir */
  dotAktif=!!(h&&s.durum==='yapimda'&&!(h.durum==='yeni'&&zam(h.zaman)>zam(s.basladi)));
  if(dotAktif){h.kim='Dot';h.durum='yapim'}
  oyunlar.sort((a,b)=>(a.sira||0)-(b.sira||0))};

/* ---------- cizim ---------- */
const once=t=>{const d=Math.max(0,Date.now()-t)/6e4,x=new Date(t);return d<1?'az önce':d<60?Math.floor(d)+' dk önce':d<360?Math.floor(d/60)+' saat önce':`${x.getDate()} ${AY[x.getMonth()]} ${String(x.getHours()).padStart(2,0)}.${String(x.getMinutes()).padStart(2,0)}`};
const zaman=t=>`<span data-z="${t}">${once(t)}</span>`;
const yaz=(id,k)=>{const x=$(id);if(x._k!==k){x._k=k;x.innerHTML=k}};
const al=d=>oyunlar.filter(o=>o.durum===d);
const bekler=o=>!!o.onay&&String(o.taslak).startsWith('https://claude.ai/');
const adimi=o=>{const a=adimlar.find(a=>a.yol===o.yol);return a?`<p class="adim${!ilk&&Date.now()-ms(a)<18e4?' taze':''}">${e(a.adim)}<small>${zaman(ms(a))} yazıldı</small></p>`:''};
const resim=o=>/^\/[\w./-]+\.(jpe?g|png|webp|svg)(\?[\w=.-]*)?$/.test(o.resim||'')&&!o.resim.startsWith('//')?o.resim:TEMEL[o.yol]?`img/${o.yol}.jpg`:'img/simge.png';
const kart=o=>{
  const site=`/${e(o.yol)}/`,b=bekler(o),alt=[`<b>${e(o.kim)}</b>`,o.puan&&o.durum!=='yeni'?e(o.puan)+' puan':'',e(o.tarih)].filter(Boolean).join(' · ');
  return `<article class="oyun${b?' bekler':''}"><img src="${e(resim(o))}" data-yedek="${TEMEL[o.yol]?`img/${e(o.yol)}.jpg`:'img/simge.png'}" alt="" style="object-position:${e(/^\d{1,3}%$/.test(o.odak)?o.odak:'50%')} 50%"><div>${b?'<span class="et">Onayını bekliyor</span>':''}<a class="ad" href="${b?e(o.taslak):site}">${e(o.ad)}</a><p class="not">${e(o.not)}</p>${o.durum==='yapim'&&!b?adimi(o):''}<p class="alt">${alt}</p>${b?`<a class="eski" href="${site}">Sitedeki eski hali</a>`:''}</div></article>`};
const liste=a=>`<div class="liste${a.length===2||a.length===4?' iki':''}">${a.map(kart).join('')}</div>`;
const haber=t=>`<p class="haber">${t}</p>`;
const dotSoz=()=>{const s=bilgi.simdi,o=s&&oyunlar.find(o=>o.yol===s.oyun);return !s?haber('Henüz haber vermedi. Bir oyuna başlayınca burada görünecek.'):s.durum!=='bosta'&&o?haber(`${e(o.ad)} işini ${zaman(Math.max(zam(s.basladi),zam(o.zaman)))} bitirdi, yenisine başlamadı.`):haber('Şu an bir oyunla uğraşmıyor.')};
const kisi=k=>{const x=al('yapim').filter(o=>o.kim===k).sort((a,b)=>bekler(a)-bekler(b));return `<div class="kisi${x.length?'':' bos'}"><h3>${k} şu an</h3>${x.length?x.map(kart).join(''):k==='Dot'?dotSoz():haber('Şu an yapımda oyun yok.')}</div>`};
const son=()=>adimlar.length?`<h3>Son adımlar</h3><ul class="son">${adimlar.slice(0,5).map(a=>{const o=oyunlar.find(o=>o.yol===a.yol);return `<li>${o?`<b>${e(o.ad)}:</b> `:''}${e(a.adim)}<small>${e(a.kim)} · ${zaman(ms(a))}</small></li>`}).join('')}</ul>`:'';
const icerik={yapim:()=>`<div class="simdi">${kisi('Claude')}<div>${kisi('Dot')}${son()}</div></div>`,yeni:()=>liste(al('yeni')),
  sira:()=>['Claude','Dot'].map(k=>{const x=al('sira').filter(o=>o.kim===k);return x.length?`<h3>${k==='Dot'?'Dot’un':'Claude’un'} sırası</h3>${liste(x)}`:''}).join('')};
const renk=['#ef6a50','#1fa79a','#ffc93c','#2c6fd6','#6a4bc4','#2f7d4f'],boy=[74,100,82,64,92,70,86,60,78,66,88,72,58,80,68];
$('ana').innerHTML=G.map(([d])=>`<section class="${d}" id="${d}"></section>`).join('');
/* Kapak acilmazsa eski kapaga don */
$('ana').addEventListener('error',x=>{const i=x.target;if(i.tagName==='IMG'&&i.dataset.yedek){const y=i.dataset.yedek;delete i.dataset.yedek;i.src=y}},true);
const ust=()=>{
  const t=Math.max(0,...adimlar.map(ms)),x=$('tarih'),u=$('uyari');x.className='tarih'+(hal==='canli'?' canli':'');
  x.lastChild.textContent=hal==='canli'?(t?'Canlı, son yazı '+once(t):'Canlı'):hal==='bekle'?'Bağlanıyor':'Şu an bağlanamadı, son bilinen hali';
  u.hidden=!bozuk.length;u.textContent=bozuk.length?`${bozuk.join(' ve ')} dosyasında yazım hatası var, son sağlam hali duruyor.`:'';
  document.querySelectorAll('[data-z]').forEach(z=>{z.textContent=once(+z.dataset.z)})};
const ciz=()=>{
  kur();
  yaz('say',G.map(([d,t])=>`<a class="${d}" href="#${d}"><b>${hal==='bekle'&&!elde?'–':al(d).length}</b>${t}</a>`).join(''));
  yaz('sokak',['yeni','yapim','sira'].flatMap(al).map((o,i)=>`<span class="ev ${o.durum}" style="height:${boy[i%15]}%;background:${renk[i%6]}"><i style="--t:14%"></i><i style="--t:44%"></i><i style="--t:74%"></i></span>`).join(''));
  const b=al('yapim').filter(bekler);$('onay').hidden=!b.length;
  yaz('onay',b.map(o=>`<div class="ic"><div><h2>${e(o.ad)} onayını bekliyor</h2><p>Taslağı oyna. Beğenirsen sohbette “${e(o.ad)}: siteye koy” yaz.</p></div><a class="dugme" href="${e(o.taslak)}">Taslağı oyna</a></div>`).join(''));
  if(hal!=='bekle'||elde)for(const [d,t] of G)yaz(d,`<h2>${t} <span>${al(d).length}</span></h2>${icerik[d]()}`);
  ust()};

/* ---------- cekme ----------
   Sitenin kendi kopyasi yayindan sonra gecikebilir. Once GitHub'a son kaydin numarasi sorulur (saatte 60 soru hakki),
   dosyalar o numarayla alinir: boylece hic eski kopya gelmez. Olmazsa sitedeki dosyalar okunur. */
let sha='',ghBekle=0,ghSon=0,surer=false,sonIstek=0;
const cek=async(u,o={})=>{const k=new AbortController(),z=setTimeout(()=>k.abort(),12000);try{const r=await fetch(u,{cache:'no-store',credentials:'omit',signal:k.signal,...o});if(!r.ok)throw Object.assign(Error(r.status),{r});return await r.text()}finally{clearTimeout(z)}};
const ucu=async f=>{const a=Object.keys(DOSYA),t=await Promise.all(a.map(k=>cek(f(DOSYA[k]))));return Object.fromEntries(a.map((k,i)=>[k,t[i]]))};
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

try{const k=JSON.parse(localStorage.getItem('oyun-panosu'));if(k&&k.claude&&k.dot&&Array.isArray(k.adimlar))bilgi={claude:k.claude,dot:k.dot,adimlar:k.adimlar.filter(satirAdim),simdi:k.simdi||null};elde=!!(k&&k.simdi)}catch{}
ciz();bak();
setInterval(ust,20000);setInterval(()=>{if(!document.hidden)bak()},70000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)bak()});addEventListener('pageshow',bak);addEventListener('online',bak);
}
