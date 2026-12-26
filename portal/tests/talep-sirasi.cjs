'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(read(p));
const priority=j('portal/dot-oncelik.json').sira,dot=j('portal/dot-oyunlar.json'),claude=j('portal/claude-oyunlar.json'),nost=j('portal/dot-facebook-nostalji.json').oyunlar;
assert.equal(new Set(priority.map(x=>x.id)).size,priority.length);
assert.deepEqual(priority.map(x=>x.sira),Array.from({length:priority.length},(_,i)=>i+1));
const def=new Set([...Object.keys(claude.yeniOyunlar),...nost.map(x=>x.id)]);
assert(priority.every(x=>def.has(x.id)&&x.not&&x.terimler.length&&x.terimler.every(t=>t.aylik===null||t.aylik>=0)));
const pending=priority.filter(x=>!dot[x.id]&&!claude.oyunlar[x.id]);
assert.equal(pending.length,[...def].filter(x=>!dot[x]&&!claude.oyunlar[x]).length);
async function render(active=false,corrupt=false){
 const els=new Map(),get=id=>{if(!els.has(id))els.set(id,{innerHTML:'',lastChild:{textContent:''},hidden:false,addEventListener(){}});return els.get(id)};
 const ctx={console,Date,Math,Promise,AbortController,setTimeout(){return 1},clearTimeout(){},setInterval(){},localStorage:{getItem(){return null},setItem(){}},document:{hidden:false,getElementById:get,querySelectorAll(){return[]},addEventListener(){}},addEventListener(){},fetch:async url=>{let m=String(url).match(/\/([0-9a-f]{40})\/(portal\/[^?]+)/),p=m?m[2]:String(url).split('?')[0].replace(/^\//,'');let out;if(String(url).includes('/commits/main'))out='a'.repeat(40);else if(p==='portal/dot-simdi.json'&&active)out=JSON.stringify({oyun:pending[0].id,is:'Sahne kuruldu',basladi:new Date().toISOString(),durum:'yapimda'});else if(p==='portal/dot-oncelik.json'&&corrupt)out='{"sira":[{"id":"x","sira":1}]}';else out=read(p);return{ok:true,text:async()=>out}}};
 vm.runInNewContext(read('portal/pano-k7x4m2/pano.js'),ctx);await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));return {s:get('sira').innerHTML,y:get('yapim').innerHTML,count:get('say').innerHTML};
}
(async()=>{const a=await render();assert(a.s.includes('Talebe göre'));assert.equal((a.s.match(/id="facebook-nostaljisi"/g)||[]).length,1,'old bookmark in ranked list');const activeNow=j('portal/dot-simdi.json');const realPending=pending.filter(x=>!(activeNow.durum==='yapimda'&&activeNow.oyun===x.id));const cards=/\<li\>\<b\>(\d+)\. /g;let order=[...a.s.matchAll(cards)].map(m=>+m[1]);assert.deepEqual(order,realPending.map(x=>x.sira));for(const x of realPending)assert(!a.s.includes('href="/'+x.id+'/"'),'pending link '+x.id);
assert(!a.s.includes('Kedi Kuyruğu'));if(pending.length){const first=pending[0],name=claude.yeniOyunlar[first.id]?.ad||nost.find(x=>x.id===first.id)?.ad;assert(name);const b=await render(true);assert(b.y.includes(name));assert(!b.s.includes(first.sira+'. '+name));}const c=await render(false,true);assert(c.s.includes('Facebook Nostaljisi'));assert(!c.s.includes('Talebe göre'));assert.equal((c.s.match(/id="facebook-nostaljisi"/g)||[]).length,1,'old bookmark in fallback');console.log('48 research ranks, published/active exclusion, no pending game links, safe corrupt fallback PASS')})().catch(e=>{console.error(e);process.exitCode=1});
