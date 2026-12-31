
'use strict';
const $=id=>document.getElementById(id), svg=(bg,inner)=>'<svg viewBox="0 0 300 160" role="img" aria-hidden="true"><rect width="300" height="160" fill="'+bg+'"/>'+inner+'</svg>';
const art={
 duty:svg('#303c4a','<rect x="0" y="104" width="300" height="56" fill="#242f3d"/><path d="M0 107H300" stroke="#d7ad70" stroke-width="3"/><rect x="21" y="17" width="127" height="120" rx="3" fill="#e7d6b6" transform="rotate(-5 85 77)"/><rect x="31" y="32" width="107" height="13" fill="#3c4752"/><rect x="39" y="54" width="35" height="43" rx="3" fill="#b29f7d"/><circle cx="56" cy="66" r="8" fill="#645950"/><path d="M42 87Q56 71 70 87v6H42z" fill="#645950"/><path d="M83 58H127M83 71H120M83 85H124M39 107H127M39 117H108" stroke="#8b7e65" stroke-width="3"/><rect x="158" y="21" width="118" height="113" rx="3" fill="#273944" stroke="#8d9fa4" stroke-width="2"/><rect x="168" y="32" width="98" height="14" fill="#4c6570"/><path d="M169 58h36m-36 13h90m-90 13h90m-90 13h90m-90 12h90" stroke="#75868a" stroke-width="3"/><rect x="211" y="50" width="49" height="16" fill="#d9b66c"/><path d="M233 91l9 9 19-25" fill="none" stroke="#7bdfad" stroke-width="5" stroke-linecap="round"/>'),
 memory:svg('#33285c','<rect x="25" y="13" width="250" height="138" rx="8" fill="#282347" stroke="#8477b4" stroke-width="2"/>'+Array.from({length:12},(_,i)=>{let x=37+(i%4)*62,y=23+Math.floor(i/4)*42,open=[1,6,8,11].includes(i);return '<rect x="'+x+'" y="'+y+'" width="52" height="34" rx="4" fill="'+(open?(i===1||i===6?'#dcae63':'#8cb49d'):'#655693')+'" stroke="'+(open?'#f6dfab':'#9b89c8')+'" stroke-width="1.5"/><text x="'+(x+26)+'" y="'+(y+24)+'" text-anchor="middle" font-size="20" font-family="sans-serif" font-weight="bold" fill="'+(open?'#46324a':'#e4d7ff')+'">'+(open?(i===1||i===6?'★':'◆'):'?')+'</text>'}).join('')),
 reaction:svg('#163f42','<rect x="30" y="13" width="240" height="136" rx="8" fill="#24384a" stroke="#769b9b" stroke-width="2"/><rect x="42" y="24" width="91" height="21" rx="3" fill="#36576b"/><text x="88" y="39" fill="#d9f0e8" font-family="monospace" font-size="11" text-anchor="middle">DENEME 3/5</text><rect x="141" y="24" width="115" height="21" rx="3" fill="#36576b"/><text x="198" y="39" fill="#d9f0e8" font-family="monospace" font-size="11" text-anchor="middle">243ms</text><rect x="42" y="52" width="214" height="82" rx="6" fill="#23785c"/><path d="M148 60L130 90h21l-7 29 32-40h-20z" fill="#f9e786"/><text x="150" y="127" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="13" fill="#fff">ŞİMDİ!</text><path d="M211 55l9-17m4 23l17-9m-15 22l19 2" stroke="#ead289" stroke-width="3" stroke-linecap="round"/>'),
 lights:svg('#353e61','<rect x="63" y="5" width="174" height="150" rx="8" fill="#252b46" stroke="#7184b2" stroke-width="2"/>'+Array.from({length:25},(_,i)=>{let x=72+(i%5)*32,y=12+Math.floor(i/5)*28,lit=[1,2,5,6,8,12,15,17,18,21,22,24].includes(i);return '<rect x="'+x+'" y="'+y+'" width="25" height="23" rx="3" fill="'+(lit?'#ffca62':'#36456d')+'" stroke="'+(lit?'#ffe0a0':'#60709a')+'" stroke-width="1.4"/><text x="'+(x+12.5)+'" y="'+(y+17)+'" font-size="12" text-anchor="middle" fill="'+(lit?'#815322':'#8093b8')+'">'+(lit?'✦':'·')+'</text>'}).join('')+'<path d="M247 58v40m-20-20h40" stroke="#efb859" stroke-width="4" stroke-linecap="round"/>'),
 race:svg('#26354b','<rect x="101" y="0" width="98" height="160" fill="#454c5b"/><path d="M128 0v160M172 0v160" stroke="#f4ddb5" stroke-width="3" stroke-dasharray="12 14"/><path d="M95 0v160M205 0v160" stroke="#cfaf70" stroke-width="3"/><rect x="139" y="111" width="22" height="32" rx="4" fill="#eeb55d"/><rect x="143" y="117" width="14" height="9" rx="2" fill="#263a52"/><rect x="135" y="118" width="4" height="9" fill="#121c28"/><rect x="161" y="118" width="4" height="9" fill="#121c28"/><rect x="177" y="48" width="18" height="27" rx="3" fill="#d96863"/><rect x="104" y="16" width="18" height="25" rx="3" fill="#87aaa8"/><rect x="139" y="0" width="18" height="26" rx="3" fill="#b85f60"/><path d="M68 16h15M68 49h15M68 82h15M68 115h15" stroke="#728ba7" stroke-width="4" stroke-linecap="round"/><text x="22" y="19" fill="#f3c781" font-family="monospace" font-size="10">SKOR</text><text x="24" y="41" fill="#fff" font-family="monospace" font-size="23" font-weight="bold">12</text>')
};
const games=[
{id:'satranc',title:'Kuzgun Satranç',alias:'Akşam Masası Kahve Masası chess',cat:'Masa',type:'Yeni',tags:['İki kişilik','Günlük'],art:'<img src="/kapaklar/v3/satranc-aksam-masasi.webp" width="840" height="600" alt="">',desc:'Kuzgo’ya karşı oyna, aynı ekranda bir arkadaşınla maç yap veya 300 taktiği çöz.',href:'/satranc-aksam-masasi/'},
{id:'kozbekci',title:'Közbekçi',cat:'Beceri',type:'Prototip',tags:['Yeni','Simülasyon'],art:'<img src="/kapaklar/v3/kozbekci.webp" width="840" height="600" alt="">',desc:'Bozkırda kaynak topla, ocağını güçlendir ve üç gece Zemheri’ye karşı dayan. Oynanabilir prototip.',href:'/kozbekci/'},
{id:'plaka',title:'Plaka Kapışması',cat:'Bilgi',type:'Günlük',tags:['İki kişilik'],art:'<img src="/kapaklar/v3/plaka-oyunu.webp" width="840" height="600" alt="">',desc:'Plakayı oku, 81 ili dolaş. Kuzgo yol arkadaşın.',href:'/plaka-oyunu/'},
{id:'sehir',title:'Şehir Dedektifi',cat:'Bilgi',type:'Günlük',tags:['Yarışma'],art:'<img src="/kapaklar/v3/sehir-dedektifi.webp" width="840" height="600" alt="">',desc:'Günde üç gizli paket. Haritaya iğneyi batır, Kuzgo’yu yakala.',href:'/sehir-dedektifi/'},
{id:'sarnic',title:'Fener ve Poyraz',cat:'Platform',type:'İki kişilik',art:'<img src="/kapaklar/v3/fener-ve-poyraz.webp" width="840" height="600" alt="">',desc:'20 dikey sarnıç odası; ışık ve rüzgârla birlikte yüksel.',href:'/fener-ve-poyraz/'},
{id:'sekerci',title:'Şekerci Dükkânı',cat:'Bulmaca',type:'Yeni',tags:['Günlük'],art:'<img src="/kapaklar/v3/sekerci-dukkani.webp" width="840" height="600" alt="">',desc:'Üç aynı şekeri eşleştir, müşterinin kutusunu doldur. 30 bölüm ve günlük sipariş.',href:'/sekerci-dukkani/'},
{id:'salkim',title:'Salkım Saçak',cat:'Beceri',type:'Yeni',tags:['Günlük','Bulmaca'],art:'<img src="/kapaklar/v3/salkim-sacak.webp" width="840" height="600" alt="">',desc:'Sapanla üzümü eşle, büyük salkımı kopar ve sepete yetiştir. Her gün yeni çardak.',href:'/salkim-sacak/'},
{id:'kutu',title:'Kutu Kapışması',cat:'Yarışma',type:'Yeni',art:'<img src="/kapaklar/v3/kutu-yarismasi.webp" width="840" height="600" alt="">',desc:'Kuzgo teklif veriyor, bazen yalan söylüyor.',href:'/kutu-yarismasi/'},
{id:'merdiven',title:'Bilgi Merdiveni',cat:'Yarışma',tags:['Bilgi'],type:'Yeni',art:'<img src="/kapaklar/v3/bilgi-yarismasi.webp" width="840" height="600" alt="">',desc:'Konunu seç, bil ve tırman. 6 merdiven, 285 soru.',href:'/bilgi-yarismasi/' },
{id:'kurye',title:'Çatı Kuryesi',cat:'Platform',type:'Yeni',art:'<img src="/kapaklar/v3/cati-kuryesi.webp" width="840" height="600" alt="">',desc:'Zıpla, şemsiyeyle süzül. Kuzgo paketini kapmadan yetiş.',href:'/cati-kuryesi/'},
{id:'nobet',title:'Günün Nöbeti',cat:'Simülasyon',type:'Günlük',art:'<img src="/kapaklar/v3/gunun-nobeti.webp" width="840" height="600" alt="">',desc:'Kimliğe bak, yanlışı bul, kapıyı aç. Kuzgo telsizde.',href:'/gunun-nobeti/'},
{id:'dolmus',title:'Mahalle Dolmuşu',cat:'Simülasyon',type:'Yeni',art:'<img src="/kapaklar/v3/dolmus-oyunu.webp" width="840" height="600" alt="">',desc:'Ankara yokuşlarında tam durağında frenle ve yolcuları yetiştir.',href:'/dolmus-oyunu/'},
{id:'okey',title:'Kahve Masası: Okey',cat:'Masa',type:'Okey',art:'<img src="/kapaklar/v3/okey-oyna.webp" width="840" height="600" alt="">',desc:'Çay bahçesinde üç rakip, 20 şekerlik maç.',href:'/okey-oyna/'},
{id:'tavla',title:'Klasik Tavla',cat:'Masa',type:'İki kişilik',art:'<img src="/kapaklar/v3/tavla-oyna.webp" width="840" height="600" alt="">',desc:'Vapurda Kuzgo ile 5 puana yarış, gerçek tavla.',href:'/tavla-oyna/'},
{id:'mangala',title:'Mangala',cat:'Masa',type:'İki kişilik',art:'<img src="/kapaklar/v3/mangala-oyna.webp" width="840" height="600" alt="">',desc:'Çınar altında cevizleri dağıt, Kuzgo’nun planını boz.',href:'/mangala-oyna/'},
{id:'mahalle',title:'Mahalle Maçı',cat:'İki kişilik',type:'Futbol',art:'<img src="/kapaklar/v3/iki-kisilik-futbol.webp" width="840" height="600" alt="">',desc:'İki taş kale, falsolu şutlar, yanan apartman pencereleri. Tek veya iki kişi.',href:'/iki-kisilik-futbol/'},
{id:'kazi',title:'Kazı Var',cat:'Beceri',type:'Yeni',tags:['İki kişilik','Günlük'],art:'<img src="/kapaklar/v3/kazi-var.webp" width="840" height="600" alt="">',desc:'Kancayı sal, taşı hafiflet, kırılgan eserleri koru. 5 çukur, 40 eser.',href:'/kazi-var/'},
{id:'kedi',title:'Kedi Kuyruğu',cat:'Beceri',type:'Yeni',tags:['Günlük'],art:'<img src="/kapaklar/v3/kedi-kuyrugu.webp" width="840" height="600" alt="">',desc:'Balık pazarı sokaklarında kedileri topla, avluya taşı. Kuzgo balığını kapmasın!',href:'/kedi-kuyrugu/'},
{id:'kelime',title:'Kelime Rotası',cat:'Kelime',type:'Günlük',art:'<img src="/kapaklar/v3/kelime-bulmaca.webp" width="840" height="600" alt="">',desc:'Altı günlük kelime, 24 aktarma hattı. Rayları döşe, Kuzgo’yu geç.',href:'/kelime-bulmaca/'},
{id:'eslestir',title:'Çiftini Bul',alias:'hafıza oyunu kart eşleştirme',cat:'Bulmaca',type:'Hafıza',art:'<img src="/kapaklar/v3/hafiza-oyunu.webp" width="840" height="600" alt="">',desc:'Eşleri bul, Kuzgo’yu izle: iki kartın yerini gözünün önünde değiştiriyor.',href:'/hafiza-oyunu/'},
{id:'refleks',title:'Yıldırım Refleks',cat:'Beceri',type:'Günlük',tags:['İki kişilik'],art:'<img src="/kapaklar/v3/refleks-testi.webp" width="840" height="600" alt="">',desc:'Kuzgo’dan önce bas: 7 çeşit hızlı tur, refleks testi ve iki kişilik mod.'},
{id:'isiklar',title:'Işıkları Söndür',alias:'mantık bulmacası lamba pencere',cat:'Bulmaca',type:'Mantık',art:'<img src="/kapaklar/v3/isiklari-sondur.webp" width="840" height="600" alt="">',desc:'Komşu pencereler de değişiyor. Kuzgo konduğu ışığın düğmesine basmadan mahalleyi uyut.',href:'/isiklari-sondur/'},
{id:'serit',title:'Şerit Kaçışı',cat:'Yarış',type:'Günlük',art:'<img src="/kapaklar/v3/serit-kacisi.webp" width="840" height="600" alt="">',desc:'Kıl payı geç, ceviz kır, turboyla yolu aç. Kuzgo tavanda.',href:'/serit-kacisi/'}
];
if($('heroArt'))$('heroArt').innerHTML='<img src="/kapaklar/v3/plaka-oyunu.webp" width="840" height="600" alt="Plaka Kapışması"><span class="game-caption">81 İL · GÜNÜN YOLU</span>';
// The English page ships crawlable cards. Reuse their translated copy and URLs.
const english = document.documentElement.lang === 'en' && !!$('games');
const labels = {'Tümü':'All','Favoriler':'Favourites','İki kişilik':'Two players','Masa':'Board','Platform':'Platform','Simülasyon':'Simulation','Kelime':'Word','Bilgi':'Trivia','Beceri':'Skill','Yarış':'Racing','Yarışma':'Game shows','Günlük':'Daily','Yeni':'New','Prototip':'Prototype','Futbol':'Football','Bulmaca':'Puzzle','Hafıza':'Memory','Mantık':'Logic'};
const label = value => english ? labels[value] || value : value;
if (english) {
  for (const card of document.querySelectorAll('#games [data-game-id]')) {
    const game = games.find(item => item.id === card.dataset.gameId);
    if (!game) continue;
    game.alias = game.title;
    game.title = card.querySelector('h3').textContent;
    game.desc = card.querySelector('p').textContent;
    game.href = card.getAttribute('href');
  }
}
const languageTag = g => english && !href(g).startsWith('/en/') ? ' · TR' : '';
let filter='Tümü';
const prefsKey='kuzgun-portal-preferences-v1';
function prefs(){try{const v=JSON.parse(localStorage.getItem(prefsKey)||'{}');const valid=a=>Array.isArray(a)?[...new Set(a.filter(x=>games.some(g=>g.id===x)))]:[];return {favorites:valid(v?.favorites),recent:valid(v?.recent).slice(0,8)}}catch{return {favorites:[],recent:[]}}}
let preferences=prefs();
function savePrefs(){try{localStorage.setItem(prefsKey,JSON.stringify(preferences))}catch{}}
function markPlayed(id){preferences=prefs();preferences.recent=[id,...preferences.recent.filter(x=>x!==id)].slice(0,8);savePrefs()}
function toggleFavorite(id){preferences=prefs();const has=preferences.favorites.includes(id);preferences.favorites=has?preferences.favorites.filter(x=>x!==id):[...preferences.favorites,id];savePrefs();render();if(selected)updateGameFavorite()}
const routes={eslestir:'/hafiza-oyunu/',refleks:'/refleks-testi/',isiklar:'/isiklari-sondur/',serit:'/serit-kacisi/'};function href(g){return g.href||routes[g.id]||'/'}
const onlineRoutes={satranc:'satranc',tavla:'tavla',okey:'okey',mangala:'mangala',plaka:'plaka',sarnic:'fener',kutu:'kutu',mahalle:'mac'};
const koHome=!english&&!!$('games')&&!!$('koEntry');
function tile(g){const online=koHome&&onlineRoutes[g.id],f=preferences.favorites.includes(g.id);return '<article class="tile-wrap"><a class="tile" href="'+(online&&filter==='Online'?'/online/?oyun='+online:href(g))+'" ><div class="art">'+g.art+'<span class="tag">'+label(g.type)+'</span>'+(languageTag(g)?'<span class="game-lang" title="Game in Turkish" aria-label="Game in Turkish">TR</span>':'')+'</div><div class="info"><h3>'+g.title+'</h3><p>'+g.desc+'</p><b>'+(english?'PLAY':'OYNA')+' →</b></div></a>'+'<div class="alt"><span class="tur">'+label(g.cat)+'</span>'+(online?'<a class="koBadge" aria-label="'+g.title+' online oyna" href="/online/?oyun='+online+'">Online</a>':'')+'<button type="button" class="fav-btn"  data-fav="'+g.id+'" aria-label="'+(english?(f?'Remove from favourites: ':'Add to favourites: ')+g.title:g.title+(f?' favorilerden çıkar':' favorilere ekle'))+'" aria-pressed="'+f+'">'+(f?'♥':'♡')+'</button></div></article>'}
// Onizleme: oyunun kendi ekranindan alinmis kisa sessiz film. Dosya ancak basinca iner, ayni anda bir tane oynar.
const filmler=new Set(['hafiza-oyunu','isiklari-sondur']);
const filmAdi=g=>{const s=href(g).split('/').filter(x=>x&&x!=='en')[0];return filmler.has(s)?s:''};
const onizle=(()=>{
 let acik=null;
 const yaz=(b,on)=>{const t=on?(english?'Stop':'Durdur'):(english?'Preview':'Önizle');b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',b.dataset.ad+' · '+t);const y=b.querySelector('.kgStatus');if(y)y.textContent=(on?'Ⅱ  ':'▶  ')+t};
 function kapat(){if(!acik)return;const {b,kutu,v}=acik;acik=null;kutu.classList.remove('oynuyor');yaz(b,false);v.pause();v.replaceChildren();v.load();v.remove()}
 function ac(b,kutu,ad){
  kapat();const v=document.createElement('video');v.className='kgFilm';v.muted=v.defaultMuted=v.loop=v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.disablePictureInPicture=true;v.tabIndex=-1;
  for(const [u,t] of [['mp4','video/mp4'],['webm','video/webm']]){const k=document.createElement('source');k.src='/portal/film/'+ad+'.'+u+'?v=1';k.type=t;v.append(k)}
  const bu=acik={b,kutu,v};v.addEventListener('playing',()=>{if(acik===bu)kutu.classList.add('oynuyor')});v.lastChild.addEventListener('error',()=>{if(acik===bu)kapat()});
  kutu.append(v);yaz(b,true);v.play()?.catch(()=>{if(acik===bu&&v.paused)kapat()});gozcu?.observe(kutu);
 }
 const gozcu=typeof IntersectionObserver==='function'?new IntersectionObserver(l=>{for(const e of l)if(acik?.kutu===e.target&&!e.isIntersecting)kapat()}):null;
 addEventListener('pagehide',kapat);document.addEventListener('visibilitychange',()=>{if(document.hidden)kapat()});document.addEventListener('keydown',e=>{if(e.key==='Escape')kapat()});
 return {bagla(b,kutu,ad){yaz(b,false);b.onclick=()=>acik?.b===b?kapat():ac(b,kutu,ad)},ac,kapat,acikMi:b=>acik?.b===b};
})();
function bindFav(root){for(const btn of root.querySelectorAll('[data-fav]'))btn.onclick=()=>{const id=btn.dataset.fav;toggleFavorite(id);const newButton=root.querySelector('[data-fav="'+id+'"]');if(newButton)newButton.focus()}}
// Tek oyunluk turler yakin bir turle birlikte gosterilir.
const kume={Bulmaca:['Bulmaca','Kelime'],Bilgi:['Bilgi','Yarışma'],Beceri:['Beceri','Platform','Yarış']};
const clean=s=>s.toLocaleLowerCase(english?'en':'tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
function render(){preferences=prefs();if(!$('games')){if(selected)renderRelated();return}const q=clean($('search').value.trim());const shown=games.filter(g=>!g.archived).filter(g=>(filter==='Tümü'||(filter==='Online'?!!onlineRoutes[g.id]:filter==='Favoriler'?preferences.favorites.includes(g.id):(kume[filter]||[filter]).some(k=>g.cat===k||g.type===k||g.tags?.includes(k))))&&clean((koHome&&onlineRoutes[g.id]?'online çevrim içi ':'')+g.title+' '+(g.alias||'')+' '+label(g.cat)+' '+label(g.type)+' '+(g.tags||[]).map(label).join(' ')+' '+g.desc).includes(q));if(q)shown.sort((a,b)=>clean(b.title).includes(q)-clean(a.title).includes(q));document.body.classList.toggle('is-filtered',!!q);$('games').toggleAttribute('data-suz',filter!=='Tümü');$('listingTitle').textContent=english?(filter==='Tümü'?'All games':label(filter)):filter==='Tümü'?'Tüm oyunlar':filter==='Favoriler'?'Favorilerin':filter==='Yeni'?'Yeni oyunlar':filter==='Online'?'Online oyunlar':filter+' oyunları';$('count').textContent=shown.length+(english?(shown.length===1?' game':' games'):' oyun');$('empty').hidden=!!shown.length;$('empty').textContent=english?(filter==='Favoriler'&&!q?'Tap the heart on a game to save it here.':'No games match your search.'):filter==='Favoriler'&&!q?'Henüz favori eklemedin. Oyun kartındaki kalbe dokun.':'Bu aramaya uygun oyun bulunamadı.';$('games').innerHTML=shown.map(tile).join('');bindFav($('games'));const recent=preferences.recent.map(id=>games.find(g=>g.id===id&&!g.archived)).filter(Boolean);$('recentArea').hidden=!recent.length||!!q;$('recentList').innerHTML=recent.map(g=>'<a class="recent-link" href="'+href(g)+'"><span class="mini-art">'+g.art+'</span>'+g.title+languageTag(g)+'</a>').join('');if(typeof selected!=='undefined'&&selected)renderRelated()}
function renderRelated(){const related=games.filter(g=>!g.archived&&g.id!==selected.id).sort((a,b)=>Number(b.cat===selected.cat)-Number(a.cat===selected.cat)).slice(0,3);$('related').innerHTML=related.map(tile).join('');bindFav($('related'))}
function updateGameFavorite(){const f=preferences.favorites.includes(selected.id);$('gameFavorite').setAttribute('aria-pressed',String(f));$('gameFavorite').textContent=f?'♥ Favorilerden çıkar':'♡ Favorilere ekle'}
if($('filters'))for(const f of ['Tümü',...(koHome?['Online']:[]),'Günlük','Masa','İki kişilik','Bulmaca','Bilgi','Beceri','Simülasyon','Yeni','Favoriler']){const b=document.createElement('button');b.className='chip'+(f===filter?' active':'');b.textContent=label(f);b.setAttribute('aria-pressed',String(f===filter));b.onclick=()=>{const once=b.getBoundingClientRect().top;filter=f;for(const x of $('filters').children){x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))}render();/* Liste kisalinca basilan dugme ekranda ayni yerde kalir. */scrollTo({top:Math.max(0,scrollY+b.getBoundingClientRect().top-once),behavior:'instant'})};$('filters').append(b)}
if($('search'))$('search').oninput=render;
const key='kuzgun-portal-records-v1';function records(){try{const r=JSON.parse(localStorage.getItem(key)||'{}');return r&&typeof r==='object'&&!Array.isArray(r)?r:{}}catch{return {}}}function record(id,value,low){const r=records();const prior=typeof r[id]==='number'?r[id]:null;if(prior===null||(low?value<prior:value>prior)){r[id]=value;try{localStorage.setItem(key,JSON.stringify(r))}catch{}return true}return false}
let legacyMetricsPhase='menu';let cleanup=()=>{},result='',stats=(...a)=>$('stats').replaceChildren(...a.map(x=>{const n=document.createElement('span');n.className='stat';n.textContent=x;return n}));function status(t){$('status').textContent=t}function end(id,n,low,label){legacyMetricsPhase='result';window.HrafelGameSession?.complete();window.KuzgunSound?.play(id==='serit'?'crash':'win');const best=record(id,n,low);result=label+(best?' • Yeni rekor!':'');const rec=records()[id],tag=Array.from($('stats').children).find(x=>x.textContent.startsWith('Rekor:'));if(tag&&typeof rec==='number')tag.textContent='Rekor: '+rec+(id==='refleks'?' ms':'');status(result);$('share').hidden=false;$('restart').textContent='Tekrar oyna'}
function makeButton(text,fn,cls=''){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.onclick=fn;return b}
function newBoard(){const b=$('board');b.innerHTML='';b.className='game-board';return b}
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function memory(){const board=newBoard();board.classList.add('board-grid');const deck=shuffle(['◆','●','▲','☀','★','♣','✿','☾'].flatMap(s=>[s,s]));let first=-1,locked=false,moves=0,pairs=0,timer=0;const buttons=[];const update=()=>stats('Eş: '+pairs+'/8','Hamle: '+moves,'Rekor: '+(records().eslestir??'—'));update();status('Bir karta dokun.');for(let i=0;i<deck.length;i++){const b=makeButton('?',()=>{if(locked||b.disabled||first===i)return;legacyMetricsPhase='play';window.KuzgunSound?.play('card');b.textContent=deck[i];b.classList.add('revealed');b.setAttribute('aria-label','Kart '+(i+1)+': '+deck[i]);if(first<0){first=i;return}moves++;locked=true;const a=buttons[first];if(deck[first]===deck[i]){window.KuzgunSound?.play('confirm');pairs++;a.disabled=b.disabled=true;a.className=b.className='matched';first=-1;locked=false;update();if(pairs===8)end('eslestir',moves,true,moves+' hamlede tamamladın!')}else{window.KuzgunSound?.play('wrong');update();timer=setTimeout(()=>{for(const x of [a,b]){x.textContent='?';x.classList.remove('revealed');x.setAttribute('aria-label','Kapalı kart '+(buttons.indexOf(x)+1))}first=-1;locked=false},650)} });b.setAttribute('aria-label','Kapalı kart '+(i+1));buttons.push(b);board.append(b)}cleanup=()=>clearTimeout(timer)}
function reaction(){const board=newBoard();let phase='idle',samples=[],timer=0,start=0;const b=makeButton('Hazırım',click,'reflex ready');board.append(b);function display(){stats('Deneme: '+samples.length+'/5','Rekor: '+(records().refleks??'—')+' ms')}display();status('Hazırım düğmesine bas, sonra yeşili bekle.');function arm(){phase='wait';b.className='reflex';b.textContent='Bekle…';timer=setTimeout(()=>{phase='go';b.className='reflex go';b.textContent='ŞİMDİ!';start=performance.now()},1000+Math.random()*2200)}function click(){if(phase==='done')return;if(phase==='idle'){window.KuzgunSound?.play('click');arm();return}if(phase==='wait'){window.KuzgunSound?.play('wrong');clearTimeout(timer);phase='idle';b.className='reflex ready';b.textContent='Çok erken! Tekrar dene';status('Erken dokundun. Bu deneme sayılmadı.');return}if(phase==='go'){const ms=Math.max(1,Math.round(performance.now()-start));samples.push(ms);window.KuzgunSound?.play('confirm');display();if(samples.length===5){phase='done';b.disabled=true;b.className='reflex go';b.textContent='Bitti';const avg=Math.round(samples.reduce((a,v)=>a+v,0)/5);end('refleks',avg,true,'Ortalama '+avg+' ms');return}phase='idle';b.className='reflex ready';b.textContent=ms+' ms · Sonraki deneme';status('Hazır olduğunda tekrar bas.')}}cleanup=()=>clearTimeout(timer)}
function toggle(a,i){const r=Math.floor(i/5),c=i%5;for(const [y,x] of [[r,c],[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(y>=0&&y<5&&x>=0&&x<5)a[y*5+x]=!a[y*5+x]}
function lights(){const b=newBoard();b.classList.add('board-grid','lights');let a=Array(25).fill(false);const presses=shuffle(Array.from({length:25},(_,i)=>i)).slice(0,8);presses.forEach(i=>toggle(a,i));if(!a.some(Boolean))toggle(a,12);let moves=0,done=false;const btns=Array.from({length:25},(_,i)=>{const x=makeButton('',()=>{if(done)return;legacyMetricsPhase='play';window.KuzgunSound?.play('click');moves++;toggle(a,i);draw();if(!a.some(Boolean)){done=true;btns.forEach(x=>x.disabled=true);end('isiklar',moves,true,moves+' hamlede tüm ışıkları söndürdün!')}});b.append(x);return x});function draw(){btns.forEach((x,i)=>{x.classList.toggle('lit',a[i]);x.textContent=a[i]?'✦':'·';x.setAttribute('aria-label','Satır '+(Math.floor(i/5)+1)+', sütun '+(i%5+1)+': '+(a[i]?'Açık':'Kapalı'))});stats('Açık: '+a.filter(Boolean).length,'Hamle: '+moves,'Rekor: '+(records().isiklar??'—'))}draw();status('Bir lambayı seç; komşuları da değişir.');cleanup=()=>{}}
function race(){const b=newBoard(),grid=document.createElement('div');grid.className='race-grid';grid.setAttribute('aria-label','Yarış pisti');const cells=Array.from({length:21},()=>{const c=document.createElement('div');c.className='race-cell';grid.append(c);return c});b.append(grid);let lane=1,rows=Array(7).fill(-1),score=0,tick=0,timer=0,running=false,done=false;const ctr=document.createElement('div');ctr.className='race-controls';const left=makeButton('←',()=>move(-1)),right=makeButton('→',()=>move(1));left.setAttribute('aria-label','Sola geç');right.setAttribute('aria-label','Sağa geç');ctr.append(left,right);b.append(ctr);const start=makeButton('Yarışı başlat',run,'secondary');start.style.width='100%';b.append(start);function draw(){cells.forEach((x,i)=>{const r=Math.floor(i/3),c=i%3,car=r===6&&c===lane,block=rows[r]===c;x.className='race-cell'+(block?' block':'')+(car?' car':'');x.textContent=car?'▲':block?'■':''});stats('Skor: '+score,'Rekor: '+(records().serit??0))}function move(d){if(!running)return;const before=lane;lane=Math.max(0,Math.min(2,lane+d));if(before!==lane)window.KuzgunSound?.play('click');if(rows[6]===lane){crash();return}draw()}function crash(){running=false;done=true;clearTimeout(timer);left.disabled=right.disabled=true;end('serit',score,false,'Yarış bitti · '+score+' puan')}function step(){if(!running)return;const passed=rows.pop();if(passed!==-1)score++;rows.unshift(tick++%2===0?Math.floor(Math.random()*3):-1);if(rows[6]===lane){crash();return}draw();timer=setTimeout(step,Math.max(220,600-score*8))}function run(){if(done||running)return;window.KuzgunSound?.play('confirm');running=true;start.hidden=true;status('Engellerden kaç!');step()}function onkey(e){if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}}document.addEventListener('keydown',onkey);draw();status('Ok düğmeleriyle veya klavyeyle şerit değiştir.');cleanup=()=>{running=false;clearTimeout(timer);document.removeEventListener('keydown',onkey)}}
// The date a game entered (or came back to) the public catalogue sets the order, not the most recent edit.
if ($('releaseRow')) {
 const releases=[
  ['eslestir','2026-12-31T19:08:01+03:00','Kuzgo kart değiştiriyor','Kuzgo swaps cards'],
  ['isiklar','2026-12-31T19:08:00+03:00','Kuzgo düğmeye basıyor','Kuzgo hits the switch'],
  ['satranc','2026-12-29T12:10:26+03:00','Atını geliştir','Develop your knight'],
  ['dolmus','2026-12-28T12:28:39+03:00','Mavi Ankara V4','Blue Ankara V4'],
  ['kozbekci','2026-12-28T00:34:12+03:00','Prototip','Prototype'],
  ['sarnic','2026-12-28T00:01:05+03:00','İki kişilik','Co-op']
 ];
 const row=$('releaseRow'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const star=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fff7cb"/>';
 const stars=times(30,i=>star(i*71%321,i*43%86,1+i%2*.6));
 const pawn='<path d="M-6 -13a8 8 0 1 1 12 0L9 -3H-9Z M-11 -3h22v5h-22Z" stroke-width="2"/>';
 const wheel='<circle r="12" fill="#16203c"/><circle r="7" fill="#c9dce5"/><path d="M-6 0H6M0 -6V6" stroke="#52617b" stroke-width="3"/>';
 const scenes={
 satranc:()=>'<rect width="320" height="170" fill="#135451"/><rect x="45" y="-5" width="230" height="180" fill="#472e25"/>'+
 '<rect x="50" y="-7" width="222" height="185" fill="url(#kgChecks)"/><defs><pattern id="kgChecks" width="74" height="74" patternUnits="userSpaceOnUse" x="50" y="-7"><path fill="#ae6746" d="M0 0h37v37H0zM37 37h37v37H37z"/><path fill="#ffe2aa" d="M37 0h37v37H37zM0 37h37v37H0z"/></pattern></defs>'+
 times(6,i=>'<g transform="translate('+(68.5+i*37)+' '+(i===3?57:20)+')" fill="#272338" stroke="#15132b">'+pawn+'</g>')+
 times(6,i=>i===1?'':'<g transform="translate('+(68.5+i*37)+' '+(i===3?131:168)+')" fill="#fff7e0" stroke="#693619">'+pawn+'</g>')+
 '<path d="M105 159V85H142" fill="none" stroke="#146854" stroke-width="5" stroke-dasharray="6 5"/><circle cx="142" cy="85" r="16" fill="#3bc98f" opacity=".8"/><g class="kgKnight"><path d="M91 168h29l-3-6h-23zM95 162q0-8 12-14l-11 5-5-5 10-11v-6l7 5q14 0 9 26z" fill="#fffbed" stroke="#41243a" stroke-width="2.4" stroke-linejoin="round"/><circle cx="103" cy="142" r="2"/></g>',
 dolmus:()=>'<rect width="320" height="170" fill="#ffb673"/><circle cx="253" cy="45" r="32" fill="#ffe798"/><path fill="#ba6473" d="M0 89L85 46 150 81 225 59 320 85V130H0Z"/><g class="kgCity">'+times(14,i=>'<g transform="translate('+(i*50)+' '+(47+(i%7)*23%46)+')"><rect width="46" height="91" fill="'+['#574466','#794e69','#975870'][i%3]+'"/><path stroke="#ffd389" stroke-width="9" stroke-dasharray="8 6" d="M6 13h36M6 31h36"/></g>')+'</g><path d="M0 117H320V170H0Z" fill="#34324d"/><path class="kgLines" stroke="#ffe1aa" stroke-width="4" stroke-dasharray="34 26" d="M0 151H420"/><g class="kgBus"><rect x="60" y="55" width="182" height="81" rx="13" fill="#0c469b" stroke="#172346" stroke-width="4"/><path d="M61 108V71Q61 56 74 56H226Q241 56 241 71V108Z" fill="#239bff"/><rect x="104" y="41" width="93" height="19" rx="5" fill="#ffe47b"/><text x="150" y="55" fill="#232039" font-size="14" font-weight="900" text-anchor="middle">ANKARA</text>'+times(4,i=>'<rect x="'+(69+42*i)+'" y="67" width="36" height="32" rx="5" fill="#15395d"/><path d="M'+(75+i*42)+' 89l14-16" stroke="#638cb5" stroke-width="4"/>')+'<path stroke="#ffd75a" stroke-width="6" d="M60 109H242"/><rect x="230" y="116" width="14" height="9" rx="3" fill="#fffbce"/><path fill="#fff6ae" opacity=".38" d="M244 116L320 96V143L244 125Z"/></g><g transform="translate(96 132)"><g class="kgSpin">'+wheel+'</g></g><g transform="translate(205 132)"><g class="kgSpin">'+wheel+'</g></g>',
 kozbekci:()=>'<rect width="320" height="170" fill="#192349"/>'+stars+'<circle cx="251" cy="37" r="21" fill="#ffefbb"/><path d="M0 108L71 46 135 96 221 62 320 115V170H0Z" fill="#425682"/><path fill="#accce0" d="M45 69L71 46 98 67 73 61 68 69 64 61Z"/><path fill="#182a41" d="M0 120Q80 95 190 112T320 100V170H0Z"/>'+times(6,i=>'<path transform="translate('+[6,34,78,235,277,305][i]+' '+(60+i%3*13)+')" d="M0 0l-17 36h8l-15 25h48L9 36h8Z" fill="#0b1c30"/>')+'<ellipse cx="160" cy="141" rx="78" ry="11" fill="#ff7940" opacity=".3"/><g stroke="#89503d" stroke-width="13" stroke-linecap="round"><path d="M124 142l72-16m0 16l-72-16"/></g><g class="kgFlame"><path fill="#ff6636" d="M160 133Q111 130 137 82L147 96Q162 72 154 41Q184 61 178 99L191 79Q209 132 160 133Z"/><path fill="#ffdd54" d="M160 133Q135 132 148 104L154 113 167 80Q190 132 160 133Z"/></g>'+times(9,i=>'<g class="kgSparks" style="animation-delay:-'+i*.24+'s">'+star(130+i*39%62,91+i%4*8,2)+'</g>'),
 sarnic:()=>'<rect width="320" height="170" fill="#172143"/>'+times(3,i=>'<path transform="translate('+(i*116-6)+' 0)" d="M0 170V68Q50 -26 100 68V170" fill="#294269" stroke="#38527a" stroke-width="9"/>')+stars+'<path d="M0 143Q60 133 131 143T320 143V170H0Z" fill="#177692"/>'+times(3,i=>'<g transform="translate('+(10+i*110)+' '+(126-35*i)+')"><rect width="87" height="21" rx="5" fill="#101934"/><rect width="87" height="6" rx="3" fill="#76d3c9"/></g>')+['#ffbe44','#61eeff'].map((c,i)=>'<g class="'+(i?'kgWind':'kgLight')+'"><circle cx="'+(52+i*110)+'" cy="'+(110-i*35)+'" r="30" fill="'+c+'" opacity=".16"/><g transform="translate('+(52+i*110)+' '+(110-i*35)+')"><path d="M-14 15V-2Q0-29 14-2V15L6 11 0 15-7 11Z" fill="'+c+'"/><rect x="-8" y="-5" width="19" height="11" rx="5" fill="#142545"/>'+star(-1,0,2)+star(6,0,2)+'</g></g>').join('')
 };
 for(const g of games){
  if(g.releasedAt && Number.isFinite(Date.parse(g.releasedAt)) && Date.parse(g.releasedAt)<=Date.now() && !releases.some(r=>r[0]===g.id))
   releases.push([g.id,g.releasedAt,g.cat,label(g.cat)]);
 }
 const cards=releases.slice().sort((a,b)=>Date.parse(b[1])-Date.parse(a[1])).map(r=>[games.find(g=>!g.archived&&g.id===r[0]),...r.slice(1)]).filter(([g])=>g).slice(0,4);
 for(const [g,date,tr,en] of cards){
  const card=document.createElement('article');
  card.className='kgRelease';
  const time=new Intl.DateTimeFormat(english?'en-GB':'tr-TR',{day:'numeric',month:'short',timeZone:'Europe/Istanbul'}).format(new Date(date));
  card.innerHTML='<button type="button" class="kgClip" aria-pressed="false"><span class="kgPoster">'+g.art+'</span><svg viewBox="0 0 320 170" aria-hidden="true">'+(scenes[g.id]?.()||'')+'</svg><span class="kgStatus"></span></button><div class="kgInfo"><div><time datetime="'+date+'">'+time+'</time> · '+(english?en:tr)+'</div><a href="'+href(g)+'"><strong></strong><b>'+(english?'Play':'Oyna')+' ›</b></a></div>';
  card.querySelector('strong').textContent=g.title;
  const btn=card.querySelector('button');
  const film=filmAdi(g);
  if(film){btn.querySelector('svg').remove();btn.classList.add('kgFilmli');btn.dataset.ad=g.title;onizle.bagla(btn,btn,film);let hover;
   btn.onpointerenter=e=>{if(e.pointerType==='mouse'&&!reduced.matches)hover=setTimeout(()=>{if(!onizle.acikMi(btn))onizle.ac(btn,btn,film)},210)};btn.onpointerdown=()=>clearTimeout(hover);
   btn.onpointerleave=e=>{clearTimeout(hover);if(e.pointerType==='mouse'&&onizle.acikMi(btn))onizle.kapat()}}
  else if(!scenes[g.id]){btn.disabled=true;btn.querySelector('svg').remove()}
  row.append(card);
 }
 $('newReleases').hidden=!cards.length;
 let active,timer;
 function label(btn,on){
  btn.setAttribute('aria-pressed',String(on));
  const desc=on?(english?'Stop':'Durdur'):(english?'Preview':'Önizle');
  btn.lastElementChild.textContent=(on?'Ⅱ  ':'▶  ')+desc;
  btn.setAttribute('aria-label',btn.parentNode.querySelector('strong').textContent+' · '+desc);
 }
 function stop(){
  clearTimeout(timer);
  if(active){active.classList.remove('running');label(active,false);active=null}
 }
 function play(btn){
  stop();onizle.kapat();active=btn;label(btn,true);btn.classList.add('running');
  timer=setTimeout(stop,6200);
 }
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const e of entries)if(active===e.target&&!e.isIntersecting)stop()
 }):null;
 row.querySelectorAll('button:enabled:not(.kgFilmli)').forEach(btn=>{
  label(btn,false);observer?.observe(btn);
  btn.onclick=()=>active===btn?stop():play(btn);
  let hover;
  btn.onpointerenter=e=>{if(e.pointerType==='mouse'&&!reduced.matches)hover=setTimeout(()=>play(btn),210)};
  btn.onpointerdown=()=>clearTimeout(hover);
  btn.onpointerleave=e=>{clearTimeout(hover);if(e.pointerType==='mouse'&&active===btn)stop()};
 });
 window.addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
 for(const b of document.querySelectorAll('#newReleases header button'))b.onclick=()=>{
  stop();row.scrollBy({left:Number(b.value)*(row.firstElementChild.offsetWidth+14),behavior:reduced.matches?'instant':'smooth'})
 };
}

