'use strict';
const fs=require('fs'),vm=require('vm'),path=require('path'),A=require('node:assert/strict');
const base=__dirname;
const old=vm.runInNewContext(['puzzles.js','puzzles-new.js','clues-v3.js'].map(f=>fs.readFileSync(path.join(base,f),'utf8')).join('\n')+'; PUZZLES.slice(0,14)');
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

const routes=[
['Kış iskelesi',0,1],['Pazar kahvaltısı',2,13],['Parkta mola',3,9],['Göğe bakan yol',4,3],['Bahçeden mutfağa',5,9],['Mahalle sabahı',6,2],['Yolcu iskelesi',7,1],['Mahalle kütüphanesi',8,6],['Bahçe meyveleri',9,13],['Usta sokağı',10,6],['Spor parkı',11,3],['İstasyon kütüphanesi',12,8],['Gökyüzü yolcusu',4,7],['Denizden istasyona',1,12],['Kış mutfağı',0,5],['Meyve hazırlığı',13,5],['İstasyon atölyesi',10,12],['Spor yolculuğu',11,7],['Sahaf molası',8,2],['Gökyüzü istasyonu',4,12],['Atölye bahçesi',10,9],['Kış yürüyüşü',0,3],['Denizden sofraya',1,2],['Mahalle durağı',6,12]];
function rng(seed){return()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function pick(items,count,r){let a=[...items];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,count)}
let used=new Set(),out=[];
for(let j=0;j<routes.length;j++){
 const [theme,a,b]=routes[j];let result=null,r=rng(482391+j*127);
 for(let k=0;k<25&&!result;k++){
  let words=[...pick(old[a].entries,3,r),...pick(old[b].entries,3,r)];
  if(new Set(words.map(x=>x.answer)).size!==6)continue;
  let fp=words.map(x=>x.answer).sort().join('|');if(used.has(fp))continue;
  try{let p=build(words.map((x,i)=>({word:x.answer,clue:x.clue,trap:i===0})),1000+j,80);
   if(Math.max(p.w,p.h)>10||Math.min(p.w,p.h)<5)continue;
   used.add(fp);p.theme=theme;p.themes=[old[a].theme,old[b].theme];p.no=j+1;p.totalLetters=p.entries.reduce((n,x)=>n+x.answer.length,0);result=p;
  }catch(e){}
 }
 if(!result)throw Error('route '+theme);out.push(result);console.log(result.id,result.theme,result.w+'x'+result.h,result.entries.map(x=>x.answer).join('/'));
}
A.equal(out.length,24);
fs.writeFileSync(path.resolve(__dirname,'aktarma-routes.js'),'/* Original transfer routes, using only the 14 existing legacy clue sets: no future daily puzzle. */\nconst AKTARMA_ROUTES='+JSON.stringify(out)+';\n')
