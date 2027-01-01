'use strict';
// Site aramasi: insanlarin yazdigi gunluk sozler dogru oyunu buluyor mu? portal/arcade.js icindeki gercek kod calisir.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const kok=path.join(__dirname,'../..'),src=fs.readFileSync(path.join(kok,'portal/arcade.js'),'utf8').replaceAll('\r\n','\n');
const al=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i,a);return src.slice(i,j)};
const parca=[al('const games=[','if($(\'heroArt\'))'),al('const labels = {','if (english) {'),al('const onlineRoutes=','const koHome='),al('// <arama>','// </arama>')].join('\n');
function kur(dil){
 const w={english:dil==='en',koHome:dil==='tr'};vm.createContext(w);
 vm.runInContext(parca+'\nthis.ara=q=>araOyun(games,q).map(g=>g.id);this.games=games;this.aranan=aranan;',w);
 return w
}
const tr=kur('tr');
assert.equal(tr.games.length,24);assert.equal(tr.games.at(-1).id,'kozbekci','acilmama sorunu cozulene kadar sonda');
for(const g of tr.games)assert(tr.aranan[g.id]?.length===2,g.id+' icin arama sozu yaz');
assert.deepEqual(Object.keys(tr.aranan).filter(id=>!tr.games.some(g=>g.id===id)),[]);
const ilk=(w,liste)=>{for(const [q,id] of liste){const s=w.ara(q);assert.equal(s[0],id,q+' -> '+s.slice(0,4))}};
ilk(tr,[['araba','serit'],['araba oyunu','serit'],['ARABA YARIŞI','serit'],['arabalar','serit'],['yarış','serit'],['balon','salkim'],['balon patlatma oyunu','salkim'],['minibüs','dolmus'],['minibus','dolmus'],['otobüs','dolmus'],['şoför','dolmus'],
 ['güvenlik','nobet'],['guvenlik','nobet'],['bekçi','nobet'],['zıplama','kurye'],['ziplama','kurye'],['parkur','kurye'],['bilgi yarışması','merdiven'],['bilgi yarismasi','merdiven'],['genel kültür','merdiven'],['soru','merdiven'],
 ['satranç','satranc'],['satranc','satranc'],['plaka','plaka'],['plaka kodları','plaka'],['harita','sehir'],['şehir bulma','sehir'],['futbol','mahalle'],['top oyunu','mahalle'],['penaltı','mahalle'],
 ['yılbaşı','bacadan'],['hediye','bacadan'],['noel','bacadan'],['yılan','kedi'],['kedi','kedi'],['kelime','kelime'],['bulmaca','kelime'],['hafıza','eslestir'],['eşleştirme','eslestir'],['refleks','refleks'],['hız testi','refleks'],['şeker patlatma','sekerci'],['altın','kazi'],['kazı','kazi'],
 ['hayatta kalma','kozbekci'],['okey','okey'],['101','okey'],['tavla','tavla'],['zar','tavla'],['mangala','mangala'],['ışık','isiklar'],['mantık','isiklar'],['kutu açma','kutu'],['şans','kutu'],['dolmuş','dolmus'],['satranc oyna','satranc'],
 ['tavlla','tavla'],['futbl','mahalle'],['stranç','satranc']]);
for(const q of ['2 kişilik','iki kişilik','iki kisilik oyunlar'])for(const id of ['mahalle','tavla','sarnic','mangala','satranc','plaka','refleks'])assert(tr.ara(q).includes(id),q+' '+id);
assert.equal(tr.ara('online').length,8);assert.equal(tr.ara('oyun').length,24,'yalniz "oyun" butun listeyi gosterir');
for(const id of ['satranc','mangala','isiklar','eslestir'])assert(tr.ara('zeka').includes(id));
assert(tr.ara('günlük').includes('kelime'));assert(tr.ara('masa oyunu').includes('okey'));
assert.deepEqual([...tr.ara('qwxz')],[]);
// Yazarken de bos kalmasin.
for(const soz of ['araba oyunu','balon patlatma','bilgi yarışması','güvenlik','minibüs','zıplama'])for(let i=1;i<=soz.length;i++)assert(tr.ara(soz.slice(0,i)).length,soz.slice(0,i));
const en=kur('en');
ilk(en,[['car','serit'],['racing games','serit'],['football','mahalle'],['soccer','mahalle'],['chess','satranc'],['backgammon','tavla'],['bubble shooter','salkim'],['balloon','salkim'],['quiz','merdiven'],['trivia','merdiven'],['jump','kurye'],['christmas','bacadan'],['snake','kedi'],['memory','eslestir'],['bus','dolmus'],['security','nobet'],['word','kelime'],['gold','kazi'],['survival','kozbekci'],['map','sehir'],['reflex','refleks']]);
for(const id of ['mahalle','tavla','sarnic'])assert(en.ara('2 player').includes(id));
// Sayfalar ayni sirayi tasir.
for(const [p,n] of [['index.html',24],['en/index.html',24]]){
 const h=fs.readFileSync(path.join(kok,p),'utf8'),kart=[...h.matchAll(/<a class="tile"[^>]* href="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(kart.length,n,p);assert.equal(kart.at(-1),'/kozbekci/',p);
 for(const u of ['kuzgungamestr','kuzgoanlatiyor'])assert(h.includes('https://www.instagram.com/'+u+'/'),p+' '+u);
}
console.log('PASS arama: 24 oyun, TR ve EN gunluk sozler, harfsiz yazim, tek harf hatasi');
