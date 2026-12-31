/* Serit Kacisi: yolu kuran ve surusu yuruten motor. Ekrandan bagimsiz, ayni tohum ayni yol. */
(function(kok,kur){if(typeof module==='object')module.exports=kur();else kok.SeritMotor=kur()})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const UFUK=230,TRAFIK=20,SERIT_SN=.17,TURBO_SN=3.1,TURBO_HIZ=30,DEPO_SN=40,BOY={araba:4.4,dolmus:5.4,kamyon:9.5,traktor:5,bariyer:1.2,rampa:7,engel:1.6,suru:3};
const zar=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const tohumla=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
/* gorev: [tur, adet]. tur: hasarsiz, kil, ceviz, savur, kombo */
const ETAP=[
 {ad:'Ankara Çıkışı',iklim:0,uz:1900,hiz:40,ara:1.5,son:1.15,ek:[],gorev:[['hasarsiz'],['ceviz',20]]},
 {ad:'Eskişehir Yolu',iklim:0,uz:2300,hiz:42,ara:1.35,son:1.05,ek:['kamyon'],gorev:[['kil',3],['ceviz',28]]},
 {ad:'Afyon Düzü',iklim:0,uz:2600,hiz:43,ara:1.3,son:1,ek:['kamyon','suru'],gorev:[['hasarsiz'],['savur',4]]},
 {ad:'Denizli Bağları',iklim:1,uz:2800,hiz:44,ara:1.25,son:.95,ek:['kamyon','dolmus'],gorev:[['kil',5],['ceviz',38]]},
 {ad:'Ege Kıyısı',iklim:1,uz:3000,hiz:45,ara:1.2,son:.92,ek:['dolmus','santiye'],gorev:[['hasarsiz'],['kombo',3]]},
 {ad:'Bursa Rampası',iklim:1,uz:3200,hiz:46,ara:1.15,son:.9,ek:['kamyon','dolmus','rampa'],gorev:[['kil',7],['savur',8]]},
 {ad:'Bolu Dağı',iklim:2,uz:3300,hiz:46,ara:1.12,son:.88,ek:['kamyon','suru','santiye'],gorev:[['hasarsiz'],['ceviz',45]]},
 {ad:'Kastamonu Yaylası',iklim:2,uz:3500,hiz:47,ara:1.08,son:.85,ek:['traktor','suru','rampa'],gorev:[['kil',9],['savur',9]]},
 {ad:'Karadeniz Yağmuru',iklim:2,uz:3700,hiz:48,ara:1.05,son:.82,ek:['dolmus','kamyon','santiye'],gorev:[['hasarsiz'],['kombo',4]]},
 {ad:'Erzurum Ayazı',iklim:3,uz:3900,hiz:49,ara:1.02,son:.8,ek:['kamyon','rampa','traktor'],gorev:[['kil',11],['ceviz',55]]},
 {ad:'Kars Karı',iklim:3,uz:4100,hiz:50,ara:.98,son:.78,ek:['suru','dolmus','santiye','rampa'],gorev:[['hasarsiz'],['savur',12]]},
 {ad:'İstanbul Gecesi',iklim:4,uz:4600,hiz:52,ara:.95,son:.72,ek:['dolmus','kamyon','santiye','rampa'],gorev:[['kil',14],['kombo',6]]}
];
const GOREV={hasarsiz:()=>'Hiç çarpma',kil:n=>n+' kıl payı',ceviz:n=>n+' ceviz kır',savur:n=>n+' araba savur',kombo:n=>'Üst üste '+n+' kıl payı'};
const gorevSoz=g=>GOREV[g[0]](g[1]);
const gorevSay=(o,g)=>g[0]==='hasarsiz'?+(o.hasar===0):Math.min(g[1],{kil:o.kil,ceviz:o.ceviz,savur:o.savur,kombo:o.enKombo}[g[0]]);
const gorevTamam=(o,g)=>gorevSay(o,g)>=(g[1]||1);