// Home only. A game opened from the portal is not necessarily a saved game.
if ($('games') && $('resumeDesk')) {
 const key='kg.aksam.local.v1';
 const board=$('resumeDesk'), more=$('sideStreet');
 const chess=games.find(g=>g.id==='satranc');
 const byPath=new Map(games.filter(g=>!g.archived).map(g=>[href(g),g]));
 function refreshDesk(){
  board.hidden=true;
  try{
   let raw=localStorage.getItem(key);
   if(!raw||raw.length>60000||!chess)return;
   const s=JSON.parse(raw);
   if(!s||!['practice','duel'].includes(s.mode)||!['w','b'].includes(s.seat)||
    !Array.isArray(s.moves)||!s.moves.length||s.moves.length>3000||
    !s.moves.every(m=>typeof m==='string'&&/^[a-h1-8KQRBNOx=+#-]{2,12}$/.test(m)))return;
   const type=s.mode==='duel'?(english?'Two players':'İki kişilik'):(english?'Against Kuzgo':'Kuzgo’ya karşı');
   $('deskDetail').textContent=type+' · '+(english?'Last move ':'Son hamle ')+s.moves.at(-1);
   board.hidden=false;
  }catch{}
 }
 const mapLinks=[...document.querySelectorAll('.sahne .spot')];
 const mapped=new Set(mapLinks.map(el=>new URL(el.getAttribute('href'),location.href).pathname));
 const extras=[...byPath].filter(([path])=>!mapped.has(path));
 if(extras.length){
  $('sideGames').innerHTML=extras.map(([path,g])=>'<a href="'+path+'"><span>'+g.art+'</span><strong>'+g.title+languageTag(g)+'</strong></a>').join('');
  more.hidden=false;
 }
 function trackOpen(e){
  if(e.defaultPrevented&&e.target.closest('button'))return;
  const a=e.target.closest('a[href]');
  if(!a||e.button>1)return;
  const u=new URL(a.getAttribute('href'),location.href);
  const game=u.origin===location.origin&&byPath.get(u.pathname);
  if(game)markPlayed(game.id);
 }
 document.addEventListener('click',trackOpen,true);
 document.addEventListener('auxclick',trackOpen,true);
 window.addEventListener('pageshow',()=>{refreshDesk();render()});
 window.addEventListener('storage',e=>{
  if(e.key===key||e.key===null)refreshDesk();
  if(e.key===prefsKey||e.key===null)render()
 });
 refreshDesk()
}

const gameId=document.body.dataset.game||new URLSearchParams(location.search).get('oyun');const selected=games.find(g=>g.id===gameId&&!g.href);render();
if(selected&&!document.body.dataset.game){location.replace(href(selected))} else if(selected){markPlayed(selected.id);updateGameFavorite();renderRelated();$('gameFavorite').onclick=()=>toggleFavorite(selected.id);const focusMode=on=>{document.body.classList.toggle('focus-mode',on);$('focus').setAttribute('aria-pressed',String(on));$('focus').textContent=on?'⛶ Normal boyuta dön':'⛶ Oyun alanını büyüt';window.scrollTo(0,0)};$('focus').onclick=()=>focusMode(!document.body.classList.contains('focus-mode'));document.addEventListener('keydown',e=>{if(e.key==='Escape')focusMode(false)});if($('home'))$('home').hidden=true;$('game').hidden=false;if($('search'))$('search').hidden=true;$('gameCat').textContent=selected.cat+' · '+selected.type;if(!document.body.dataset.game){$('gameTitle').textContent=selected.title;$('gameDesc').textContent=selected.desc;document.title=selected.title+' | Kuzgun Oyun'}const launch=()=>{window.HrafelGameSession?.restart();legacyMetricsPhase='menu';cleanup();result='';$('share').hidden=true;$('restart').textContent='Yeniden başla';({'eslestir':memory,'refleks':reaction,'isiklar':lights,'serit':race})[gameId]()};$('restart').onclick=launch;launch();$('share').onclick=async()=>{const msg=selected.title+' — '+result+'\n'+location.origin+href(selected);try{if(navigator.share){await navigator.share({title:selected.title,text:msg});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(msg);status('Sonuç kopyalandı!')}catch{prompt('Sonucu kopyala:',msg)}}}
const legacyHashes=new Set(["#vizyon","#kulube","#arsiv","#gunluk","#kuzgo","#basin","#sss","#iletisim","#studyo","#kuzgo-not","#yayin"]);function legacyNavigate(){if(legacyHashes.has(location.hash))location.replace("https://hrafel.com/"+location.hash)}legacyNavigate();window.addEventListener("hashchange",legacyNavigate);

if(document.body.dataset.game==='eslestir'||document.body.dataset.game==='isiklar')window.HrafelGameSession?.watch(()=>({phase:legacyMetricsPhase,mode:'standard',active:true,stage:1,turnBased:true}));
