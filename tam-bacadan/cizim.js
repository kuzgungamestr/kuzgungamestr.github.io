/* Tam Bacadan: cizim. Verilen durumu tuvale cizer, kural bilmez. Ekran 760 birim yuksekligindedir. */
(function(kok,kur){if(typeof module==='object')module.exports=kur(require('./motor.js'));else kok.BacaCizim=kur(kok.BacaMotor)})(typeof globalThis!=='undefined'?globalThis:this,M=>{
'use strict';
const TAU=Math.PI*2,KOYU='#17123a',SOKAK=M.SOKAK,BOY=760,KAR='#f3f1ff',KARG='#c3c4ee';
const DUVAR=['#c4664a','#d2954f','#8562b4','#4580b2','#b9566f','#4f947f','#c77f95','#6f7cc2'],CATI=['#8f3a3c','#74324f','#9c4a35','#573a78','#7d3a31','#6a3550','#8a4433','#4d3b70'];
const AMPUL=['#ff5d5d','#ffd23f','#5fe08a','#5fc4ff','#ff8ad0'];
let yeni=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* hazir resmi piksel piksele basar: olcek ayniysa kaydirma tam piksele yuvarlanir, yumusatma ve yavaslik olmaz */
function bas(c,T,x,y,w,h){const m=c.getTransform();if(m.b||m.c||Math.abs(m.a*w-T.width)>1.6||Math.abs(m.d*h-T.height)>1.6)return c.drawImage(T,x,y,w,h);c.save();c.setTransform(1,0,0,1,Math.round(m.e+m.a*x),Math.round(m.f+m.d*y));c.drawImage(T,0,0);c.restore()}
const kar=(a,b=0)=>{let x=a*374761393+b*668265263|0;x=Math.imul(x^x>>>13,1274126177);return((x^x>>>16)>>>0)/4294967296};
function ton(r,k){const n=parseInt(r.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return '#'+[n>>16,n>>8&255,n&255].map(v=>f(v).toString(16).padStart(2,'0')).join('')}
const yuv=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)},daire=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()},elips=(c,x,y,a,b,f,d=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,d,0,TAU);c.fill()};
const cok=(c,f,...p)=>{c.fillStyle=f;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()};
const dik=(c,y0,y1,...r)=>{const g=c.createLinearGradient(0,y0,0,y1);r.forEach((v,i)=>g.addColorStop(i/(r.length-1),v));return g},yan=(c,x0,x1,...r)=>{const g=c.createLinearGradient(x0,0,x1,0);r.forEach((v,i)=>g.addColorStop(i/(r.length-1),v));return g};
const isi=(c,x,y,r,renk,a=1)=>{c.save();c.globalAlpha*=a;c.globalCompositeOperation='lighter';const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,renk);g.addColorStop(.4,renk+'55');g.addColorStop(1,renk+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()};
/* dalgali kar ortusu: ust kenar duz, alt kenar kabarik */
function karOrtu(c,x,y,w,h,t,sark=.7){const n=Math.max(2,Math.round(w/19)),g=w/n;for(const [f,k] of [[KARG,h+3],[KAR,h]]){c.fillStyle=f;c.beginPath();c.moveTo(x-3,y+2);c.quadraticCurveTo(x-3,y-6,x+7,y-6);c.lineTo(x+w-7,y-6);c.quadraticCurveTo(x+w+3,y-6,x+w+3,y+2);for(let i=n-1;i>=0;i--){const d=k*(1-sark+sark*kar(t,i));c.quadraticCurveTo(x+(i+.98)*g,y+d,x+(i+.5)*g,y+d);c.quadraticCurveTo(x+(i+.02)*g,y+d,x+i*g,y+k*.22)}c.closePath();c.fill()}}

/* ---- gok ve uzak mahalle ---- */
const kat=new Map();
/* ilk acilista agir parcalar karede bir tane boyanir, sayfa donmaz */
let sabir=false,hak=1;const izin=()=>!sabir||hak-->0;
function ayCiz(c,ax,ay,r){const o=r/84;isi(c,ax,ay,260*o,'#c9a6ff',.5);const mg=c.createRadialGradient(ax-22*o,ay-26*o,10*o,ax,ay,92*o);mg.addColorStop(0,'#fffaf0');mg.addColorStop(.7,'#fff0c4');mg.addColorStop(1,'#f3d595');daire(c,ax,ay,r,mg);
 for(const [x,y,b] of [[-34,-30,13],[36,-44,8],[46,14,14],[-50,18,9],[-8,50,12],[14,-8,6]])daire(c,ax+x*o,ay+y*o,b*o,'#e6c58255')}
function gokYap(W,k,aysiz){
 const ad='gok'+Math.round(W)+'-'+k+(aysiz?'a':'');if(kat.has(ad))return kat.get(ad);
 const t=yeni(Math.ceil(W*k),Math.ceil(BOY*k)),c=t.getContext('2d',{alpha:false});c.scale(k,k);
 const g=c.createLinearGradient(0,0,0,BOY);[[0,'#10134a'],[.3,'#2d2f86'],[.55,'#7352a4'],[.72,'#c0708f'],[.86,'#f0a07c']].forEach(([a,b])=>g.addColorStop(a,b));c.fillStyle=g;c.fillRect(0,0,W,BOY);
 for(let i=0;i<W/4.2;i++){c.globalAlpha=.25+kar(i,3)*.65;daire(c,kar(i,1)*W,kar(i,2)*360,.6+kar(i,4)*1.2,'#fff')}c.globalAlpha=1;
 if(!aysiz)ayCiz(c,W*.7,172,84);
 for(const [x,y,w,a] of [[-.04,96,120,.3],[.5,262,150,.34],[.72,72,130,.22],[.1,300,130,.3]]){c.globalAlpha=a;c.fillStyle='#c9b4ee';yuv(c,x*W,y,w,16,8);c.fill();yuv(c,x*W+w*.2,y-11,w*.5,20,10);c.fill()}c.globalAlpha=1;
 kat.set(ad,t);return t}
function uzakYap(k,q){
 const ad='uzak'+k+'-'+q;if(kat.has(ad))return kat.get(ad);const W=1200,H=400,t=yeni(Math.round(W*q),Math.round(H*q)),c=t.getContext('2d');c.scale(q,q);const R=['#54489c','#3d3387'][k],r=M.zar(77+k*13);
 // tepe: evler yamaca dizilir
 const tepe=x=>k?150+Math.sin(x/W*TAU*2+1)*22:96+Math.sin(x/W*TAU+.6)*44+Math.sin(x/W*TAU*3)*10;
 c.fillStyle=ton(R,.09);c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=12)c.lineTo(x,tepe(x)+20);c.lineTo(W,H);c.fill();
 for(let s=0;s<(k?3:4);s++){let x=-20;while(x<W+20){const w=(k?44:30)+r()*(k?40:24),h=(k?56:36)+r()*26,y=tepe((x+w/2+W)%W)+s*(k?58:44)+r()*10;const cz=X=>{c.fillStyle=ton(R,-.05*s);c.fillRect(X,y,w,h+90);cok(c,ton(R,-.05*s-.14),X-4,y+2,X+w*.22,y-12,X+w*.78,y-12,X+w+4,y+2);cok(c,'#cfcdf5',X+w*.14,y-9,X+w*.24,y-15,X+w*.76,y-15,X+w*.86,y-9);c.fillStyle='#ffd98a'};
   cz(x);const pen=[];for(let yy=y+11;yy<y+h-8;yy+=17)for(let xx=x+7;xx<x+w-9;xx+=13)if(r()<.36)pen.push([xx,yy]);c.globalAlpha=k?.75:.55;for(const [a,b] of pen)c.fillRect(a,b,5.5,7.5);c.globalAlpha=1;x+=w+3+r()*8}}
 // saat kulesi: gece yarisina dogru
 if(!k)for(const mx of [250,820]){const y=tepe(mx)-70;c.fillStyle=ton(R,-.08);c.fillRect(mx,y,30,150);c.fillRect(mx-4,y+40,38,6);c.fillRect(mx-5,y-3,40,6);cok(c,ton(R,-.14),mx-3,y-2,mx+15,y-34,mx+33,y-2);cok(c,'#cfcdf5',mx+7,y-19,mx+15,y-34,mx+23,y-19,mx+15,y-15);c.fillStyle='#ffe3a3';c.beginPath();c.arc(mx+15,y+20,10,0,TAU);c.fill();c.strokeStyle='#3b2f6e';c.lineWidth=2;c.beginPath();c.moveTo(mx+15,y+12);c.lineTo(mx+15,y+20);c.lineTo(mx+12,y+15);c.stroke()}
 kat.set(ad,t);return t}
