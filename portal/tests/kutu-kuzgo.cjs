const A=require('node:assert/strict'),K=require('../../kutu-yarismasi/motor.js');
for(let i=1;i<=3000;i++){const lv=i%3,r=K.zar(i);let s=K.sec(K.yeni(i,lv),i%20);A.deepEqual(s.kutular.slice().sort((a,b)=>a-b),K.DEGERLER);A.equal(K.ac(s,s.benim),s);
 for(let t=0;t<6;t++){while(s.evre==='ac'){const a=s.kutular.map((_,k)=>k).filter(k=>k!==s.benim&&!s.acilan.includes(k));s=K.ac(s,a[Math.floor(r()*a.length)])}
  A.equal(s.evre,'teklif');A.equal(s.sozler.length,t+1);const z=s.sozler.at(-1);A.equal(K.dogruMu(z,s.kutular[s.benim]),z.dogru);A.ok(K.mumkun(s,s.kutular[s.benim]));A.ok(s.teklifler.at(-1)>=1);
  if(t===i%6){const p=K.pazarlik(s);A.equal(p.teklifler.at(-1)>s.teklifler.at(-1)||s.teklifler.at(-1)<20,p.pazarlik.tuttu||s.teklifler.at(-1)<20);A.equal(K.pazarlik(p),p);const al=K.karar(p,true);A.equal(al.sonuc.puan,p.teklifler.at(-1));A.equal(al.sonuc.kazandi,al.sonuc.puan>=K.SEVIYELER[lv].hedef)}
  s=K.karar(s,false)}
 A.equal(s.sozler.filter(z=>!z.dogru).length,K.SEVIYELER[lv].yalan);A.equal(s.evre,'son');A.equal(K.kalan(s).length,2);const a=K.son(s,false),b=K.son(s,true);A.deepEqual([a.sonuc.puan,b.sonuc.puan].sort((x,y)=>x-y),K.kalan(s))}
A.deepEqual(K.yeni(K.gunTohumu('2026-12-25'),1),K.yeni(K.gunTohumu('2026-12-25'),1));
console.log('3000 oyun / 18000 teklif / yalan sayisi / pazarlik / son karar / gunluk ayni kutular PASS');
