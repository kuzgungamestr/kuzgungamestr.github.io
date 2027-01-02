'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../..');
const h=fs.readFileSync(path.join(root,'yayinci-oyunlari/index.html'),'utf8'),home=fs.readFileSync(path.join(root,'index.html'),'utf8'),sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
assert(h.includes('<html lang="tr">'));assert(h.includes('<link rel="canonical" href="https://kuzgungames.com.tr/yayinci-oyunlari/">'));
assert.equal((h.match(/<h1>/g)||[]).length,1);assert.equal((h.match(/class="launch"/g)||[]).length,17);assert.equal((h.match(/class="solo"/g)||[]).length,17);

// The hub stays static. Allow exactly one inline data block, with no src or other attributes,
// and the shared visit counter (1 Jan 2027).
const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
assert.equal((h.match(/<script\b/gi) || []).length, 2);
assert.equal((h.match(/<script src="\/portal\/sayac\.js\?v=\d+" defer><\/script>/g) || []).length, 1);
const block = h.match(ld);
assert(block && block.index < h.indexOf('</head>'), 'Expected inline JSON-LD in head');
const data = JSON.parse(block[1]);
assert.equal(data['@context'], 'https://schema.org');
const graph = JSON.parse(home.match(ld)[1])['@graph'];
function hubNode(type) {
  const matches = data['@graph'].filter(node => node['@type'] === type);
  assert.equal(matches.length, 1, type);
  return matches[0];
}
const site = hubNode('WebSite'), org = hubNode('Organization');
const page = hubNode('CollectionPage'), formats = hubNode('ItemList');
const origin = 'https://kuzgungames.com.tr';
assert.equal(site['@id'], origin + '/#site');
assert.deepEqual(site.alternateName, graph.find(n => n['@type'] === 'WebSite').alternateName);
assert.equal(org['@id'], 'https://hrafel.com/#org');
assert.equal(site.publisher['@id'], org['@id']);
assert.equal(page.publisher['@id'], org['@id']);
assert.equal(page.isPartOf['@id'], site['@id']);
assert.equal(page.url, origin + '/yayinci-oyunlari/');
assert.equal(page.inLanguage, 'tr');
assert.equal(page.name, h.match(/<title>([^<]+)<\/title>/)[1]);
assert.equal(page.description, h.match(/<meta name="description" content="([^"]+)">/)[1]);
assert.equal(formats['@id'], page.url + '#formats');
assert.equal(page.mainEntity['@id'], formats['@id']);

