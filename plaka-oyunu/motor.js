/* Plaka Kapismasi: yolculugun kurallari. Ekran bilmez, ayni tohum hep ayni yolculugu verir. */
(function(kok,f){if(typeof module==='object')module.exports=f(require('./engine.js'),require('./iller.js'));else kok.PlakaYol=f(kok.Plaka,kok.PlakaIller)})(typeof globalThis!=='undefined'?globalThis:this,(P,I)=>{
'use strict';
const ad=P.city,kod=P.code,HEP=Array.from({length:81},(_,i)=>i+1),komsu=n=>I[n-1][5],bolge=n=>I[n-1][0];
const SEVIYE=[{ad:'Acemi',yakit:4,sure:12,son:9},{ad:'Şoför',yakit:3,sure:9,son:6},{ad:'Kaptan',yakit:3,sure:6.5,son:4.5}];
const ADIM=12,EN_AZ=8,MOLA=[4,8],DEPO=4;
function rng(t){let h=2166136261;for(const c of String(t))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const karistir=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// Bastan varisa komsu komsu giden 8-12 adimlik yol. Bilinmeyen illerden gecmeyi, kose bucakta kalanda bitmeyi sever.
function yolBul(tohum,bas,bilinen=[]){
 const b=new Set(bilinen),r=rng('yol:'+tohum),uzak=(a,c)=>Math.hypot(I[a-1][2]-I[c-1][2],I[a-1][3]-I[c-1][3]),eksik=HEP.filter(n=>!b.has(n)&&n!==bas);let en=null;
 for(let deneme=0;deneme<36;deneme++){
  const ag=HEP.map(n=>(b.has(n)?1.7:.7)+r()*1.6),y=[bas],hedef=(deneme%2||eksik.length<13)&&b.size&&eksik.length?eksik[Math.floor(r()*eksik.length)]:0,ara=hedef&&r()<.5;
  for(let parca=0;parca<4&&y.length<=ADIM&&y.at(-1)!==hedef;parca++){
   const gecti=new Set(y),kaynak=y.at(-1),uz=Array(82).fill(1e9),on=Array(82).fill(0),acik=new Set(HEP.filter(n=>n===kaynak||!gecti.has(n)));uz[kaynak]=0;
   while(acik.size){let s=0;for(const n of acik)if(!s||uz[n]<uz[s])s=n;acik.delete(s);if(uz[s]>1e8)break;for(const k of komsu(s)){if(!acik.has(k))continue;const u=uz[s]+ag[k-1];if(u<uz[k]){uz[k]=u;on[k]=s}}}
   const varan=HEP.filter(n=>n!==kaynak&&uz[n]<1e8);if(!varan.length)break;
   let v=0,vp=-1;for(let i=0;i<5;i++){const c=varan[Math.floor(r()*varan.length)],p=uzak(bas,c)+r()*400;if(p>vp){vp=p;v=c}}
   if(hedef&&(!ara||parca>0)){if(!varan.includes(hedef))break;v=hedef}
   const ek=[v];while(on[ek[0]]!==kaynak)ek.unshift(on[ek[0]]);y.push(...ek);
  }
  if(y.length<=(y.at(-1)===hedef?EN_AZ:ADIM))continue;const k=y.slice(0,ADIM+1),yeni=k.slice(1).filter(n=>!b.has(n)).length;let kivrim=0;
  for(let i=2;i<k.length;i++){const A=I[k[i-2]-1],B=I[k[i-1]-1],C=I[k[i]-1],x1=B[2]-A[2],y1=B[3]-A[3],x2=C[2]-B[2],y2=C[3]-B[3];kivrim+=1-(x1*x2+y1*y2)/(Math.hypot(x1,y1)*Math.hypot(x2,y2)||1)}
  const p=yeni*140+(b.has(k.at(-1))?0:260/komsu(k.at(-1)).length)+(b.size&&eksik.length&&eksik.length<40?-Math.min(...eksik.filter(n=>!k.includes(n)||n===k.at(-1)).map(n=>uzak(n,k.at(-1))),2000)*.35:uzak(bas,k.at(-1))*.5)-kivrim*50+r()*200;if(!en||p>en.p)en={p,y:k};
 }
 return en.y;
}
/* s: yolculugun butun durumu, dogrudan saklanabilir */
function yeni({tohum,mod='yol',seviye=0,bas=34,bilinen=[]}){
 tohum=String(tohum);const r=rng('bas:'+tohum);
 if(mod==='gun'){seviye=1;bas=1+Math.floor(r()*81);bilinen=[]}
 const yol=mod==='maraton'?[0,...karistir(HEP,r)]:yolBul(tohum,bas,bilinen);
 return{v:2,tohum,mod,seviye,yol,adim:0,no:0,yakit:SEVIYE[seviye].yakit,vites:1,yardim:1,puan:0,defter:[],gecmis:[],bilinen:[],molada:false,kestirme:false,bitti:null};
}
const son=s=>s.yol.length-1;
const aday=(s,n,r)=>{ // iki yanlis secenek. Cevap yakin kodlarin hep ortasinda kalmasin diye pencere kaydirilir.
 const k=komsu(n).filter(x=>x!==n);
 if(s.seviye===0&&s.mod==='yol')return karistir(HEP.filter(x=>Math.abs(x-n)>5&&!k.includes(x)),r).slice(0,2);
 if(k.length>1&&r()<.5)return karistir(k,r).slice(0,2);
 const g=s.seviye===2?5:9,alt=Math.max(1,Math.min(81-g+1,n-Math.floor(r()*g)));return karistir(HEP.filter(x=>x>=alt&&x<alt+g&&x!==n),r).slice(0,2);
};
function soru(s){
 if(s.bitti||s.molada)return null;
 const d=s.kestirme?null:s.defter.find(x=>x.vakit<=s.no)||null,n=d?d.n:s.yol[s.adim+1],r=rng(s.tohum+':'+s.no+':'+n);
 let tur=s.kestirme||(s.seviye===2&&s.mod!=='maraton'&&s.no%3===2)?'yaz':(s.no+(r()<.25?1:0))%2?'tabela':'arac';
 if(d)tur=d.tur==='yaz'?'yaz':r()<.5?'arac':'tabela';
 const secenek=tur==='yaz'?[]:karistir([n,...aday(s,n,r)],r),v=SEVIYE[s.seviye];
 return{n,tur,secenek,defterden:!!d,kestirme:s.kestirme,sure:+(v.sure-(v.sure-v.son)*Math.min(1,s.adim/ADIM)+(tur==='yaz'?4:0)).toFixed(2)};
}
// secim: il kodu ya da null (sure bitti). kalan: 0..1 kalan sure orani.
function cevap(s,secim,kalan=0){
 const q=soru(s);if(!q)return s;
 const z={...s,defter:s.defter.slice(),gecmis:s.gecmis.slice(),bilinen:s.bilinen.slice(),no:s.no+1,kestirme:false},dogru=secim===q.n,maraton=s.mod==='maraton';
 let kazanc=0,yakit=0;
 if(dogru){
  kazanc=(100*s.vites+Math.round(Math.max(0,Math.min(1,kalan))*50))*(q.kestirme?3:q.tur==='yaz'?2:1);z.puan+=kazanc;z.vites=Math.min(5,s.vites+1);
  if(!z.bilinen.includes(q.n))z.bilinen.push(q.n);
  if(q.defterden){z.defter=z.defter.filter(x=>x.n!==q.n);if(z.yakit<DEPO){z.yakit++;yakit=1}}
 }else{
  z.vites=1;if(!q.defterden&&!maraton){z.yakit--;yakit=-1}
  if(!maraton){z.defter=z.defter.filter(x=>x.n!==q.n);z.defter.push({n:q.n,tur:q.tur,vakit:z.no+2+(z.defter.length>1?1:0)})}
 }
 z.gecmis.push({n:q.n,tur:q.tur,secim:secim??null,dogru,defterden:q.defterden,kestirme:q.kestirme,kazanc,yakit});
 if(!q.defterden){z.adim++;if(q.kestirme&&dogru&&z.adim<son(z))z.adim++}
 if(!maraton&&z.yakit<=0)z.bitti='kaldi';
 else if(z.adim>=son(z)){z.bitti='vardi';if(!maraton)z.puan+=z.yakit*200}
 else if(!maraton&&MOLA.some(m=>s.adim<m&&z.adim>=m&&z.adim<son(z)))z.molada=true;
 return z;
}
function mola(s,secim){
 if(!s.molada)return s;const z={...s,molada:false};
 if(secim==='cay')z.yakit=Math.min(DEPO,z.yakit+1);else if(secim==='simit')z.yardim=Math.min(3,z.yardim+1);else if(secim==='kestirme')z.kestirme=true;else return s;return z;
}
// Kuzgo bir yanlisi kapatir; yazma sorusunda ilk rakami soyler.
function yardim(s){
 const q=soru(s);if(!q||!s.yardim||s.mod==='maraton')return null;const r=rng(s.tohum+':yardim:'+s.no),z={...s,yardim:s.yardim-1};
 return q.tur==='yaz'?{s:z,rakam:kod(q.n)[0]}:{s:z,kapat:karistir(q.secenek.filter(x=>x!==q.n),r)[0]};
}
function ozet(s){const g=s.gecmis,d=g.filter(x=>x.dogru&&!x.defterden).length,y=g.filter(x=>!x.dogru).length;return{dogru:d,yanlis:y,geri:g.filter(x=>x.dogru&&x.defterden).length,vardi:s.bitti==='vardi',yildiz:s.bitti!=='vardi'?0:y===0?3:y<=2?2:1,puan:s.puan}}
// Ogretici not: alfabe sirasi ve sonradan il olanlar.
const OZEL={33:'Mersin\'in eski adı İçel. Listede İ harfinde durur.',46:'Kodlar verildiğinde adı Maraş\'tı. Listede M harfinde durur.',63:'Kodlar verildiğinde adı Urfa\'ydı. Listede U harfinde durur.'};
const YIL={68:1989,69:1989,70:1989,71:1989,72:1990,73:1990,74:1991,75:1992,76:1992,77:1995,78:1995,79:1995,80:1996,81:1999};
function not(n){
 if(OZEL[n])return OZEL[n];
 if(YIL[n])return ad(n)+' '+YIL[n]+' yılında il oldu, o yüzden alfabe sırasında değil.';
 const l=[];if(n>1)l.push(kod(n-1)+' '+ad(n-1));l.push(kod(n)+' '+ad(n));if(n<67)l.push(kod(n+1)+' '+ad(n+1));return 'Alfabe sırası: '+l.join(', ')+'.';
}
/* Iki kisilik: ayni anda iki oyuncu, dort secenek, ilk dogru alir, 7 olan kazanir. */
function kapisSorusu(tohum,no){const r=rng(tohum+':kapis'),sira=karistir(HEP,r),n=sira[no%81],q=rng(tohum+':'+no),alt=Math.max(1,Math.min(72,n-Math.floor(q()*10))),k=komsu(n),y=karistir([...new Set([...karistir(k,q).slice(0,1),...karistir(HEP.filter(x=>x>=alt&&x<alt+10&&x!==n),q).slice(0,4)])],q).filter(x=>x!==n).slice(0,3);return{n,tur:no%2?'il':'plaka',secenek:karistir([n,...y],q)}}
function gecerli(s){return !!s&&s.v===2&&['yol','gun','maraton'].includes(s.mod)&&Array.isArray(s.yol)&&(s.mod==='maraton'?s.yol.length===82:s.yol.length>EN_AZ&&s.yol.length<=ADIM+1)&&[0,1,2].includes(s.seviye)&&Array.isArray(s.gecmis)&&Array.isArray(s.defter)&&Array.isArray(s.bilinen)&&Number.isInteger(s.adim)&&s.adim>=0&&s.adim<=s.yol.length-1&&Number.isInteger(s.yakit)}
return{SEVIYE,ADIM,DEPO,HEP,I,ad,kod,komsu,bolge,rng,karistir,yolBul,yeni,soru,cevap,mola,yardim,ozet,not,kapisSorusu,gecerli};
});
