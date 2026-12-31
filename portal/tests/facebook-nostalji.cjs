'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),list=JSON.parse(read('portal/dot-facebook-nostalji.json'));
assert(list.oyunlar.length>=40);assert.equal(new Set(list.oyunlar.map(x=>x.id)).size,list.oyunlar.length);
assert(list.oyunlar.every(x=>/^[a-z0-9-]{2,40}$/.test(x.id)&&x.ad&&x.not.length<=300&&x.senaryo&&x.ilk&&x.esin.length));
(async()=>{
 const els=new Map(),get=id=>{if(!els.has(id))els.set(id,{innerHTML:'',lastChild:{textContent:''},hidden:false,addEventListener(){}});return els.get(id)};
 const ctx={console,Date,Math,Promise,AbortController,setTimeout(){return 1},clearTimeout(){},setInterval(){},localStorage:{getItem(){return null},setItem(){}},document:{hidden:false,getElementById:get,querySelectorAll(){return[]},addEventListener(){}},addEventListener(){},fetch:async url=>{let m=String(url).match(/\/([0-9a-f]{40})\/(portal\/[^?]+)/),p=m?m[2]:String(url).split('?')[0].replace(/^\//,'');let out;if(String(url).includes('/commits/main'))out='a'.repeat(40);else out=read(p);return{ok:true,text:async()=>out}}};
 vm.runInNewContext(read('portal/pano-k7x4m2/pano.js'),ctx);await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));
 const s=get('sira').innerHTML,bar=get('say').innerHTML;
 // The public queue must exclude a real active or already released game from the research pool.
 const dot=JSON.parse(read('portal/dot-oyunlar.json')),claude=JSON.parse(read('portal/claude-oyunlar.json')),active=JSON.parse(read('portal/dot-simdi.json'));
 const pending=list.oyunlar.filter(x=>!dot[x.id]&&!claude.oyunlar[x.id]&&!claude.yeniOyunlar[x.id]&&!(active.durum==='yapimda'&&active.oyun===x.id));
 assert(s.includes('Facebook Nostaljisi · '+pending.length+' oyun fikri'),s.slice(-500));
 for(const x of list.oyunlar.filter(x=>!pending.some(y=>y.id===x.id)))assert(!s.includes('href="/'+x.id+'/"'),'active/published queue link '+x.id);
 for(const x of pending)assert(s.includes(x.ad.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')),x.ad);
 assert(!s.includes('href="/mahalle-lokantasi/"'));assert(s.includes('FACEBOOK-NOSTALJISI.md'));assert(bar.includes('Sırada'));
 assert(s.includes('Dot’un sırası · Yeni oyunlar')||s.includes('Sonra gelecek yeni oyunlar'));
 console.log('Facebook Nostaljisi pano:',list.oyunlar.length,'özgün fikir,',new Set(list.oyunlar.flatMap(x=>x.esin)).size,'referans, mevcut sıra korunuyor, bağlantısız proje kartları PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
