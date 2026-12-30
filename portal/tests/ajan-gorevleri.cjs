'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),doc=JSON.parse(read('portal/ajan-gorevleri.json'));
const YOL=/^[a-z0-9-]{2,40}$/,DURUM=new Set(['sirada','yapimda','test','takildi','onay','bitti']),fields=['id','oyun','ajan','baslik','durum','guncel','not','sonraki'].sort(),metin=x=>typeof x==='string'&&x.trim().length&&x.length<=300;
function validate(j){
 assert.equal(j.surum,1);assert(Array.isArray(j.gorevler));const ids=new Set(),locks=new Set();
 for(const x of j.gorevler){assert.deepEqual(Object.keys(x).sort(),fields);assert(typeof x.id==='string'&&typeof x.oyun==='string'&&YOL.test(x.id)&&YOL.test(x.oyun));assert(!ids.has(x.id),'duplicate task id');ids.add(x.id);assert(DURUM.has(x.durum)&&Date.parse(x.guncel)>0);assert([x.ajan,x.baslik,x.not,x.sonraki].every(metin));if(['yapimda','test','takildi','onay'].includes(x.durum)&&x.oyun!=='portal'){assert(!locks.has(x.oyun),'parallel write lock');locks.add(x.oyun)}}
}
validate(doc);
assert.throws(()=>validate({surum:1,gorevler:[doc.gorevler[0],doc.gorevler[0]]}));
const activeFixture={...doc.gorevler[0],id:'kg-test',oyun:'test-oyun',durum:'test'};
assert.throws(()=>validate({surum:1,gorevler:[activeFixture,{...activeFixture,id:'kg-paralel',ajan:'test'}]}),/parallel write lock/);
async function render(ledger,cache=null){
 const els=new Map(),get=id=>{if(!els.has(id))els.set(id,{innerHTML:'',lastChild:{textContent:''},hidden:false,addEventListener(){}});return els.get(id)};let saved;
 const ctx={console,Date,Math,Promise,AbortController,setTimeout(){return 1},clearTimeout(){},setInterval(){},localStorage:{getItem(){return cache},setItem(k,v){saved=v}},document:{hidden:false,getElementById:get,querySelectorAll(){return[]},addEventListener(){}},addEventListener(){},fetch:async url=>{let m=String(url).match(/\/([0-9a-f]{40})\/(portal\/[^?]+)/),p=m?m[2]:String(url).split('?')[0].replace(/^\//,'');let out;if(String(url).includes('/commits/main'))out='a'.repeat(40);else if(p==='portal/ajan-gorevleri.json')out=ledger;else out=read(p);return{ok:true,text:async()=>out}}};
 vm.runInNewContext(read('portal/pano-k7x4m2/pano.js'),ctx);await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));return {html:get('yapim').innerHTML,warning:get('uyari').textContent,saved};
}
(async()=>{const a=await render(JSON.stringify(doc));assert(a.html.includes('Ortak ajan görevleri'));
 const open=doc.gorevler.filter(x=>x.durum!=='bitti');
 const recent=doc.gorevler.filter(x=>x.durum==='bitti').sort((a,b)=>Date.parse(b.guncel)-Date.parse(a.guncel)).slice(0,5);
 const visible=[...open,...recent];
 for(const x of visible)assert(a.html.includes(x.baslik),x.id);
 const history=Array.from({length:6},(_,i)=>({...activeFixture,id:'kg-history-'+i,baslik:'QA history #'+i,durum:'bitti',guncel:new Date(Date.UTC(2026,0,i+1)).toISOString()}));
 const sample=await render(JSON.stringify({surum:1,gorevler:[...history,activeFixture]}));
 assert(sample.html.includes(activeFixture.baslik));
 assert(!sample.html.includes(history[0].baslik));
 for(const x of history.slice(1))assert(sample.html.includes(x.baslik));
 const labels={sirada:'Sırada',yapimda:'Yapımda',test:'Test ediliyor',takildi:'Engel var',onay:'Onay bekliyor',bitti:'Bitti'};for(const x of visible)assert(a.html.includes(labels[x.durum]));const fixture=await render(JSON.stringify({surum:1,gorevler:[activeFixture,{...activeFixture,id:'kg-engel',oyun:'test-diger',durum:'takildi'}]}));assert(fixture.html.includes('Engel var')&&fixture.html.includes('Test ediliyor'));assert(a.html.includes('Sonraki adımlar')&&a.html.includes('Son adımlar'));
 const malicious={surum:1,gorevler:[{...doc.gorevler[0],not:'<img src=x onerror=alert(1)>'}]};const b=await render(JSON.stringify(malicious));assert(!b.html.includes('<img src=x onerror=alert(1)>'));assert(b.html.includes('&#60;img'));
 const clash={surum:1,gorevler:[activeFixture,{...activeFixture,id:'kg-paralel',durum:'takildi'}]};const d=await render(JSON.stringify(clash),a.saved);assert(d.warning.includes('Ortak ajan çakışması'));assert(d.html.includes(visible[0].baslik));
 const c=await render('{bad',a.saved);assert(c.html.includes(doc.gorevler[0].baslik));assert(c.warning.includes('Ortak ajan görevleri'));
 console.log('Ortak ajan görevleri: şema, çakışma, pano, escaping, bozuk kayıt fallback PASS');
})().catch(e=>{console.error(e);process.exitCode=1});
