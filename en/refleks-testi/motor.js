/* Yildirim Refleks: turlari kuran ve sonucu veren motor. Ekrandan bagimsiz, ayni tohum ayni turlar. */
(function(kok,kur){if(typeof module==='object')module.exports=kur();else kok.RefleksMotor=kur()})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const zar=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const tohumla=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
/* iyi: tam puan suresi, sifir: puanin bittigi sure, kz: Kuzgo'nun ortalama suresi (ms). ibrede deger sapmadir (0-100). */
const TUR={
 isik:{ad:'Tap!',kural:'Tap on green',iyi:210,sifir:620,kz:345},
 bardak:{ad:'Catch!',kural:'Tap when the glass falls',iyi:230,sifir:620,kz:380},
 ceviz:{ad:'Grab!',kural:'Tap the window with the walnut',iyi:370,sifir:1150,kz:640},
 sinek:{ad:'Swat!',kural:'Tap the fly',iyi:420,sifir:1700,kz:900},
 ikiz:{ad:'Match!',kural:'Tap when both pictures match',iyi:330,sifir:1000,kz:590},
 ibre:{ad:'Stop!',kural:'Tap when the needle hits green',iyi:4,sifir:60,kz:17,sapma:true},
 dokunma:{ad:'Hands off!',kural:'Whatever happens, don’t tap',sabir:true}
};
const LIG=[
 {ad:'Sleepy Kuzgo',c:1.5,n:7,tur:['isik','bardak','ceviz']},
 {ad:'Hungry Kuzgo',c:1.36,n:7,tur:['isik','ceviz','sinek','dokunma']},
 {ad:'Curious Kuzgo',c:1.24,n:9,tur:['bardak','ikiz','isik','ibre']},
 {ad:'Grumpy Kuzgo',c:1.14,n:9,tur:['isik','ceviz','ikiz','ibre','dokunma']},
 {ad:'Speedy Kuzgo',c:1.05,n:9,tur:['bardak','sinek','ikiz','isik','ceviz']},
 {ad:'Sneaky Kuzgo',c:.97,n:11,tur:['isik','bardak','ikiz','ibre','ceviz','dokunma']},
 {ad:'Flash Kuzgo',c:.89,n:11,tur:['isik','bardak','ceviz','sinek','ikiz','ibre','dokunma']},
 {ad:'Lightning Kuzgo',c:.81,n:13,tur:['isik','bardak','ceviz','sinek','ikiz','ibre','dokunma']}
];
const arasi=(r,a,b)=>a+(b-a)*r();
function tur(r,t,p,c,kurnaz){ // p: 0-1 ilerleme, c: Kuzgo carpani
 const h=1+.45*p,z={tur:t,hiz:h,bekle:Math.round(arasi(r,850,2500)/Math.sqrt(h)),sahte:[]};
 const T=TUR[t];
 if(!T.sabir){const k=T.sapma?T.kz*c*arasi(r,.35,1.6):T.kz*c*arasi(r,.84,1.2);z.kz=Math.round(k);z.erken=!T.sapma&&r()<.055}else z.kz=null;
 const s=kurnaz?.62:.4;
 if(t==='isik'){if(z.bekle>1200&&r()<s)z.sahte.push({t:Math.round(z.bekle*arasi(r,.35,.72)),tip:r()<.55?'soz':'sari'})}
 else if(t==='bardak'){if(z.bekle>1200&&r()<s+.15)z.sahte.push({t:Math.round(z.bekle*arasi(r,.3,.65)),tip:'salla'});z.sure=Math.round(760/h)}
 else if(t==='ceviz'){z.yer=Math.floor(r()*9);const n=r()<.35?0:r()<.7?1:2;let y=z.yer;for(let i=0;i<n;i++){do y=Math.floor(r()*9);while(y===z.yer);z.sahte.push({t:Math.round(z.bekle*(i+.6)/(n+.4)),tip:['kedi','elma','top'][Math.floor(r()*3)],yer:y})}}
 else if(t==='sinek'){z.yol=[r()*6.28,r()*6.28,arasi(r,.8,1.3)*h,arasi(r,.7,1.2)*h];z.bekle=Math.round(z.bekle*.7)}
 else if(t==='ikiz'){const ad=Math.round(560/h),n=2+Math.floor(r()*4);z.adim=ad;z.bekle=ad*n;z.kart=[];let a=-1,b=-1;for(let i=0;i<=n;i++){let x,y;do{x=Math.floor(r()*6);y=i===n?x:Math.floor(r()*6)}while(x===a||y===b||(i<n&&x===y));z.kart.push([x,y]);a=x;b=y}z.sahte=[]}
 else if(t==='ibre'){z.bekle=0;z.tur2=Math.round(1500/h);z.orta=arasi(r,24,76);z.bas=r()<.5?0:1}
 else z.bekle=Math.round(arasi(r,1700,2400));
 return z;
}
function dizi(tohum,n,turler,c,kurnaz=true){
 const r=zar(tohum),l=[];let son='',sabir=0,kese=[];
 while(l.length<n){if(!kese.length)kese=turler.slice().sort(()=>r()-.5);let i=kese.findIndex(t=>t!==son&&!(t==='dokunma'&&(sabir>=Math.ceil(n/8)||l.length<2)));if(i<0){kese=[];if(turler.length<2||turler.every(t=>t===son||t==='dokunma'))son='';continue}const t=kese.splice(i,1)[0];if(t==='dokunma')sabir++;l.push(tur(r,t,l.length/(n-1||1),c,kurnaz));son=t}
 return l;
}
const HEPSI=Object.keys(TUR);
const gunluk=t=>dizi(tohumla('refleks'+t),12,HEPSI,1);
const lig=(i,tohum)=>dizi(tohumla('lig'+i+'-'+tohum),LIG[i].n,LIG[i].tur,LIG[i].c,i>2);
const olcum=tohum=>{const r=zar(tohum);return Array.from({length:5},()=>({tur:'isik',hiz:1,bekle:Math.round(arasi(r,1200,3600)),sahte:[],kz:null}))};
const ikili=tohum=>dizi(tohum,15,['isik','bardak','ikiz','dokunma'],1);
/* Bir turun sonucu. d: {ms} dokundu, {sapma}, {hata:'erken'|'yanlis'|'gec'|'dokundu'} ya da {bekledi:true} */
function sonuc(z,d){
 const T=TUR[z.tur];
 if(T.sabir)return d.bekledi?{sen:true,puan:60}:{sen:false,puan:0,neden:'dokundu'};
 if(d.hata)return {sen:false,puan:0,neden:d.hata};
 const v=T.sapma?d.sapma:d.ms,puan=Math.max(0,Math.min(100,Math.round(100*(T.sifir-v)/(T.sifir-T.iyi))));
 if(z.kz==null)return {sen:true,puan,deger:v};
 return {sen:z.erken||v<=z.kz,puan,deger:v,erken:!!z.erken};
}
const ibreYeri=(z,ms)=>{const p=((ms/z.tur2)+z.bas)%2;return 100*(p<1?p:2-p)};
const sapma=(z,ms)=>Math.round(Math.abs(ibreYeri(z,ms)-z.orta));
/* Ortalama tepki suresinin karsiligi. Sinirlar oyun icidir, tibbi bir olcum degildir. */
const UNVAN=[[200,'Flash'],[235,'Lightning'],[270,'Catlike'],[310,'Quick'],[360,'Street pace'],[430,'Tea break'],[Infinity,'Sunday morning']];
const unvan=ms=>UNVAN.find(u=>ms<u[0])[1];
/* n turun cogunu alan kazanir. Kuzgo ne kadar az tur alirsa o kadar yildiz. */
const hedef=n=>Math.ceil(n/2);
const yildiz=(sen,kz,n)=>sen<hedef(n)?0:kz<=Math.floor(hedef(n)/4)?3:kz<=Math.floor(hedef(n)/2)?2:1;
/* Gunluk puan: Kuzgo'nun kaptigi turda puanin yarisi onundur. */
const turPuani=s=>s.sen?s.puan:Math.floor(s.puan/2);
return {TUR,LIG,HEPSI,UNVAN,zar,tohumla,dizi,gunluk,lig,olcum,ikili,sonuc,ibreYeri,sapma,unvan,yildiz,hedef,turPuani};
});
