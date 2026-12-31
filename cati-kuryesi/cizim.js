/* Cati Kuryesi: cizim. Oyun durumunu alir, tuvale cizer. */
(function(kok,kur){if(typeof module==='object')module.exports=kur(require('./motor.js'));else kok.CatiCizim=kur(kok.CatiMotor)})(typeof globalThis!=='undefined'?globalThis:this,M=>{
'use strict';
const TAU=Math.PI*2,KOYU='#1d1838';
/* Dort mahalle: gokyuzu, uzak siluetler, bina duvarlari, vurgu */
const RENK=[
 {gok:['#1b2360','#4a438f','#e08a7a'],uzak:['#2d3478','#363c86'],duvar:['#c96f4a','#d9a05b','#8f6bb8','#4f86b0','#b85a6b'],serit:'#fff0cf',isik:'#ffe08a',ay:'#fff3cf',tabela:['BERBER','KASAP','ÇAY OCAĞI','TERZİ','FIRIN','MANAV']},
 {gok:['#0f2a4a','#1f5b74','#4fb0a0'],uzak:['#184560','#1d5170'],duvar:['#3f8f8a','#d9785b','#5b6fb8','#e0ad4c','#7c5aa6'],serit:'#eafff4',isik:'#ffe9a0',ay:'#e6fff6',tabela:['PASAJ','PLAKÇI','SAHAF','DÜĞMECİ','FOTOĞRAF','SAATÇİ']},
 {gok:['#3a2a6b','#c65b7c','#ffb870'],uzak:['#5a3f80','#6d4889'],duvar:['#3f6fa8','#c9503f','#e0b25a','#4c8f7a','#8b5a9c'],serit:'#fff3da',isik:'#ffdf80',ay:'#ffe2a8',tabela:['BALIKÇI','İSKELE','HALAT','LİMAN','LOKANTA','GİŞE']},
 {gok:['#4a7fd0','#9cc4ec','#ffe3b8'],uzak:['#7fa3d6','#8fb2de'],duvar:['#e06a55','#f0b04a','#5a9e78','#8a6cc4','#d9788f'],serit:'#fffaf0',isik:'#fff2b8',ay:'#fff6d0',tabela:['TEPE','ÇİÇEKÇİ','SİMİT','KIRTASİYE','POSTANE','DONDURMA']}
];
const SEMSIYE=[
 {ad:'Kırmızı',c:['#e5484d','#fff']},{ad:'Limon',c:['#ffd23f','#fff8d8']},{ad:'Deniz',c:['#2f8fe0','#bfe4ff']},{ad:'Karpuz',c:['#2fb36a','#e5484d']},{ad:'Gece',c:['#2a2560','#ffd23f']},{ad:'Bayram',c:['#ff7ab8','#5be0d0']}
];
let yeni=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const katman=new Map(),kar=(a,b)=>{let x=a*374761393+b*668265263|0;x=Math.imul(x^x>>>13,1274126177);return((x^x>>>16)>>>0)/4294967296};
function ton(renk,k){const n=parseInt(renk.slice(1),16),f=v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k)));return 'rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')'}
function yuvarlak(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}
/* ---- uzak siluet katmani, yan yana dosenir ---- */
function uzak(m,k){
 const ad=m+'-'+k;if(katman.has(ad))return katman.get(ad);
 const W=1200,H=420,t=yeni(W,H),c=t.getContext('2d'),r=M.zar(m*31+k*7+5),R=RENK[m];c.fillStyle=R.uzak[k];
 if(m===2&&k===0){ // liman: vincler ve direkler
  c.fillRect(0,360,W,60);for(let i=0;i<4;i++){const x=80+i*300;c.fillRect(x,120,14,260);c.fillRect(x+70,190,12,190);c.fillRect(x-60,120,230,12);c.beginPath();c.moveTo(x,122);c.lineTo(x+7,70);c.lineTo(x+16,122);c.fill();c.fillRect(x+140,132,3,90);c.fillRect(x+128,220,28,18)}
 }else if(m===3&&k===0){c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=20)c.lineTo(x,250-90*Math.sin(x/W*TAU)-36*Math.sin(x/W*TAU*3+1));c.lineTo(W,H);c.fill();for(let i=0;i<26;i++){const x=r()*W,y=250-90*Math.sin(x/W*TAU)-36*Math.sin(x/W*TAU*3+1);c.beginPath();c.arc(x,y-4,10+r()*9,0,TAU);c.fill()}
 }else{
  let x=0;while(x<W){const w=Math.min(W-x,60+Math.floor(r()*70)),h=130+r()*(k?120:210);c.fillStyle=R.uzak[k];c.fillRect(x,H-h,w+1,h);
   if(r()<.3)c.fillRect(x+w*.4,H-h-26,3,26);if(r()<.25){c.beginPath();c.moveTo(x,H-h);c.lineTo(x+w/2,H-h-24);c.lineTo(x+w,H-h);c.fill()}
   c.fillStyle=R.isik;c.globalAlpha=k?.5:.34;for(let yy=H-h+16;yy<H-20;yy+=26)for(let xx=x+10;xx<x+w-12;xx+=20)if(r()<.36)c.fillRect(xx,yy,8,11);c.globalAlpha=1;x+=w}
  if(!k&&m<2){c.fillStyle=R.uzak[0];for(const mx of [330,900]){c.fillRect(mx,40,12,380);c.beginPath();c.moveTo(mx-3,42);c.lineTo(mx+6,4);c.lineTo(mx+15,42);c.fill();c.fillRect(mx-4,110,20,6);c.beginPath();c.arc(mx+86,300,66,Math.PI,0);c.fill();c.fillRect(mx+20,300,132,120)}}
 }
 katman.set(ad,t);return t;
}
function gok(c,W,H,m,cx,cy,t){
 const R=RENK[m],g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,R.gok[0]);g.addColorStop(.55,R.gok[1]);g.addColorStop(1,R.gok[2]);c.fillStyle=g;c.fillRect(0,0,W,H);
 if(m<2){c.fillStyle='#fff';for(let i=0;i<46;i++){c.globalAlpha=.25+.45*Math.abs(Math.sin(t*.9+i*1.7));c.fillRect(kar(i,1)*W,kar(i,2)*H*.5,1.8,1.8)}c.globalAlpha=1}
 const ax=W*.8,ay=H*.2;c.fillStyle=R.ay;c.globalAlpha=.14;c.beginPath();c.arc(ax,ay,46,0,TAU);c.fill();c.globalAlpha=1;c.beginPath();c.arc(ax,ay,m===3?30:24,0,TAU);c.fill();
 c.fillStyle=m===3?'#fff':ton(R.gok[1],.25);c.globalAlpha=m===3?.8:.35;for(let i=0;i<5;i++){const w=90+kar(i,5)*80,x=((kar(i,6)*(W+300)-cx*.05-t*4)%(W+300)+W+300)%(W+300)-150,y=H*(.1+kar(i,7)*.32);yuvarlak(c,x,y,w,16,8);c.fill();yuvarlak(c,x+w*.2,y-11,w*.5,20,10);c.fill()}c.globalAlpha=1;
 for(const k of [0,1]){const T=uzak(m,k),h=k?.34:.18,s=k?.9:1,w=T.width*s,y=H*(k?.5:.36)-cy*h*.3;let x=-((cx*h)%w+w)%w;for(;x<W;x+=w)c.drawImage(T,x,y,w+1,T.height*s);c.fillStyle=RENK[m].uzak[k];if(y+T.height*s<H)c.fillRect(0,y+T.height*s-1,W,H)}
 const g2=c.createLinearGradient(0,H*.55,0,H);g2.addColorStop(0,m===3?'#ffe3b800':'#120f2e00');g2.addColorStop(1,m===3?'#ffe3b8aa':'#120f2e88');c.fillStyle=g2;c.fillRect(0,H*.55,W,H*.45);
}
/* ---- bina ---- */
function pencere(c,x,y,w,h,acik,R,n){c.fillStyle=KOYU+'66';c.fillRect(x-3,y-3,w+6,h+6);c.fillStyle=acik?R.isik:'#2b2a55';c.fillRect(x,y,w,h);if(acik){c.fillStyle='#d9973f55';if(n<.4)c.fillRect(x,y,w*.35,h);else if(n<.7){c.beginPath();c.arc(x+w*.55,y+h*.55,5,0,TAU);c.fill();c.fillRect(x+w*.55-7,y+h*.72,14,h*.28)}}c.fillStyle='#fff6';c.fillRect(x+w/2-1,y,2,h);c.fillRect(x,y+h*.45,w,2)}
function bina(c,p,m,alt,t,L){
 const R=RENK[m],d=R.duvar[p.n%R.duvar.length],y=p.y,h=Math.max(60,alt-y),x=p.x,w=p.w;
 // catidaki esyalar: solgun, engel degil
 c.fillStyle=ton(d,-.55);c.strokeStyle=ton(d,-.55);c.lineWidth=2.5;
 for(let i=0,xx=x+46;xx<x+w-60;i++,xx+=104+kar(p.n,i)*60){const z=kar(p.n,i+20);if(xx>L.kapi-40&&xx<L.kapi+150||L.kiv.some(k=>Math.abs(k.x-xx)<44)||L.kus.some(k=>Math.abs(k.x-xx)<44)||L.plat.some(k=>k.tip!=='cati'&&k.x<xx+50&&k.x+k.w>xx-20))continue;
  if(z<.28){c.fillRect(xx,y-52,3,52);for(const [a,b] of [[-13,46],[-9,38],[-6,30]])c.fillRect(xx+a,y-b,-a*2+3,2.5)}
  else if(z<.5){c.beginPath();c.arc(xx+8,y-24,14,.5,3.4);c.fill();c.fillRect(xx+3,y-14,4,14)}
  else if(z<.72){yuvarlak(c,xx,y-40,34,26,6);c.fill();c.fillRect(xx+4,y-14,3,14);c.fillRect(xx+27,y-14,3,14)}
 }
 c.fillStyle=d;c.fillRect(x,y,w,h);
 c.fillStyle=ton(d,-.2);c.fillRect(x+w-9,y,9,h);
 // pencereler
 const gen=24,ara=Math.max(48,(w-30)/Math.max(1,Math.round((w-30)/56))),ss=Math.max(1,Math.floor((w-24)/ara)),bas=x+(w-(ss-1)*ara-gen)/2;
 for(let s=0,yy=y+44;yy<alt-10&&s<14;s++,yy+=66)for(let k=0;k<ss;k++){const n=kar(p.n+k*7,s+3);
  if(s===1&&ss>=3&&k===0&&kar(p.n,99)<.75){const T=R.tabela[p.n%R.tabela.length];c.fillStyle='#fff4d8';yuvarlak(c,bas-6,yy+2,ara*(ss-1)+gen+12,30,5);c.fill();c.fillStyle='#b3362f';c.font="21px 'Paytone One',sans-serif";c.textAlign='center';c.textBaseline='middle';c.fillText(T,bas+(ara*(ss-1)+gen)/2,yy+18,ara*(ss-1)+gen);break}
  pencere(c,bas+k*ara,yy,gen,32,n<.55,R,kar(p.n+k,s+40));
  if(kar(p.n+k*3,s+60)<.2){c.fillStyle=ton(d,-.45);c.fillRect(bas+k*ara-8,yy+34,gen+16,4);for(let q=0;q<6;q++)c.fillRect(bas+k*ara-8+q*7.4,yy+22,2,12);c.fillStyle='#4da35f';c.beginPath();c.arc(bas+k*ara+2,yy+21,6,0,TAU);c.arc(bas+k*ara+16,yy+20,7,0,TAU);c.fill()}
 }
 // basilan cizgi her zaman acik renk
 c.fillStyle=ton(d,-.4);c.fillRect(x-3,y+10,w+6,5);
 c.fillStyle=R.serit;yuvarlak(c,x-5,y,w+10,11,3);c.fill();
 c.fillStyle=ton(d,-.12);for(let q=x+4;q<x+w-8;q+=20)c.fillRect(q,y+6,11,5);
}
function baca(c,p){c.fillStyle='#a33d32';c.fillRect(p.x,p.y,p.w,p.h+2);c.strokeStyle='#7c2a24';c.lineWidth=1.6;for(let y=p.y+16,i=0;y<p.y+p.h;y+=10,i++){c.beginPath();c.moveTo(p.x,y);c.lineTo(p.x+p.w,y);for(let x=p.x+(i%2?8:15);x<p.x+p.w;x+=15){c.moveTo(x,y-10);c.lineTo(x,y)}c.stroke()}c.fillStyle='#fff0cf';yuvarlak(c,p.x-5,p.y,p.w+10,10,3);c.fill()}
const CAMASIR=['#ff8f7a','#ffd23f','#7fd6ff','#fff','#b69cff','#7fe0a0'];
function ip(c,p,t,alt){
 c.fillStyle='#5b4632';for(const x of [p.x-3,p.x+p.w-2])c.fillRect(x,p.y-10,6,alt-p.y+20);
 const s=t-(p.sars??-9),e=s<.7?Math.sin(s*24)*6*(1-s/.7):0;c.strokeStyle='#fff3d6';c.lineWidth=4;c.beginPath();c.moveTo(p.x,p.y+1);c.quadraticCurveTo(p.x+p.w/2,p.y+5+Math.abs(e)*1.4,p.x+p.w,p.y+1);c.stroke();
 for(let i=0,x=p.x+12;x<p.x+p.w-20;i++,x+=25){const k=Math.floor(kar(p.n,i)*6),sal=Math.sin(t*2+i+p.n)*1.6+e*.4;c.fillStyle=CAMASIR[k];c.beginPath();if(k%2){c.moveTo(x,p.y+4);c.lineTo(x+18,p.y+4);c.lineTo(x+18+sal,p.y+30);c.lineTo(x+sal,p.y+30)}else{c.moveTo(x-3,p.y+4);c.lineTo(x+21,p.y+4);c.lineTo(x+20,p.y+13);c.lineTo(x+15,p.y+12);c.lineTo(x+15+sal,p.y+32);c.lineTo(x+3+sal,p.y+32);c.lineTo(x+3,p.y+12);c.lineTo(x-2,p.y+13)}c.fill();c.fillStyle='#8a5a30';c.fillRect(x+2,p.y,3,7);c.fillRect(x+13,p.y,3,7)}
}
function tente(c,p,t,alt,m){
 const R=RENK[m],x=p.x,w=p.w,s=t-(p.sars??-9),e=s<.5?Math.sin(s*20)*9*(1-s/.5):0,y=p.y+Math.max(-4,e);
 c.fillStyle=ton(R.duvar[(p.n+2)%5],-.5);c.fillRect(x+9,p.y+14,w-18,alt-p.y);c.fillStyle='#ffe08a';c.fillRect(x+18,p.y+40,w-36,34);c.fillStyle=KOYU+'99';c.fillRect(x+18,p.y+62,w-36,5);
 const n=6,g=w/n;for(let i=0;i<n;i++){c.fillStyle=i%2?'#fff':'#e5484d';const a=x+i*g;c.beginPath();c.moveTo(a+(i<3?4:2),y);c.lineTo(a+g+(i<2?4:-2),y);c.lineTo(a+g+(i-2)*1.2,y+22);c.arc(a+g/2+(i-2.5)*1.2,y+22,g/2,0,Math.PI);c.closePath();c.fill()}
 c.fillStyle='#fff6d8';yuvarlak(c,x-2,y-3,w+4,7,3);c.fill();
 c.strokeStyle='#ffd23f';c.lineWidth=3;c.lineCap='round';const yy=y-16-Math.abs(Math.sin(t*4))*5;c.beginPath();c.moveTo(x+w/2-8,yy);c.lineTo(x+w/2,yy-8);c.lineTo(x+w/2+8,yy);c.stroke();
}
function iskele(c,p,t,ust){const [ax,ay]=M.kay(p,t),x=p.x+ax,y=p.y+ay;c.strokeStyle='#2a2540';c.lineWidth=2;for(const q of [10,p.w-10]){c.beginPath();c.moveTo(x+q,y);c.lineTo(x+p.w/2,y-70);c.stroke()}c.beginPath();c.moveTo(x+p.w/2,y-70);c.lineTo(x+p.w/2,ust);c.stroke();c.fillStyle='#ffb02e';c.fillRect(x+p.w/2-6,y-78,12,12);c.fillStyle='#8a5a30';yuvarlak(c,x,y+4,p.w,12,3);c.fill();c.fillStyle='#fff0cf';yuvarlak(c,x-2,y,p.w+4,8,3);c.fill();for(let i=0;i<p.w/14;i++){c.fillStyle=i%2?KOYU:'#ffb02e';c.fillRect(x+i*14,y+9,Math.min(14,p.w-i*14),5)}}
function guvercin(c,x,y,t,ez){
 c.save();c.translate(x,y);if(ez){const s=t-ez;if(s>.9){c.restore();return}c.translate(s*150,-s*230+s*s*60);c.rotate(-.35)}
 const k=ez?Math.sin(t*50):0,b=Math.sin(t*5+x)*1.2;
 c.strokeStyle='#ff8a5c';c.lineWidth=2;if(!ez){c.beginPath();c.moveTo(-3,-4);c.lineTo(-3,0);c.moveTo(3,-4);c.lineTo(3,0);c.stroke()}
 c.fillStyle='#8f97b8';c.beginPath();c.moveTo(16,-9);c.lineTo(3,-15);c.lineTo(4,-5);c.fill();
 c.fillStyle='#c4c9e0';c.beginPath();c.ellipse(0,-10,12,8.5,-.12,0,TAU);c.fill();
 c.fillStyle='#5fae9a';c.beginPath();c.ellipse(-8,-15+b*.3,5,6,.3,0,TAU);c.fill();
 c.fillStyle='#c4c9e0';c.beginPath();c.arc(-10,-20+b*.5,6,0,TAU);c.fill();c.fillStyle='#ff8a5c';c.beginPath();c.moveTo(-15,-21+b*.5);c.lineTo(-22,-18+b*.5);c.lineTo(-15,-17+b*.5);c.fill();
 c.fillStyle='#fff';c.beginPath();c.arc(-11.5,-21.5+b*.5,2.7,0,TAU);c.fill();c.fillStyle=KOYU;c.beginPath();c.arc(-12.2,-21.3+b*.5,1.3,0,TAU);c.fill();
 c.fillStyle='#9aa1c2';c.save();c.translate(3,-12);c.rotate(ez?k*.9:0);c.beginPath();c.ellipse(3,ez?-6:1,10,ez?9:5,ez?.4:-.15,0,TAU);c.fill();c.restore();
 c.restore();
}
function kivilcim(c,k,t){const y=k.y,h=k.h,ac=M.yanik(k,t),yakin=!ac&&((t+k.faz)%k.per)>k.per*.84;
 c.fillStyle='#4a4668';yuvarlak(c,k.x-13,y-18,26,18,3);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.moveTo(k.x,y-16);c.lineTo(k.x-7,y-3);c.lineTo(k.x+7,y-3);c.fill();c.fillStyle=KOYU;c.fillRect(k.x-1,y-12,2.4,5);c.fillRect(k.x-1,y-6,2.4,2);
 if(yakin){c.strokeStyle='#ffe27a';c.lineWidth=2;c.globalAlpha=.8;for(let i=0;i<3;i++){const a=kar(Math.floor(t*22),i)*3.1+3.14;c.beginPath();c.moveTo(k.x,y-20);c.lineTo(k.x+Math.cos(a)*13,y-20+Math.sin(a)*13);c.stroke()}c.globalAlpha=1}
 if(!ac)return;const T=Math.floor(t*20);c.globalAlpha=.25;c.fillStyle='#8fe9ff';c.beginPath();c.ellipse(k.x,y-h/2-8,15,h/2+2,0,0,TAU);c.fill();c.globalAlpha=1;
 for(const [r,g] of [['#5fd8ff',6],['#fff',2.6]]){c.strokeStyle=r;c.lineWidth=g;c.lineJoin='round';c.beginPath();c.moveTo(k.x,y-17);for(let i=1;i<=5;i++)c.lineTo(k.x+(i===5?0:(kar(T,i)-.5)*22),y-17-(h-17)*i/5);c.stroke()}}
