'use strict';
require('./rehber.cjs');
// Oyun durum dosyalari: bozuk ya da yarim yazilirsa yayindan once yakala
const assert=require('assert'),fs=require('fs'),path=require('path'),P=path.join(__dirname,'..'),K=path.join(P,'..');
const oku=f=>JSON.parse(fs.readFileSync(path.join(P,f),'utf8')),YOL=/^[a-z0-9-]{2,40}$/;
const oyunlar=(o,f,en)=>{assert(Object.keys(o).length>=en,f+': oyun satiri eksik');for(const [y,k] of Object.entries(o)){assert(YOL.test(y)&&fs.existsSync(path.join(K,y)),f+': klasor yok: '+y);assert(['yeni','yapim','sira'].includes(k.durum),f+': '+y+' durum yeni|yapim|sira olmali');assert.equal(typeof k.not,'string',f+': '+y+' not eksik');assert(k.tarih||Date.parse(k.zaman)>0,f+': '+y+' zaman eksik');if(k.zaman)assert(Date.parse(k.zaman)>0,f+': '+y+' zaman okunmuyor');if(k.resim)assert(fs.existsSync(path.join(K,k.resim.split('?')[0])),f+': '+y+' resim yok')}};
const c=oku('claude-oyunlar.json'),d=oku('dot-oyunlar.json'),s=oku('dot-simdi.json');
oyunlar(c.oyunlar,'claude-oyunlar.json',7);oyunlar(d,'dot-oyunlar.json',8);
for(const y in d)assert(!(y in c.oyunlar),y+' iki dosyada birden');
for(const a of c.adimlar)assert(YOL.test(a.yol)&&a.adim&&['Claude','Dot'].includes(a.kim)&&Date.parse(a.zaman)>0,'adim bozuk: '+JSON.stringify(a));
assert(YOL.test(s.oyun)&&typeof s.is==='string'&&Date.parse(s.basladi)>0&&['yapimda','bitti','bosta'].includes(s.durum),'dot-simdi.json bozuk');
const gl=oku('gorevler.json').gorevler,gd=oku('dot-gorev-durumu.json'),gid=new Set(gl.map(x=>x.id));
assert(gl.length&&gid.size===gl.length,'gorevler.json: id tekrari ya da bos liste');
for(const x of gl){assert(YOL.test(x.id)&&x.baslik&&x.ozet&&x.yap&&typeof x.hazir==='boolean'&&x.sira>0&&Date.parse(x.zaman)>0,'gorevler.json: '+x.id+' eksik');if(x.dosya)assert(fs.existsSync(path.join(K,x.dosya)),'gorev dosyasi yok: '+x.dosya)}
for(const [y,k] of Object.entries(gd)){assert(gid.has(y),'dot-gorev-durumu.json: listede olmayan gorev '+y);assert(['alindi','yapiliyor','bitti','takildim'].includes(k.durum),'dot-gorev-durumu.json: '+y+' durum alindi|yapiliyor|bitti|takildim olmali');assert(Date.parse(k.zaman)>0,'dot-gorev-durumu.json: '+y+' zaman eksik')}
for(const [y,k] of Object.entries(c.yeniOyunlar||{}))assert(YOL.test(y)&&k.ad&&k.not,'yeniOyunlar: '+y+' eksik');
console.log(`Durum dosyalari: ${Object.keys(c.oyunlar).length}+${Object.keys(d).length} oyun, ${c.adimlar.length} adim, Dot ${s.durum}, ${gl.length} gorev: PASS`);
