// Plaka Kapismasi yolculugu: komsuluk, yollar, defter, mola, puan, kayit
const assert=require('node:assert/strict'),M=require('../../plaka-oyunu/motor.js'),I=M.I;
assert.equal(I.length,81);for(const n of M.HEP){assert(M.komsu(n).length>0);for(const k of M.komsu(n))assert(M.komsu(k).includes(n),n+'-'+k)}
const say={};for(const n of M.HEP)say[M.bolge(n)]=(say[M.bolge(n)]||0)+1;assert.deepEqual(say,{A:8,G:9,E:8,D:14,K:18,I:13,M:11});
for(const [a,b] of [[34,41],[6,42],[61,53],[27,79],[7,33],[36,75],[65,30]])assert(M.komsu(a).includes(b));for(const [a,b] of [[34,6],[35,7],[61,55]])assert(!M.komsu(a).includes(b));
const oyna=(o,bil,sec='cay')=>{let s=M.yeni(o),g=0;const r=M.rng(o.tohum+'o');while(!s.bitti){assert(g++<400);if(s.molada){s=M.mola(s,s.yakit>=M.DEPO?'simit':sec);continue}const q=M.soru(s);assert.deepEqual(q,M.soru(s));if(q.tur==='yaz')assert(!q.secenek.length);else{assert.equal(new Set(q.secenek).size,3);assert(q.secenek.includes(q.n))}const once=s;s=M.cevap(s,r()<bil?q.n:q.secenek.find(x=>x!==q.n)??q.n%81+1,r());assert(s.yakit>=0&&s.yakit<=M.DEPO);assert(M.gecerli(s));assert(!once.bitti)}return s};
for(let i=0;i<81;i++){const sv=i%3,bilinen=M.HEP.filter(n=>(n*7+i)%4),y=M.yeni({tohum:'k'+i,seviye:sv,bas:i+1,bilinen});assert(y.yol.length>=9&&y.yol.length<=13);assert.equal(new Set(y.yol).size,y.yol.length);assert.equal(y.yol[0],i+1);for(let k=1;k<y.yol.length;k++)assert(M.komsu(y.yol[k-1]).includes(y.yol[k]))}
for(let i=0;i<24;i++){const a=oyna({tohum:'v'+i,seviye:i%3,bas:1+i*3},1,['cay','simit','kestirme'][i%3]);assert.equal(a.bitti,'vardi');assert.equal(M.ozet(a).yildiz,3);const b=oyna({tohum:'y'+i,seviye:i%3,bas:1+i*3},0);assert.equal(b.bitti,'kaldi');assert.equal(b.puan,0)}
// defter: yanlis bilinen il 2-3 soru sonra geri gelir, bilinince yakit doner
let s=M.yeni({tohum:'defter',seviye:1,bas:34});const q=M.soru(s);s=M.cevap(s,null);assert.equal(s.yakit,2);assert.equal(s.defter[0].n,q.n);let ara=0;while(!M.soru(s).defterden){s=M.cevap(s,M.soru(s).n,.5);assert(++ara<4)}assert.equal(M.soru(s).n,q.n);const y=s.yakit;s=M.cevap(s,q.n,.5);assert.equal(s.yakit,y+1);assert.equal(s.defter.length,0);assert(s.bilinen.includes(q.n));
// yardim dogruyu kapatmaz
for(let i=0;i<60;i++){const s=M.yeni({tohum:'h'+i,seviye:i%3,bas:1+i}),q=M.soru(s),h=M.yardim(s);if(q.tur==='yaz')assert.equal(h.rakam,M.kod(q.n)[0]);else{assert(q.secenek.includes(h.kapat));assert.notEqual(h.kapat,q.n)}assert.equal(h.s.yardim,0);assert.equal(M.yardim(h.s),null)}
// gunun yolu herkese ayni; maraton 81 ilin hepsi
assert.deepEqual(M.yeni({tohum:'gun:2026-12-26',mod:'gun',bas:5,bilinen:[1,2]}).yol,M.yeni({tohum:'gun:2026-12-26',mod:'gun',bas:61}).yol);assert.equal(M.ozet(oyna({tohum:'m',mod:'maraton',seviye:1},1)).dogru,81);
for(let i=0;i<400;i++){const q=M.kapisSorusu('d'+i%9,i%90);assert.equal(new Set(q.secenek).size,4);assert(q.secenek.includes(q.n))}
console.log('81 il komsulugu, 81 yol, 48 yolculuk, defter, yardim, gun ve iki kisi: gecti');