function gok(c,W,cx,q,ofset=0){
 bas(c,gokYap(W,q),0,0,W,BOY);uzak(c,W,cx,q,ofset);
 c.fillStyle=dik(c,430,BOY,'#f59a7a00','#ffb08a66','#2a1c6acc');c.fillRect(0,430,W,BOY-430);
}
function uzak(c,W,cx,q,ofset=0){
 for(const k of [0,1]){const Q=q;if(!kat.has('uzak'+k+'-'+Q)&&!izin())continue;const T=uzakYap(k,Q),h=k?.22:.09,y=(k?356:300)+ofset;let x=-((cx*h)%1200+1200)%1200;for(;x<W;x+=1200)bas(c,T,x,y,1200,400)}
}

/* ---- ev ---- */
const TABELA=['BAKKAL','FIRIN','KAHVE','MANAV','BERBER','TERZİ','PASTANE','SAATÇİ','KASAP'],TABELA_EN=['GROCER','BAKERY','COFFEE','FRUIT','BARBER','TAILOR','PASTRY','CLOCKS','BUTCHER'];
let dil='tr';
function pencere(c,x,y,w,h,yanik,n,duvar){
 c.fillStyle=ton(duvar,-.42);yuv(c,x-5,y-5,w+10,h+10,4);c.fill();c.fillStyle='#fff4dc';yuv(c,x-3.5,y-3.5,w+7,h+7,3);c.fill();
 c.fillStyle=yanik?dik(c,y,y+h,'#fff0b0','#ffc861'):dik(c,y,y+h,'#2c2a66','#403c86');c.fillRect(x,y,w,h);
 if(yanik){const z=Math.floor(n*6);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  if(z===0){cok(c,'#3f8a55',x+w*.5,y+h*.24,x+w*.82,y+h,x+w*.18,y+h);for(let i=0;i<6;i++)daire(c,x+w*(.34+kar(i,z)*.34),y+h*(.55+kar(i,7)*.4),1.7,AMPUL[i%5]);daire(c,x+w*.5,y+h*.22,2.6,'#fff')}
  else if(z===1){c.fillStyle='#c9552f';c.fillRect(x,y,w*.3,h);c.fillRect(x+w*.74,y,w*.26,h);c.fillStyle='#e8774a';c.fillRect(x+w*.07,y,3,h);c.fillRect(x+w*.86,y,3,h)}
  else if(z===2){c.strokeStyle='#8a5a30';c.lineWidth=1.6;c.beginPath();c.moveTo(x+w/2,y);c.lineTo(x+w/2,y+h*.22);c.stroke();cok(c,'#e2593f',x+w*.5-8,y+h*.38,x+w*.5-4,y+h*.2,x+w*.5+4,y+h*.2,x+w*.5+8,y+h*.38)}
  else if(z===3){c.fillStyle='#7a4a2c';c.fillRect(x+w*.3,y+h-9,w*.4,9);elips(c,x+w*.5,y+h-15,7,8,'#4b9a5f');elips(c,x+w*.36,y+h-19,4,6,'#5bb070',-.5)}
  else if(z===4){elips(c,x+w*.5,y+h-5,9,9,'#5a3a6a');daire(c,x+w*.5+5,y+h-15,5,'#5a3a6a');cok(c,'#5a3a6a',x+w*.5+1,y+h-17,x+w*.5+2,y+h-23,x+w*.5+6,y+h-19);cok(c,'#5a3a6a',x+w*.5+6,y+h-19,x+w*.5+10,y+h-23,x+w*.5+10,y+h-16)}
  c.restore()}
 else{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();cok(c,'#ffffff14',x,y+h*.7,x+w*.7,y,x+w,y,x,y+h);c.restore()}
 c.fillStyle='#fff4dc';c.fillRect(x+w/2-1.5,y,3,h);c.fillRect(x,y+h*.42,w,3);
 c.fillStyle='#e8d9b8';yuv(c,x-7,y+h+3,w+14,6,2);c.fill();karOrtu(c,x-6,y+h+2,w+12,5,Math.floor(n*999));
}
/* komsunun penceresi: evdeki en buyuk pencere, hediye gelince acilir */
function yerlesim(e){const h=SOKAK-e.y,y0=60,iki=h>268,s=[],bw=70,bh=60,bx=Math.round(Math.max(16,Math.min(e.w-bw-16,e.baca[0].x-e.x-24+kar(e.tohum,1)*30)));
 const sol=Math.floor((bx-14)/46),sag=Math.floor((e.w-bx-bw-14)/46);for(let i=0;i<sol;i++)s.push([bx-14-32-i*46,y0+8,28,44]);for(let i=0;i<sag;i++)s.push([bx+bw+18+i*46,y0+8,28,44]);
 return {h,bx,by:y0,bw,bh,s,iki}}
function evYap(e,yanik,q){
 const t=yeni(Math.ceil((e.w+80)*q),Math.ceil((SOKAK-e.y+110)*q)),c=t.getContext('2d');c.scale(q,q);c.translate(40,90);evCiz(c,e,yanik);if(!yanik){c.globalCompositeOperation='source-atop';c.fillStyle='#1c1560';c.globalAlpha=.34;c.fillRect(-40,-90,e.w+80,SOKAK-e.y+110)}return t}
