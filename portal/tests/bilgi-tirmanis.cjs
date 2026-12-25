'use strict';
// Bilgi Merdiveni: soru bankasi duzgun, gunun kartlari herkese ayni, yanlis cevap guvenli basamagin altina dusurmez
const assert=require('assert'),path=require('path'),M=require(path.join(__dirname,'..','..','bilgi-yarismasi','motor.js'));
const S=M.SORU;assert(S.length>=280);assert.strictEqual(new Set(S.map(q=>q.id)).size,S.length,'ayni soru iki kez');
const oyna=(yer,tohum,bil,iz)=>{const o=M.basla(yer,tohum,[]);let n=0;
 while(o.evre!=='bitti'&&n++<120){
  if(o.evre==='secim'){const l=M.kartlar(o);assert(l.length===2&&l[0].konu!==l[1].konu,'iki ayri konu');M.kartSec(o,n%2)}
  else if(o.evre==='hediye'){assert.strictEqual(o.hediye.length,2);assert.notStrictEqual(o.hediye[0],o.hediye[1]);M.hediyeAl(o,0)}
  else{const q=o.soru,b=o.b,can=o.can;assert.strictEqual(q.sik.length,4);assert.strictEqual(new Set(q.sik).size,4,q.soru);assert(q.neden&&q.soru,q.id);iz&&iz.push(q.id+q.sik.join());const d=bil(n),r=M.cevapla(o,d?q.dog:(q.dog+1)%4,8);assert.strictEqual(r.dogru,d);if(!d){assert(o.b>=M.sahanlik(b)&&o.b<=b,'guvenli basamak');assert(o.can===can||o.can===can-1)}else assert(o.b>b)}
 }assert.strictEqual(o.evre,'bitti','oyun bitmeli');return o};
const a=[],b=[];oyna(M.GUN,'gun2026-12-26',n=>n%5>0,a);oyna(M.GUN,'gun2026-12-26',n=>n%5>0,b);assert.deepStrictEqual(a,b);
M.YER.forEach((y,i)=>{for(let q=0;q<25;q++){const o=oyna(y,i+'t'+q,()=>true);assert(o.vardi&&o.b===y.n);assert.strictEqual(M.yildiz(o),3);const z=oyna(y,i+'y'+q,()=>false);assert(!z.vardi&&M.yildiz(z)===0&&z.puan===0)}});
{const o=M.basla(M.YER[0],'j',[]);M.kartlar(o);M.kartSec(o,0);assert(M.jokerKullan(o,'yari'));assert.strictEqual(o.soru.ele.length,2);assert(!o.soru.ele.includes(o.soru.dog));assert(!M.jokerKullan(o,'yari'));const e=o.soru.id;assert(M.jokerKullan(o,'degis'));assert.notStrictEqual(o.soru.id,e)}
console.log('bilgi tirmanis tamam');
