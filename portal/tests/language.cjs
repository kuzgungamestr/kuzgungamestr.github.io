const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const code = fs.readFileSync('portal/language.js', 'utf8');
function check(language, path, expected, saved, agent='Browser') {
  const origin = 'https://kuzgungames.com.tr';
  let target;
  const window = {};
  vm.runInNewContext(code, {
    window, URL, location:{href:origin+path, replace:value=>target=value},
    document:{querySelectorAll:()=>[]}, navigator:{language,userAgent:agent},
    localStorage:{getItem(){if(saved==='blocked') throw Error(); return saved;}}
  });
  assert.equal(target,expected ? origin+expected : undefined,language+' '+path);
  assert.equal(!!window.kuzgunChangingLanguage,!!expected);
}
check('tr-TR','/',null);
check('en-US','/',null);
check('de','/?utm_source=x',null);
check('tr','/','/en/','en');
check('en','/',null,'en','Googlebot/2.1');
check('en','/?lang=tr',null,'en');
check('en','/tavla-oyna/',null,'en');
check('en','/',null,'tr');
check('fr','/',null,'blocked');
check('fr','/?lang=tr',null,'blocked');
check('en','/',null,null,'Googlebot/2.1');
for(const path of ['/en/','/#gizlilik','/?oyun=refleks','/refleks-testi/','/en/tavla-oyna/','/fener-ve-poyraz/?oda=3#rota=solo-2-4500']) check('en',path,null);
const tr=fs.readFileSync('index.html','utf8'), en=fs.readFileSync('en/index.html','utf8');
for(const regex of [/class="spot" id="([^"]+)"/g,/stylesheet" href="([^"]+)"/g,/<script [^>]*src="([^"]+)"/g]){
  const list=s=>Array.from(s.matchAll(regex),m=>m[1]);
  assert.deepEqual(list(en),list(tr));
}
const ids=fs.readFileSync('portal/arcade.js','utf8').split('\n').filter(l=>l.startsWith("{id:'")&&!l.includes('archived:true')).map(l=>l.split("'")[1]);
assert.deepEqual(Array.from(en.matchAll(/data-game-id="([^"]+)"/g),m=>m[1]),ids);
console.log('PASS 17 language cases, shared street and assets,',ids.length,'catalogue entries');
// Keep the crawlable catalogue and the browser catalogue aligned.
const grid=tr.split('id="games">')[1].split('<noscript>')[0];
const cards=Array.from(grid.matchAll(/class="tile" href="([^"]+)".*?<h3>([^<]+)<\/h3><p>([^<]+)<\/p>/g));
const graph=JSON.parse(tr.split('application/ld+json">')[1].split('</script>')[0])['@graph'];
const list=graph.find(n=>n['@type']==='ItemList');
assert.equal(cards.length,ids.length);
assert.equal(new Set(cards.map(c=>c[1])).size,ids.length);
assert.equal(list.numberOfItems,cards.length);
assert.equal(list.itemListElement.length,cards.length);
for(const [i,[,path,name,description]] of cards.entries()){
  const row=list.itemListElement[i];
  assert.equal(row.position,i+1);
  assert.equal(row.item.url,'https://kuzgungames.com.tr'+path);
  assert.equal(row.item.name,name);
  assert.equal(row.item.description,description);
  assert(en.includes('data-game-id="'+ids[i]+'" href="'+path+'"') || en.includes('data-game-id="'+ids[i]+'" href="/en'+path+'"'));
}
console.log('PASS static cards and JSON-LD',cards.length);

// Keep the platform identity consistent across both localized catalogues.
for (const [html,lang,pathname] of [[tr,'tr','/'],[en,'en','/en/']]) {
  const nodes=JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0])['@graph'];
  const byType=type=>nodes.find(n=>n['@type']===type);
  const site=byType('WebSite'), page=byType('CollectionPage'), games=byType('ItemList');
  assert.equal(site.name,'Kuzgun Oyun');
  assert(!site.alternateName.includes('Kuzgun Games'));
  assert(site.alternateName.includes('Kuzgun Games by Hrafel Studio'));
  assert.equal(site.publisher['@id'],'https://hrafel.com/#org');
  assert.equal(byType('Organization')['@id'],site.publisher['@id']);
  assert.equal(page.publisher['@id'],site.publisher['@id']);
  assert.equal(page.isPartOf['@id'],site['@id']);
  assert.equal(page.inLanguage,lang);
  assert.equal(page.url,'https://kuzgungames.com.tr'+pathname);
  assert(html.includes('rel="canonical" href="'+page.url+'"'));
  assert(page.name.includes('Hrafel Studio') && html.includes('<title>'+page.name+'</title>'));
  assert(html.includes('name="description" content="'+page.description+'"'));
  assert.equal(page.mainEntity['@id'],games['@id']);
  assert.equal(games.numberOfItems,games.itemListElement.length);
}
console.log('PASS TR/EN platform identity and catalogue metadata');

// Check the four English game pages in PR #16 independently of their localized titles.
const aliases = ['Kuzgun Games by Hrafel Studio', 'kuzgungames.com.tr'];
assert.deepEqual(graph.find(n => n['@type'] === 'WebSite').alternateName, aliases);
for (const slug of ['cati-kuryesi', 'fener-ve-poyraz', 'iki-kisilik-futbol', 'tam-bacadan', 'tavla-oyna']) {
  const html = fs.readFileSync('en/' + slug + '/index.html', 'utf8');
  const url = 'https://kuzgungames.com.tr/en/' + slug + '/';
  const nodes = JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0])['@graph'];
  const site = nodes.find(n => n['@type'] === 'WebSite');
  const page = nodes.find(n => n['@type'] === 'WebPage');
  assert.deepEqual(site.alternateName, aliases, slug);
  assert.equal(site.name, 'Kuzgun Oyun', slug);
  assert.equal(site['@id'], 'https://kuzgungames.com.tr/#site', slug);
  assert.equal(site.publisher['@id'], 'https://hrafel.com/#org', slug);
  assert.equal(page.isPartOf['@id'], site['@id'], slug);
  assert.equal(page.inLanguage, 'en', slug);
  assert.equal(page.url, url, slug);
  assert(html.includes('rel="canonical" href="' + url + '"'), slug);
  const game = nodes.find(n => n['@id'] === page.mainEntity['@id']);
  assert.deepEqual(game['@type'], ['VideoGame', 'WebApplication'], slug);
  assert.equal(game.url, url, slug);
}
console.log('PASS English game site identity and canonical URLs');
for(const [language,saved,tip] of [['en-GB',null,true],['en','tr',false],['de',null,false],['tr-TR',null,false]]){
 let offered,store=saved;
 const group={before:el=>offered=el.child};
 const doc={createElement:()=>({append(n){this.child=n},addEventListener(k,fn){this.click=fn}}),body:{classList:{contains:()=>true}},querySelector:()=>group,querySelectorAll:()=>offered?[offered]:[]};
 vm.runInNewContext(code,{document:doc,URL,window:{},location:{href:'https://kuzgungames.com.tr/'},navigator:{language},localStorage:{getItem:()=>store,setItem:(k,v)=>store=v}});
 assert.equal(!!offered,tip);
 if(tip){assert.equal(offered.href,'/en/');offered.click();assert.equal(store,'en')}
}
console.log('PASS first visit and saved language preference');
