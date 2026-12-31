/* Tam Bacadan: kurallar. Ekran bilmez, zari tohumdan gelir; ayni tohum ayni sokagi kurar. */
(function(kok,kur){if(typeof module==='object')module.exports=kur();else kok.BacaMotor=kur()})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const SURE=60,SON=10,SOKAK=700,KUZGO_Y=176,PENCE=50,YER=1050,DOLUM=.26,TOPAR=.62,KENAR=10;
const ESYA=['kedi','anten','canak','kardan','guvercin'];
function zar(t){let s=(t>>>0)||1;return()=>{s=s+0x6D2B79F5|0;let z=Math.imul(s^s>>>15,1|s);z=z+Math.imul(z^z>>>7,61|z)^z;return((z^z>>>14)>>>0)/4294967296}}
/* ---- sokak: evler sirayla uretilir ---- */
function sokak(tohum){
 const r=zar(tohum),ev=[];let x=0,sobaSon=-9,yildizSon=0,sonEsya=-1,sonDukkan=-1;
 const sec=n=>Math.floor(r()*n);
 function ekle(){
  const i=ev.length,zor=i>5,ikili=i>8&&r()<.2&&ev[i-1].baca.length===1,w=Math.round(ikili?238:i<3?206:152+r()*54),e={i,x,w,y:Math.round(404+r()*66),renk:sec(8),kat:0,baca:[],esya:[],tohum:sec(1e9),komsu:sec(12),yandi:-1,yildiz:0,kapi:0};
  if(i&&e.renk===ev[i-1].renk)e.renk=(e.renk+3)%8;
  do e.kapi=sec(9);while(e.kapi===sonDukkan);sonDukkan=e.kapi;
  const ac=i<3?66:Math.round(50+r()*8);
  if(ikili){e.baca.push({x:x+66,w:52},{x:x+66+Math.round(100+r()*8),w:52})}
  else e.baca.push({x:Math.round(x+w*(.36+r()*.3)),w:ac});
  for(const b of e.baca)Object.assign(b,{h:Math.round(42+r()*16),tip:'bos',verildi:0});
  if(zor&&i-sobaSon>1&&r()<.27){const b=e.baca[ikili?sec(2):0];b.tip='soba';sobaSon=i}
  if(i>9&&!ikili&&i-yildizSon>5&&r()<.42&&e.baca[0].tip!=='soba'){e.yildiz=1;e.y=Math.max(e.y,462);yildizSon=i}
  // catidaki esya bacadan uzak durur
  if(i)for(const yan of r()<.5?[-1,1]:[1,-1]){if(r()<.34)continue;let t;do t=sec(ESYA.length);while(t===sonEsya||e.esya.some(q=>q.tip===ESYA[t]));const b=yan<0?e.baca[0]:e.baca[e.baca.length-1],q=Math.round(b.x+yan*(b.w/2+(yan<0?30:38)+r()*14));if(q<x+20||q>x+w-20||e.esya.some(z=>Math.abs(z.x-q)<50))continue;sonEsya=t;e.esya.push({tip:ESYA[t],x:q,vuruldu:-1})}
  ev.push(e);x+=w+Math.round(26+r()*16);return e;
 }
 while(x<1400)ekle();
 return {ev,tohum,uzat(son){while(x<son)ekle()},get son(){return x}};
}
/* ---- tur ---- */
function yeni(tohum,sec={}){
 const L=sokak(tohum),r=zar(tohum^0x5bd1e995);
 return {L,r,saat:0,t:0,basladi:false,bitti:false,x:-120,y:KUZGO_Y,v:138,seri:0,enSeri:0,hediye:0,ev:0,atis:0,isabet:0,elde:{tip:'normal'},dolum:0,sira:0,altinSon:0,paket:[],sayac:{kedi:0,anten:0,canak:0,kardan:0,guvercin:0,bekci:0,soba:0,sokak:0},bekci:{x:520,yon:1,sersem:0},sendele:0,sure:sec.sure||SURE};
}
const kalan=s=>Math.max(0,s.sure-s.t),cifte=s=>s.basladi&&kalan(s)<=SON;
/* Kuzgo'nun yuksekligi: hafif salinir, parlak yildiz gorunce dalar */
function yukseklik(s,x=s.x){let y=KUZGO_Y+Math.sin(x*.0062)*15;for(const e of s.L.ev)if(e.yildiz&&Math.abs(e.x+e.w/2-x)<420){const d=(x-(e.x+e.w/2-70))/120;y+=86*Math.exp(-d*d)}return y}
function yeniPaket(s){s.sira++;const altin=s.sira-s.altinSon>7&&s.r()<.3;if(altin)s.altinSon=s.sira;s.elde={tip:altin?'altin':'normal',gevsek:false,t:s.saat}}
/* dokunus */
function birak(s,o){
 if(s.bitti)return false;if(!s.basladi){s.basladi=true;o.push({ad:'basla'})}
 if(!s.elde||s.sendele>0)return false;
 if(s.elde.tip==='altin'&&!s.elde.gevsek){s.elde.gevsek=true;s.elde.t=s.saat;o.push({ad:'inat'});return false}
 const p={x:s.x,y:s.y+PENCE,vx:s.v,vy:60,a:0,d:(s.r()-.5)*5,tip:s.elde.tip,evre:'dus',t:0,adet:(s.elde.tip==='altin'?3:1)*(cifte(s)?2:1),renk:s.sira%5};
 s.paket.push(p);s.elde=null;s.dolum=DOLUM;s.atis++;o.push({ad:'birak',p});return true;
}
function iska(s,p,tip,o,ek){p.iska=tip;s.sayac[tip]++;if(!p.kirdi){p.kirdi=1;if(s.seri>=3)o.push({ad:'bozuldu',n:s.seri});s.seri=0;s.sendele=TOPAR}o.push({ad:tip,p,...ek})}
function girdi(s,p,e,b,nasil,o){
 p.evre='icte';p.t=0;p.ev=e;p.baca=b;
 if(b.tip==='soba'){p.sonra='yan';o.push({ad:'icine',p,b});return}
 s.isabet++;s.seri++;s.enSeri=Math.max(s.enSeri,s.seri);s.hediye+=p.adet;if(e.yandi<0){s.ev++;e.yandi=s.saat+.08}b.verildi++;e.sonHediye=s.saat;e.verilen=(e.verilen||0)+p.adet;
 o.push({ad:'girdi',p,e,b,nasil,adet:p.adet,seri:s.seri});
}
function sek(s,p,vy=-190){p.evre='on';p.vy=vy;p.vx=p.vx<0?-34:Math.max(40,p.vx*.42);p.d=7*(p.d<0?-1:1);
 const h=SOKAK-p.y,t=(-p.vy+Math.sqrt(p.vy*p.vy+2*YER*h))/YER,yer=p.x+p.vx*t,bx=s.bekci.x+s.bekci.yon*26*t;if(!s.bekci.sersem&&bx>s.x-120&&Math.abs(bx-yer)<95)p.vx=(bx-p.x)/t}