function evCiz(c,e,yanik){
 const D=DUVAR[e.renk],K=CATI[e.renk],Y=yerlesim(e),h=Y.h,w=e.w,T=e.tohum%9973;
 // duvar
 c.fillStyle=D;c.fillRect(0,40,w,h-40);c.fillStyle=yan(c,0,w,'#ffffff26','#ffffff00','#0a063044');c.fillRect(0,40,w,h-40);c.fillStyle=dik(c,40,h,'#1a115a55','#1a115a11','#1a115a55');c.fillRect(0,40,w,h-40);
 c.fillStyle=ton(D,-.22);for(let i=0;i<w/9;i++){const x=8+kar(T,i)*(w-30),y=62+Math.floor(kar(T,i+90)*(h-160)/9)*9;c.globalAlpha=.4;yuv(c,x,y,13,5,1.5);c.fill()}c.globalAlpha=1;
 c.fillStyle=ton(D,.22);c.globalAlpha=.6;c.fillRect(0,40,5,h-40);c.globalAlpha=1;
 // zemin kat
 const zy=h-86;c.fillStyle=ton(D,-.42);c.fillRect(0,zy,w,86);c.fillStyle=ton(D,.3);c.fillRect(-3,zy-5,w+6,6);
 const kapiSol=kar(T,5)<.5,kx=kapiSol?14:w-50,vx=kapiSol?62:14,vw=w-76;
 c.fillStyle='#fff0cf';yuv(c,kx-3,zy+21,42,66,[6,6,0,0]);c.fill();c.fillStyle=ton(K,.1);yuv(c,kx,zy+24,36,62,[4,4,0,0]);c.fill();c.fillStyle=yanik?'#ffd98a':'#35316f';yuv(c,kx+7,zy+31,22,18,3);c.fill();daire(c,kx+(kapiSol?30:6),zy+60,2.3,'#ffd98a');
 c.strokeStyle='#3f9a5a';c.lineWidth=4.5;c.beginPath();c.arc(kx+18,zy+42,8.5,0,TAU);c.stroke();for(let i=0;i<5;i++)daire(c,kx+18+Math.cos(i*1.257)*8.5,zy+42+Math.sin(i*1.257)*8.5,1.8,'#ff5d5d');
 c.fillStyle='#fff0cf';c.fillRect(vx-3,zy+31,vw+6,43);c.fillStyle=yanik?dik(c,zy+34,zy+74,'#ffe9a0','#ffb85a'):dik(c,zy+34,zy+74,'#2a2862','#3b3780');c.fillRect(vx,zy+34,vw,37);
 for(let i=0;i<vw/15-1;i++){const m=kar(T,i+300),xx=vx+6+i*15;c.fillStyle=yanik?['#c9552f','#5b8f52','#8d5bc0','#c98f3a'][i%4]:'#24215a';if(m<.5){yuv(c,xx,zy+58,10,13,2);c.fill()}else daire(c,xx+5,zy+65,5.5,c.fillStyle)}
 // tabela ve tente
 const n=Math.max(4,Math.round((vw+12)/17)),g=(vw+12)/n;for(let i=0;i<n;i++){c.fillStyle=i%2?'#fff1d8':ton(D,-.02);const x=vx-6+i*g;c.beginPath();c.moveTo(x,zy+22);c.lineTo(x+g,zy+22);c.lineTo(x+g,zy+38);c.arc(x+g/2,zy+38,g/2,0,Math.PI);c.closePath();c.fill()}c.fillStyle='#1a115a26';c.fillRect(vx-6,zy+22,vw+12,7);
 karOrtu(c,vx-6,zy+21,vw+12,7,T+7);
 c.fillStyle=KOYU;yuv(c,vx+4,zy-3,vw-8,20,4);c.fill();c.fillStyle='#ffd98a';c.font="14px 'Paytone One',Rubik,sans-serif";c.textAlign='center';c.textBaseline='middle';c.fillText((dil==='en'?TABELA_EN:TABELA)[e.kapi],vx+vw/2,zy+8,vw-16);
 // pencereler
 for(const [i,p] of Y.s.entries())pencere(c,p[0],p[1],p[2],p[3],yanik,kar(T,i+20),D);
 if(Y.iki)for(let x=16+(w-32)%46/2,i=0;x<w-40&&zy>176;x+=46,i++)pencere(c,x,142,28,Math.min(40,zy-168),yanik,kar(T,i+50),D);
 const {bx,by,bw,bh}=Y;c.fillStyle=ton(D,-.45);yuv(c,bx-7,by-7,bw+14,bh+14,5);c.fill();c.fillStyle='#fff4dc';yuv(c,bx-5,by-5,bw+10,bh+10,4);c.fill();c.fillStyle=yanik?dik(c,by,by+bh,'#fff2b8','#ffbf55'):dik(c,by,by+bh,'#2a2862','#403c86');c.fillRect(bx,by,bw,bh);
 if(!yanik){c.save();c.beginPath();c.rect(bx,by,bw,bh);c.clip();cok(c,'#ffffff12',bx,by+bh*.8,bx+bw*.7,by,bx+bw,by,bx+bw*.2,by+bh,bx,by+bh);c.fillStyle='#6a5fae';c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+20,by+30,bx,by+bh);c.fill();c.beginPath();c.moveTo(bx+bw,by);c.quadraticCurveTo(bx+bw-20,by+30,bx+bw,by+bh);c.fill();c.restore();c.fillStyle='#fff4dc';c.fillRect(bx+bw/2-2,by,4,bh);c.fillRect(bx,by+bh*.36,bw,3.5)}
 else{c.fillStyle='#e07a4a';c.beginPath();c.moveTo(bx,by);c.quadraticCurveTo(bx+22,by+18,bx,by+bh);c.fill();c.beginPath();c.moveTo(bx+bw,by);c.quadraticCurveTo(bx+bw-22,by+18,bx+bw,by+bh);c.fill();c.fillStyle='#f29a63';c.fillRect(bx,by,bw,7)}
 c.fillStyle='#e8d9b8';yuv(c,bx-9,by+bh+4,bw+18,7,2);c.fill();karOrtu(c,bx-8,by+bh+3,bw+16,6,T+3);
 // cati: kiremit
 c.fillStyle='#0a063055';c.fillRect(0,44,w,9);
 const cy=u=>u*46,cx0=u=>14-24*u,cx1=u=>w-14+24*u;c.save();c.beginPath();c.moveTo(cx0(0),0);c.lineTo(cx1(0),0);c.lineTo(cx1(1),46);c.lineTo(cx0(1),46);c.closePath();c.clip();c.fillStyle=K;c.fillRect(-20,0,w+40,50);
 for(let s=0;s<4;s++){const y=s*12.5+4;for(let x=-14+(s%2)*8;x<w+16;x+=16){c.fillStyle=ton(K,-.16+kar(T+s,x)*.26);c.beginPath();c.arc(x+8,y+4,8.6,0,Math.PI);c.lineTo(x-.6,y-8);c.lineTo(x+16.6,y-8);c.fill();c.strokeStyle=ton(K,-.42);c.lineWidth=1.3;c.beginPath();c.arc(x+8,y+4,8.6,0,Math.PI);c.stroke()}}
 c.fillStyle=yan(c,0,w,'#ffffff1f','#ffffff00','#0a063050');c.fillRect(-20,0,w+40,50);c.restore();
 c.fillStyle='#fff0cf';yuv(c,-13,44,w+26,7,3);c.fill();c.fillStyle='#0a063022';c.fillRect(-10,48,w+20,3);
 karOrtu(c,10,0,w-20,22,T);karOrtu(c,-12,43,w+24,8,T+11,.8);
 // buz sarkitlari
 for(let i=0;i<w/30;i++){const x=6+i*30+kar(T,i+400)*16,b=5+kar(T,i+410)*10;cok(c,'#dfe6ff',x-2.6,50,x+2.6,50,x,50+b)}
 // bacalar
 for(const b of e.baca)bacaCiz(c,b.x-e.x,b,e.renk);
 // ampuller
 const a=Math.max(3,Math.round(w/64)),ag=(w+10)/a;c.strokeStyle='#241c52';c.lineWidth=1.6;c.beginPath();for(let i=0;i<a;i++){c.moveTo(-5+i*ag,52);c.quadraticCurveTo(-5+(i+.5)*ag,70,-5+(i+1)*ag,52)}c.stroke();
 for(let i=0,j=0;i<a;i++)for(const u of [.14,.38,.62,.86]){const x=-5+(i+u)*ag,y=52+36*u*(1-u)+3;if(yanik){isi(c,x,y+2,13,AMPUL[j%5],.75);elips(c,x,y+2,3.3,4.3,ton(AMPUL[j%5],.45))}else elips(c,x,y+2,3,4,ton(AMPUL[j%5],-.5));j++}
}
function bacaCiz(c,x,b,renk){const w=b.w,h=b.h,s=x-w/2;
 if(b.tip==='soba'){ // sac soba bacasi: kor gibi, icinden alev cikar
  c.fillStyle=yan(c,s+6,s+w-6,'#5d5a7c','#3a3759','#1f1c3c');c.fillRect(s+6,-h,w-12,h+8);c.fillStyle=dik(c,-h,-h+30,'#ff7a2eee','#ff7a2e00');c.fillRect(s+6,-h,w-12,30);c.fillStyle='#2a2748';for(const y of [-h+16,-14])c.fillRect(s+4,y,w-8,4);c.fillStyle=yan(c,s,s+w,'#77739a','#4a4670','#2a2748');yuv(c,s+1,-h-4,w-2,10,3);c.fill();return}
 const T=['#a5493c','#9a4350','#8c4b8a','#a35a3a'][renk%4];c.fillStyle=T;c.fillRect(s+3,-h,w-6,h+8);
 for(let y=-h+12,i=0;y<6;y+=9,i++){c.fillStyle=ton(T,-.3);c.fillRect(s+3,y,w-6,1.5);for(let q=s+3+(i%2?9:17);q<s+w-5;q+=17)c.fillRect(q,y-8,1.5,8);if(kar(b.x,i)<.7){c.fillStyle=ton(T,.16);c.fillRect(s+5+kar(b.x,i+9)*(w-24),y+2,12,6)}}
 c.fillStyle=yan(c,s,s+w,'#ffffff2e','#ffffff00','#0a063055');c.fillRect(s+3,-h,w-6,h+8);
 c.fillStyle='#fff0cf';yuv(c,s-2,-h-2,w+4,11,3);c.fill();c.fillStyle='#d8bd92';c.fillRect(s,-h+6,w,3);
 // iki kenarda kar, agiz acik
 for(const [a,g] of [[s-3,14],[s+w-11,14]]){c.fillStyle=KAR;yuv(c,a,-h-7,g,9,5);c.fill()}
 c.fillStyle=KAR;c.beginPath();c.moveTo(s-10,4);c.quadraticCurveTo(s+w*.2,-9,s+w/2,-7);c.quadraticCurveTo(s+w*.8,-9,s+w+10,4);c.fill();
}
/* bacanin agzi: evden once cizilir, hediye bunun onunden iceri girer */
function agiz(c,b,y,t){if(b.tip==='soba'){const T=t*1.7+b.x;for(let i=0;i<4;i++){const f=(T*.55+i/4)%1;c.globalAlpha=(1-f)*.5;daire(c,b.x+Math.sin(T+i*2)*6+f*26,y-b.h-26-f*90,8+f*17,'#1d1838')}c.globalAlpha=1;isi(c,b.x,y-b.h-8,62,'#ff8a2e',.8+Math.sin(T*9)*.12);
  for(const [r,g,u] of [['#ff6a1f',17,34],['#ffb52e',11,24],['#fff0a0',5.5,13]]){const s=Math.sin(T*8+g)*4;c.fillStyle=r;c.beginPath();c.moveTo(b.x-g,y-b.h+2);c.quadraticCurveTo(b.x-g-2,y-b.h-u*.5,b.x+s,y-b.h-u-Math.sin(T*13+g)*4);c.quadraticCurveTo(b.x+g+3,y-b.h-u*.5,b.x+g,y-b.h+2);c.fill()}return}
 elips(c,b.x,y-b.h,b.w/2-2,6.5,'#1a1030')}

/* ---- hediye ---- */
const HED=[['#e5484d','#fff0cf'],['#2f8fe0','#ffd23f'],['#2fae6a','#fff0cf'],['#8d5bc0','#ff9ed0'],['#ff8a3d','#fff6d8']];
function hediye(c,x,y,s,p={}){c.save();c.translate(x,y);c.rotate(p.a||0);c.scale(s,s);const [a,b]=p.yanik?['#2b2430','#4a3f48']:p.tip==='altin'?['#ffc93c','#fff6c9']:HED[(p.renk||0)%5];
 c.fillStyle=a;yuv(c,-13,-11,26,23,3);c.fill();c.fillStyle='#00000022';c.fillRect(-13,3,26,9);c.fillStyle='#ffffff30';c.fillRect(-13,-11,5,23);c.fillStyle=ton(a,-.18);yuv(c,-15,-13,30,8,2.5);c.fill();c.fillStyle=a;yuv(c,-15,-13,30,6,2.5);c.fill();c.fillStyle=b;c.fillRect(-3.5,-13,7,25);c.beginPath();c.ellipse(-6,-16,6.4,3.8,.5,0,TAU);c.ellipse(6,-16,6.4,3.8,-.5,0,TAU);c.fill();daire(c,0,-14.5,3,ton(b,-.18));
 if(p.yanik){c.globalAlpha=.7;for(let i=0;i<3;i++)daire(c,-6+i*7,-22-i*3,4+i,'#6a6078')}c.restore()}

