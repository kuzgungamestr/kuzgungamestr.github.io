/* Cati Kuryesi: bolum kurucu ve fizik. Ekrandan bagimsiz. */
(function(kok,kur){const m=kur();if(typeof module==='object')module.exports=m;else kok.CatiMotor=m})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const F={zipla:-520,tutG:1250,birakG:2700,dusG:1650,enDus:640,suzul:78,tente:-790,kus:-540,ruzgar:-165,sonZip:.09,onZip:.13,yari:8,boy:34};
function zar(t){let a=t>>>0;return()=>{a=a+0x6D2B79F5|0;let x=Math.imul(a^a>>>15,1|a);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}
/* ---- kurucu: x saga, y asagi artar ---- */
function kurucu(tohum){
 const L={plat:[],kus:[],kiv:[],ruz:[],paket:[],aday:[],mektup:[],yazi:[],kontrol:[],kapi:0,uzun:0,hiz:200},r=zar(tohum||1);let x=0,y=0,ilk=0;
 const B={L,r,get x(){return x},get y(){return y},
  cati(bos,dy,w){const x0=x,y0=y;x+=bos;y+=dy;const p={tip:'cati',x,y,w,n:Math.floor(r()*1e6)};L.plat.push(p);if(bos>40)yay(x0,y0,x,y);ilk=x;x+=w;return p},
  ip(bos,dy,w=110){x+=bos;y+=dy;L.plat.push({tip:'ip',x,y,w,n:Math.floor(r()*1e6)});ilk=x;x+=w},
  tente(bos,dy,w=76){x+=bos;y+=dy;L.plat.push({tip:'tente',x,y,w,n:Math.floor(r()*1e6)});ilk=x;x+=w},
  iskele(bos,dy,w,ax,ay,per){x+=bos;y+=dy;L.plat.push({tip:'iskele',x,y,w,ax,ay,per,faz:r()*6.28});ilk=x;x+=w},
  baca(ox,h,w=30){L.plat.push({tip:'baca',x:ilk+ox,y:y-h,w,h})},
  kus(ox,h=0){L.kus.push({x:ilk+ox,y:y-h})},
  kiv(ox,h=58){L.kiv.push({x:ilk+ox,y,h,per:2.4,faz:r()*2.4})},
  ruz(ox,w,h=300){L.ruz.push({x:ilk+ox,w,ust:y-h,alt:y+230})},
  paket(ox,h){L.paket.push({x:ilk+ox,y:y-h})},
  mektup(ox,h){L.mektup.push({x:ilk+ox,y:y-h})},
  yazi(ox,h,t){L.yazi.push({x:ilk+ox,y:y-h,t})},
  kontrol(ox=30){L.kontrol.push({x:ilk+ox,y})},
  don(){ /* yuksekligi ortaya geri cek */ if(y<-230)y+=70;else if(y>150)y-=60}
 };
 // Bosluklarin ustune atlama yayini gosteren mektuplar.
 function yay(x0,y0,x1,y1){const n=Math.max(2,Math.min(5,Math.round((x1-x0)/42)));for(let i=1;i<=n;i++){const t=i/(n+1);L.mektup.push({x:x0+(x1-x0)*t,y:y0+(y1-y0)*t-40-150*t*(1-t)})}}
 return B;
}
/* ---- parcalar: hepsi catida baslar ve catida biter ---- */
const P={
 bosluk(B,p){B.cati(72,0,190);B.cati(84,-10,170);if(p)B.paket(-42,98)},
 basamak(B,p){B.cati(62,-42,130);B.cati(62,-42,130);B.cati(68,-34,170);if(p)B.paket(-34,104)},
 inis(B,p){B.cati(96,46,150);B.cati(100,52,170);if(p)B.paket(-60,26)},
 genis(B,p){B.cati(132,0,210);if(p)B.paket(-66,108)},
 cift(B,p){B.cati(120,-20,120);B.cati(124,16,190);if(p)B.paket(-62,112)},
 ip(B,p){B.ip(58,-12);for(let i=0;i<3;i++)B.mektup(20+i*34,24);B.ip(52,-22);if(p)B.paket(55,104);B.cati(62,4,180)},
 tente(B,p){B.tente(66,36);for(let i=0;i<4;i++)B.mektup(44+i*20,70+i*45);if(p)B.paket(112,262);B.cati(96,-128,210)},
 guvercin(B,p){B.cati(62,0,360);B.kus(150);B.kus(285);if(p)B.paket(300,150)},
 kuskopru(B,p){B.cati(290,0,210);B.kus(-190,6);B.kus(-88,14);if(p)B.paket(-72,142)},
 suzul(B,p){B.cati(216,26,240);if(p)B.paket(-92,42)},
 uzunsuzul(B,p){B.cati(286,64,260);if(p)B.paket(-190,150)},
 baca(B,p){B.cati(62,0,470);B.baca(135,42);B.baca(325,66);if(p)B.paket(236,98)},
 bacali(B,p){B.cati(70,-16,300);B.baca(150,60,56);B.kus(178,60);if(p)B.paket(200,200)},
 dikey(B,p){B.iskele(58,-6,96,0,44,3.1);if(p)B.paket(48,140);B.cati(66,-24,190)},
 yatay(B,p){B.iskele(66,0,100,46,0,3.4);B.cati(100,-6,200);if(p)B.paket(-50,112)},
 kivilcim(B,p){B.cati(62,0,380);B.kiv(140);B.kiv(270);if(p)B.paket(205,92)},
 telgeren(B,p){B.ip(60,-10,90);B.ip(66,-26,80);B.kus(40);if(p)B.paket(66,150);B.cati(70,20,190)},
 ruzgar(B,p){B.cati(400,-76,220);B.ruz(-330,250);for(let i=0;i<4;i++)B.mektup(-300+i*62,40+i*16);if(p)B.paket(-150,140)},
 sekme(B,p){B.cati(50,0,74);B.cati(50,-14,74);B.cati(52,-14,74);if(p)B.paket(36,108);B.cati(54,14,180)},
 tentekus(B,p){B.tente(70,20);if(p)B.paket(110,250);B.kus(150,96);B.cati(170,-70,220)}
};
// dam parcasi ust yoldan sonra imleci alt catinin sonuna geri alir.
// Yildizsiz parcanin denenmis paket yeri aday olur: Kuzgo kaptigi paketi orada bekletir.
function parcaEkle(B,ad,p){
 if(!p){const n=B.L.paket.length,m=B.L.mektup.length;parca(B,ad,true);B.L.aday.push(...B.L.paket.splice(n));void m;return}
 parca(B,ad,true);
}
function parca(B,ad,p){
 if(ad==='dam'){
  const c=B.cati(64,0,460);B.baca(170,44,34);
  B.L.plat.push({tip:'ip',x:c.x+215,y:c.y-104,w:86,n:3},{tip:'ip',x:c.x+335,y:c.y-176,w:86,n:8});
  if(p)B.L.paket.push({x:c.x+382,y:c.y-206});else B.L.mektup.push({x:c.x+360,y:c.y-200},{x:c.x+390,y:c.y-200});return;
 }
 P[ad](B,p);
}
const ADLAR=[...Object.keys(P),'dam'];
/* ---- 20 bolum: yildizli parcada paket vardir ---- */
const MAHALLE=['Bazaar','Arcade','Harbour','Hill'];
const HIZ=[196,204,212,222];
const BOLUM=[
 ['bosluk','bosluk*','genis','basamak*','inis','genis*'],
 ['basamak','ip*','bosluk','inis*','ip','genis','basamak*'],
 ['tente','bosluk*','cift','tente*','ip','inis','cift*'],
 ['sekme','genis*','dam*','ip','tente','basamak','sekme*'],
 ['cift','tente*','sekme','dam*','inis','ip','genis','tente','cift*'],
 ['suzul','bosluk','suzul*','genis','ip*','suzul','inis*'],
 ['guvercin','suzul','guvercin*','cift','basamak*','guvercin','suzul*'],
 ['baca','genis','baca*','suzul*','guvercin','baca','tente*'],
 ['dikey','bosluk','dikey*','baca','yatay','suzul*','dam*'],
 ['yatay*','guvercin','telgeren*','baca','dikey','suzul','bacali*','tente'],
 ['kivilcim','suzul','kivilcim*','ip','kuskopru','genis*','kuskopru*'],
 ['uzunsuzul','kivilcim*','sekme','uzunsuzul*','baca','kuskopru','dam*'],
 ['ruzgar','bosluk','ruzgar*','kivilcim','dikey*','genis','ruzgar','dam*'],
 ['telgeren*','ruzgar','tentekus','kuskopru*','yatay','kivilcim','uzunsuzul*','sekme'],
 ['tentekus*','bacali','uzunsuzul','kivilcim*','ruzgar','telgeren','dikey','kuskopru*','baca'],
 ['cift','ruzgar*','genis','guvercin','tentekus*','uzunsuzul','dam*','ip'],
 ['kuskopru','bacali*','yatay','telgeren','ruzgar*','baca','sekme','uzunsuzul*'],
 ['sekme*','tentekus','kivilcim','dikey','kuskopru*','ruzgar','cift','bacali','telgeren*'],
 ['uzunsuzul','sekme','ruzgar*','kivilcim','bacali','tentekus*','yatay','kuskopru','uzunsuzul*'],
 ['tentekus','kuskopru*','sekme','ruzgar','bacali*','kivilcim','telgeren','uzunsuzul','dikey','ruzgar','cift*']
];
const OGRET={0:[[150,96,'Tap to jump'],[420,120,'Hold to jump higher']],2:[[190,110,'Bounce on the awning']],5:[[120,110,'Tap again and hold to glide']],6:[[170,120,'Bounce off a pigeon']],12:[[150,120,'Open your umbrella in the wind']]};
function bolum(i){
 const B=kurucu(4001+i*97),L=B.L,d=BOLUM[i];L.hiz=HIZ[Math.floor(i/5)];L.no=i;
 B.cati(0,0,300);d.forEach((a,k)=>{if(k===Math.ceil(d.length/2)&&d.length>6)B.kontrol(L.plat.at(-1).tip==='cati'?24:24);B.don();parcaEkle(B,a.replace('*',''),a.endsWith('*'))});
 for(const [x,h,t] of OGRET[i]||[])L.yazi.push({x,y:-h-62,t});
 const son=B.cati(70,0,420);L.kapi=son.x+190;L.kapiY=son.y;L.uzun=L.kapi;sirala(L);if(i){const a=[1,0,2].find(q=>L.aday.some(z=>z.x>L.paket[q].x+500));if(a!==undefined)L.hirsiz=[a]}return L;
}
/* Gunun rotasi: bitmeyen yol. Parcalar zorlastikca eklenir. */
const KOLAY=['bosluk','basamak','inis','genis','ip','tente','cift'],ORTA=['guvercin','suzul','baca','dikey','dam','sekme','yatay'],ZOR=['kivilcim','kuskopru','uzunsuzul','ruzgar','telgeren','bacali','tentekus'];
function sonsuz(tohum){
 const B=kurucu(tohum),L=B.L;L.sonsuz=true;L.hiz=200;L.kapi=Infinity;L.hirsiz=[];B.cati(0,0,320);let n=0,onceki='';
 L.uzat=hedef=>{let eklendi=false;while(B.x<hedef){const r=B.r,z=Math.min(1,n/26);let h=r()<.75-z*.5?KOLAY:r()<.62-z*.22?ORTA:ZOR;if(n<3)h=KOLAY;let a;do a=h[Math.floor(r()*h.length)];while(a===onceki);onceki=a;B.don();parcaEkle(B,a,n%3===2);if(n%12===8)L.hirsiz.push(L.paket.length-1);n++;eklendi=true}if(eklendi)sirala(L)};
 L.uzat(2600);return L;
}
function sirala(L){for(const k of ['plat','kus','kiv','ruz','paket','aday','mektup'])L[k].sort((a,b)=>a.x-b.x);return L}
function gunTohumu(g){let h=2166136261;for(const c of 'cati-'+g){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
/* ---- fizik ---- */
const kay=(p,t)=>p.tip!=='iskele'?[0,0]:[p.ax*Math.sin(t*6.283/p.per+p.faz),p.ay*Math.sin(t*6.283/p.per+p.faz)];
const yanik=(k,t)=>((t+k.faz)%k.per)<k.per*.62;
function oyuncu(L,k){const x=k?k.x:40,y=k?k.y:0;return {x,y,vy:0,yer:true,suz:false,tut:false,sonYer:0,istek:-9,t:k?k.t||0:0,alinan:{},ezilen:{},mek:{},kz:null,oldu:null,bitti:false,takili:false,taban:y,p:null}}
// Bir adim ilerletir. olay dizisine ekranin tepki verecegi seyler yazilir.
function adim(o,L,basili,dt,olay,pay=0){
 if(o.oldu||o.bitti)return;
 const yeniBas=basili&&!o.tut;o.tut=basili;o.t+=dt;
 if(yeniBas)o.istek=o.t;
 const hiz=L.hiz*(L.sonsuz?1+Math.min(.28,o.x/60000):1),onceY=o.y;
 // zipla ya da semsiye
 if(o.t-o.istek<F.onZip&&(o.yer||!pay&&o.t-o.sonYer<F.sonZip)&&o.vy>=0){o.vy=F.zipla;o.yer=false;o.sonYer=-9;o.istek=-9;o.suz=false;o.ilkTut=true;o.p=null;olay?.push('zipla')}
 else if(yeniBas&&!o.yer){o.suz=true;olay?.push('semsiye')}
 if(!basili){if(o.suz)olay?.push('kapa');o.suz=false;o.ilkTut=false}
 // dikey hareket
 if(!o.yer){
  const ruz=o.suz&&L.ruz.find(r=>o.x>r.x&&o.x<r.x+r.w&&o.y>r.ust&&o.y<r.alt);
  if(ruz)o.vy+=(F.ruzgar-o.vy)*Math.min(1,dt*7);
  else{const g=o.vy<0?(o.ilkTut||o.firla?F.tutG:F.birakG):F.dusG;o.vy=Math.min(F.enDus,o.vy+g*dt);if(o.suz&&o.vy>F.suzul)o.vy=F.suzul}
  if(o.vy>=0)o.firla=false;
  o.y+=o.vy*dt;
 }
 // yatay hareket ve duvarlar
 let nx=o.x+hiz*dt;o.takili=false;
 for(const p of L.plat){if(p.x>nx+60)break;if(p.tip!=='cati'&&p.tip!=='baca'||p.x+p.w<o.x)continue;
  const alt=p.tip==='baca'?p.y+p.h:p.y+900;
  if(nx+F.yari>p.x&&o.x+F.yari<=p.x+2&&o.y>p.y+.5&&o.y-F.boy<alt){if(o.y-p.y<=(pay?8:24)&&o.vy>=-60){if(o.y-p.y>8)olay?.push('tirman');o.y=p.y;o.vy=0}else{nx=p.x-F.yari;o.takili=true}}}
 o.x=nx;
 // yere basma
 let yer=null;
 if(o.vy>=0)for(const p of L.plat){if(p.x-(p.ax||0)>o.x+40)break;const [ax,ay]=kay(p,o.t),ps=p.x+ax,pu=p.y+ay;if(p.x+p.w+Math.abs(p.ax||0)<o.x-40)continue;
  if(o.x+F.yari-2-pay*1.6<ps||o.x-F.yari+2+pay*2.4>ps+p.w)continue;const [,oy]=kay(p,o.t-dt);
  if(o.yer?o.p===p||Math.abs(o.y-pu)<3:onceY<=p.y+oy+4&&o.y>=pu-.01){if(!yer||pu<yer.pu)yer={p,pu}}}
 if(yer){
  if(!o.yer){if(yer.p.tip==='tente'){o.y=yer.pu;o.vy=F.tente;o.firla=true;o.suz=false;o.p=null;olay?.push('tente');yer.p.sars=o.t;return son(o,L,olay,pay)}
   olay?.push(yer.p.tip==='ip'?'ipKon':'kon');yer.p.sars=o.t}
  o.y=yer.pu;o.vy=0;o.yer=true;o.sonYer=o.t;o.suz=false;o.p=yer.p;if(yer.p.tip==='tente'){o.yer=false;o.vy=F.tente;o.firla=true;olay?.push('tente')}
  o.taban=yer.pu;
 }else if(o.yer){o.yer=false;o.p=null;o.vy=0}
 son(o,L,olay,pay);
}
/* Kuzgo'nun hirsizligi: evre 1 dalar, 2 paketi aday noktada bekletir. Kacirilirsa iki kere daha ileri ucar. */
function hirsiz(o,L,olay){
 let z=o.kz;
 if(!z){const i=L.hirsiz.find(i=>!o.alinan[i]&&L.paket[i].x>o.x+250&&L.paket[i].x<o.x+350&&!(o.kac&&o.kac[i]));if(i===undefined)return;const p=L.paket[i];o.kz={i,evre:1,t:o.t,x:p.x,y:p.y,bx:p.x,by:p.y,kez:0};olay?.push('kuzgoGeldi');return}
 const git=()=>{const a=L.aday.find(a=>a.x>o.x+520&&a.x<o.x+2600);if(!a||z.kez>=3)return false;z.bx=z.evre===1?z.x:z.x;z.by=z.y;z.x=a.x;z.y=a.y;z.t=o.t;z.kez++;z.evre=2;return true};
 if(z.evre===1){if(o.t-z.t>.42){(o.kac||(o.kac={}))[z.i]=1;if(git())olay?.push('kuzgoKapti');else{delete o.kac[z.i];o.kz=null}}return}
 if(z.evre===2){
  if(Math.abs(z.x-o.x)<30&&Math.abs(z.y-(o.y-17))<38){o.alinan[z.i]=1;o.kz=null;olay?.push('paket','kuzgoYakala');return}
  if(o.x>z.x+56&&!git()){z.evre=3;z.t=o.t;z.bx=z.x;z.by=z.y;olay?.push('kuzgoGitti')}else if(z.evre===2&&z.t===o.t)olay?.push('kuzgoKacti');return}
 if(o.t-z.t>2)o.kz=null;
}
function son(o,L,olay,pay){
 if(L.hirsiz)hirsiz(o,L,olay);
 for(let i=0;i<L.kus.length;i++){const k=L.kus[i];if(k.x>o.x+40)break;if(k.x<o.x-40||o.ezilen[i])continue;
  if(Math.abs(k.x-o.x)<F.yari+11&&o.y>k.y-22-pay&&o.y-F.boy<k.y){
   if(o.vy>0&&o.y<k.y-3){o.ezilen[i]=o.t;o.vy=F.kus;o.firla=true;o.yer=false;o.suz=false;o.p=null;olay?.push('kus')}
   else if(Math.abs(k.x-o.x)<F.yari+7+pay){o.oldu='kus';olay?.push('oldu')}}}
 for(const k of L.kiv){if(k.x>o.x+40)break;if(k.x<o.x-40)continue;if((pay||yanik(k,o.t))&&Math.abs(k.x-o.x)<F.yari+5+pay&&o.y>k.y-k.h+4-pay&&o.y-F.boy<k.y){o.oldu='kiv';olay?.push('oldu')}}
 for(let i=0;i<L.paket.length;i++){const k=L.paket[i];if(k.x>o.x+40)break;if(k.x<o.x-40||o.alinan[i]||o.kac&&o.kac[i])continue;if(Math.abs(k.x-o.x)<26&&Math.abs(k.y-(o.y-17))<34){o.alinan[i]=1;olay?.push('paket')}}
 if(olay)for(let i=0;i<L.mektup.length;i++){const k=L.mektup[i];if(k.x>o.x+40)break;if(k.x<o.x-40||o.mek[i])continue;if(Math.abs(k.x-o.x)<22&&Math.abs(k.y-(o.y-17))<30){o.mek[i]=1;olay.push('mektup')}}
 if(o.y>o.taban+420){o.oldu='dus';olay?.push('oldu')}
 if(o.x>=L.kapi&&o.yer){o.bitti=true;olay?.push('bitti')}
}
return {F,zar,kurucu,parcaEkle,ADLAR,BOLUM,MAHALLE,HIZ,bolum,sonsuz,gunTohumu,kay,yanik,oyuncu,adim,sirala};
});
