'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.join(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const list=fs.readdirSync(path.join(root,'kapaklar/v3')).filter(f=>f.endsWith('.webp')).sort();
assert.equal(list.length,23);
const arcade=read('portal/arcade.js'),section=arcade.slice(arcade.indexOf('const games=['),arcade.indexOf("if($('heroArt'))"));
const ctx={};vm.createContext(ctx);vm.runInContext(section+';globalThis.games=games',ctx);
const active=ctx.games.filter(g=>!g.archived);assert(active.length>=23);
const mapped=active.filter(g=>{const slug=(g.href||({refleks:'/refleks-testi/'}[g.id])).split('/')[1];return list.includes(slug+'.webp')}).map(g=>{const slug=(g.href||({refleks:'/refleks-testi/'}[g.id])).split('/')[1];assert(g.art.includes('/kapaklar/v3/'+slug+'.webp'));assert(g.art.includes('width="840" height="600"'));return slug+'.webp'}).sort();
for(const g of active.filter(g=>!g.art.includes('/kapaklar/v3/'))){const m=g.art.match(/<img src="([^"]+)"/);assert(m&&fs.existsSync(path.join(root,m[1])),'new game must have a real existing cover: '+g.id);assert(g.art.includes('width="840" height="600"'));}
assert.deepEqual(Array.from(mapped),list);
const html=read('index.html'),panel=read('portal/pano-k7x4m2/pano.js');
assert(Number(html.match(/\/portal\/arcade\.js\?v=(\d+)/)?.[1])>=180,'catalog cache version regressed');assert(Number(html.match(/\/portal\/home\.css\?v=(\d+)/)?.[1])>=8,'home style cache version regressed');
for(const m of html.matchAll(/<img\b[^>]*src="\/kapaklar\/v2\/([^"]+)"[^>]*>/g))assert(list.includes(m[1]));
const start=panel.indexOf('const KAPAK_ESKI='),end=panel.indexOf('\nconst yeniKart',start);
const ctx2={TEMEL:{}};vm.createContext(ctx2);vm.runInContext(panel.slice(start,end)+';globalThis.getCover=resim;globalThis.isApproved=onayli',ctx2);
for(const file of list){const yol=file.slice(0,-5);assert.equal(ctx2.getCover({yol}),'/kapaklar/v3/'+file);assert.equal(ctx2.getCover({yol,resim:'/kapaklar/v2/'+file}),'/kapaklar/v3/'+file);assert.equal(ctx2.getCover({yol,resim:'/future-cover.webp'}),'/future-cover.webp');assert(ctx2.isApproved({yol}));}
const row=JSON.parse(read('portal/dot-oyunlar.json'));for(const [yol,o] of Object.entries(row))if(list.includes(yol+'.webp'))assert.equal(ctx2.getCover({...o,yol}),'/kapaklar/v3/'+yol+'.webp');
for(const f of list){const b=fs.readFileSync(path.join(root,'kapaklar/v3',f));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert(b.length<100000,'cover too heavy: '+f)}
for(const f of list){const slug=f.slice(0,-5),h=read(slug+'/index.html'),m=h.match(/og:image" content="https:\/\/kuzgungames\.com\.tr\/([^"]+)"/);assert(m,'share picture missing: '+slug);const b=fs.readFileSync(path.join(root,m[1]));assert.equal(b.readUInt16BE(0),0xffd8,'share picture must be a JPG: '+slug);assert(b.length<300000,'share picture too heavy: '+slug)}
console.log('23 approved cover paths and verified new covers, static cover links, panel precedence PASS');
