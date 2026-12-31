/* Original crossword layout builder. Input: one theme with six handwritten word/clue pairs per line.
   Layout only, no copying of outside clues. Deterministic beam search, connected & no illegal adjacency. */
'use strict';
const fs=require('fs'),A=require('node:assert/strict');
const src=fs.readFileSync(__dirname+'/editions.tsv','utf8').split(/\r?\n/).filter(x=>x.trim()&&!x.startsWith('#'));
const key=(x,y)=>x+','+y,coords=k=>k.split(',').map(Number),axis=d=>d==='across'?[1,0]:[0,1];
function bounds(grid){let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;for(const k of grid.keys()){const[x,y]=coords(k);minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y)}return {minX,minY,maxX,maxY,w:maxX-minX+1,h:maxY-minY+1}}
function valid(grid,w,x,y,d){const[dx,dy]=axis(d),p=grid.get(key(x-dx,y-dy)),q=grid.get(key(x+dx*w.length,y+dy*w.length));if(p||q)return false;let cross=0;for(let i=0;i<w.length;i++){const xx=x+dx*i,yy=y+dy*i,c=grid.get(key(xx,yy));if(c){if(c.c!==w[i]||c.d.includes(d))return false;cross++}else if(grid.has(key(xx+dy,yy+dx))||grid.has(key(xx-dy,yy-dx)))return false}return cross>0}
function put(grid,w,x,y,d){const result=new Map(grid);const[dx,dy]=axis(d);for(let i=0;i<w.length;i++){const k=key(x+dx*i,y+dy*i),old=result.get(k);result.set(k,{c:w[i],d:old?[...old.d,d]:[d]})}return result}
function options(grid,w){const found=new Map();for(const [k,c] of grid){if(c.d.length===2)continue;const[x,y]=coords(k),d=c.d[0]==='across'?'down':'across',[dx,dy]=axis(d);for(let i=0;i<w.length;i++)if(w[i]===c.c){const xx=x-dx*i,yy=y-dy*i,stamp=xx+','+yy+','+d;if(valid(grid,w,xx,yy,d))found.set(stamp,{x:xx,y:yy,dir:d})}}return [...found.values()]}
function quality(grid){const box=bounds(grid);return box.w*box.h+Math.abs(box.w-box.h)*3+(Math.max(box.w,box.h)>11?1000:0)-[...grid.values()].filter(c=>c.d.length===2).length*4}
function build(rows,id,limit=160){let beam=[];for(let i=0;i<rows.length;i++)for(const dir of ['across','down'])beam.push({grid:put(new Map(),rows[i].word,0,0,dir),placements:[{i,x:0,y:0,dir}],remain:rows.map((_,n)=>n).filter(n=>n!==i)});
 for(let depth=1;depth<rows.length;depth++){
  const cand=[];for(const b of beam)for(const i of b.remain)for(const pos of options(b.grid,rows[i].word)){const grid=put(b.grid,rows[i].word,pos.x,pos.y,pos.dir),box=bounds(grid);if(Math.max(box.w,box.h)>12)continue;cand.push({grid,placements:[...b.placements,{i,...pos}],remain:b.remain.filter(n=>n!==i),quality:quality(grid)})}
  cand.sort((a,b)=>a.quality-b.quality);const unique=new Set();beam=[];for(const c of cand){const bo=bounds(c.grid),hash=c.placements.map(p=>[p.i,p.x-bo.minX,p.y-bo.minY,p.dir].join(':')).sort().join('|');if(unique.has(hash))continue;unique.add(hash);beam.push(c);if(beam.length>=limit)break}
  if(!beam.length&&limit<1200)return build(rows,id,1200);
  if(!beam.length)throw Error('No connected layout for '+rows.map(x=>x.word).join(','));
 }
 const final=beam[0],bo=bounds(final.grid),starts=new Map(),entries=final.placements.map(p=>({...p,x:p.x-bo.minX,y:p.y-bo.minY})).sort((a,b)=>a.y-b.y||a.x-b.x||(a.dir==='across'?-1:1));
 let n=0;for(const p of entries){const k=key(p.x,p.y);if(!starts.has(k))starts.set(k,++n);p.num=starts.get(k);p.id=String(p.num)+(p.dir==='across'?'Y':'D');p.answer=rows[p.i].word;p.clue=rows[p.i].clue}
 const trap=entries.find(e=>rows[e.i].trap).id;
 return {id,w:bo.w,h:bo.h,entries:entries.map(({i,...e})=>e),trap};
}
const out=[],uniqueThemes=new Set(),words=new Set();
for(const [index,l] of src.entries()){const [theme,...parts]=l.split('|');A.equal(parts.length,6,theme);A.ok(!uniqueThemes.has(theme),theme);uniqueThemes.add(theme);const rows=parts.map(s=>{const i=s.indexOf(':'),name=s.slice(0,i);return {word:name.replace(/^\*/,''),trap:name.startsWith('*'),clue:s.slice(i+1)}});A.equal(rows.filter(r=>r.trap).length,1,theme);
 A.equal(new Set(rows.map(r=>r.word)).size,6,theme);for(const r of rows){A.ok(/^[ABCÇDEFGĞHIİJKLMNOÖPRSŞTUÜVYZ]{3,10}$/.test(r.word),r.word);A.ok(r.clue.length>=10&&r.clue.length<=90,r.clue);A.ok(!r.clue.toLocaleUpperCase('tr-TR').split(/[^A-ZÇĞİÖŞÜ]+/).includes(r.word),r.clue+' leaks '+r.word);words.add(r.word)}
 try{const p=build(rows,14+index);out.push({...p,theme});console.log(index+1,theme,p.w+'x'+p.h,p.trap)}catch(e){console.error('FAILED',theme,e.message);process.exitCode=1}
}
if(!process.exitCode){fs.writeFileSync(__dirname+'/puzzles-new.js','/* 90 original themed Kelime Rotası editions. */\nconst NEW_PUZZLES=[\n'+out.map(p=>JSON.stringify(p)).join(',\n')+'\n];\nPUZZLES.push(...NEW_PUZZLES);\n');console.log('Boards:',out.length,'unique answers:',words.size,'clues:',out.length*6)}
