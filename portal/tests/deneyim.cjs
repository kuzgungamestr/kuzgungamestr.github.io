'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.resolve(__dirname,'../..',file),'utf8');
const slug=/^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const text=x=>typeof x==='string'&&x.trim().length>=3&&!/^(?:TODO|TBD|---|\.\.\.)$/i.test(x.trim());
function catalog(html){
 const games=new Set();
 for(const [,block] of html.matchAll(/<script\b[^>]*\btype=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)){
  JSON.parse(block,(_,item)=>{
   if([].concat(item?.['@type']).includes('VideoGame')){
    const id=new URL(item.url,'https://kuzgungames.com.tr/').pathname.replace(/^\/(?:en\/)?/,'').replace(/\/$/,'');
    assert(slug.test(id),'Oyun adresi tanınmadı: '+item.url);
    games.add(id);
   }
   return item;
  });
 }
 assert(games.size,'VideoGame listesi okunamadı');
 return games;
}
function check(cards,games){
 assert(Array.isArray(cards));const seen=new Set();
 for(const c of cards){
  assert(typeof c.oyun==='string'&&slug.test(c.oyun)&&c.oyun!=='ornek-oyun','Kimliği değiştir');
  assert(!seen.has(c.oyun),'Çift kart: '+c.oyun);seen.add(c.oyun);
  for(const key of ['ustalik','sahiplenme','ilerleme'])assert(text(c[key]),c.oyun+' eksik: '+key);
  assert(['taslak','pilot','kabul'].includes(c.durum),'Geçersiz durum: '+c.oyun);
  if(c.durum!=='taslak')assert(text(c.kanit),'Kanıt eksik: '+c.oyun);
  if(c.durum==='kabul')assert(text(c.cihaz)&&text(c.oyuncu),'Cihaz ve oyuncu gözlemi eksik: '+c.oyun);
 }
 for(const id of games)assert(seen.has(id),'Deneyim kartı eksik: '+id);
}
const cards=JSON.parse(read('portal/deneyim.json')),games=catalog(read('index.html'));
if(require.main===module)for(const id of process.argv.slice(2))games.add(id);
check(cards,games);
for(const file of ['AGENTS.md','portal/DOT-OYUN-KURMA-REHBERI.md','portal/OYUN-KALITE-STANDARDI.md']){
 const ref=file==='AGENTS.md'?'portal/OYUN-DENEYIMI.md':'OYUN-DENEYIMI.md';
 assert(read(file).includes(']('+ref+')'),file+' kart bağlantısı eksik');
}
assert(read('portal/OYUN-DENEYIMI.md').includes('](deneyim.json)'));
const example={oyun:'qa-fixture',ustalik:'İniş',sahiplenme:'Desen',ilerleme:'Rota',durum:'taslak'};
const ids=[example.oyun];
check([example],ids);
assert.throws(()=>check([],ids),/kartı eksik/);
assert.throws(()=>check([example,example],ids),/Çift kart/);
for(const key of ['ustalik','sahiplenme','ilerleme'])assert.throws(()=>check([{...example,[key]:' '}],ids),/eksik/);
assert.throws(()=>check([{...example,durum:'pilot'}],ids),/Kanıt eksik/);
assert.throws(()=>check([{...example,durum:'kabul',kanit:'Test'}],ids),/gözlemi eksik/);
assert.throws(()=>catalog(''),/okunamadı/);
console.log('Deneyim kartları: '+games.size+' kimlik, '+cards.filter(c=>c.durum==='kabul').length+' kabul kaydı. Şema ve kapsam geçti.');