/* ---- catidaki esyalar ---- */
function esya(c,q,y,t){const v=q.vuruldu>=0,s=v?t-q.vuruldu:0;c.save();c.translate(q.x,y-3);
 if(q.tip==='kedi'){const R=['#e08a3c','#5a5470','#f2e6d8'][q.x%3|0],kos=v?Math.max(0,s-.35):0,X=kos*170,Y=v?(s<.35?-Math.sin(s/.35*Math.PI)*26:kos*kos*260-kos*60):0;if(kos>1.6){c.restore();return}c.translate(X,Y);if(kos)c.rotate(Math.min(.5,kos*.4));
  c.strokeStyle=R;c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(-11,-6);c.quadraticCurveTo(-25,-8,-23+Math.sin(t*2.4)*3,-24+Math.cos(t*2.4)*3);c.stroke();elips(c,-1,-11,13,12,R);if(kos){c.lineWidth=5;for(const d of [-8,8]){c.beginPath();c.moveTo(d,-4);c.lineTo(d+Math.sin(t*26+d)*8,4);c.stroke()}}elips(c,2,-6,7,7,ton(R,.3));
  if(v){hediye(c,9,-26,.98,{renk:q.renk,a:Math.sin(t*20)*.08});c.fillStyle='#fff';daire(c,5,-22,3.4,'#fff');daire(c,14,-22,3.4,'#fff');daire(c,6,-22,1.6,KOYU);daire(c,15,-22,1.6,KOYU)}
  else{daire(c,8,-25,10.5,R);cok(c,R,-1,-29,1,-41,8,-34);cok(c,R,9,-34,16,-41,17,-28);cok(c,'#ff9e8a',1.4,-32,2.6,-37,6,-33.5);elips(c,5,-26,2.5,3.1,'#fff');elips(c,13,-26,2.5,3.1,'#fff');daire(c,6,-25.6,1.5,KOYU);daire(c,14,-25.6,1.5,KOYU);cok(c,'#ff8a7a',8.2,-22,11.2,-22,9.7,-20)}}
 else if(q.tip==='anten'){const e=v?Math.sin(s*24)*.28*Math.exp(-s*3):Math.sin(t*1.3+q.x)*.015;c.rotate(e);c.strokeStyle='#2a2450';c.lineCap='round';c.lineWidth=4;c.beginPath();c.moveTo(0,3);c.lineTo(0,-62);c.stroke();c.lineWidth=3;for(const [a,b] of [[17,-56],[13,-46],[9,-36]]){c.beginPath();c.moveTo(-a,b);c.lineTo(a,b);c.stroke()}c.strokeStyle='#8f86c8';c.lineWidth=1;c.beginPath();c.moveTo(-1,1);c.lineTo(-1,-60);c.stroke();if(v)hediye(c,0,-58,.95,{renk:q.renk,a:.3})}
 else if(q.tip==='canak'){const e=v?.9*Math.min(1,s*6)+Math.sin(s*30)*.2*Math.exp(-s*4):0;c.fillStyle='#3a3464';c.fillRect(-3,-16,6,18);c.translate(0,-22);c.rotate(-.7+e);c.fillStyle='#8f8dc0';c.beginPath();c.ellipse(0,0,21,9,0,0,TAU);c.fill();c.fillStyle='#e8e8fa';c.beginPath();c.ellipse(0,-2,20,8,0,0,TAU);c.fill();c.strokeStyle='#4a4478';c.lineWidth=2.5;c.beginPath();c.moveTo(0,-2);c.lineTo(3,-20);c.stroke();daire(c,3,-21,3.5,'#e5484d')}
 else if(q.tip==='kardan'){daire(c,0,-10,14,KARG);daire(c,-1,-11,13,KAR);c.fillStyle='#e5484d';yuv(c,-10,-25,20,6,3);c.fill();yuv(c,4,-22,6,13,2);c.fill();for(const d of [-14,-8])daire(c,-1,d+2,1.6,KOYU);c.strokeStyle='#5b4632';c.lineWidth=2.5;c.lineCap='round';c.beginPath();c.moveTo(-11,-15);c.lineTo(-23,-24);c.moveTo(11,-15);c.lineTo(23,-22);c.stroke();
  if(v){hediye(c,0,-34,1.05,{renk:q.renk,a:Math.sin(s*18)*.2*Math.exp(-s*3)});for(const d of [-4,5])daire(c,d,-31,2,KOYU);const X=s*70,Y=-30+s*s*300-s*80;if(s<1){daire(c,X,Y,9,KAR);cok(c,'#ff8a3d',X+2,Y,X+13,Y+2,X+2,Y+4)}}
  else{daire(c,0,-34,10.5,KARG);daire(c,-.6,-34.6,9.8,KAR);daire(c,-3,-37,1.6,KOYU);daire(c,4,-37,1.6,KOYU);cok(c,'#ff8a3d',1,-35,13,-32.5,1,-31);c.fillStyle='#3a3464';c.fillRect(-10,-44,20,3.5);c.fillRect(-6.5,-55,13,12)}}
 else if(q.tip==='guvercin'){for(const i of [0,1]){const X=i*17-8;c.save();c.translate(X,0);if(v){if(s>1.3){c.restore();continue}c.translate(s*(i?170:-90),-s*200)}const b=Math.sin(t*4+i*2)*1.3,R=i?'#c9cdE6':'#9aa3cf';elips(c,0,-10,10.5,8.5,R,-.15);daire(c,6,-19+b,6,R);elips(c,3,-13,4.5,5,'#5fae9a');cok(c,'#ff9a5c',11,-20+b,17,-17.5+b,11,-16.5+b);daire(c,7.5,-20.5+b,1.7,KOYU);c.save();c.translate(-3,-12);c.rotate(v?Math.sin(t*44)*.9:0);elips(c,-3,v?-6:0,9,v?8:4.6,ton('#9aa3cf',-.15),.15);c.restore();c.restore()}if(v&&s<1.3)hediye(c,s*170+8,-s*200+18,.8,{renk:q.renk,a:s*4})}
 c.restore()}
function yildizCiz(c,x,y,t,g=1){c.save();c.translate(x,y);isi(c,0,0,54*g,'#ffe27a',.75+Math.sin(t*5)*.2);c.rotate(Math.sin(t*1.8)*.12);c.fillStyle='#ffd23f';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=(i%2?7.5:17)*g;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.lineJoin='round';c.strokeStyle='#fff3b8';c.lineWidth=2.5;c.stroke();c.fill();c.restore()}

/* ---- insanlar ---- */
const KISI=[
 {ten:'#f2c29b',sac:'#8d5bc0',tip:'yemeni',ust:'#4b9a7a'},{ten:'#e9b48c',sac:'#5a3a2c',tip:'biyik',ust:'#4f78c0',cizgi:1},{ten:'#f6cfae',sac:'#d9702e',tip:'kivir',ust:'#ffd23f',cocuk:1},{ten:'#eab891',sac:'#e9e6f2',tip:'dede',ust:'#8a6a4a',gozluk:1},
 {ten:'#d99f74',sac:'#2a2040',tip:'kulaklik',ust:'#2fae8a'},{ten:'#f4c9a6',sac:'#c9475a',tip:'bigudi',ust:'#f29ac0'},{ten:'#f2c29b',sac:'#3a2a24',tip:'takke',ust:'#e8e2f5',cizgi:1},{ten:'#f6cfae',sac:'#4a2c20',tip:'orgu',ust:'#5fc4ff',cocuk:1},
 {ten:'#c98d62',sac:'#231a2c',tip:'kisa',ust:'#ff8a3d',gozluk:1},{ten:'#f2c29b',sac:'#f0d9a0',tip:'topuz',ust:'#a9486a',gozluk:1},{ten:'#e9b48c',sac:'#6a4a34',tip:'bere',ust:'#5b8f52'},{ten:'#f4c9a6',sac:'#e07a5f',tip:'yemeni',ust:'#7a5ab8'}];
