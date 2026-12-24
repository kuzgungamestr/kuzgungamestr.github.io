const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),E=require('../../kelime-bulmaca/engine.js');
const P=vm.runInNewContext(fs.readFileSync(__dirname+'/../../kelime-bulmaca/puzzles.js','utf8')+'\nPUZZLES');
assert.equal(P.length,14);assert.equal(E.normalize('ışık çığ öşü i'), 'IŞIKÇIĞÖŞÜİ');
for(const p of P){
 assert.equal(p.entries.length,6);assert.ok(p.w<=12&&p.h<=12);const cells=E.cells(p);const connected=new Set([p.entries[0].id]);for(let i=0;i<6;i++)for(const c of cells.values())if(c.entries.some(id=>connected.has(id)))for(const id of c.entries)connected.add(id);assert.equal(connected.size,6);
 for(const e of p.entries)for(const x of E.positions(e)){assert.equal(cells.get(x.key).c,x.c);assert.ok(x.x>=0&&x.y>=0&&x.x<p.w&&x.y<p.h)}
 const s=E.initial(p);assert.equal(E.submit(p,s,p.entries[0].id,'X'),'length');let wrong='Z'.repeat(p.entries[0].answer.length);assert.equal(E.submit(p,s,p.entries[0].id,wrong),'wrong');assert.equal(s.errors,1);
 for(let i=0;i<3;i++){assert.ok(E.hint(p,s,p.entries[0].id))}assert.equal(E.hint(p,s,p.entries[0].id),null);
 for(let i=0;i<6;i++){const e=p.entries[i];assert.equal(E.submit(p,s,e.id,e.answer),i===5?'finished':'correct')}
 assert.equal(E.score(s),530);assert.equal(E.sanitize(p,JSON.parse(JSON.stringify(s))).finished,true);assert.equal(E.submit(p,s,p.entries[0].id,'wrong'),'ignored');
 console.log(p.theme,p.w+'×'+p.h,cells.size+' hücre', '6/6 çözüldü');
}
assert.equal(E.dateKey(new Date('2026-12-23T21:30:00Z')),'2026-12-24');assert.equal(E.choose('2026-12-24',14),0);assert.equal(E.choose('2026-12-23',14),13);assert.equal(E.choose('2027-01-07',14),0);
assert.equal(E.streak({'2026-12-23':{finished:true},'2026-12-24':{finished:true}},'2026-12-24'),2);
console.log('14/14 puzzle, 84 clues, hints, scoring, restoration, date, streak passed');
for(const p of P)for(let h=0;h<=3;h++)for(let er=0;er<=80;er++){
 const points=Math.max(0,600-20*h-10*er),t=E.target(String(p.id),[points,h,er].join('-'),P.length);
 assert.ok(t);assert.equal(t.id,p.id);const s={solved:p.entries.map(e=>e.id),hints:Array(h).fill('x'),errors:er};assert.equal(E.compare(s,t),0);
 if(er>0)assert.ok(E.compare({...s,errors:er-1},t)>0);
}
for(const [id,t] of [['14','600-0-0'],['01','600-0-0'],['-1','600-0-0'],['0','600-3-9'],['0','601-0-0'],['0','0-4-100'],['0','0-0-10000'],['0','1-0-0'],['0','600-0-0x']])assert.equal(E.target(id,t,P.length),null);
console.log('4536 target combinations, strict input, score and tie ordering passed');
