/* Bilgi Merdiveni: tirmanisin kurallari. Ekrandan bagimsiz; ayni tohum ve ayni secimler ayni sonucu verir. */
(function(kok,kur){if(typeof module==='object')module.exports=kur(require('./sorular.js'));else kok.BilgiMotor=kur(kok.BilgiSorular)})(typeof globalThis!=='undefined'?globalThis:this,SORU=>{
'use strict';
const zar=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const tohumla=s=>{let h=2166136261;for(const c of String(s))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
/* bilir: Kuzgo'nun o konuda dogru soyleme olasiligi */
const KONU={
 D:{ad:'Doğa',renk:'#2f9a5a',bilir:.95},C:{ad:'Coğrafya',renk:'#1f7fb8',bilir:.8},T:{ad:'Tarih',renk:'#a8622a',bilir:.65},B:{ad:'Bilim',renk:'#5a55c8',bilir:.85},
 S:{ad:'Sanat',renk:'#b0407f',bilir:.6},P:{ad:'Spor',renk:'#c8502f',bilir:.45},M:{ad:'Matematik',renk:'#3f4a78',bilir:.35},Y:{ad:'Yaşam',renk:'#b8860b',bilir:.8}
};
const HARF=Object.keys(KONU),ARA=3; // her ARA basamakta bir sahanlik
const YER=[
 {ad:'Bakkalın rafı',n:6,sure:26,z:[1,1,1,1,1,2]},
 {ad:'Mahalle apartmanı',n:8,sure:23,z:[1,1,1,1,2,2,2,2]},
 {ad:'Galata Kulesi',n:9,sure:21,z:[1,1,2,2,2,2,2,2,3]},
 {ad:'Deniz feneri',n:10,sure:19,z:[1,2,2,2,2,2,2,3,3,3]},
 {ad:'Radyo kulesi',n:11,sure:17,z:[1,2,2,2,2,3,2,3,3,3,3]},
 {ad:'Aya giden merdiven',n:12,sure:15,z:[2,2,2,2,3,3,2,3,3,3,3,3]}
];
const GUN={ad:'Günün merdiveni',n:12,sure:20,z:[1,1,1,2,2,2,2,2,3,3,3,3],gun:true};
const HEDIYE={
 can:{ad:'Can',alt:'Bir canın geri gelir'},joker:{ad:'Joker',alt:'Harcadığın bir joker döner'},zaman:{ad:'Kum saati',alt:'4 soru boyunca +8 saniye'},
 ip:{ad:'Emniyet ipi',alt:'Sıradaki yanlışta düşmezsin'},ceviz:{ad:'Ceviz içi',alt:'Sıradaki doğru 1 basamak fazla'}
};
const JOKER={yari:'İki şık ele',kuzgo:"Kuzgo'ya sor",degis:'Soruyu değiştir'};
const sahanlik=b=>Math.floor(b/ARA)*ARA;
/* gorulen: daha once cikan soru kimlikleri, en eskisi basta. Gunluk oyunda verilmez. */
function basla(yer,tohum,gorulen=[]){return {yer,tohum:tohumla(tohum),adim:0,b:0,enY:0,can:3,puan:0,joker:{yari:true,kuzgo:true,degis:true},evre:'secim',kul:{},sorulan:[],sira:new Map(gorulen.map((g,i)=>[g,i+1])),dogru:0,ust:0,enUst:0,ip:false,ekCeviz:false,zaman:0,hediyeli:{},konu:{},gecmis:[]}}
const zorluk=(o,b=o.b)=>o.yer.z[Math.min(o.yer.z.length-1,b)];
function sec(o,konu,z,r){ // once hic gorulmemis, sonra en eski gorulen
 for(const zz of [z,z===3?2:z+1,z===1?3:1]){const h=SORU.filter(q=>q.konu===konu&&q.z===zz&&!o.kul[q.id]);if(!h.length)continue;const yeni=h.filter(q=>!o.sira.has(q.id));if(yeni.length)return yeni[Math.floor(r()*yeni.length)];return h.sort((a,b)=>o.sira.get(a.id)-o.sira.get(b.id))[0]}
 return SORU.find(q=>!o.kul[q.id]);
}
function hazirla(q,r,ceviz){const s=[q.dogru,...q.yanlis];for(let i=3;i>0;i--){const j=Math.floor(r()*(i+1));[s[i],s[j]]=[s[j],s[i]]}
 if(s.every(x=>/^-?[\d.,]+$/.test(x))){const say=x=>parseFloat(x.replace(/\./g,'').replace(',','.'));s.sort((a,b)=>say(a)-say(b))} // sayilar kucukten buyuge
 return {...q,sik:s,dog:s.indexOf(q.dogru),ceviz:!!ceviz,ele:[]}}
/* Sonraki iki konu karti. Birinde Kuzgo'nun cevizi varsa soru bir kat zor, odul iki basamak. */
function kartlar(o){
 const r=zar(o.tohum+o.adim*7919),h=HARF.filter(k=>k!==o.sonKonu);const a=h.splice(Math.floor(r()*h.length),1)[0],b=h[Math.floor(r()*h.length)],kalan=o.yer.n-o.b,cv=kalan>=2&&r()<.62?(r()<.5?0:1):-1;
 return [a,b].map((k,i)=>({konu:k,ceviz:i===cv,z:Math.min(3,zorluk(o)+(i===cv?1:0))}));
}
function kartSec(o,i){if(o.evre!=='secim')return null;const k=kartlar(o)[i],r=zar(o.tohum+o.adim*7919+31*(i+1)),q=sec(o,k.konu,k.z,r);o.kul[q.id]=1;o.sorulan.push(q.id);o.sonKonu=k.konu;o.soru=hazirla(q,r,k.ceviz);o.sure=o.yer.sure+(o.zaman>0?8:0);if(o.zaman>0)o.zaman--;o.oneri=null;o.evre='soru';return o.soru}
function jokerKullan(o,ad){
 if(o.evre!=='soru'||!o.joker[ad])return null;const q=o.soru,r=zar(o.tohum+o.adim*7919+{yari:101,kuzgo:203,degis:307}[ad]);
 if(ad==='yari'){if(q.ele.length)return null;const y=[0,1,2,3].filter(i=>i!==q.dog);y.splice(Math.floor(r()*3),1);q.ele=y}
 else if(ad==='kuzgo'){const b=KONU[q.konu].bilir-(q.z-1)*.06,d=r()<b,y=[0,1,2,3].filter(i=>i!==q.dog&&!q.ele.includes(i));o.oneri={sik:d||!y.length?q.dog:y[Math.floor(r()*y.length)],emin:b>=.75?2:b>=.5?1:0}}
 else{const y=sec(o,q.konu,q.z,r);o.kul[y.id]=1;o.sorulan.push(y.id);o.soru=hazirla(y,r,q.ceviz);o.oneri=null}
 o.joker[ad]=false;return ad;
}
/* sik: 0-3, sure bittiyse null. kalan: saniye. Donus: {dogru,basamak:[eski,yeni],hediye,bitti,vardi} */
function cevapla(o,sik,kalan=0){
 if(o.evre!=='soru')return null;const q=o.soru,d=sik===q.dog,es=o.b,s={dogru:d,eski:es,soru:q,sik};const k=o.konu[q.konu]||(o.konu[q.konu]=[0,0]);k[1]++;o.gecmis.push(d?(q.ceviz?2:1):0);
 if(d){k[0]++;o.dogru++;o.ust++;o.enUst=Math.max(o.enUst,o.ust);const adim=(q.ceviz?2:1)+(o.ekCeviz?1:0);o.ekCeviz=false;s.kazanc=100*q.z+Math.floor(Math.max(0,kalan))*5+(q.ceviz?50:0);o.puan+=s.kazanc;o.b=Math.min(o.yer.n,o.b+adim)}
 else{o.ust=0;if(o.ip){o.ip=false;s.ip=true}else{o.can--;o.b=sahanlik(o.b);s.dustu=es-o.b}}
 s.yeni=o.b;o.enY=Math.max(o.enY,o.b);o.adim++;o.soru=null;
 if(o.b>=o.yer.n){o.puan+=500+o.can*200;o.evre='bitti';o.vardi=s.vardi=true;s.bitti=true}
 else if(o.can<=0){o.evre='bitti';s.bitti=true}
 else{const sh=sahanlik(o.b);if(d&&sh>0&&!o.hediyeli[sh]){o.hediyeli[sh]=1;o.hediye=hediyeler(o,sh);o.evre='hediye';s.hediye=o.hediye}else o.evre='secim'}
 return s;
}
function hediyeler(o,sh){const r=zar(o.tohum+sh*104729),h=['zaman','ip','ceviz'].filter(x=>!(x==='ip'&&o.ip)&&!(x==='ceviz'&&o.yer.n-o.b<2));if(o.can<3)h.push('can','can');if(Object.values(o.joker).some(v=>!v))h.push('joker','joker');const a=h[Math.floor(r()*h.length)],g=h.filter(x=>x!==a);return [a,g[Math.floor(r()*g.length)]]}
function hediyeAl(o,i){
 if(o.evre!=='hediye')return null;const h=o.hediye[i];if(h==='can')o.can++;else if(h==='zaman')o.zaman=4;else if(h==='ip')o.ip=true;else if(h==='ceviz')o.ekCeviz=true;else{const j=['kuzgo','yari','degis'].find(x=>!o.joker[x]);if(j)o.joker[j]=true;o.donen=j}
 o.hediye=null;o.evre='secim';return h;
}
const yildiz=o=>o.vardi?Math.max(1,o.can):0;
const RUTBE=[[0,'Meraklı'],[8,'Çırak'],[20,'Kalfa'],[40,'Usta'],[80,'Bilge']];
const rutbe=n=>RUTBE.filter(r=>n>=r[0]).pop();const sonrakiRutbe=n=>RUTBE.find(r=>n<r[0]);
return {SORU,KONU,HARF,ARA,YER,GUN,HEDIYE,JOKER,RUTBE,zar,tohumla,sahanlik,basla,kartlar,kartSec,jokerKullan,cevapla,hediyeAl,yildiz,rutbe,sonrakiRutbe,zorluk};
});