/* bust: orijin pencere kenarinin ortasi */
function kisi(c,n,t,g=1){const K=KISI[n%KISI.length],s=K.cocuk?.86:1,z=Math.sin(t*9)*1.6;c.save();c.scale(g*s,g*s);c.translate(0,z);
 c.fillStyle=K.ust;c.beginPath();c.moveTo(-21,4-z);c.quadraticCurveTo(-21,-15,-8,-17);c.lineTo(8,-17);c.quadraticCurveTo(21,-15,21,4-z);c.fill();if(K.cizgi){c.fillStyle='#ffffff55';for(let i=-14;i<16;i+=8)c.fillRect(i,-15,3,19-z)}
 c.fillStyle=ton(K.ten,-.12);c.fillRect(-5,-22,10,9);
 // arka sac
 if(K.tip==='orgu'){c.strokeStyle=K.sac;c.lineWidth=7;c.lineCap='round';for(const d of [-1,1]){c.beginPath();c.moveTo(d*13,-34);c.quadraticCurveTo(d*21,-26,d*19,-14);c.stroke();daire(c,d*19,-13,3,'#ff5d5d')}}
 if(K.tip==='yemeni'){c.fillStyle=K.sac;c.beginPath();c.moveTo(-17,-36);c.quadraticCurveTo(-20,-14,0,-12);c.quadraticCurveTo(20,-14,17,-36);c.fill()}
 daire(c,-14.5,-34,3.6,K.ten);daire(c,14.5,-34,3.6,K.ten);c.fillStyle=K.ten;yuv(c,-14.5,-50,29,33,13);c.fill();
 daire(c,-9,-28,3.4,'#ff8a7a55');daire(c,9,-28,3.4,'#ff8a7a55');
 for(const d of [-5.5,5.5]){elips(c,d,-36,2.3,3.1,KOYU);daire(c,d+.8,-37.2,.9,'#fff')}
 c.fillStyle='#8a2f3a';c.beginPath();c.moveTo(-6,-27.5);c.quadraticCurveTo(0,-28.5,6,-27.5);c.quadraticCurveTo(5,-19,0,-19);c.quadraticCurveTo(-5,-19,-6,-27.5);c.fill();c.fillStyle='#fff';c.fillRect(-4,-27.6,8,2.4);elips(c,0,-32,2.6,2.2,ton(K.ten,-.16));
 c.strokeStyle=ton(K.sac==='#e9e6f2'?'#b9b4cc':K.tip==='yemeni'?'#5a3a2c':K.sac,-.1);c.lineWidth=2.4;c.lineCap='round';for(const d of [-1,1]){c.beginPath();c.moveTo(d*3.2,-43);c.lineTo(d*9,-44);c.stroke()}
 if(K.gozluk){c.strokeStyle=KOYU;c.lineWidth=1.8;for(const d of [-6,6]){c.beginPath();c.arc(d,-36,5.2,0,TAU);c.stroke()}c.beginPath();c.moveTo(-1,-36.5);c.lineTo(1,-36.5);c.stroke()}
 c.fillStyle=K.sac;const tepe=(y,k=1)=>{c.beginPath();c.moveTo(-15.5,-36);c.quadraticCurveTo(-17,-54*k,0,-54*k);c.quadraticCurveTo(17,-54*k,15.5,-36);c.quadraticCurveTo(12,y,0,y);c.quadraticCurveTo(-12,y,-15.5,-36);c.fill()};
 if(K.tip==='yemeni'){c.beginPath();c.moveTo(-17,-32);c.quadraticCurveTo(-19,-55,0,-55);c.quadraticCurveTo(19,-55,17,-32);c.quadraticCurveTo(13,-47,0,-47);c.quadraticCurveTo(-13,-47,-17,-32);c.fill();for(let i=0;i<5;i++)daire(c,-10+i*5,-51+Math.abs(i-2)*1.3,1.4,'#ffe9a0')}
 else if(K.tip==='biyik'){tepe(-46);c.beginPath();c.moveTo(0,-31);c.quadraticCurveTo(9,-33,10,-27);c.quadraticCurveTo(4,-28.5,0,-28);c.quadraticCurveTo(-4,-28.5,-10,-27);c.quadraticCurveTo(-9,-33,0,-31);c.fill()}
 else if(K.tip==='kivir')for(let i=0;i<9;i++)daire(c,-14+i*3.5,-47-Math.sin(i/8*Math.PI)*7,5.4,K.sac);
 else if(K.tip==='dede'){c.beginPath();c.arc(-13,-39,5,0,TAU);c.arc(13,-39,5,0,TAU);c.fill();c.beginPath();c.moveTo(0,-30);c.quadraticCurveTo(8,-32,9,-26.5);c.lineTo(-9,-26.5);c.quadraticCurveTo(-8,-32,0,-30);c.fill()}
 else if(K.tip==='kulaklik'){tepe(-45);c.strokeStyle='#ff5d5d';c.lineWidth=3.5;c.beginPath();c.arc(0,-38,17,Math.PI,0);c.stroke();c.fillStyle='#ff5d5d';yuv(c,-20,-41,7,13,3);c.fill();yuv(c,13,-41,7,13,3);c.fill()}
 else if(K.tip==='bigudi'){tepe(-45);for(let i=0;i<4;i++){c.fillStyle=['#5fe08a','#5fc4ff'][i%2];yuv(c,-15+i*8,-58+Math.abs(i-1.5)*3,7,10,3);c.fill()}}
 else if(K.tip==='takke'){c.fillStyle='#5b7fd0';c.beginPath();c.moveTo(-16,-42);c.quadraticCurveTo(-14,-60,4,-62);c.quadraticCurveTo(24,-62,27,-46);c.quadraticCurveTo(18,-54,15,-42);c.fill();c.fillStyle='#fff';yuv(c,-17,-46,33,6.5,3);c.fill();daire(c,27,-43,4.5,'#fff')}
 else if(K.tip==='topuz'){tepe(-46);daire(c,0,-57,7,K.sac)}
 else if(K.tip==='bere'){c.fillStyle='#ffb02e';c.beginPath();c.arc(0,-43,16,Math.PI,0);c.fill();c.fillStyle='#e08a1c';yuv(c,-17,-46,34,7,3);c.fill();daire(c,0,-60,4.5,'#fff')}
 else tepe(-45);
 c.restore()}
/* hediyeden cikanlar, basin ustunde tutulur */
const CIKAN=['corap','tava','ordek','kaktus','top','terlik','ayi','radyo'];
function cikan(c,n,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);const a=CIKAN[n%8];
 if(a==='corap'){for(const d of [-9,5]){c.fillStyle='#e5484d';yuv(c,d,-14,9,18,2);c.fill();yuv(c,d,-1,15,9,4);c.fill();c.fillStyle='#fff';c.fillRect(d,-14,9,4);c.fillRect(d,-6,9,2.5)}}
 else if(a==='tava'){c.fillStyle='#2a2748';c.fillRect(8,-3,20,5);daire(c,0,0,13,'#3a3764');daire(c,0,0,9.5,'#1f1c3c');elips(c,-1,0,6,5,'#fff');daire(c,-1,0,2.7,'#ffc93c')}
 else if(a==='ordek'){elips(c,0,3,13,8,'#ffd23f');daire(c,7,-7,7,'#ffd23f');cok(c,'#ff8a3d',12,-8,20,-6,12,-3);daire(c,8.5,-8.5,1.5,KOYU);elips(c,-4,2,6,4,'#f0b51e')}
 else if(a==='kaktus'){c.fillStyle='#3f9a5a';yuv(c,-5,-17,10,20,5);c.fill();yuv(c,-13,-10,6,9,3);c.fill();c.fillRect(-11,-5,8,4);yuv(c,7,-14,6,9,3);c.fill();c.fillRect(3,-9,8,4);cok(c,'#c96f4a',-9,2,9,2,6,14,-6,14);daire(c,0,-18,3,'#ff8ad0')}
 else if(a==='top'){daire(c,0,0,12,'#fff');daire(c,0,0,4,KOYU);for(let i=0;i<5;i++){const u=i*1.257-.3;daire(c,Math.cos(u)*10,Math.sin(u)*10,2.6,KOYU)}}
 else if(a==='terlik'){for(const d of [-9,7]){c.fillStyle='#c98f5a';yuv(c,d-6,-13,12,27,6);c.fill();c.fillStyle='#4580b2';yuv(c,d-7,-11,14,13,5);c.fill()}}
 else if(a==='ayi'){daire(c,-7,-13,4.5,'#a5683c');daire(c,7,-13,4.5,'#a5683c');daire(c,0,-6,10,'#b9784a');elips(c,0,8,9,8,'#b9784a');elips(c,0,-3,4.5,3.4,'#f0d0a8');daire(c,-4,-8,1.4,KOYU);daire(c,4,-8,1.4,KOYU);daire(c,0,-4.4,1.6,KOYU)}
 else{c.fillStyle='#a9486a';yuv(c,-16,-9,32,20,4);c.fill();c.fillStyle='#fff0cf';yuv(c,-13,-6,14,14,2);c.fill();daire(c,8,1,5.5,'#ffd98a');c.strokeStyle='#e8e2f5';c.lineWidth=2;c.beginPath();c.moveTo(10,-9);c.lineTo(17,-24);c.stroke()}
 c.restore()}
