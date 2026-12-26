'use strict';
// Ziyaret sayaci: ana sayfa ve her oyun sayfasi sayaci cagirmali, yalniz canli adreste calismali
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm'),K=path.join(__dirname,'..','..');
const kod=fs.readFileSync(path.join(K,'portal','sayac.js'),'utf8');
const HARIC=new Set(['istatistik','kuzgo-not','portal','presskit','test','yayinci-oyunlari','img','audio']);
const sayfa=['index.html'];
for(const d of fs.readdirSync(K,{withFileTypes:true}))if(d.isDirectory()&&!d.name.startsWith('.')&&!HARIC.has(d.name))for(const f of fs.readdirSync(path.join(K,d.name)))if(f.endsWith('.html'))sayfa.push(d.name+'/'+f);
for(const d of fs.readdirSync(path.join(K,"en"),{withFileTypes:true}))if(d.isDirectory()&&fs.existsSync(path.join(K,"en",d.name,"index.html")))sayfa.push("en/"+d.name+"/index.html");
function calistir(host,yol,asil,search=''){const ek=[],w={};vm.runInNewContext(kod,{window:w,URL,location:{hostname:host,pathname:yol,search},document:{title:'baslik',querySelector:()=>asil?{href:asil}:null,createElement:()=>({dataset:{}}),head:{append:x=>{if(String(x.src).startsWith("/portal/imza.js"))imza++;else ek.push(x)}}}});return{ek,g:w.goatcounter}}
let imza=0;const adlar=new Set();
const publicPages=sayfa.filter(s=>s!=='mangala-oyna/online.html');
const privateRoom=fs.readFileSync(path.join(K,'mangala-oyna/online.html'),'utf8');assert(privateRoom.includes('content="noindex"'));assert(!privateRoom.includes('/portal/sayac.js'));
for(const s of publicPages){const h=fs.readFileSync(path.join(K,s),'utf8');
 assert.strictEqual(h.split('/portal/sayac.js').length-1,1,s+': sayac satiri bir kez olmali');
 const c=(h.match(/<link rel="canonical"[^>]*href="([^"]+)"/)||[])[1];assert(c,s+': canonical yok');
 const r=calistir('kuzgungames.com.tr','/'+s,c);assert.strictEqual(r.g.path,'/kuzgun'+new URL(c).pathname);assert.strictEqual(r.ek.length,1);assert.strictEqual(r.ek[0].dataset.goatcounter,'https://kuzgungames.goatcounter.com/count');
 assert.notStrictEqual(r.g.title,'baslik',s+': sayac.js icinde oyunun adi yok');assert(/^\/kuzgun\/[^?#]*$/.test(r.g.path),s+': adres /kuzgun/ ile baslamali');adlar.add(r.g.path)}
for(const h of ['localhost','127.0.0.1','kuzgungamestr.github.io','baska.example'])assert.strictEqual(calistir(h,'/',null).ek.length,0,h);
for(const p of ['/refleks-testi/','/en/refleks-testi/']){const r=calistir('kuzgungames.com.tr',p,null,'?hrafel_qa=1');assert.equal(r.ek.length,0);assert.equal(r.g,undefined)}
assert.strictEqual(imza,publicPages.length+6,"imza.js her sayfada bir kez cagrilmali");console.log(publicPages.length+' sayfa, '+adlar.size+' ayri adres sayiliyor');