// Pair each format with its original studio, unchanged solo and classic routes; preserve card order.
const expected = [
  ['/yayinci-oyunlari/orijinal.html?oyun=plaka','/plaka-oyunu/','/plaka-oyunu/yayin.html'],
  ['/yayinci-oyunlari/orijinal.html?oyun=miras','/sehir-dedektifi/','/sehir-dedektifi/?yayin=1'],
  ['/yayinci-oyunlari/orijinal.html?oyun=lezzet','/sehir-dedektifi/?tema=lezzet','/sehir-dedektifi/?tema=lezzet&yayin=1'],
  ['/yayinci-oyunlari/orijinal.html?oyun=bilgi','/bilgi-yarismasi/','/bilgi-yarismasi/?yayin=1'],
  ['/yayinci-oyunlari/orijinal.html?oyun=kutu','/kutu-yarismasi/','/kutu-yarismasi/?yayin=1'],
  ['/yayinci-oyunlari/orijinal.html?oyun=nobet','/gunun-nobeti/',null],
  ['/yayinci-oyunlari/orijinal.html?oyun=kelime','/kelime-bulmaca/',null],
  ['/yayinci-oyunlari/orijinal.html?oyun=hafiza','/hafiza-oyunu/',null],
  ['/yayinci-oyunlari/orijinal.html?oyun=isik','/isiklari-sondur/',null],
  ['/yayinci-oyunlari/orijinal.html?oyun=refleks','/refleks-testi/',null],
  ['/yayinci-oyunlari/orijinal.html?oyun=kazi','/kazi-var/',null],
  ['/yayinci-oyunlari/orijinal.html?oyun=fener','/fener-ve-poyraz/',null],
  ['/yayinci-oyunlari/orijinal.html?oyun=mac','/iki-kisilik-futbol/',null],
  ['/yayinci-oyunlari/orijinal.html?oyun=satranc','/satranc-aksam-masasi/',null],
  ['/yayinci-oyunlari/orijinal.html?oyun=tavla','/tavla-oyna/',null],
  ['/yayinci-oyunlari/orijinal.html?oyun=mangala','/mangala-oyna/',null],
  ['/yayinci-oyunlari/orijinal.html?oyun=okey','/okey-oyna/',null]
];
const section = h.match(/<section id="formats"[^>]*>([\s\S]*?)<\/section>/)[1];
const articles = [...section.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g)];
assert.equal(articles.length, expected.length);
assert.equal(formats.numberOfItems, articles.length);
assert.equal((h.match(/class="classic"/g)||[]).length,5,'Only real legacy host routes');
const groups=[...section.matchAll(/<div class="format-group" id="([^"]+)"/g)].map(m=>m[1]);
assert.deepEqual(groups,['sohbet','meydan','birlikte']);
for (const [i,id] of groups.entries()) {
 const part=section.split('id="'+id+'"')[1].split('<div class="format-group"')[0];
 assert.equal((part.match(/<article\b/g)||[]).length,[9,2,6][i],id);
 assert(section.includes('href="#'+id+'"'));
}
assert(h.includes('17 orijinal oyun formatı'));
assert.deepEqual(formats.itemListElement, articles.map(([, card], i) => {
  const name = card.match(/<h4>([^<]+)<\/h4>/)[1];
  const launch = card.match(/<a class="launch" href="([^"]+)"/)[1].replace(/&amp;/g, '&');
  const solo = card.match(/<a class="solo" href="([^"]+)"/)[1].replace(/&amp;/g, '&');
  const classic = card.match(/<a class="classic" href="([^"]+)"/)?.[1].replace(/&amp;/g, '&') ?? null;
  assert.deepEqual([launch, solo, classic], expected[i], name);
  return { '@type': 'ListItem', position: i + 1, name, url: origin + launch };
}));
assert(h.includes('<summary>İlk yayınımda hangi oyunu seçeyim?</summary>'));
assert(h.includes('<summary>Yayın açıklamasına ne yazabilirim?</summary>'));

for(const x of [...h.matchAll(/(?:href|src)="(\/[^"]+)"/g)]){let u=new URL(x[1].replace(/&amp;/g,'&'),'https://kuzgungames.com.tr');let p=path.join(root,u.pathname);if(u.pathname.endsWith('/'))p=path.join(p,'index.html');assert(fs.existsSync(p),u.pathname)}
assert(home.includes('class="stream-hub-link" href="/yayinci-oyunlari/"'));assert.equal((sitemap.match(/https:\/\/kuzgungames.com.tr\/yayinci-oyunlari\//g)||[]).length,1);
assert(h.includes('Otomatik oy toplama yok'));assert(h.includes('eşzamanlı çevrimiçi çok oyunculu oturum değildir'));assert(h.includes('https://obsproject.com/kb/window-capture-sources'));
// The catalogue grows; assert its current truthful static count rather than the 15-game launch snapshot.
const list=graph.find(n=>n['@type']==='ItemList'),cards=[...home.split('id="games">')[1].split('<noscript>')[0].matchAll(/class="tile" href="([^"]+)"/g)].map(m=>m[1]);
assert(list&&cards.length>=15);assert.equal(list.numberOfItems,cards.length);assert.equal(list.itemListElement.length,cards.length);assert.equal(new Set(cards).size,cards.length);
for(const [,solo] of expected)assert(cards.includes(solo.split('?')[0]),solo+' not in main catalogue');
function lum(s){let a=s.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]}
for(const [a,b] of [['ffffff','1a1a47'],['c6c2e6','1a1a47'],['c6c2e6','2a2b63'],['231c3d','ffc93c'],['d9d3f5','4d38a0'],['efecfb','4d38a0'],['ffffff','1b2360'],['ff8a6e','1a1a47'],['ffffff','d8392b']]){let l=[lum(a),lum(b)].sort((x,y)=>y-x);assert((l[0]+.05)/(l[1]+.05)>=4.5,a+' / '+b+' '+(l[0]+.05)/(l[1]+.05))}
assert(h.includes('/portal/home.css?v=14') && h.includes('/portal/home-fonts.css?v=1'), 'Shared portal styles');
assert(h.includes('class="portal-home publisher-room"'));
console.log('Static crawlable host/solo anchors, real local assets, canonical & sitemap, JSON-LD only, current catalogue count, 9 main color contrast pairs PASS');
