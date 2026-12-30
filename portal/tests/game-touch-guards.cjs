'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {runInNewContext} = require('node:vm');
const {inventory, asset, preflight, read, inspect} = require('./game-touch-webkit.cjs');
const source = read('portal/tests/game-touch.cjs');
const pages = inventory(source);
test('no duplicate, dropped or unreviewed special routes', () => {
  for (const next of [pages.slice(1), [...pages,pages[0]], [...pages,'new/online.html'],
    pages.map(p=>p.endsWith('/yokus.html')?'other/index.html':p)])
    assert.throws(()=>inventory('const pages='+JSON.stringify(next)+';'));
});
test('missing ranked control fails', () => {
  assert.throws(()=>preflight(pages, p=>p.endsWith('/ranked.html') ?
    read(p).replace('id="hard"', 'id="gone"') : read(p)), /button#hard/);
});
test('only the current document and local CSS pass', () => {
  const base='https://touch.invalid/';
  const allow=(u,t,m='GET')=>asset(u,m,t,pages[0]);
  assert.equal(allow(base+pages[0]+'?hrafel_qa=1','document'),pages[0]);
  assert.equal(allow(base+'portal/game-touch.css?v=1','stylesheet'),'portal/game-touch.css');
  for (const args of [[base+pages[1],'document'],[base+'portal/sayac.js','script'],
    [base+'metric.css','fetch'],[base+'a.css','stylesheet','POST'],
    ['https://external.invalid/a.css','stylesheet'],['http://touch.invalid/a.css','stylesheet'],
    [base+'%2e%2e%2fx.css','stylesheet'],['wss://touch.invalid/a.css','websocket']])
    assert.equal(allow(...args),null);
});
test('simulated prefixed CSS, callout and selection failures', () => {
  const button={id:'start',value:'none',menu:'none'};
  const input={id:'joinCode',value:'text',menu:'default'};
  const link={href:'https://touch.invalid/portal/game-touch.css?v=1',
    getAttribute:()=>'/portal/game-touch.css?v=1',sheet:{cssRules:[{}]}};
  const env={URL,location:{origin:'https://touch.invalid'},CSS:{supports:()=>true},
    document:{body:{value:'none',menu:'none'},querySelectorAll:s=>
      s.startsWith('head')?[link]:s.startsWith('button')?[button]:s.startsWith('input')?[input]:[]},
    getComputedStyle:e=>({webkitUserSelect:e.value,getPropertyValue:()=>e.menu})};
  const errors=()=>runInNewContext('('+inspect.toString()+')(["button#start"])',env).errors.length;
  assert.equal(errors(),0);
  button.value='text'; assert.equal(errors(),1);
  input.value='none'; assert.equal(errors(),2);
  button.value='none'; button.menu='default'; assert.equal(errors(),2);
  link.sheet.disabled=true; assert.equal(errors(),3);
});
test('classic Dolmus resolves CSS relative to its local base only', () => {
  const page = 'dolmus-oyunu/klasik/index.html';
  const get = p => {
    if (p === page) return '<base href="../"><link rel="stylesheet" href="klasik/mahalle.css?v=1"><button></button>';
    assert.equal(p, 'dolmus-oyunu/klasik/mahalle.css');
    return 'body{}';
  };
  assert.equal(preflight([page], get).css, 1);
  assert.throws(() => preflight([page], p => get(p).replace('../', 'https://external.invalid/')), /external base/);
});
