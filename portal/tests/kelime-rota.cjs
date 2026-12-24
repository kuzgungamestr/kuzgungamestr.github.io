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