function bekci(c,B,t){const y=SOKAK+16,v=B.sersem>0;c.save();c.translate(B.x,y);if(v)c.rotate(Math.sin(t*9)*.05);else c.translate(0,-Math.abs(Math.sin(t*4))*1.6);
 if(!v){c.save();c.globalCompositeOperation='lighter';const g=c.createLinearGradient(14,0,120,0);g.addColorStop(0,'#fff0b066');g.addColorStop(1,'#fff0b000');cok(c,g,16,-38,124,-62,124,-6);c.restore()}
 const a=v?0:Math.sin(t*4)*6;c.strokeStyle='#1f2350';c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(-4,-20);c.lineTo(-4+a,-3);c.moveTo(4,-20);c.lineTo(4-a,-3);c.stroke();
 c.fillStyle='#2d3f8a';yuv(c,-14,-52,28,36,9);c.fill();c.fillStyle='#22306e';c.fillRect(-14,-28,28,5);c.fillStyle='#ffd23f';c.fillRect(-3,-28,6,5);for(const d of [-45,-36])daire(c,0,d,1.7,'#ffd23f');c.fillStyle='#ff8a3d';yuv(c,-12,-56,24,7,3);c.fill();
 c.strokeStyle='#2d3f8a';c.lineWidth=7;c.beginPath();c.moveTo(8,-45);c.lineTo(15,-36);c.stroke();if(!v){c.fillStyle='#17123a';yuv(c,12,-41,11,6,2);c.fill()}
 daire(c,0,-65,12.5,'#eab891');c.fillStyle='#3a2a24';c.beginPath();c.moveTo(-8,-59);c.quadraticCurveTo(0,-65,9,-59);c.quadraticCurveTo(0,-57,-8,-59);c.fill();
 if(v){c.strokeStyle=KOYU;c.lineWidth=2;for(const d of [-4,5]){c.beginPath();c.moveTo(d-2.5,-70);c.lineTo(d+2.5,-65);c.moveTo(d+2.5,-70);c.lineTo(d-2.5,-65);c.stroke()}}else{daire(c,0,-67,1.7,KOYU);daire(c,7,-67,1.7,KOYU)}
 c.fillStyle='#22306e';c.beginPath();c.moveTo(-14,-71);c.quadraticCurveTo(-15,-83,0,-83);c.quadraticCurveTo(15,-83,14,-71);c.fill();c.fillStyle='#17123a';yuv(c,-13,-73,33,5,2.5);c.fill();daire(c,2,-78,2.6,'#ffd23f');
 if(v){hediye(c,0,-96,.95,{renk:3,a:Math.sin(t*6)*.1});for(let i=0;i<3;i++){const u=t*5+i*2.1;c.save();c.translate(Math.cos(u)*22,-86+Math.sin(u)*6);cok(c,'#ffd23f',0,-5,1.5,-1.5,5,0,1.5,1.5,0,5,-1.5,1.5,-5,0,-1.5,-1.5);c.restore()}}
 c.restore()}

/* ---- Kuzgo: ortak cizim ustune kukuleta ve cuval ---- */
function kuzgo(c,x,y,b,t,{egim=0,kanat=9,sapka='#e5484d',bosta=0,ciz,ziyan=0}={}){const s=b/100,f=Math.sin(t*kanat*2);
 c.save();c.translate(x,y+f*-3*s);c.scale(s,s);c.rotate(egim);const z=Math.sin(t*kanat*2-1)*2;c.lineJoin='round';c.strokeStyle='#0a0d1c';c.lineWidth=4;hediye(c,-44,-40+z,.8,{renk:1,a:-.35});hediye(c,-27,-49+z,.8,{renk:2,a:.2});c.fillStyle='#c98f5a';c.beginPath();c.moveTo(-6,-12);c.quadraticCurveTo(-4,-32+z,-18,-40+z);c.quadraticCurveTo(-36,-34+z,-52,-34+z);c.quadraticCurveTo(-66,-14+z,-52,4+z);c.quadraticCurveTo(-34,16,-10,6);c.closePath();c.stroke();c.fill();c.fillStyle='#e2ad74';c.beginPath();c.moveTo(-18,-38+z);c.quadraticCurveTo(-36,-33+z,-52,-33+z);c.quadraticCurveTo(-60,-22+z,-57,-10+z);c.quadraticCurveTo(-40,-24+z,-12,-26+z);c.closePath();c.fill();c.fillStyle='#4580b2';c.save();c.translate(-38,-12+z);c.rotate(-.2);c.fillRect(-6,-6,12,12);c.strokeStyle='#fff';c.lineWidth=1.2;c.setLineDash([2.5,2]);c.strokeRect(-4.5,-4.5,9,9);c.restore();c.restore();
 ciz(c,x,y,b,t,{yon:1,egim,kanat});
 c.save();c.translate(x,y+f*-3*s);c.scale(s,s);c.rotate(egim);c.translate(19,-37);c.rotate(-.2);const q=Math.sin(t*kanat*2-1.4)*4;c.lineJoin='round';c.strokeStyle='#0a0d1c';c.lineWidth=4;c.fillStyle=sapka;c.beginPath();c.moveTo(-16,2);c.quadraticCurveTo(-14,-22,-2,-27);c.quadraticCurveTo(-26,-32,-36,-14+q);c.quadraticCurveTo(-20,-20,-16,2);c.moveTo(-16,2);c.quadraticCurveTo(-14,-24,-2,-27);c.quadraticCurveTo(14,-24,17,0);c.closePath();c.stroke();c.fill();c.beginPath();c.moveTo(-15,0);c.quadraticCurveTo(-13,-26,-3,-28);c.quadraticCurveTo(-28,-34,-37,-13+q);c.quadraticCurveTo(-22,-22,-15,0);c.fill();
 c.fillStyle='#fff';yuv(c,-20,-3,41,10,5);c.stroke();c.fill();c.fillStyle='#d9d8f4';yuv(c,-19,3,39,3.5,2);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(-37,-11+q,7,0,TAU);c.stroke();c.fill();c.restore()}

/* ---- yazi balonu ---- */
let balonBoy=15;
function balon(c,x,y,yazi,{renk='#fff',yaz='#231c3d',boy=balonBoy,a=1,kuyruk=0,W=1e9,sol=0}={}){c.save();c.globalAlpha=a;c.font="700 "+boy+"px Rubik,sans-serif";c.textAlign='center';c.textBaseline='middle';const w=c.measureText(yazi).width+20,h=boy+14,X=Math.max(sol+w/2+8,Math.min(sol+W-w/2-8,x));c.fillStyle='#0a063040';yuv(c,X-w/2,y-h/2+3,w,h,10);c.fill();c.fillStyle=renk;yuv(c,X-w/2,y-h/2,w,h,10);c.fill();if(kuyruk)cok(c,renk,x-6,y+(kuyruk>0?h/2-1:-h/2+1),x+6,y+(kuyruk>0?h/2-1:-h/2+1),x+1,y+(kuyruk>0?h/2+9:-h/2-9));c.fillStyle=yaz;c.fillText(yazi,X,y+1);c.restore()}