function ruzgar(c,r,t,ust,alt){const y0=Math.max(ust,r.ust),y1=Math.min(alt,r.alt);if(y1<=y0)return;const g=c.createLinearGradient(0,r.ust,0,r.alt);g.addColorStop(0,'#ffffff00');g.addColorStop(.3,'#ffffff24');g.addColorStop(1,'#ffffff3d');c.fillStyle=g;c.fillRect(r.x,y0,r.w,y1-y0);
 c.strokeStyle='#ffffffb0';c.lineWidth=3;c.lineCap='round';c.lineJoin='round';const H=r.alt-r.ust;for(let i=0;i<14;i++){const x=r.x+16+kar(i,3)*(r.w-32),y=r.alt-((t*(150+kar(i,4)*70)+kar(i,5)*H)%H),a=Math.min(1,(y-r.ust)/90);if(y<y0-20||y>y1+20)continue;c.globalAlpha=a*.75;c.beginPath();c.moveTo(x-8,y+7);c.lineTo(x,y);c.lineTo(x+8,y+7);c.moveTo(x,y+4);c.lineTo(x,y+22);c.stroke()}c.globalAlpha=1}
function paketCiz(c,x,y,s,a=1){c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=a;c.fillStyle='#e0a35c';yuvarlak(c,-13,-11,26,22,3);c.fill();c.fillStyle='#c4853f';c.fillRect(-13,3,26,8);c.fillStyle='#e5484d';c.fillRect(-3,-11,6,22);c.fillRect(-13,-3,26,5);c.beginPath();c.ellipse(-5,-13,5.5,3.4,.5,0,TAU);c.ellipse(5,-13,5.5,3.4,-.5,0,TAU);c.fill();c.restore()}
function mektup(c,x,y,t){const s=Math.sin(t*4+x*.02);c.save();c.translate(x,y+s*2);c.fillStyle='#fffaf0';c.strokeStyle='#d99a3a';c.lineWidth=1.8;yuvarlak(c,-9,-6.5,18,13,2);c.fill();c.stroke();c.beginPath();c.moveTo(-8,-5);c.lineTo(0,1.5);c.lineTo(8,-5);c.stroke();c.restore()}
/* ---- kapi ve musteri ---- */
function kapi(c,L,t,m,sevin){const x=L.kapi+34,y=L.kapiY,R=RENK[m];c.fillStyle=ton(R.duvar[(L.no||0)%5],.12);c.fillRect(x,y-96,96,96);c.fillStyle=R.serit;yuvarlak(c,x-7,y-104,110,12,3);c.fill();c.fillStyle='#ffe9a6';c.fillRect(x+12,y-70,44,70);c.fillStyle='#b3362f';c.fillRect(x+62,y-64,22,24);c.fillStyle='#fff';c.font="18px 'Paytone One',sans-serif";c.textAlign='center';c.textBaseline='middle';c.fillText(String((L.no||0)+1),x+73,y-51);
 // teyze ya da amca
 const z=sevin?Math.abs(Math.sin(t*9))*9:0,X=x+6,Y=y-z,tey=(L.no||0)%2===0;c.fillStyle='#3b3268';c.fillRect(X-6,Y-12,5,12);c.fillRect(X+2,Y-12,5,12);c.fillStyle=tey?'#8d5bc0':'#3f8f6a';c.beginPath();c.moveTo(X-11,Y-9);c.lineTo(X+12,Y-9);c.lineTo(X+8,Y-34);c.lineTo(X-7,Y-34);c.fill();
 c.strokeStyle='#f2c29b';c.lineWidth=5;c.lineCap='round';const k=Math.sin(t*(sevin?16:7))*5;c.beginPath();c.moveTo(X-7,Y-29);c.lineTo(X-17,Y-(sevin?50:42)+k);c.stroke();
 c.fillStyle='#f2c29b';c.beginPath();c.arc(X,Y-42,9.5,0,TAU);c.fill();c.fillStyle=tey?'#e07a5f':'#d8d8e0';c.beginPath();c.arc(X,Y-44,10.5,Math.PI*(tey?.95:1.05),Math.PI*(tey?2.15:1.9));c.fill();if(tey){c.beginPath();c.arc(X+7,Y-37,5,0,TAU);c.fill()}else{c.fillRect(X-9,Y-38,9,3)}
 c.fillStyle=KOYU;c.beginPath();c.arc(X-5,Y-42,1.6,0,TAU);c.arc(X+1,Y-42,1.6,0,TAU);c.fill()}
