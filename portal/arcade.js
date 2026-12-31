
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
{id:'bacadan',title:'Tam Bacadan',alias:'Chimney Crow yılbaşı',cat:'Beceri',type:'Yeni',releasedAt:'2027-01-01T02:10:00+03:00',art:'<img src="/kapaklar/v3/tam-bacadan.webp" width="840" height="600" alt="">',desc:'Gece yarısına 60 saniye. Kuzgo uçar, sen dokun, hediye bacadan girsin.',href:'/tam-bacadan/'},
{id:'satranc',title:'Kuzgun Satranç',alias:'Akşam Masası Kahve Masası chess',cat:'Masa',type:'Yeni',tags:['İki kişilik','Günlük'],art:'<img src="/kapaklar/v3/satranc-aksam-masasi.webp" width="840" height="600" alt="">',desc:'Kuzgo’ya karşı oyna, aynı ekranda bir arkadaşınla maç yap veya 300 taktiği çöz.',href:'/satranc-aksam-masasi/'},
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
{id:'serit',title:'Şerit Kaçışı',cat:'Yarış',type:'Günlük',art:'<img src="/kapaklar/v3/serit-kacisi.webp" width="840" height="600" alt="">',desc:'Kıl payı geç, ceviz kır, turboyla yolu aç. Kuzgo tavanda.',href:'/serit-kacisi/'},
{id:'kozbekci',title:'Közbekçi',cat:'Beceri',type:'Prototip',tags:['Yeni','Simülasyon'],art:'<img src="/kapaklar/v3/kozbekci.webp" width="840" height="600" alt="">',desc:'Bozkırda kaynak topla, ocağını güçlendir ve üç gece Zemheri’ye karşı dayan. Oynanabilir prototip.',href:'/kozbekci/'}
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
function tile(g){const online=koHome&&onlineRoutes[g.id],f=preferences.favorites.includes(g.id);return '<article class="tile-wrap"><a class="tile" href="'+(online&&filter==='Online'?'/online/?oyun='+online:href(g))+'" ><div class="art">'+g.art+'<span class="tag">'+label(g.type)+'</span>'+(languageTag(g)?'<span class="game-lang" title="Game in Turkish" aria-label="Game in Turkish">TR</span>':'')+'</div><div class="info"><h3>'+g.title+'</h3><p>'+g.desc+'</p><b>'+(english?'PLAY':'OYNA')+' →</b></div></a>'+(filmAdi(g)?'<div class="onizle"><button type="button" data-film="'+filmAdi(g)+'" data-ad="'+g.title+'"><span class="kgStatus"></span></button></div>':'')+'<div class="alt"><span class="tur">'+label(g.cat)+'</span>'+(online?'<a class="koBadge" aria-label="'+g.title+' online oyna" href="/online/?oyun='+online+'">Online</a>':'')+'<button type="button" class="fav-btn"  data-fav="'+g.id+'" aria-label="'+(english?(f?'Remove from favourites: ':'Add to favourites: ')+g.title:g.title+(f?' favorilerden çıkar':' favorilere ekle'))+'" aria-pressed="'+f+'">'+(f?'♥':'♡')+'</button></div></article>'}
// Onizleme: oyunun kendi ekranindan alinmis kisa sessiz film. Dosya ancak basinca iner, ayni anda bir tane oynar.
const filmler=new Set('satranc-aksam-masasi kozbekci plaka-oyunu sehir-dedektifi fener-ve-poyraz sekerci-dukkani salkim-sacak kutu-yarismasi bilgi-yarismasi cati-kuryesi gunun-nobeti dolmus-oyunu okey-oyna tavla-oyna mangala-oyna iki-kisilik-futbol kazi-var kedi-kuyrugu kelime-bulmaca hafiza-oyunu refleks-testi isiklari-sondur serit-kacisi tam-bacadan'.split(' '));
const filmAdi=g=>{const s=href(g).split('/').filter(x=>x&&x!=='en')[0];return filmler.has(s)?s:''};
const onizle=(()=>{
 let acik=null;
 const yaz=(b,on)=>{const t=on?(english?'Stop':'Durdur'):(english?'Preview':'Önizle');b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',b.dataset.ad+' · '+t);const y=b.querySelector('.kgStatus');if(y)y.innerHTML=(on?'Ⅱ':'▶')+'<span>'+t+'</span>'};
 function kapat(){if(!acik)return;const {b,kutu,v}=acik;acik=null;kutu.classList.remove('oynuyor');yaz(b,false);v.pause();v.replaceChildren();v.load();v.remove()}
 function ac(b,kutu,ad){
  kapat();const v=document.createElement('video');v.className='kgFilm';v.muted=v.defaultMuted=v.loop=v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('aria-hidden','true');v.disablePictureInPicture=true;v.tabIndex=-1;
  for(const [u,t] of [['mp4','video/mp4'],['webm','video/webm']]){const k=document.createElement('source');k.src='/portal/film/'+ad+'.'+u+'?v=2';k.type=t;v.append(k)}
  const bu=acik={b,kutu,v};v.addEventListener('playing',()=>{if(acik===bu)kutu.classList.add('oynuyor')});v.lastChild.addEventListener('error',()=>{if(acik===bu)kapat()});
  kutu.append(v);yaz(b,true);v.play()?.catch(()=>{if(acik===bu&&v.paused)kapat()});gozcu?.observe(kutu);
 }
 const gozcu=typeof IntersectionObserver==='function'?new IntersectionObserver(l=>{for(const e of l)if(acik?.kutu===e.target&&!e.isIntersecting)kapat()}):null;
 addEventListener('pagehide',kapat);document.addEventListener('visibilitychange',()=>{if(document.hidden)kapat()});document.addEventListener('keydown',e=>{if(e.key==='Escape')kapat()});
 return {bagla(b,kutu,ad){yaz(b,false);b.onclick=()=>acik?.b===b?kapat():ac(b,kutu,ad)},ac,kapat,acikMi:b=>acik?.b===b};
})();
function bindFilm(root){for(const b of root.querySelectorAll('[data-film]'))onizle.bagla(b,b.parentNode,b.dataset.film)}
function bindFav(root){for(const btn of root.querySelectorAll('[data-fav]'))btn.onclick=()=>{const id=btn.dataset.fav;toggleFavorite(id);const newButton=root.querySelector('[data-fav="'+id+'"]');if(newButton)newButton.focus()}}
// Tek oyunluk turler yakin bir turle birlikte gosterilir.
const kume={Bulmaca:['Bulmaca','Kelime'],Bilgi:['Bilgi','Yarışma'],Beceri:['Beceri','Platform','Yarış']};
// <arama> Site aramasi. Kelimeler oyuncunun yazacagi gunluk sozlerdir; en uygun olan basa yazilir, sira ona gore cikar.
// Baskasinin oyun ya da marka adi yazilmaz. Denetim: node portal/tests/arama.cjs
const aranan={
 bacadan:['yılbaşı yeni yıl noel kış kar hediye baca çatı kuzgo tek dokunuş nişan','new year christmas winter snow gift present chimney drop one touch'],
 satranc:['satranç şah mat vezir taş tahta masa oyunu zeka strateji taktik bulmaca kahve iki kişilik','chess checkmate board strategy brain tactics puzzle two player'],
 plaka:['plaka kodu il iller şehir türkiye trafik bilgi ezber harita coğrafya yol araba araç yarışma iki kişilik','licence license plate number cities provinces turkey turkiye geography quiz road car two player'],
 sehir:['şehir bulma harita türkiye coğrafya dedektif il iller konum tahmin bilgi yemek gezi','map geography city cities turkey turkiye guess location detective quiz'],
 sarnic:['iki kişilik arkadaş birlikte ortak ışık rüzgar platform bulmaca macera sarnıç kule ikili zıplama','two player co-op coop together friend platform light wind puzzle adventure'],
 sekerci:['şeker patlatma üçlü eşleştirme dükkan tatlı pasta bulmaca çocuk müşteri','candy match three sweets shop puzzle kids'],
 salkim:['balon patlatma üzüm sapan nişan atış renk eşleştirme meyve top çocuk','bubble shooter balloon grape slingshot aim fruit colour color match kids'],
 kutu:['kutu açma şans tahmin teklif para ödül yarışma program televizyon risk iki kişilik','box boxes luck deal offer game show guess prize two player'],
 merdiven:['bilgi yarışması soru cevap genel kültür test quiz tarih coğrafya spor sınav merdiven','quiz trivia question answer general knowledge test'],
 kurye:['zıplama atlama koşu koşma parkur çatı kurye paket platform engel macera','jump jumping run running parkour roof courier parcel platform'],
 nobet:['güvenlik bekçi nöbet kimlik kontrol kapı polis görevli memur meslek belge simülasyon','security guard id check gate papers shift job simulation'],
 dolmus:['minibüs dolmuş otobüs şoför sürücü araba sürme araç yolcu taşıma ankara direksiyon trafik simülasyon meslek','minibus bus driver driving car passenger ankara traffic simulation'],
 okey:['okey 101 taş ıstaka masa kahve dört kişilik düz okey arkadaş','okey rummy tiles board cafe four player'],
 tavla:['tavla zar pul masa kahve iki kişilik arkadaş vapur','backgammon dice board two player ferry'],
 mangala:['mangala taş ceviz kuyu zeka strateji masa geleneksel türk iki kişilik','mancala board strategy brain traditional turkish two player'],
 mahalle:['futbol maç top gol penaltı şut spor iki kişilik arkadaş kale mahalle','football soccer ball goal sport two player friend street'],
 kazi:['kazı altın hazine define maden kanca arkeoloji eser toprak müze taş iki kişilik','dig digging gold treasure mine hook archaeology museum two player'],
 kedi:['kedi yılan hayvan balık toplama kuyruk sokak çocuk','cat cats snake animal fish collect tail kids'],
 kelime:['bulmaca kelime harf sözcük çapraz türkçe günlük kare zeka','word words letters crossword puzzle daily brain'],
 eslestir:['hafıza eşleştirme kart eş bulma bellek zeka çocuk resim kağıt','memory cards pairs match brain kids'],
 refleks:['refleks testi hız tepki hızlı tıklama dokunma süre iki kişilik','reflex reflexes reaction speed test tap click fast two player'],
 isiklar:['ışık lamba mantık zeka pencere bulmaca elektrik gece çocuk','lights lamp logic brain window puzzle switch night'],
 serit:['araba yarışı yarış araç sürme hız otoyol trafik kaçış şerit sürücü direksiyon turbo','car cars racing race driving speed highway traffic turbo lane'],
 kozbekci:['hayatta kalma savunma kule ateş ocak kış kar buz canavar savaş dövüş aksiyon macera 3d üç boyutlu','survival defence defense tower fire winter snow ice monster fight action adventure 3d']
};
const clean=s=>s.toLocaleLowerCase(english?'en':'tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');
const sozler=s=>clean(s).split(/[^a-z0-9]+/).filter(Boolean);
const bosSoz=new Set('oyun oyunu oyunlar oyunlari oyna oynama oynamak oyunlarimiz game games play free ucretsiz bedava ve ile icin the a an of and'.split(' '));
const sozSay={'2':english?'two':'iki','4':english?'four':'dort'};
// Sozun kendisi, basi ya da ekli hali uyar: "arab", "araba", "arabalar". yakin acikken tek harf yanlis da gecer.
const tekHarf=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;const x=a.slice(i),y=b.slice(i);return x.slice(1)===y.slice(1)||x.slice(1)===y||x===y.slice(1)||x[0]===y[1]&&x[1]===y[0]&&x.slice(2)===y.slice(2)};
const uyar=(soz,q,yakin)=>soz.startsWith(q)||(soz.length>3&&q.startsWith(soz))||(yakin&&q.length>3&&(tekHarf(soz,q)||soz.length>q.length&&tekHarf(soz.slice(0,q.length),q)));
function aramaKur(q){
 let t=sozler(q).map(x=>sozSay[x]||x);const dolu=t.filter(x=>!bosSoz.has(x));
 // Son soz yarim yazilmis olabilir ("araba oy"): baska soz varsa ve "oyun"un basiysa aranmaz.
 if(dolu.length>1&&/^(oy|oyu|gam)$/.test(dolu.at(-1)))dolu.pop();
 return dolu
}
function puanla(g,dizi,hepsi,yakin){
 g.arama??=[sozler(g.title),sozler((aranan[g.id]?.[english?1:0]||'')+' '+(g.alias||'')),sozler([label(g.cat),label(g.type),...(g.tags||[]).map(label),koHome&&onlineRoutes[g.id]?'online çevrim içi':'',g.desc].join(' '))];
 let top=0,tutan=0;
 for(const q of dizi){
  const [ad,soz,diger]=g.arama;
  let p=ad.some(x=>uyar(x,q,yakin))?4:diger.some(x=>uyar(x,q,yakin))?1:0;
  // Tam ayni soz, yalniz basi tutandan once gelir ("yaris" once araba yarisi, sonra yarisma).
  soz.forEach((x,i)=>{if(uyar(x,q,yakin))p=Math.max(p,3-i*.04+(x===q?.6:0))});
  if(p)tutan++;top+=p
 }
 return hepsi&&tutan<dizi.length?0:top
}
function araOyun(liste,q){
 const dizi=aramaKur(q);if(!dizi.length)return liste;
 for(const [hepsi,yakin] of [[true,false],[true,true],[false,false]]){
  const s=liste.map(g=>[g,puanla(g,dizi,hepsi,yakin)]).filter(x=>x[1]>0);
  if(s.length)return s.sort((a,b)=>b[1]-a[1]).map(x=>x[0])
 }
 return []
}
// </arama>
function render(){preferences=prefs();if(!$('games')){if(selected)renderRelated();return}const q=$('search').value.trim();const uygun=games.filter(g=>!g.archived).filter(g=>(filter==='Tümü'||(filter==='Online'?!!onlineRoutes[g.id]:filter==='Favoriler'?preferences.favorites.includes(g.id):(kume[filter]||[filter]).some(k=>g.cat===k||g.type===k||g.tags?.includes(k)))));const shown=q?araOyun(uygun,q):uygun;document.body.classList.toggle('is-filtered',!!q);$('games').toggleAttribute('data-suz',filter!=='Tümü');$('listingTitle').textContent=english?(filter==='Tümü'?'All games':label(filter)):filter==='Tümü'?'Tüm oyunlar':filter==='Favoriler'?'Favorilerin':filter==='Yeni'?'Yeni oyunlar':filter==='Online'?'Online oyunlar':filter+' oyunları';$('count').textContent=shown.length+(english?(shown.length===1?' game':' games'):' oyun');$('empty').hidden=!!shown.length;$('empty').textContent=english?(filter==='Favoriler'&&!q?'Tap the heart on a game to save it here.':'No games match your search.'):filter==='Favoriler'&&!q?'Henüz favori eklemedin. Oyun kartındaki kalbe dokun.':'Bu aramaya uygun oyun bulunamadı.';onizle.kapat();$('games').innerHTML=shown.map(tile).join('');bindFav($('games'));bindFilm($('games'));const recent=preferences.recent.map(id=>games.find(g=>g.id===id&&!g.archived)).filter(Boolean);$('recentArea').hidden=!recent.length||!!q;$('recentList').innerHTML=recent.map(g=>'<a class="recent-link" href="'+href(g)+'"><span class="mini-art">'+g.art+'</span>'+g.title+languageTag(g)+'</a>').join('');if(typeof selected!=='undefined'&&selected)renderRelated()}
function renderRelated(){const related=games.filter(g=>!g.archived&&g.id!==selected.id).sort((a,b)=>Number(b.cat===selected.cat)-Number(a.cat===selected.cat)).slice(0,3);onizle.kapat();$('related').innerHTML=related.map(tile).join('');bindFav($('related'));bindFilm($('related'))}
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
  ['bacadan','2027-01-01T02:10:00+03:00','Yılbaşı oyunu','New Year game'],
  ['eslestir','2026-12-31T19:08:01+03:00','Kuzgo kart değiştirir','Kuzgo swaps cards'],
  ['isiklar','2026-12-31T19:08:00+03:00','Kuzgo düğmeye basar','Kuzgo hits the switch'],
  ['satranc','2026-12-29T12:10:26+03:00','Atını geliştir','Develop your knight'],
  ['dolmus','2026-12-28T12:28:39+03:00','Mavi Ankara V4','Blue Ankara V4'],
  ['kozbekci','2026-12-28T00:34:12+03:00','Prototip','Prototype'],
  ['sarnic','2026-12-28T00:01:05+03:00','İki kişilik','Co-op']
 ];
 const row=$('releaseRow'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 for(const g of games){
  if(g.releasedAt && Number.isFinite(Date.parse(g.releasedAt)) && Date.parse(g.releasedAt)<=Date.now() && !releases.some(r=>r[0]===g.id))
   releases.push([g.id,g.releasedAt,g.cat,label(g.cat)]);
 }
 const cards=releases.slice().sort((a,b)=>Date.parse(b[1])-Date.parse(a[1])).map(r=>[games.find(g=>!g.archived&&g.id===r[0]),...r.slice(1)]).filter(([g])=>g).slice(0,4);
 for(const [g,date,tr,en] of cards){
  const card=document.createElement('article');
  card.className='kgRelease';
  const time=new Intl.DateTimeFormat(english?'en-GB':'tr-TR',{day:'numeric',month:'short',timeZone:'Europe/Istanbul'}).format(new Date(date));
  card.innerHTML='<button type="button" class="kgClip" aria-pressed="false"><span class="kgPoster">'+g.art+'</span><span class="kgStatus"></span></button><div class="kgInfo"><div><time datetime="'+date+'">'+time+'</time> · '+(english?en:tr)+'</div><a href="'+href(g)+'"><strong></strong><b>'+(english?'Play':'Oyna')+' ›</b></a></div>';
  card.querySelector('strong').textContent=g.title;
  const btn=card.querySelector('button');
  const film=filmAdi(g);
  if(film){btn.dataset.ad=g.title;onizle.bagla(btn,btn,film);let hover;
   btn.onpointerenter=e=>{if(e.pointerType==='mouse'&&!reduced.matches)hover=setTimeout(()=>{if(!onizle.acikMi(btn))onizle.ac(btn,btn,film)},210)};btn.onpointerdown=()=>clearTimeout(hover);
   btn.onpointerleave=e=>{clearTimeout(hover);if(e.pointerType==='mouse'&&onizle.acikMi(btn))onizle.kapat()}}
  else btn.disabled=true;
  row.append(card);
 }
 $('newReleases').hidden=!cards.length;
 for(const b of document.querySelectorAll('#newReleases header button'))b.onclick=()=>{
  onizle.kapat();row.scrollBy({left:Number(b.value)*(row.firstElementChild.offsetWidth+14),behavior:reduced.matches?'instant':'smooth'})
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