/* ---- ev onbellegi ---- */
const evler=new Map();
function evAl(e,yanik,q){const ad=e.tohum+(yanik?'y':'k')+q;let v=evler.get(ad);if(!v){if(!izin())return null;v=evYap(e,yanik,q);evler.set(ad,v);if(evler.size>30)evler.delete(evler.keys().next().value)}else{evler.delete(ad);evler.set(ad,v)}return v}
const evTemizle=()=>evler.clear();
/* gorunmeden az once boyanir; karede tek is */
function hazirla(s,q,W){if(sabir&&hak<=0)return;for(const e of s.L.ev){if(e.x+e.w<s.x-W*.5||e.x>s.x+W+500)continue;for(const y of [0,1])if(!evler.has(e.tohum+(y?'y':'k')+q)){evAl(e,y,q);return}}}
/* bir ev, komsusu ve bacalariyla. s: motor durumu */
function evTam(c,e,s,q,sec){
 const t=s.saat,yan=e.yandi>=0?Math.min(1,Math.max(0,(t-e.yandi)*7)):0,w=e.w+80,h=SOKAK-e.y+110;
 for(const b of e.baca)agiz(c,b,e.y,t);
 for(const p of s.paket)if(p.evre==='icte'&&p.ev===e){const y=e.y-p.baca.h-12+p.t*150;if(p.t<.4)hediye(c,p.baca.x+(p.x-p.baca.x)*Math.max(0,1-p.t*8),y,.95,p)}
 const zip=e.sonHediye!==undefined?Math.max(0,1-(t-e.sonHediye)*3.2):0,k=zip>0?Math.sin(zip*Math.PI*2)*.022*zip:0;
 c.save();c.translate(e.x+e.w/2,SOKAK);c.scale(1-k,1+k*1.6);c.translate(-e.x-e.w/2,-SOKAK);
 const A=yan<1?evAl(e,0,q):null,B=yan>0?evAl(e,1,q):null;if(yan<1&&!A||yan>0&&!B&&!A){c.restore();return}
 if(A)bas(c,A,e.x-40,e.y-90,w,h);if(B){c.globalAlpha=yan;bas(c,B,e.x-40,e.y-90,w,h);c.globalAlpha=1}
 if(e.yandi>=0){const Y=yerlesim(e),g=t-e.yandi;if(g>0){const ac=Math.min(1,g*5),u=ac<1?1-(1-ac)**3*1.0+Math.sin(ac*Math.PI)*.16:1,bx=e.x+Y.bx+Y.bw/2,by=e.y+Y.by+Y.bh+2;
   c.save();c.beginPath();c.rect(e.x+Y.bx-26,by-140,Y.bw+52,140);c.clip();c.translate(bx,by+(1-u)*66);const tut=g<2.6;if(tut){c.strokeStyle=KISI[e.komsu].ust;c.lineWidth=8;c.lineCap='round';for(const d of [-1,1]){c.beginPath();c.moveTo(d*16,-10);c.quadraticCurveTo(d*29,-26,d*17,-60+Math.sin(t*9)*2);c.stroke();daire(c,d*17,-61+Math.sin(t*9)*2,4.6,KISI[e.komsu].ten)}}kisi(c,e.komsu,t+e.i,.98);if(tut)cikan(c,e.cikan||0,0,-72+Math.sin(t*9)*2,.95);c.restore()}}
 c.restore();
 if(e.yildiz){const x=e.x+e.w/2+(e.baca[0].x>e.x+e.w/2?-1:1)*Math.min(70,e.w*.33);c.strokeStyle='#2a2450';c.lineWidth=4;c.beginPath();c.moveTo(x,e.y);c.lineTo(x,e.y-38);c.stroke();yildizCiz(c,x,e.y-52,t)}
 for(const n of e.esya)esya(c,n,e.y,t);
}
function lamba(c,x,t){c.fillStyle='#1d1844';c.fillRect(x-2.5,SOKAK-104,5,122);yuv(c,x-7,SOKAK+10,14,9,3);c.fill();c.strokeStyle='#1d1844';c.lineWidth=4;c.beginPath();c.moveTo(x,SOKAK-102);c.quadraticCurveTo(x+2,SOKAK-118,x+18,SOKAK-116);c.stroke();isi(c,x+20,SOKAK-106,70,'#ffcf7a',.55);c.save();c.globalCompositeOperation='lighter';cok(c,dik(c,SOKAK-106,SOKAK+20,'#ffd98a40','#ffd98a00'),x+12,SOKAK-106,x+28,SOKAK-106,x+66,SOKAK+20,x-26,SOKAK+20);c.restore();cok(c,'#1d1844',x+9,SOKAK-110,x+31,SOKAK-110,x+26,SOKAK-118,x+14,SOKAK-118);elips(c,x+20,SOKAK-109,7,4,'#fff2c0');karOrtu(c,x+10,SOKAK-117,20,3,x|0)}
function yer(c,x0,x1){c.fillStyle='#8f8fd0';c.fillRect(x0,SOKAK-4,x1-x0,90);c.fillStyle=dik(c,SOKAK-6,BOY+20,'#eeecff','#a9a6e0','#6a64b4');c.beginPath();c.moveTo(x0,BOY+40);c.lineTo(x0,SOKAK);for(let x=Math.floor(x0/46)*46;x<x1+46;x+=46){const h=kar(x,2)*6;c.quadraticCurveTo(x+12,SOKAK-7-h,x+23,SOKAK-3);c.quadraticCurveTo(x+34,SOKAK+1,x+46,SOKAK-3)}c.lineTo(x1+50,BOY+40);c.fill();
 c.fillStyle='#8c88cc66';for(let x=Math.floor(x0/62)*62;x<x1;x+=62){elips(c,x+kar(x,4)*40,SOKAK+26+kar(x,5)*22,16+kar(x,6)*14,3,'#8c88cc55')}}
/* son on saniye: sayilar ayin ustunde */
function saatAy(c,W,d){const u=d.sayimT||0,k=1+Math.max(0,.5-u*3),z=d.sayim===0,m=z?(d.yil?String(d.yil):'06:00'):String(d.sayim);c.save();c.translate(W*.7,174);if(z)isi(c,0,0,260,'#ffe27a',.9);else isi(c,0,0,190,d.sayim<4?'#ff7a5a':'#ffd98a',.5*Math.max(0,1-u*1.4));c.scale(k,k);c.globalAlpha=Math.min(1,u*9);c.font=(z?58:d.sayim>9?92:112)+"px 'Paytone One',Rubik,sans-serif";c.textAlign='center';c.textBaseline='middle';c.fillStyle=d.sayim<4&&!z?'#c9363f':'#2a1f66';c.fillText(m,0,4);c.restore()}
/* ---- butun oyun sahnesi ---- d:{s,W,q,cx,cy,parca,kar,az,yol,soz,kuzgoCiz,sapka,yaziK} */
function sahne(c,d){
 const {s,W,q,cx,cy=0}=d,t=s.saat;sabir=!!d.sabir;hak=1;gok(c,W,cx,q,-cy*.2);if(d.sayim!=null)saatAy(c,W,d);c.save();c.translate(-cx,-cy);const sol=cx-90,sag=cx+W+90;
 // evlerin arasi: arkada bahce duvari ve agaclar
 for(const e of s.L.ev){const x=e.x+e.w;if(x<sol||x>sag)continue;c.fillStyle='#4a3f8e';c.fillRect(x-6,SOKAK-64,60,70);karOrtu(c,x-6,SOKAK-64,56,8,e.i+3);cok(c,'#2f6a63',x+17,SOKAK-168,x+47,SOKAK-62,x-13,SOKAK-62);cok(c,'#3a7d72',x+17,SOKAK-168,x+17,SOKAK-62,x-13,SOKAK-62);cok(c,KAR,x+17,SOKAK-170,x+27,SOKAK-134,x+17,SOKAK-142,x+7,SOKAK-134)}
 yer(c,sol,sag);
 for(const e of s.L.ev)if(e.x+e.w>cx-46&&e.x<cx+W+46)evTam(c,e,s,q);
 c.fillStyle=dik(c,SOKAK-14,SOKAK+4,'#a9a6e000','#e9e7ffcc');c.fillRect(sol,SOKAK-14,W+180,18);yerOn(c,sol,sag);
 for(let i=Math.floor(sol/390);i*390<sag;i++)lamba(c,i*390+60,t);
 bekci(c,s.bekci,t);
 // yerdeki ve ucan hediyeler
 for(const p of s.paket){if(p.evre==='icte')continue;if(p.evre==='yerde'){elips(c,p.x,SOKAK+16,15,4,'#5a54a855');hediye(c,p.x,SOKAK+7,.95,{...p,a:p.a%.5});continue}
  if(p.evre==='dus'&&!p.yandan){c.save();c.lineCap='round';for(let i=1;i<4;i++){c.globalAlpha=.24-i*.055;c.strokeStyle='#fff';c.lineWidth=20-i*4;c.beginPath();c.moveTo(p.x-p.vx*.018*i,p.y-p.vy*.018*i);c.lineTo(p.x-p.vx*.018*(i+1),p.y-p.vy*.018*(i+1));c.stroke()}c.restore()}
  if(p.tip==='altin'&&!p.yanik)isi(c,p.x,p.y,40,'#ffd23f',.8);if(p.adet===2||p.adet===6)hediye(c,p.x-15,p.y-15,.86,{...p,a:-p.a,renk:p.renk+2});hediye(c,p.x,p.y,1.06,p)}
 if(d.yol)for(let i=1;i<d.yol.length;i++){const [x,y]=d.yol[i],u=(i-(t*7)%1);if(y>d.yolY-14)break;c.globalAlpha=.9;daire(c,d.yol[i-1][0]+(x-d.yol[i-1][0])*(1-(t*7)%1),d.yol[i-1][1]+(y-d.yol[i-1][1])*(1-(t*7)%1),3.6,'#fff');c.globalAlpha=1}
 if(d.hedef){const {b,e}=d.hedef,z=Math.abs(Math.sin(t*5))*7,y=e.y-b.h-24-z,r=d.hazir?'#ffd23f':'#ffffffcc';c.strokeStyle=KOYU;c.lineJoin='round';c.lineWidth=6;c.beginPath();c.moveTo(b.x-14,y-14);c.lineTo(b.x+14,y-14);c.lineTo(b.x,y+3);c.closePath();c.stroke();c.fillStyle=r;c.fill()}
 // Kuzgo
 if(!d.kuzgosuz){const bozuk=s.sendele>0,el=s.elde,kx=s.x,ky=s.y;let sx=0,sy=0;if(el&&!s.bitti){const g=t-(el.t||-9),y0=Math.min(1,g*7);if(el.tip==='altin'){sx=el.gevsek?Math.sin(t*34)*2.5:0;isi(c,kx+2,ky+M.PENCE,46,'#ffd23f',.75+Math.sin(t*7)*.2)}
   if(d.cifte)hediye(c,kx-16+sx,ky+M.PENCE-2+(1-y0)*-16,.86*y0+.01,{renk:s.sira+2,tip:el.tip,a:-.2});hediye(c,kx+2+sx,ky+M.PENCE+(1-y0)*-18+sy,1.04*(.3+.7*y0),{renk:s.sira%5,tip:el.tip,a:Math.sin(t*3)*.06+(el.gevsek?Math.sin(t*30)*.12:0)})}
  const dalis=(M.yukseklik(s,kx+14)-M.yukseklik(s,kx-14))/28;kuzgo(c,kx,ky,104,t,{egim:Math.max(-.4,Math.min(.45,dalis*.7))+(bozuk?Math.sin(t*22)*.2:0)-(s.bitti?.3:0),kanat:bozuk?13:7+s.v/70,ciz:d.kuzgoCiz,sapka:d.sapka})}
 parcaCiz(c,d.parca||[]);
 for(const b of d.balon||[]){const g=b.t/b.s,o=Math.min(1,b.t*9)*Math.min(1,(1-g)*6),x=b.bagli?b.bagli.x+b.x:b.x,y=b.bagli?b.bagli.y+b.y:b.y;balon(c,x,y-(1-Math.min(1,b.t*9))*-8,b.yazi,{a:o,kuyruk:b.kuyruk??1,W,sol:cx,renk:b.renk,yaz:b.yaz,boy:b.boy})}
 c.restore();karYagis(c,W,t,cx,d.az);
}
function yerOn(c,x0,x1){c.fillStyle=dik(c,SOKAK,BOY+10,'#f3f1ff','#b9b6e8','#7f79c4');c.beginPath();c.moveTo(x0,BOY+60);c.lineTo(x0,SOKAK+4);for(let x=Math.floor(x0/70)*70;x<x1+70;x+=70)c.quadraticCurveTo(x+35,SOKAK-6-kar(x,8)*5,x+70,SOKAK+4);c.lineTo(x1+70,BOY+60);c.fill();for(let x=Math.floor(x0/58)*58;x<x1;x+=58)elips(c,x+kar(x,4)*40,SOKAK+34+kar(x,5)*20,15+kar(x,6)*14,2.6,'#8c88cc50')}
function parcaCiz(c,l){for(const p of l){const u=p.t/p.s;if(u<0)continue;if(p.tip==='halka'){c.strokeStyle=p.renk;c.globalAlpha=1-u;c.lineWidth=5*(1-u)+1;c.beginPath();c.ellipse(p.x,p.y,p.b*(1+u*1.6),p.b*(p.duz||1)*(1+u*1.6),0,0,TAU);c.stroke()}
  else if(p.tip==='yazi'){const z=Math.min(1,p.t*11),k=z<1?.4+z*.75:1+.15*Math.max(0,1-(p.t-.09)*9);c.globalAlpha=Math.min(1,(1-u)*3);c.save();c.translate(p.x,p.y-u*(p.yuk??34));c.scale(k,k);c.font=(p.boy||26)+"px 'Paytone One',Rubik,sans-serif";c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.strokeStyle=KOYU;c.lineWidth=7;c.strokeText(p.yazi,0,0);c.fillStyle=p.renk;c.fillText(p.yazi,0,0);c.restore()}
  else if(p.tip==='duman'){c.globalAlpha=(1-u)*(p.a??.8);daire(c,p.x,p.y,p.b*(.6+u*1.2),p.renk)}
  else if(p.tip==='kivilcim'){c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(1-u)**.8;c.strokeStyle=p.renk;c.lineWidth=p.b;c.lineCap='round';c.beginPath();c.moveTo(p.x,p.y);c.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);c.stroke();c.restore()}
  else{c.globalAlpha=Math.min(1,(1-u)*2);c.fillStyle=p.renk;c.save();c.translate(p.x,p.y);c.rotate(p.a+p.t*p.d);c.fillRect(-p.b/2,-p.b/3*Math.abs(Math.cos(p.t*7+p.a)),p.b,p.b*.66*Math.abs(Math.cos(p.t*7+p.a))+1);c.restore()}c.globalAlpha=1}}
