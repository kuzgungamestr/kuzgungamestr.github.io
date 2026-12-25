/* Kutu Kapismasi kurallari. Ekrandan bagimsiz, ayni tohum ayni kutulari verir. */
(function(kok,kur){const m=kur();if(typeof module==='object')module.exports=m;else kok.KutuMotor=m})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const DEGERLER=[1,5,10,25,50,100,250,500,750,1000,2000,3500,5000,7500,10000,15000,25000,40000,60000,100000];
const TURLAR=[5,4,3,3,2,1];
const SEVIYELER=[
 {ad:'Çırak Kuzgo',yalan:1,hedef:10000,oranlar:[.46,.6,.74,.85,.94,1]},
 {ad:'Kalfa Kuzgo',yalan:2,hedef:15000,oranlar:[.42,.55,.69,.81,.91,.98]},
 {ad:'Usta Kuzgo',yalan:3,hedef:20000,oranlar:[.38,.5,.64,.77,.88,.96]}
];
// Kucuk ve hizli tohumlu rastgele sayi uretici.
function zar(tohum){let a=tohum>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function karistir(dizi,r){const a=dizi.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function yuvarla(n){const adim=n<100?5:n<1000?10:n<10000?100:500;return Math.max(1,Math.round(n/adim)*adim)}
function yeni(tohum,seviye=0){
 const r=zar(tohum),sira=karistir([0,1,2,3,4,5],r).slice(0,SEVIYELER[seviye].yalan);
 return {tohum:tohum>>>0,seviye,kutular:karistir(DEGERLER,r),yalanlar:sira.sort((a,b)=>a-b),oynama:TURLAR.map(()=>.9+r()*.22),
  evre:'sec',benim:null,acilan:[],tur:0,turda:0,sozler:[],teklifler:[],pazarlik:null,sonuc:null};
}
const kalan=s=>s.kutular.filter((_,i)=>!s.acilan.includes(i)).sort((a,b)=>a-b);
function sec(s,i){return s.evre!=='sec'||!(s.kutular[i]>0)?s:{...s,benim:i,evre:'ac'}}
function dogruMu(soz,deger){return soz.tur==='az'?deger<soz.n:soz.tur==='cok'?deger>=soz.n:soz.tur==='uc'?soz.liste.includes(deger):deger!==soz.n}
// Kuzgo her tur kutu hakkinda bir sey soyler. Hangi turda yalan soyleyecegi oyun basinda bellidir.
function sozUret(s){
 const r=zar(s.tohum^(0x9E37*(s.tur+1))^(s.acilan.length*7919)),havuz=kalan(s),v=s.kutular[s.benim],dogru=!s.yalanlar.includes(s.tur),n=havuz.length;
 if(n===2){const n2=havuz[1],buyuk=(v===n2)===dogru;return {tur:buyuk?'cok':'az',n:n2,dogru}}
 for(let dene=0;dene<20;dene++){
  const p=r();let soz;
  if(p<.6||n<5){const k=Math.max(1,Math.min(n-1,Math.round(n*(.3+r()*.42)))),esik=havuz[k];soz={tur:(v>=esik)===dogru?'cok':'az',n:esik}}
  else if(p<.88){const oteki=karistir(havuz.filter(x=>x!==v),r);soz={tur:'uc',liste:(dogru?[v,oteki[0],oteki[1]]:oteki.slice(0,3)).sort((a,b)=>a-b)}}
  else{const aday=havuz.filter(x=>x!==v);soz={tur:'yok',n:dogru?aday[Math.floor(r()*aday.length)]:v}}
  const ayni=s.sozler.some(o=>o.tur===soz.tur&&o.n===soz.n&&String(o.liste)===String(soz.liste));
  if(!ayni)return {...soz,dogru};
 }
 return {tur:v>=havuz[1]===dogru?'cok':'az',n:havuz[1],dogru};
}
function teklifHesapla(s){const h=kalan(s),ort=h.reduce((a,b)=>a+b,0)/h.length;return yuvarla(ort*SEVIYELER[s.seviye].oranlar[s.tur]*s.oynama[s.tur])}
function ac(s,i){
 if(s.evre!=='ac'||!(s.kutular[i]>0)||i===s.benim||s.acilan.includes(i))return s;
 const n={...s,acilan:[...s.acilan,i],turda:s.turda+1};
 if(n.turda===TURLAR[n.tur]){n.evre='teklif';n.sozler=[...n.sozler,sozUret(n)];n.teklifler=[...n.teklifler,teklifHesapla(n)]}
 return n;
}
function pazarlik(s){
 if(s.evre!=='teklif'||s.pazarlik)return s;
 const r=zar(s.tohum^0x51ED^(s.tur*131)),tuttu=r()<.55,eski=s.teklifler.at(-1),yeniT=yuvarla(eski*(tuttu?1.18+r()*.14:.8+r()*.08));
 return {...s,pazarlik:{tur:s.tur,tuttu,eski,yeni:yeniT},teklifler:[...s.teklifler.slice(0,-1),yeniT]};
}
function karar(s,kabul){
 if(s.evre!=='teklif')return s;
 if(kabul){const puan=s.teklifler.at(-1);return bitir(s,{tur:'teklif',puan,kutu:s.kutular[s.benim],hangi:s.tur+1})}
 return s.tur===TURLAR.length-1?{...s,evre:'son'}:{...s,evre:'ac',tur:s.tur+1,turda:0};
}
const oteki=s=>s.kutular.findIndex((_,i)=>i!==s.benim&&!s.acilan.includes(i));
function son(s,degistir){if(s.evre!=='son')return s;const o=oteki(s);return bitir(s,{tur:degistir?'degistir':'tut',puan:s.kutular[degistir?o:s.benim],kutu:s.kutular[s.benim],diger:s.kutular[o],hangi:7})}
function bitir(s,x){return {...s,evre:'bitti',sonuc:{...x,hedef:SEVIYELER[s.seviye].hedef,kazandi:x.puan>=SEVIYELER[s.seviye].hedef}}}
// Bir deger kutudaysa Kuzgo su ana kadar kac kere yalan soylemis olurdu?
const yalanSayisi=(s,deger)=>s.sozler.filter(z=>!dogruMu(z,deger)).length;
function mumkun(s,deger){const L=SEVIYELER[s.seviye].yalan,y=yalanSayisi(s,deger),geri=TURLAR.length-s.sozler.length;return y<=L&&L-y<=geri}
function gunTohumu(gun){let h=2166136261;for(const c of 'kutu-'+gun){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
return {DEGERLER,TURLAR,SEVIYELER,zar,yeni,kalan,sec,ac,pazarlik,karar,son,oteki,dogruMu,yalanSayisi,mumkun,gunTohumu,yuvarla};
});
