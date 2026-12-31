'use strict';
// Yildirim Refleks: gunluk turlar herkese ayni, tuzak isaretten once, hiz puan getirir, hatadan puan cikmaz
const assert=require('assert'),path=require('path'),M=require(path.join(__dirname,'..','..','refleks-testi','motor.js'));
assert.deepStrictEqual(M.gunluk('2026-12-26'),M.gunluk('2026-12-26'));assert.notDeepStrictEqual(M.gunluk('2026-12-26'),M.gunluk('2026-12-27'));
const bak=(l,ad)=>l.forEach((z,i)=>{
 const T=M.TUR[z.tur];assert(T,ad);if(i)assert(z.tur!==l[i-1].tur,ad+' ust uste ayni tur');
 for(const s of z.sahte)assert(s.t<z.bekle-150,ad+' tuzak isarete cok yakin '+z.tur+' '+(z.bekle-s.t));
 if(z.tur==='ikiz'){assert.strictEqual(z.kart.length*z.adim,z.bekle+z.adim);z.kart.forEach(([a,b],q)=>assert.strictEqual(a===b,q===z.kart.length-1,'es yalniz sonda'))}
 if(z.tur==='ibre')assert(z.orta>=20&&z.orta<=80);if(z.tur==='ceviz')assert(z.yer>=0&&z.yer<9&&z.sahte.every(s=>s.yer!==z.yer));
});
for(let i=0;i<400;i++){const l=M.gunluk('g'+i);assert.strictEqual(l.length,12);assert(l.filter(z=>z.tur==='dokunma').length<=2);assert(l[0].tur!=='dokunma');bak(l,'gun'+i)}
M.LIG.forEach((r,q)=>{assert(!q||r.c<M.LIG[q-1].c,'rakip hizlanmali');for(let i=0;i<60;i++){const l=M.lig(q,i);assert.strictEqual(l.length,r.n);bak(l,'lig'+q)}});
const z=M.gunluk('a').find(x=>x.tur==='isik'||x.tur==='bardak'),T=M.TUR[z.tur];
assert.strictEqual(M.sonuc(z,{ms:T.iyi}).puan,100);assert(M.sonuc(z,{ms:300}).puan>M.sonuc(z,{ms:400}).puan);
for(const h of ['erken','yanlis','gec'])assert.deepStrictEqual([M.sonuc(z,{hata:h}).puan,M.sonuc(z,{hata:h}).sen],[0,false]);
// hic dokunmayan oyuncu yalniz "Dokunma" turundan puan alir
for(let i=0;i<100;i++){const p=M.gunluk('b'+i).reduce((a,z)=>a+M.turPuani(M.sonuc(z,M.TUR[z.tur].sabir?{bekledi:true}:{hata:'gec'})),0);assert(p<=120)}
assert.strictEqual(M.yildiz(3,4,7),0);assert.strictEqual(M.yildiz(4,0,7),3);assert.strictEqual(M.yildiz(4,3,7),1);
assert.strictEqual(M.unvan(190),'Şimşek');assert.strictEqual(M.olcum(3).length,5);
for(let i=0;i<40;i++)assert(M.ikili(i).every(z=>['isik','bardak','ikiz','dokunma'].includes(z.tur)));
console.log('refleks turlari tamam');