function yol({tohum,uz=Infinity,hiz=42,ara=1.35,son=.7,ek=[],iklim=0}){
 return {r:zar(tohum),uz,hiz,ara,son,ek,iklim,nes:[],kur:90,tip:'trafik',kalan:6,sira:0,yakitS:9,cevizS:2,kimlik:0,bos:1,onceki:[]};
}
const etap=(i)=>yol({...ETAP[i],tohum:tohumla('etap'+i)});
const gunluk=t=>yol({tohum:tohumla('gun'+t),hiz:42,ara:1.35,son:.64,ek:['kamyon','dolmus','suru','santiye','rampa','traktor'],iklim:tohumla('iklim'+t)%5});
const sonsuz=t=>yol({tohum:t,hiz:42,ara:1.35,son:.64,ek:['kamyon','dolmus','suru','santiye','rampa','traktor'],iklim:t%5});

function oyuncu(){return {z:0,x:0,serit:0,v:22,t:0,can:3,yakit:1,turbo:.5,turboT:0,korun:0,puan:0,kombo:0,komboT:0,enKombo:0,ceviz:0,kacan:0,kil:0,savur:0,hasar:0,hava:0,havaS:0,hediye:false,evre:'kos',egim:0}}
const zorluk=(L,o)=>Number.isFinite(L.uz)?Math.min(1,o.z/(L.uz*.85)):1-Math.exp(-o.z/3600);
const seyir=(L,o)=>L.hiz+(Number.isFinite(L.uz)?6:20)*zorluk(L,o);
const aralik=(L,o)=>L.ara+(L.son-L.ara)*zorluk(L,o);

