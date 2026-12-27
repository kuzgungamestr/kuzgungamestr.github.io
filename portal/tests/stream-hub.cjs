'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'../..');
const h=fs.readFileSync(path.join(root,'yayinci-oyunlari/index.html'),'utf8'),home=fs.readFileSync(path.join(root,'index.html'),'utf8'),sitemap=fs.readFileSync(path.join(root,'sitemap.xml'),'utf8');
assert(h.includes('<html lang="tr">'));assert(h.includes('<link rel="canonical" href="https://kuzgungames.com.tr/yayinci-oyunlari/">'));
assert.equal((h.match(/<h1>/g)||[]).length,1);assert.equal((h.match(/class="launch"/g)||[]).length,5);assert.equal((h.match(/class="solo"/g)||[]).length,5);
// Only inline, parseable JSON-LD is allowed. Reject executable scripts and external sources.
const data = [...h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
assert.equal(data.length,1);
assert(!/<script\b/i.test(h.replace(data[0][0],'')));
const nodes=JSON.parse(data[0][1])['@graph'];
const page=nodes.find(n=>n['@type']==='CollectionPage');
const formats=nodes.find(n=>n['@type']==='ItemList');
assert.equal(page.url,'https://kuzgungames.com.tr/yayinci-oyunlari/');
assert.equal(page.publisher['@id'],'https://hrafel.com/#org');
assert.equal(page.mainEntity['@id'],formats['@id']);
assert.equal(formats.numberOfItems,5);
const names=[...h.matchAll(/<h3>([^<]+)<\/h3>/g)].map(m=>m[1]);
const expected=['/plaka-oyunu/yayin.html','/sehir-dedektifi/?yayin=1','/sehir-dedektifi/?tema=lezzet&yayin=1','/bilgi-yarismasi/?yayin=1','/kutu-yarismasi/?yayin=1'];
const launch=[...h.matchAll(/class="launch" href="([^"]+)"/g)].map(x=>x[1].replace(/&amp;/g,'&'));assert.deepEqual(launch,expected);
assert.deepEqual(formats.itemListElement,launch.map((url,i)=>({
  '@type':'ListItem',position:i+1,name:names[i],url:'https://kuzgungames.com.tr'+url
})));
for(const x of [...h.matchAll(/(?:href|src)="(\/[^"]+)"/g)]){let u=new URL(x[1].replace(/&amp;/g,'&'),'https://kuzgungames.com.tr');let p=path.join(root,u.pathname);if(u.pathname.endsWith('/'))p=path.join(p,'index.html');assert(fs.existsSync(p),u.pathname)}
assert(home.includes('class="stream-hub-link" href="/yayinci-oyunlari/"'));assert.equal((sitemap.match(/https:\/\/kuzgungames.com.tr\/yayinci-oyunlari\//g)||[]).length,1);
assert(h.includes('Otomatik oy toplama yok'));assert(h.includes('eşzamanlı çevrimiçi çok oyunculu oturum değildir'));assert(h.includes('https://obsproject.com/kb/window-capture-sources'));
// The catalogue grows; assert its current truthful static count rather than the 15-game launch snapshot.
const graph=JSON.parse(home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const list=graph.find(n=>n['@type']==='ItemList'),cards=[...home.split('id="games">')[1].split('<noscript>')[0].matchAll(/class="tile" href="([^"]+)"/g)].map(m=>m[1]);
assert(list&&cards.length>=15);assert.equal(list.numberOfItems,cards.length);assert.equal(list.itemListElement.length,cards.length);assert.equal(new Set(cards).size,cards.length);
function lum(s){let a=s.match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2]}
for(const [a,b] of [['12243b','f7f4ec'],['526473','f7f4ec'],['c04424','fffdf7'],['c04424','f7f4ec'],['fff5e5','132a41'],['f8f1df','101b2b'],['bac9db','1b2a40'],['ff9877','1b2a40'],['13263e','ffd18a']]){let l=[lum(a),lum(b)].sort((x,y)=>y-x);assert((l[0]+.05)/(l[1]+.05)>=4.5,a+' / '+b+' '+(l[0]+.05)/(l[1]+.05))}
console.log('Static crawlable host/solo anchors, real local assets, canonical & sitemap, JSON-LD only, current catalogue count, 9 main color contrast pairs PASS');
