/* Kelime Rotası: 90 original editions and full legacy compatibility. */
const A=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),E=require('../../kelime-bulmaca/engine'),V=require('../../kelime-bulmaca/rota-v2');
const P=vm.runInNewContext(fs.readFileSync(__dirname+'/../../kelime-bulmaca/puzzles.js','utf8')+'\n'+fs.readFileSync(__dirname+'/../../kelime-bulmaca/puzzles-new.js','utf8')+'\nPUZZLES');
A.equal(P.length,104,'14 legacy + 90 distinct original editions');A.equal(new Set(P.map(p=>p.id)).size,P.length);
const newP=P.slice(V.LEGACY),seen=new Map(),clues=new Set();
for(const p of P){const grid=E.cells(p);A.equal(p.entries.length,6);A.ok(p.w<=12&&p.h<=12);let connected=new Set([p.entries[0].id]);for(let i=0;i<6;i++)for(const c of grid.values())if(c.entries.some(id=>connected.has(id)))for(const id of c.entries)connected.add(id);A.equal(connected.size,6);for(const e of p.entries){for(const pos of E.positions(e)){A.ok(pos.x>=0&&pos.y>=0&&pos.x<p.w&&pos.y<p.h);A.equal(grid.get(pos.key).c,pos.c)}}
 if(p.id>=V.LEGACY){for(const [k,c] of grid){const [x,y]=k.split(',').map(Number);for(const [dx,dy,dir] of [[1,0,'across'],[0,1,'down']]){const next=grid.get((x+dx)+','+(y+dy));if(next)A.ok(c.entries.some(id=>next.entries.includes(id)&&p.entries.find(e=>e.id===id).dir===dir),'illegal adjacency '+p.theme)}}A.ok(p.entries.some(e=>e.id===p.trap));for(const e of p.entries){A.ok(!clues.has(e.clue));clues.add(e.clue);A.ok(!e.clue.toLocaleUpperCase('tr-TR').split(/[^A-ZÇĞİÖŞÜ]+/).includes(e.answer));A.ok(!seen.has(e.answer)||p.id-seen.get(e.answer)>=14,e.answer);seen.set(e.answer,p.id)}}
}
let accepted=0,bonuses=0;
for(let seed=0;seed<880;seed++){
 const p=P[seed%P.length],hard=seed%3===0,s=V.initial(p,hard);
 for(let i=0;i<6;i++){const e=p.entries[(i+seed)%6],known=E.letters(p,s);for(const [j,k] of V.cells(e).entries()){if(!known.has(k)){const fold=V.fold(e.answer[j]);if(fold!==e.answer[j])accepted++;V.setLetter(p,s,e.id,j,fold,true)}}
  const r=V.submit(p,s,e.id);A.ok(r==='correct'||r==='finished',p.theme+' '+e.answer+' '+r)}
 A.equal(V.status(s),'won');const expected=p.id>=V.LEGACY?650:600;A.equal(V.score(s),expected);if(p.id>=V.LEGACY)bonuses++;
 const token=V.shareToken(p,s),target=V.target(String(p.id),token,'2027-12-25');A.ok(target);A.equal(V.compare(s,target),0);A.equal(V.score(V.sanitize(p,JSON.parse(JSON.stringify(s)),hard)),expected);
}
const p=P[14],trap=p.entries.find(e=>e.id===p.trap);
function fill(p,s,e,mode='correct'){const locked=E.letters(p,s);for(const [i,k] of V.cells(e).entries())if(!locked.has(k))V.setLetter(p,s,e.id,i,mode==='correct'?e.answer[i]:mode,false)}
let s=V.initial(p);A.ok(V.hint(p,s,trap.id));fill(p,s,trap);A.equal(V.submit(p,s,trap.id),'correct');A.equal(s.trapBonus,false);A.equal(V.score(s),80);
s=V.initial(p,true);A.equal(V.hint(p,s,trap.id),null);fill(p,s,trap,'Z');A.equal(V.submit(p,s,trap.id),'wrong');A.equal(V.submit(p,s,trap.id),'same');s=V.sanitize(p,JSON.parse(JSON.stringify(s)),true);A.equal(V.submit(p,s,trap.id),'same');V.setLetter(p,s,trap.id,0,'B');A.equal(V.submit(p,s,trap.id),'wrong');V.setLetter(p,s,trap.id,0,'Y');A.equal(V.submit(p,s,trap.id),'lost');A.equal(V.status(s),'lost');A.equal(V.shareToken(p,s),null);
const before=E.dayNumber(V.CUTOVER);A.equal(V.dailyId(E.dayKey(before)),V.LEGACY);A.equal(new Set(Array.from({length:90},(_,i)=>V.dailyId(E.dayKey(before+i)))).size,90);
for(let i=0;i<90;i++){const d=E.dayKey(before+i);A.ok(V.playable(V.LEGACY+i,d));if(i<89){A.equal(V.playable(V.LEGACY+i+1,d),false);A.equal(V.target(String(V.LEGACY+i+1),'v2-n-650-0-0-1',d),null)}A.ok(V.target('0','600-0-0',d));}
const legacy=P[0],raw=E.initial(legacy);E.submit(legacy,raw,legacy.entries[0].id,legacy.entries[0].answer);raw.drafts[legacy.entries[1].id]='KIZ';const restored=V.sanitize(legacy,JSON.parse(JSON.stringify(raw)));A.equal(V.score(restored),E.score(raw));A.equal(restored.solved[0],raw.solved[0]);A.ok(Object.keys(restored.typed).length>0);
console.log('Boards',P.length,'new',newP.length,'880 varied rounds',accepted,'ASCII accents',bonuses,'bonuses; wrong/hint penalties, reload, target versions, calendar locked, legacy record intact PASS');