/* Bir satir: en cok iki serit kapali. Ceviz ve bidon bos seride, bazen bir arabanin hemen arkasina konur. */
function satir(L,o,m,v,tek){
 const r=L.r,z=zorluk(L,o),n=tek||r()>.28+.4*z?1:2;let kap;
 do{const a=Math.floor(r()*3);kap=n===1?[a]:[0,1,2].filter(i=>i!==a)}while(L.onceki.length===kap.length&&kap.every((k,i)=>k===L.onceki[i])&&r()<.8);
 L.onceki=kap;L.sira++;return kap;
}
const ekle=(L,n)=>{n.id=++L.kimlik;L.nes.push(n);return n};
function trafikKoy(L,o,uz){
 const r=L.r,ek=L.ek,z=o.z+uz,kap=satir(L,o),bosl=[0,1,2].filter(i=>!kap.includes(i));let uzun=0;
 if(kap.length===1&&ek.includes('dolmus')&&r()<.24){const a=kap[0],b=a===1?(r()<.5?0:2):1;ekle(L,{tip:'dolmus',z,x:a-1,s0:a-1,s1:b-1,v:TRAFIK,sin:0,renk:Math.floor(r()*3)});bosl.splice(bosl.indexOf(b),1)}
 else for(const s of kap){const q=r();let tip='araba';if(q<.2&&ek.includes('kamyon'))tip='kamyon';else if(q<.32&&ek.includes('traktor'))tip='traktor';else if(q<.42&&ek.includes('dolmus'))tip='dolmus';ekle(L,{tip,z:z+(kap.length>1?(r()-.5)*5:0),x:s-1,v:TRAFIK,renk:Math.floor(r()*6)});if(tip==='kamyon')uzun=6}
 const T=aralik(L,o),bag=seyir(L,o)-TRAFIK;
 if(--L.yakitS<=0){L.yakitS=9+Math.floor(r()*3);const s=bosl[Math.floor(r()*bosl.length)];ekle(L,{tip:'bidon',z,x:s-1,v:TRAFIK})}
 else if(--L.cevizS<=0){L.cevizS=2+Math.floor(r()*2.4);const risk=r()<.45,s=risk?kap[0]:bosl[Math.floor(r()*bosl.length)],d=bag*.17;
  for(let i=0;i<4;i++)ekle(L,{tip:'ceviz',z:z+(risk?-(i+2.6)*d*.9:(i-1.5)*d),x:s-1,v:TRAFIK})}
 return T*bag+uzun;
}
function duranKur(L,o){ // sabit engel bolumu: butun parcalar yere gore durur, sirayla metre olarak
 const r=L.r,v=seyir(L,o),T=Math.max(.8,aralik(L,o)),p=[],s=L.ek.filter(x=>x==='suru'||x==='santiye'||x==='rampa'),tip=s[Math.floor(r()*s.length)];
 if(tip==='santiye'){let bos=Math.floor(r()*3);for(let i=0;i<4;i++){const eski=bos;if(i)bos=eski===1?(r()<.5?0:2):1;const m=i*T*v*1.02;[0,1,2].forEach(k=>{if(k!==bos)p.push({tip:'bariyer',m,x:k-1})});p.push({tip:'ceviz',m:m+4,x:bos-1});if(i<3)p.push({tip:'koni',m:m+T*v*.5,x:-1.62},{tip:'koni',m:m+T*v*.5,x:1.62})}}
 else if(tip==='rampa'){const q=Math.floor(r()*3);p.push({tip:'rampa',m:0,x:q-1});for(let i=0;i<3;i++)p.push({tip:'ceviz',m:12+i*9,x:q-1,y:1});[0,1,2].forEach(k=>p.push({tip:'engel',m:30,x:k-1}))}
 else{const yon=r()<.5?1:-1,hiz=.42+r()*.2,var_=UFUK/v;p.push({tip:'suru',m:0,x:-yon*hiz*var_+(r()-.5)*.9,yon,hiz})}
 return p;
}
function uret(L,o,dt){
 const once=L.nes.length;
 if(L.tip==='trafik'){
  L.kur-=(o.v-TRAFIK)*dt;const biter=Number.isFinite(L.uz)&&o.z+UFUK*2>L.uz;
  while(L.kur<UFUK&&L.kalan>0){if(biter&&L.kalan>0){L.kalan=0;break}const m=trafikKoy(L,o,L.kur);L.kur+=m;L.kalan--}
  if(L.kalan<=0&&!biter){const duran=L.ek.some(x=>x==='suru'||x==='santiye'||x==='rampa');
   if(!duran){L.kalan=6+Math.floor(L.r()*5);L.kur+=12}
   else{const en=L.nes.reduce((a,n)=>n.v&&n.savruk==null&&n.z>o.z?Math.max(a,n.z-o.z):a,0);if(en<UFUK*.4){L.tip='duran';L.plan=duranKur(L,o);L.bas=o.z+UFUK}}}
 }else{
  while(L.plan.length&&L.bas+L.plan[0].m<=o.z+UFUK+1){const p=L.plan.shift();ekle(L,{...p,z:L.bas+p.m,v:0});L.sonDuran=L.bas+p.m}
  if(!L.plan.length&&o.z+UFUK>L.sonDuran+35){L.tip='trafik';L.kalan=6+Math.floor(L.r()*6);L.kur=UFUK}
 }
 for(let i=L.nes.length-1;i>=0;i--)if(L.nes[i].z<o.z-14||L.nes[i].sil)L.nes.splice(i,1);
}
const firlat=(n,o,g)=>{n.savruk=o.t;n.yon=n.x>o.x+.05?1:n.x<o.x-.05?-1:(n.id%2?1:-1);n.guc=g;n.v=Math.max(o.v,40)+8;n.x0=n.x};
function carp(o,L,n,e){
 if(n.tip!=='suru')firlat(n,o,.6);o.can--;o.hasar++;o.korun=1.7;o.v=26;o.kombo=0;o.komboT=0;e.push(['carp',n]);
 if(n.tip==='suru')n.kacis=o.t;
 if(o.can<=0){o.evre='bitti';o.neden='hasar'}
}
const ENGEL=new Set(['araba','dolmus','kamyon','traktor','bariyer','engel','suru']);
function adim(o,L,dt,e){
 if(o.evre!=='kos')return;
 o.t+=dt;const tur=o.turboT>0;
 if(tur){o.turboT-=dt;if(o.turboT<=0){o.turboT=0;o.korun=Math.max(o.korun,.7);e.push(['turboBitti'])}}
 const hd=o.yakit<=0?0:seyir(L,o)+(tur?TURBO_HIZ:0);
 o.v+=(hd-o.v)*Math.min(1,dt*(o.yakit<=0?.55:tur?5:1.7));if(o.yakit<=0)o.v-=5*dt;
 const oz=o.z;o.z+=o.v*dt;o.puan+=o.v*dt*(tur?.4:.2);
 const ox=o.x,h=o.serit,q=dt/SERIT_SN;o.x+=Math.max(-q,Math.min(q,h-o.x));o.egim+=((h-ox)*.9-o.egim)*Math.min(1,dt*12);
 o.korun=Math.max(0,o.korun-dt);if(o.komboT>0&&(o.komboT-=dt)<=0)o.kombo=0;
 if(o.hava>0){o.hava-=dt;if(o.hava<=0){o.hava=0;e.push(['indi'])}}
 if(!tur&&o.yakit>0){o.yakit=Math.max(0,o.yakit-dt/DEPO_SN);if(o.yakit<.22&&!o.az){o.az=true;e.push(['azYakit'])}
  if(o.yakit===0){if(!o.hediye&&o.ceviz>=8){o.hediye=true;o.yakit=.45;o.az=false;e.push(['hediye'])}else e.push(['yakitBitti'])}}
 if(o.yakit<=0&&o.v<3){o.evre='bitti';o.neden='yakit';e.push(['bitti'])}
 for(const n of L.nes){
  if(n.sil)continue;
  if(n.savruk!=null||n.kacis!=null){if(n.savruk!=null&&o.t-n.savruk>1.1)n.sil=true;n.z+=n.v*dt;continue}
  if(n.v)n.z+=n.v*dt;
  if(n.tip==='suru')n.x+=n.yon*n.hiz*dt;
  const dz=n.z-o.z,rel=Math.max(6,o.v-(n.v||0));
  if(n.s1!=null&&n.s1!==n.s0){const k=dz/rel;if(k<2.5&&!n.sin){n.sin=o.t;e.push(['sinyal',n])}if(n.sin&&o.t-n.sin>.85)n.x+=Math.max(-dt/.5,Math.min(dt/.5,n.s1-n.x))}
  if(n.tip==='ceviz'||n.tip==='bidon'){
   if(!n.al&&dz<2.6&&dz>-2.6&&Math.abs(n.x-o.x)<(tur?1.3:.62)&&(!n.y||o.hava>0||tur)&&(n.y||!(o.hava>.15))){n.al=n.sil=true;if(n.tip==='bidon'){o.yakit=Math.min(1,o.yakit+.5);o.az=false;e.push(['bidon',n])}else{o.ceviz++;o.puan+=10;o.turbo=Math.min(2,o.turbo+.1);e.push(['ceviz',n])}}
   else if(dz<-3&&!n.gec){n.gec=true;if(n.tip==='ceviz')o.kacan++}
   continue}
  if(n.tip==='rampa'){if(!n.al&&dz<2&&dz>-7&&Math.abs(n.x-o.x)<.6&&!o.hava){n.al=true;o.hava=o.havaS=Math.max(1.05,58/Math.max(30,o.v));e.push(['rampa',n])}continue}
  if(!ENGEL.has(n.tip))continue;
  const g=BOY[n.tip],yan=n.tip==='suru'?.95:.6,ust=Math.abs(n.x-o.x);
  if(dz<(o.v-(n.v||0))*.42&&dz>0&&ust<.6)n.dar=o.t;
  if(dz<2.2&&dz>-g){
   if(ust<yan&&!(o.hava>.08)){
    if(tur){o.savur++;o.puan+=60;if(n.tip==='suru')n.kacis=o.t;else firlat(n,o,1);e.push(['savur',n])}
    else if(o.korun<=0){carp(o,L,n,e);if(o.evre!=='kos'){e.push(['bitti']);return}}
    else if(o.korun>0&&n.tip!=='suru')firlat(n,o,.5)
   }
  }else if(dz<=-g&&!n.gec){n.gec=true;
   if(n.dar!=null&&o.t-n.dar<.75&&!tur&&!o.hava&&n.tip!=='engel'){o.kil++;o.kombo++;o.komboT=5;o.enKombo=Math.max(o.enKombo,o.kombo);const p=50*Math.min(o.kombo,8);o.puan+=p;o.turbo=Math.min(2,o.turbo+.2);e.push(['kil',n,p])}}
 }
 uret(L,o,dt);
 if(o.z>=L.uz){o.evre='vardi';e.push(['vardi'])}
}
function git(o,yon){if(o.evre!=='kos')return false;const s=Math.max(-1,Math.min(1,o.serit+yon));if(s===o.serit)return false;o.serit=s;return true}
function turbo(o){if(o.evre!=='kos'||o.turbo<1||o.turboT>0||o.yakit<=0)return false;o.turbo-=1;o.turboT=TURBO_SN;return true}
return {UFUK,TRAFIK,BOY,ENGEL,ETAP,TURBO_SN,zar,tohumla,yol,etap,gunluk,sonsuz,oyuncu,adim,git,turbo,seyir,zorluk,gorevSoz,gorevSay,gorevTamam};
});
