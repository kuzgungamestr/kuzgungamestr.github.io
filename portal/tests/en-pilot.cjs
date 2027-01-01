// Offline checks only. Run from the repository root with node portal/tests/en-pilot.cjs.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const origin = 'https://kuzgungames.com.tr';
const sitemap = fs.readFileSync('sitemap.xml','utf8');
const routes = ['', 'iki-kisilik-futbol/', 'fener-ve-poyraz/', 'refleks-testi/', 'tavla-oyna/', 'cati-kuryesi/', 'tam-bacadan/'];
const titles = new Set(), descriptions = new Set();
let files = 0;
for (const route of routes) {
  for (const lang of ['tr','en']) {
    const path = (lang === 'en' ? '/en/' : '/') + route;
    const url = origin + path;
    const html = fs.readFileSync('.' + path + 'index.html','utf8');
    assert(html.includes('<html lang="'+lang+'"'),path);
    assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
    assert(html.includes('rel="canonical" href="'+url+'"'),path);
    assert.equal(sitemap.split('<loc>'+url+'</loc>').length,2,path);
    for (const alt of ['tr','en','x-default']) {
      const target = origin+(alt === 'en' ? '/en/' : '/')+route;
      assert(html.includes('rel="alternate" hreflang="'+alt+'" href="'+target+'"'),path);
    }
    titles.add(html.match(/<title>([^<]+)<\/title>/)[1]);
    descriptions.add(html.match(/<meta name="description" content="([^"]+)"/)[1]);
    const json = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
    const nodes = json.flatMap(o=>o['@graph'] || [o]);
    assert(nodes.some(o=>o.url===url && o.inLanguage===lang),path);
    if (route) assert(nodes.some(o=>[].concat(o['@type']).includes('VideoGame') && o.url===url),path);
    if (path==='/en/') assert.equal(nodes.find(o=>o['@type']==='ItemList').itemListElement.length,6);
    assert.equal(html.split('/portal/sayac.js').length,2);
    for(const [,ref] of html.matchAll(/<(?:a|link|img|script|source)\b[^>]*?\s(?:href|src)="([^"]+)"/g)){
      const link=new URL(ref,url);
      if(link.origin!==origin) continue;
      const file='.'+decodeURIComponent(link.pathname);
      assert(fs.existsSync(file), path+' => '+ref);
      files++;
    }
    console.log('PASS',path);
  }
}
assert.equal(titles.size,14);
assert.equal(descriptions.size,14);
console.log('Unique titles and descriptions, 14 pages, local references checked:',files);