function adim(s,dt,o){
 s.saat+=dt;
 if(s.basladi&&!s.bitti){const once=kalan(s);s.t+=dt;const k=kalan(s);if(once>SON&&k<=SON)o.push({ad:'cifte'});if(Math.ceil(k)!==Math.ceil(once)&&k<=SON&&k>0)o.push({ad:'say',n:Math.ceil(k)});if(k<=0){s.bitti=true;s.elde=null;o.push({ad:'bitti'})}}
 s.sendele=Math.max(0,s.sendele-dt);
 const hv=s.bitti?190:138+Math.min(66,s.seri*6)+Math.min(18,s.t*.32);s.v+=(hv-s.v)*Math.min(1,dt*(hv<s.v?3.2:1.7));
 s.x+=s.v*dt;s.L.uzat(s.x+1500);s.y=yukseklik(s)+(s.bitti?-Math.min(260,(s.saat-(s.bitis??=s.saat))**2*160):0)+(s.sendele?Math.sin(s.sendele*26)*5:0);
 if(!s.elde&&!s.bitti&&(s.dolum-=dt)<=0)yeniPaket(s);
 const B=s.bekci;if(B.sersem)B.sersem=Math.max(0,B.sersem-dt);else B.x+=B.yon*26*dt;if(B.x<s.x-210){B.x=s.x+470+s.r()*420;B.sersem=0;B.soz=''}
 for(const p of s.paket){
  p.t+=dt;
  if(p.evre==='dus'||p.evre==='on'){
   const y0=p.y;p.vy+=YER*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.d*dt;const alt=p.y+12,alt0=y0+12;
   if(p.evre==='dus'){
    const e=evBul(s.L,p.x,14);
    if(e){
     let tuttu=false;
     for(const b of e.baca){const by=e.y-b.h;if(alt0<=by&&alt>by){const u=Math.abs(p.x-b.x);if(u<=b.w/2-5){girdi(s,p,e,b,u<=8?'tam':'iyi',o);tuttu=true;break}if(u<=b.w/2+KENAR){p.evre='kenar';p.t=0;p.x0=p.x;p.y=p.y0=by-12;p.ev=e;p.baca=b;o.push({ad:'kenar',p});tuttu=true;break}}
      if(!p.yandan&&alt>by&&p.y<e.y&&p.x+11>b.x-b.w/2&&p.x<b.x-b.w/2+8){p.yandan=1;p.x=b.x-b.w/2-12;p.vx=-46;p.d=-6;o.push({ad:'yan',p})}}
     if(!tuttu&&alt0<=e.y&&alt>e.y&&p.x>e.x-6&&p.x<e.x+e.w+6){
      const n=e.esya.filter(q=>q.vuruldu<0&&Math.abs(q.x-p.x)<(q.tip==='anten'?28:33))[0];
      if(n){n.vuruldu=s.saat;p.y=e.y-12;iska(s,p,n.tip,o,{e,n});if(n.tip==='canak'){sek(s,p,-420);p.vx=120}else if(n.tip==='guvercin')sek(s,p,-150);else p.evre='bitti'}
      else{p.y=e.y-13;o.push({ad:'cati',p});sek(s,p);if(!p.kirdi){p.kirdi=1;if(s.seri>=3)o.push({ad:'bozuldu',n:s.seri});s.seri=0;s.sendele=TOPAR}}
     }
    }
   }
   if(p.y>SOKAK-8){p.y=SOKAK-8;if(!s.bekci.sersem&&B.x>s.x-140&&Math.abs(B.x-p.x)<30&&!p.iska){B.sersem=2.2;B.vur=s.saat;iska(s,p,'bekci',o);p.evre='bitti'}else{if(!p.iska)iska(s,p,'sokak',o);else o.push({ad:'yerde',p});p.evre='yerde';p.t=0}}
   else if(p.evre==='on'&&!p.iska&&!B.sersem&&p.y>SOKAK-74&&Math.abs(B.x-p.x)<22){B.sersem=2.2;B.vur=s.saat;p.y=SOKAK-74;iska(s,p,'bekci',o);p.evre='bitti'}
  }else if(p.evre==='kenar'){const q=Math.min(1,p.t/.4);p.x=p.x0+(p.baca.x-p.x0)*q;p.y=p.y0-Math.sin(q*Math.PI)*24;p.a+=dt*5;if(q===1)girdi(s,p,p.ev,p.baca,'kenar',o)}
  else if(p.evre==='icte'){if(p.sonra==='yan'&&p.t>.34){p.sonra='';p.evre='on';p.yanik=1;p.y=p.ev.y-p.baca.h-14;p.x=p.baca.x;p.vx=60;p.vy=-430;p.d=9;iska(s,p,'soba',o,{e:p.ev,b:p.baca})}else if(p.t>.5&&p.evre==='icte')p.evre='bitti'}
 }
 s.paket=s.paket.filter(p=>p.evre!=='bitti'&&!(p.evre==='yerde'&&p.x<s.x-500));
}
function evBul(L,x,pay=0){let a=0,b=L.ev.length-1;while(a<b){const m=(a+b+1)>>1;if(L.ev[m].x-pay<=x)a=m;else b=m-1}const e=L.ev[a];return e&&x>=e.x-pay&&x<=e.x+e.w+pay?e:null}
/* simdi birakilsa nereye duser: ilk turlardaki noktali yol ve deneme oyuncusu kullanir */
function yol(s,adim=.05,n=16){const l=[];let x=s.x,y=s.y+PENCE,vy=60;for(let i=0;i<n;i++){l.push([x,y]);x+=s.v*adim;y+=vy*adim+YER*adim*adim/2;vy+=YER*adim}return l}
function varis(s,hy){const h=hy-12-(s.y+PENCE);if(h<=0)return 0;return (-60+Math.sqrt(3600+2*YER*h))/YER}
function hedef(s){for(const e of s.L.ev){if(e.x+e.w<s.x)continue;for(const b of e.baca){if(b.tip==='soba'||b.x<s.x+s.v*varis(s,e.y-b.h)-b.w/2||(b.atildi))continue;return {e,b,fark:(b.x-s.x)/s.v-varis(s,e.y-b.h)}}}return null}
const UNVAN=[0,12,24,36,48,60];
const unvan=n=>{let i=0;while(i+1<UNVAN.length&&n>=UNVAN[i+1])i++;return i};
return {SURE,SON,SOKAK,KUZGO_Y,PENCE,DOLUM,ESYA,UNVAN,unvan,zar,sokak,yeni,adim,birak,kalan,cifte,yukseklik,evBul,yol,varis,hedef};
});
