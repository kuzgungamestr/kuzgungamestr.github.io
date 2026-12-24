const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../../gunun-nobeti/index.html'),'utf8').match(/<script>\s*"use strict";([\s\S]*?)<\/script>/)[1].split('function show(id)')[0];
const ctx=vm.createContext({});vm.runInContext(src,ctx);
function run(s){return vm.runInContext(s,ctx)}
A.equal(run('CASES.length'),18);
for(let day=1;day<=31;day++){let k='2026-12-'+String(day).padStart(2,'0');A.equal(run('dailyCases("'+k+'").length'),3);A.equal(run('new Set(dailyCases("'+k+'").map(c=>c.id)).size'),3);A.equal(run('JSON.stringify(dailyCases("'+k+'"))===JSON.stringify(dailyCases("'+k+'"))'),true)}
for(const [d,ok] of [['2026-12-24',true],['2026-12-17',true],['2026-12-16',false],['2026-12-25',false],['2026-11-31',false],['2026-2-01',false],['2026-12-00',false],['',false]])A.equal(run('validDate('+JSON.stringify(d)+',"2026-12-24")'),ok)
for(const [h,ok] of [['#meydan=3-480',true],['#meydan=0-0',true],['#meydan=2-300',true],['#meydan=2-321',false],['#meydan=2-199',false],['#meydan=3-999',false],['#meydan=0-1',false],['#meydan=4-400',false],['#meydan=3-030',false],['#meydan=1-1<script>',false]])A.equal(!!run('validTarget('+JSON.stringify(h)+')'),ok)
A.equal(run('compareResult(3,300,{correct:2,score:320})'),1);A.equal(run('compareResult(2,310,{correct:2,score:320})'),-1);A.equal(run('compareResult(2,320,{correct:2,score:320})'),0);
console.log('18 cases / 31 deterministic dates / archive bounds / target bounds / result comparator PASS')
