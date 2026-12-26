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
