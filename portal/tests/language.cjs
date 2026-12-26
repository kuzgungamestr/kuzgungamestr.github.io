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
check('en-US','/','/en/');
check('de','/?utm_source=x','/en/?utm_source=x');
check('tr','/','/en/','en');
check('en','/',null,'tr');
check('fr','/','/en/','blocked');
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
console.log('PASS 14 language cases, shared street and assets,',ids.length,'catalogue entries');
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
