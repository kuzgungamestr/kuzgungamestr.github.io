'use strict';
// Gunun Nobeti: uretilen her ziyaretci icin cevap belgelerde bulunmali ve tek olmali
const assert=require('assert'),fs=require('fs'),path=require('path'),kok=path.join(__dirname,'..','..','gunun-nobeti');
const M=require(path.join(kok,'motor.js'));
let ziyaret=0,kusurlu=0,kuzgo=0,soz=0;
function bak(N,ad){
 assert(N.adet===N.ziyaretci.length&&N.adet>=5,ad+' adet');
 for(const v of N.ziyaretci){
  ziyaret++;const k=M.denetle(N,v);
  assert(k.length<=1,ad+' birden cok kusur '+k);
  assert.equal(k[0]??null,v.kusur??null,ad+' kusur belgede yok');
  if(v.kusur)kusurlu++;
  soz++;if(v.kuzgo.dogru)kuzgo++;
 }
}
for(let q=0;q<M.NOBET.length;q++)for(let t=0;t<40;t++)bak(M.meslek(q,t,'2026-12-26'),'nobet '+(q+1));
for(let g=0;g<120;g++){const d=new Date(Date.UTC(2026,11,26+g)).toISOString().slice(0,10);const a=M.gunluk(d),b=M.gunluk(d);assert.deepEqual(a,b,'gunluk ayni gun ayni');bak(a,d)}
assert(kusurlu/ziyaret>.4&&kusurlu/ziyaret<.7,'kusur orani');assert(kuzgo/soz>.6&&kuzgo/soz<.95,'Kuzgo bazen yanilir');
const h=fs.readFileSync(path.join(kok,'index.html'),'utf8');
for(const x of ['id="gizlilik"','id="sartlar"','google-site-verification','/portal/oyun/kuzgo.js','/portal/oyun/ses.js','data-ses'])assert(h.includes(x),x);
assert(!/createOscillator/.test(fs.readFileSync(path.join(kok,'oyun.js'),'utf8')),'kodla ses yok');
console.log('nobet kapi testleri tamam',ziyaret,'ziyaretci');
