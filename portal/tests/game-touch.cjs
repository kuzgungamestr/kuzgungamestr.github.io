const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const pages=[
  "online/index.html",
  "yayinci-oyunlari/studio.html",
  "yayinci-oyunlari/orijinal.html",
  "dolmus-oyunu/harita.html",
  "iki-kisilik-futbol/klasik.html",
  "kazi-var/klasik.html",
  "kazi-var/v5-klasik.html",
  "kazi-var/vinc.html",
  "satranc-aksam-masasi/index.html",
  "bilgi-yarismasi/index.html",
  "bilgi-yarismasi/tur.html",
  "bilgi-yarismasi/yayin.html",
  "cati-kuryesi/index.html",
  "en/cati-kuryesi/index.html",
  "tam-bacadan/index.html",
  "en/tam-bacadan/index.html",
  "dolmus-oyunu/index.html",
  "dolmus-oyunu/klasik/index.html",
  "dolmus-oyunu/yokus.html",
  "fener-ve-poyraz/dikey.html",
  "fener-ve-poyraz/eski.html",
  "fener-ve-poyraz/index.html",
  "en/fener-ve-poyraz/index.html",
  "gunun-nobeti/index.html",
  "hafiza-oyunu/index.html",
  "iki-kisilik-futbol/eski.html",
  "iki-kisilik-futbol/index.html",
  "en/iki-kisilik-futbol/index.html",
  "isiklari-sondur/index.html",
  "kazi-var/index.html",
  "kedi-kuyrugu/index.html",
  "kelime-bulmaca/index.html",
  "kelime-bulmaca/ranked.html",
  "kozbekci/index.html",
  "kutu-yarismasi/index.html",
  "kutu-yarismasi/yayin.html",
  "mangala-oyna/eski.html",
  "mangala-oyna/index.html",
  "mangala-oyna/online.html",
  "mangala-oyna/taktik.html",
  "okey-oyna/eski.html",
  "okey-oyna/index.html",
  "plaka-oyunu/index.html",
  "plaka-oyunu/yayin.html",
  "refleks-testi/index.html",
  "en/refleks-testi/index.html",
  "salkim-sacak/index.html",
  "sehir-dedektifi/eski.html",
  "sehir-dedektifi/index.html",
  "sekerci-dukkani/index.html",
  "serit-kacisi/index.html",
  "tavla-oyna/index.html",
  "tavla-oyna/taktik.html",
  "en/tavla-oyna/index.html"
];
const css=fs.readFileSync(path.join(root,'portal/game-touch.css'),'utf8');
for(const page of pages){
 const html=fs.readFileSync(path.join(root,page),'utf8');
 assert.equal((html.match(/href="\/portal\/game-touch\.css\?v=1"/g)||[]).length,1,page);
 assert(html.indexOf('game-touch.css')<html.toLowerCase().indexOf('</head>'),page);
}
for(const page of ['index.html','en/index.html','kozbekci/SESLER.html','portal/pano-k7x4m2/index.html'])assert(!fs.readFileSync(path.join(root,page),'utf8').includes('game-touch.css'),page);
assert(css.includes('-webkit-user-select: none') && css.includes('-webkit-touch-callout: none'));
assert(css.includes('input, textarea, select') && css.includes('-webkit-user-select: text') && css.includes('[contenteditable]'));
assert(!/touch-action\s*:|pointer-events\s*:/.test(css),'Must not alter gesture or pointer behavior');
console.log('PASS: '+pages.length+' game pages, editable controls and non-game scope');