function karYagis(c,W,t,cx,az){const n=az?26:Math.min(130,W/5.4);c.fillStyle='#fff';for(let i=0;i<n;i++){const d=.35+kar(i,1)*.9,y=(kar(i,2)*BOY+t*(26+d*46))%(BOY+20)-10,x=((kar(i,3)*(W+60)-cx*(.12+d*.55)+Math.sin(t*.8+i)*12)%(W+60)+W+60)%(W+60)-30;c.globalAlpha=.35+d*.4;c.beginPath();c.arc(x,y,d*2.1,0,TAU);c.fill()}c.globalAlpha=1}

/* ---- bitis: butun mahalle yamacta, isigi yanan evler senin ---- */
const kucuk=new Map();
function kucukEv(e,yanik,q){const ad=e.tohum+(yanik?'y':'k');let v=kucuk.get(ad);if(!v||v.q!==q){v=evYap(e,yanik,q);v.q=q;kucuk.set(ad,v)}return v}
function yamacYer(ev,W,ust,alt){ // evleri siralara boler; sira sayisi ekrana gore
 let sira=3,k;const top=ev.reduce((a,e)=>a+e.w+34,0);for(;sira<9;sira++){k=(W-6)/(top/sira+90);if((alt-ust)/sira<330*k*.86)break}k=Math.min(k,.62);const l=[],bas=(alt-ust)/sira;let x=0,r=0,satir=[];const en=top/sira;
 for(const e of ev){if(x>0&&x+e.w*.5>en&&r<sira-1){l.push(satir);satir=[];x=0;r++}satir.push({e,x});x+=e.w+34}l.push(satir);
 return {k,sira:l.length,satir:l.map((s,i)=>{const g=s.at(-1).x+s.at(-1).e.w;return {y:ust+(i+1)*bas,s,ox:(W-g*k)/2,ic:(i%2?1:-1)*6}})}}
/* d:{ev,W,H,ust,alt,q,t,yakilan(sayi),parca,az} */
function yamac(c,d){const {ev,W,H=BOY,ust,alt,q,t}=d;c.save();c.drawImage(gokYap(W,q,1),0,0,W,H);if(d.ay)ayCiz(c,d.ay.x,d.ay.y,d.ay.r);
 const Y=d.duzen||(d.duzen=yamacYer(ev,W,ust,alt));let n=0;const sirali=[];
 for(const [i,s] of Y.satir.entries()){const g=i/(Y.sira-1||1),R=['#6b5bb0','#8f86d6','#c9c6f4'];c.fillStyle=dik(c,s.y-60*Y.k*3,s.y+90,ton('#8a7fd0',.1+g*.4),ton('#4a3f96',.05+g*.2));c.beginPath();c.moveTo(-10,H+10);c.lineTo(-10,s.y-6);for(let x=-10;x<=W+20;x+=20)c.lineTo(x,s.y-8+Math.sin(x*.021+i*2)*5);c.lineTo(W+20,H+10);c.fill();
  for(const {e,x} of s.s){const X=s.ox+x*Y.k+s.ic,yy=s.y+Math.sin((X)*.021+i*2)*5+2,h=(SOKAK-e.y+110)*Y.k,w=(e.w+80)*Y.k,sen=e.verilen>0,no=sen?n++:-1,ac=sen?Math.max(0,Math.min(1,(d.yakilan-no)*1.4)):0;const zi=ac>0&&ac<1?Math.sin(ac*Math.PI)*.14:0;
   if(ac<1)c.drawImage(kucukEv(e,0,d.kq),X-40*Y.k,yy-h+20*Y.k,w,h);if(ac>0){isi(c,X+e.w*Y.k/2,yy-90*Y.k,170*Y.k*(1+zi),'#ffb84d',.5*ac);c.globalAlpha=ac;c.drawImage(kucukEv(e,1,d.kq),X-40*Y.k-w*zi/2,yy-h*(1+zi)+20*Y.k,w*(1+zi),h*(1+zi));c.globalAlpha=1;sirali.push([X+e.w*Y.k/2,yy-h*.6]);if(no===Math.floor(d.yakilan))d.sonEv=[X+e.w*Y.k/2,yy-h]}}}
 c.fillStyle=dik(c,alt-20,H,'#cfcbf600','#8b84d0','#2a2168');c.fillRect(0,alt-20,W,H-alt+20);
 parcaCiz(c,d.parca||[]);karYagis(c,W,t,0,d.az);c.restore();return sirali}
return {uzak,gokYap,ayCiz,sahne,hazirla,yamac,yamacYer,kucukEv,evCiz,kuzgo,hediye,kisi,cikan,bekci,balon,gok,isi,yildizCiz,esya,agiz,evTemizle,kat,CIKAN,KISI,AMPUL,DUVAR,BOY,set dil(v){dil=v},set balonBoy(v){balonBoy=v},kucukTemizle:()=>kucuk.clear(),tuvalYap:f=>{yeni=f}};
});
