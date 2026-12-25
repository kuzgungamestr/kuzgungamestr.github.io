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
const frozen=["12,4,8","13,1,10","11,16,15","9,14,18","7,5,3","1,13,3","6,5,18","7,9,16","10,12,8","17,4,11","2,15,14","12,3,4","18,6,16","8,2,13","14,15,10","9,17,7","1,5,11","7,10,5","11,15,16","9,6,3","18,14,4","13,12,8","2,17,1","2,17,6","9,8,1","12,3,18","13,16,4","5,14,7","15,11,10","13,18,7","3,16,10","11,17,9","14,5,4","1,2,15","8,12,6","18,14,8","1,17,5","16,11,12","2,10,4","9,13,7","15,3,6","3,4,9","8,1,14","18,13,16","15,12,10","11,7,5","2,6,17","14,11,10","6,2,9","13,1,16","7,18,15","12,5,4","3,8,17","9,1,11","13,15,3","7,12,5","6,17,16","8,18,14","10,4,2","4,7,12","11,16,13","18,9,8"];
const actual=run('JSON.stringify(Array.from({length:62},(_,i)=>new Date(Date.parse("2026-12-25T00:00:00Z")-i*86400000).toISOString().slice(0,10)).map(k=>dailyCases(k).map(c=>c.id).join(",")))');
A.deepEqual(JSON.parse(actual),frozen);
const cases=JSON.parse(run('JSON.stringify([...CASES,...NEW_CASES])'));A.equal(cases.length,36);A.equal(new Set(cases.map(c=>c.title)).size,36);A.equal(new Set(cases.map(c=>c.id)).size,36);
for(const c of cases.slice(18)){A.equal(c.visitor.length,3);A.equal(c.register.length,3);A.ok(c.rule&&c.why&&c.scene);A.ok(c.rule.length<=100);A.ok(c.scene.length<=100)}
for(const choice of ['pass','verify','deny'])A.equal(cases.slice(18).filter(c=>c.answer===choice).length,6);
const dates=JSON.parse(run('JSON.stringify(Array.from({length:366},(_,i)=>new Date(Date.parse(CUTOVER+"T00:00:00Z")+i*86400000).toISOString().slice(0,10)).map(k=>dailyCases(k).map(c=>c.id)))'));
A.equal(new Set(dates.slice(0,6).flat()).size,18);A.ok(dates.slice(0,6).flat().every(x=>x>18));for(let i=6;i+12<=366;i+=12)A.equal(new Set(dates.slice(i,i+12).flat()).size,36);
for(let seed=0;seed<50;seed++){const values=JSON.parse(run('JSON.stringify((()=>{let deck=[],out=[];for(let i=0;i<6;i++){const p=practiceCases(deck,'+seed+');out.push(...p.cases.map(c=>c.id));deck=p.rest}return out})())'));A.equal(new Set(values).size,18);A.ok(values.every(x=>x>18))}
console.log('36 unique cases / 62 frozen old days / 366 new schedule days / 50 practice decks PASS');