/* ---- kurye: ayak noktasi x,y ---- */
function kurye(c,o,t,sem=0,sec={}){
 const S=SEMSIYE[sem]||SEMSIYE[0],kos=o.yer&&!sec.dur,f=o.x/11.5,es=sec.esne||0;
 c.save();c.translate(o.x,o.y);if(o.oldu){c.translate(0,-18);c.rotate(sec.don||0);c.translate(0,18)}else if(!o.yer)c.rotate(o.suz?.06:Math.max(-.16,Math.min(.2,o.vy/2600)));else if(kos)c.rotate(.07);
 c.scale(1.12*(1+es),1.12*(1-es));c.lineCap='round';c.lineJoin='round';
 const zip=kos?Math.abs(Math.sin(f))*2.2:0;c.translate(0,-zip);
 // bacaklar
 const bacak=(a,renk)=>{let dx,dy,kx;if(kos){dx=Math.cos(a)*10;dy=Math.max(0,Math.sin(a))*8;kx=dx*.35+3}else if(sec.dur){dx=a>1?3.5:-3.5;dy=0;kx=dx}else if(o.vy<0){dx=a>1?9:-9;dy=a>1?9:2;kx=a>1?8:-2}else{dx=a>1?7:-5;dy=a>1?1:4;kx=a>1?6:0}c.strokeStyle=renk;c.lineWidth=5.6;c.beginPath();c.moveTo(0,-14);c.quadraticCurveTo(kx,-8,dx,-3-dy+zip);c.stroke();c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.moveTo(dx-1.4,-2.4-dy+zip);c.lineTo(dx+4,-2.4-dy+zip);c.stroke()};
 bacak(f+Math.PI,'#27407c');
 // arka kol
 const kol=(a,renk)=>{c.strokeStyle=renk;c.lineWidth=5;c.beginPath();c.moveTo(1,-25);if(o.suz)c.lineTo(6,-41);else if(kos)c.quadraticCurveTo(-3+Math.cos(a)*5,-18,4+Math.cos(a)*9,-19-Math.max(0,Math.cos(a))*4);else if(sec.dur)c.lineTo(3,-15);else c.quadraticCurveTo(8,-28,12,-33);c.stroke()};
 kol(f,'#b3362f');
 // sirttaki kutu
 c.save();c.translate(-11,-24);c.rotate(-.06);c.fillStyle='#ffb02e';yuvarlak(c,-9,-10,17,20,3);c.fill();c.fillStyle='#d9861a';c.fillRect(-9,4,17,4);c.fillStyle=KOYU;c.beginPath();c.arc(-1,-3,4.2,0,TAU);c.fill();c.fillStyle='#ffb02e';c.beginPath();c.moveTo(1,-4);c.lineTo(6,-2.4);c.lineTo(1,-1);c.fill();c.restore();
 bacak(f,'#345aa8');
 // govde
 c.fillStyle='#e5484d';yuvarlak(c,-6.5,-30,14,17.5,5);c.fill();c.fillStyle='#fff';c.fillRect(-6.5,-20,14,3);
 // bas
 c.fillStyle='#f2c29b';c.beginPath();c.arc(2.5,-36.5,7.6,0,TAU);c.fill();c.fillStyle='#4b2c1c';c.beginPath();c.arc(-1,-36.5,6.4,1.5,4.4);c.fill();
 c.fillStyle='#ffd23f';c.beginPath();c.arc(2,-38.5,8.2,Math.PI*1.02,TAU*.99);c.fill();c.lineWidth=3.4;c.strokeStyle='#e0a31c';c.beginPath();c.moveTo(5,-38.8);c.lineTo(14.4,-38);c.stroke();
 c.fillStyle=KOYU;if(o.oldu){c.strokeStyle=KOYU;c.lineWidth=1.5;c.beginPath();c.moveTo(4,-37);c.lineTo(8,-33.6);c.moveTo(8,-37);c.lineTo(4,-33.6);c.stroke()}else{c.beginPath();c.arc(6,-35.2,1.5,0,TAU);c.fill()}
 if(!o.suz)kol(f+Math.PI,'#d23c41');
 // semsiye
 if(o.suz){const a=Math.min(1,(sec.semT??1)*9);c.strokeStyle='#fff0cf';c.lineWidth=2.2;c.beginPath();c.moveTo(6,-37);c.lineTo(7,-64);c.stroke();c.save();c.translate(7,-56);c.scale(.35+.65*a,.5+.5*a);const n=6,r=27;for(let i=0;i<n;i++){c.fillStyle=S.c[i%2];c.beginPath();c.moveTo(0,-r*.86);const g=q=>-r+q*2*r/n;c.quadraticCurveTo(g(i)*.9,-r*.72,g(i),0);c.quadraticCurveTo((g(i)+g(i+1))/2,-6,g(i+1),0);c.quadraticCurveTo(g(i+1)*.9,-r*.72,0,-r*.86);c.fill()}c.fillStyle='#fff0cf';c.fillRect(-1.2,-r*.86-5,2.4,6);c.restore();kol(0,'#d23c41')}
 c.restore();
}
/* ---- butun sahne ---- */
// d: {L,o,t,m,cx,cy,W,H,sem,parca[],esne,semT,don,dur,sevin,yaziA}
function sahne(c,d){
 const {L,o,t,m,cx,cy,W,H}=d;gok(c,W,H,m,cx,cy,t);c.save();c.translate(-cx,-cy);const sol=cx-80,sag=cx+W+80,ust=cy-20,alt=cy+H+20,g=k=>k.x<sag&&k.x+(k.w||0)>sol;
 for(const r of L.ruz)if(g(r))ruzgar(c,r,t,ust,alt);
 for(const p of L.plat)if(g(p)){if(p.tip==='ip')ip(c,p,t,p.zemin??alt);else if(p.tip==='tente')tente(c,p,t,alt,m)}
 for(const p of L.plat)if(g(p)&&p.tip==='cati'&&p.y<alt)bina(c,p,m,alt,t,L);
 for(const p of L.plat)if(p.tip==='ip'&&p.zemin&&g(p))ip(c,p,t,p.zemin);
 for(const p of L.plat)if(g(p)){if(p.tip==='baca')baca(c,p);else if(p.tip==='iskele')iskele(c,p,t,ust)}
 for(const k of L.kontrol)if(g(k)){const gec=o.x>=k.x;c.fillStyle='#5b4632';c.fillRect(k.x-2,k.y-26,4,26);c.fillStyle=gec?'#ffd23f':'#e5484d';yuvarlak(c,k.x-12,k.y-46,24,22,6);c.fill();c.fillStyle='#fff';c.fillRect(k.x-7,k.y-38,14,3.5)}
 if(isFinite(L.kapi)&&L.kapi<sag)kapi(c,L,t,m,d.sevin);
 for(const k of L.kiv)if(g(k))kivilcim(c,k,t);
 L.kus.forEach((k,i)=>{if(g(k))guvercin(c,k.x,k.y,t,o.ezilen[i])});
 L.mektup.forEach((k,i)=>{if(g(k)&&!o.mek[i])mektup(c,k.x,k.y,t)});
 L.paket.forEach((k,i)=>{if(!g(k)||o.alinan[i]||o.kac?.[i])return;const e=d.eskiden?.[i],y=k.y+Math.sin(t*3+i)*3;c.fillStyle='#fff';c.globalAlpha=.16;c.beginPath();c.arc(k.x,y,25+Math.sin(t*5)*2,0,TAU);c.fill();c.globalAlpha=1;paketCiz(c,k.x,y,1.05,e?.55:1)});
 if(d.kuzgo)for(const z of d.kuzgo){if(z.paket){c.fillStyle='#ffe9a0';c.globalAlpha=.3;c.beginPath();c.arc(z.x,z.y,27+Math.sin(t*6)*3,0,TAU);c.fill();c.globalAlpha=1;paketCiz(c,z.x,z.y,1.05)}d.kuzgoCiz(c,z.x-4,z.y-30,62,t,{yon:z.yon||1,egim:z.egim||0})}
 // ogretici yazilar
 c.font="22px 'Paytone One',sans-serif";c.textAlign='center';c.textBaseline='middle';for(const y of L.yazi)if(y.x<sag+200&&y.x>sol-200){const w=c.measureText(y.t).width+26;c.fillStyle='#fff';yuvarlak(c,y.x-w/2,y.y-19,w,38,12);c.fill();c.fillStyle='#231c3d';c.fillText(y.t,y.x,y.y+1)}
 for(const p of d.parca||[]){const y=p.t/p.s;if(p.tip==='halka'){c.strokeStyle=p.renk;c.globalAlpha=1-y;c.lineWidth=4*(1-y)+1;c.beginPath();c.arc(p.x,p.y,p.b+y*p.b*2,0,TAU);c.stroke()}else if(p.tip==='yazi'){c.globalAlpha=Math.min(1,(1-y)*2);c.fillStyle=p.renk;c.font="22px 'Paytone One',sans-serif";c.strokeStyle=KOYU;c.lineWidth=5;c.lineJoin='round';c.strokeText(p.yazi,p.x,p.y-y*36);c.fillText(p.yazi,p.x,p.y-y*36)}else{c.globalAlpha=1-y;c.fillStyle=p.renk;c.save();c.translate(p.x,p.y);c.rotate(p.a+p.t*p.d);c.fillRect(-p.b/2,-p.b/3,p.b,p.b*.66);c.restore()}c.globalAlpha=1}
 if(!d.gizle)kurye(c,o,t,d.sem,{esne:d.esne,semT:d.semT,don:d.don,dur:d.dur});
 c.restore();
}
return {RENK,SEMSIYE,sahne,kurye,paketCiz,tuvalYap:f=>{yeni=f},katman};
});
