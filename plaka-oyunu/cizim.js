/* Plaka Kapismasi: yol, manzara, arac, plaka ve tabela cizimleri. Butun cizimler ozgun, tuvale vektorle yapilir. */
(function(kok,f){if(typeof module==='object')module.exports=f;else kok.PlakaCizim=f()})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const T=Math.PI*2,YAZI="'Barlow Condensed',Rubik,sans-serif",sin=Math.sin,kis=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ara=(a,b,p)=>a+(b-a)*p;
const onalti=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),kar=(a,b,p)=>{const A=onalti(a),B=onalti(b);return'rgb('+A.map((v,i)=>Math.round(ara(v,B[i],p))).join(',')+')'};
function rng(h){return()=>{h+=0x6D2B79F5;let t=h;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const tuvalYap=(w,h)=>{if(tuvalYap.ozel)return tuvalYap.ozel(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const yk=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const dol=(c,r)=>{c.fillStyle=r;c.fill()};
const cok=(c,...p)=>{c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath()};
const oval=(c,x,y,a,b,r)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,T);if(r)dol(c,r)};

/* ---- olculer ---- */
function duzen(W,H){
 const yatay=W>H*1.15&&H<520,pano=yatay?Math.max(74,H*.2):kis(H*.205,132,186),ust=yatay?44:58,hy=Math.round(H*(yatay?.47:.425)),taban=H-pano;
 const s=Math.min(W*.5,(hy-ust)/1.16,(taban-hy)/1.03);
 return{W,H,yatay,pano,hy,taban,s,cx:W/2,sutun:s*.667,ust};
}
/* ---- gunun vakti ---- */
const VAKIT=[[0,'#5fb0e6','#ffe9c6',0],[.35,'#3d9ce0','#d8f1fb',0],[.62,'#4a6fc4','#ffc07a',.1],[.82,'#2d3277','#ef7f6c',.36],[1,'#0e1440','#37468c',.56]];
function vakit(g){let i=0;while(i<VAKIT.length-2&&g>VAKIT[i+1][0])i++;const A=VAKIT[i],B=VAKIT[i+1],p=kis((g-A[0])/(B[0]-A[0]));return{ust:kar(A[1],B[1],p),alt:kar(A[2],B[2],p),koyu:ara(A[3],B[3],p),p:g}}
/* ---- bolgeler ---- */
const BOLGE={
 M:{ad:'Marmara',yer:['#7fae4a','#9cc25c'],kat:['#8fb9c9','#7ba77c','#5f9355'],kenar:['aycicek','aycicek','cinar','ev']},
 E:{ad:'Ege',yer:['#a9a94f','#c2bd66'],kat:['#8fb4cc','#93a878','#7b9557'],kenar:['zeytin','zeytin','zeytin','tasduvar','ev']},
 A:{ad:'Akdeniz',yer:['#93a848','#b4bf62'],kat:['#7f9fc4','#7d98a0','#5f8a5c'],kenar:['palmiye','portakal','portakal','sera']},
 I:{ad:'İç Anadolu',yer:['#d3b25b','#e2c676'],kat:['#a7b2c9','#c9b17c','#c39b55'],kenar:['kavak','bugday','koyun','bugday','peri']},
 K:{ad:'Karadeniz',yer:['#4f9a4c','#66ad58'],kat:['#7fa9a5','#4d8a63','#39764a'],kenar:['cay','cam','cay','yaylaev','cam']},
 D:{ad:'Doğu Anadolu',yer:['#a3a765','#b7b87a'],kat:['#8b9fc4','#8d94a5','#8f9468'],kenar:['kavak','tas','koyun','tas','cam']},
 G:{ad:'Güneydoğu',yer:['#cf9f5c','#dcb273'],kat:['#c0a9a6','#c4956a','#b98350'],kenar:['fistik','tas','fistik','tasev','bugday']}
};
const sirt=(x,L,t,g,k)=>{let y=0;for(let i=0;i<k.length;i++)y+=sin(T*k[i]*x/L+t*(i+1)*1.7)/(i+1.4);return y*g};
const keskin=(x,L,k,f)=>{const u=(x/L*k+f)%1;return 1-Math.abs(u*2-1)};
function siluet(c,L,H,renk,f){c.beginPath();c.moveTo(0,H);for(let x=0;x<=L;x+=6)c.lineTo(x,H-Math.max(2,f(x)));c.lineTo(L,H);c.closePath();dol(c,renk)}
const kapak={};
// Bolgenin uzak manzarasi bir kez cizilir, sonra kaydirilir.
function ufuk(b,W,u){
 const ad=b+'|'+W+'|'+u.toFixed(2);if(kapak[ad])return kapak[ad];const eski=Object.keys(kapak);if(eski.length>9)delete kapak[eski[0]];
 const L=Math.max(900,Math.ceil(W*1.6)),H=Math.ceil(190*u),k=2,t=tuvalYap(L*k,H*k),c=t.getContext('2d'),B=BOLGE[b],r=rng(b.charCodeAt(0)*977);c.scale(k,k);
 const deniz=(y,renk)=>{c.fillStyle=renk;c.fillRect(0,H-y,L,y);c.fillStyle='#ffffff66';for(let i=0;i<60;i++)c.fillRect(r()*L,H-r()*y,10+r()*22,1.3)};
 const serp=(n,f)=>{for(let i=0;i<n;i++)f((i+.2+r()*.6)*L/n,i)};
 if(b==='M'){
  siluet(c,L,H,B.kat[0],x=>58*u+sirt(x,L,1,16*u,[2,5,9]));deniz(34*u,'#5f9fc4');
  // asma kopru
  const kx=L*.32,kw=L*.3,ky=H-34*u;c.strokeStyle='#d9e3ea';c.lineWidth=3.2*u;c.beginPath();for(const x of [kx,kx+kw]){c.moveTo(x,ky+10*u);c.lineTo(x,ky-66*u)}c.stroke();c.lineWidth=1.5*u;c.beginPath();c.moveTo(kx-kw*.4,ky-6*u);c.quadraticCurveTo(kx-kw*.14,ky-24*u,kx,ky-64*u);c.quadraticCurveTo(kx+kw/2,ky+24*u,kx+kw,ky-64*u);c.quadraticCurveTo(kx+kw*1.14,ky-24*u,kx+kw*1.4,ky-6*u);c.stroke();c.lineWidth=.8*u;c.beginPath();for(let i=1;i<18;i++){const p=i/18,x=kx+kw*p,y=(1-p)**2*(ky-64*u)+2*p*(1-p)*(ky+24*u)+p*p*(ky-64*u);c.moveTo(x,y);c.lineTo(x,ky-6*u)}c.stroke();c.lineWidth=3*u;c.beginPath();c.moveTo(kx-kw*.42,ky-5*u);c.lineTo(kx+kw*1.42,ky-5*u);c.stroke();
  siluet(c,L,H,B.kat[1],x=>30*u+sirt(x,L,3,13*u,[1,3,4]));siluet(c,L,H,B.kat[2],x=>15*u+sirt(x,L,5,7*u,[2,3,7]));
 }else if(b==='E'){
  siluet(c,L,H,B.kat[0],x=>64*u+sirt(x,L,2,20*u,[1,3,5]));deniz(40*u,'#4fa3c9');siluet(c,L,H,B.kat[1],x=>30*u+sirt(x,L,1,20*u,[1,2,5]));
  serp(7,(x,i)=>{const y=H-34*u-sirt(x,L,1,20*u,[1,2,5])+4*u,b=30*u;c.strokeStyle='#f4f7f8';c.lineWidth=1.8*u;c.beginPath();c.moveTo(x,y);c.lineTo(x,y-b);for(let k=0;k<3;k++){const a=i+k*T/3;c.moveTo(x,y-b);c.lineTo(x+Math.cos(a)*17*u,y-b+sin(a)*17*u)}c.stroke()});
  siluet(c,L,H,B.kat[2],x=>14*u+sirt(x,L,4,8*u,[2,4,7]));for(let i=0;i<60;i++){const x=r()*L;oval(c,x,H-9*u-sirt(x,L,4,8*u,[2,4,7]),6*u,4*u,'#6a8650')}
 }else if(b==='A'){
  siluet(c,L,H,B.kat[0],x=>66*u+sirt(x,L,2,12*u,[1,2])+keskin(x,L,5,.2)*44*u+keskin(x,L,11,.6)*17*u);c.save();c.globalCompositeOperation='source-atop';siluet(c,L,H,'#6b8bb5',x=>40*u+keskin(x,L,8,.45)*46*u);c.restore();
  siluet(c,L,H,B.kat[1],x=>36*u+keskin(x,L,7,.5)*24*u+sirt(x,L,1,8*u,[2,3]));deniz(26*u,'#2f9cc4');siluet(c,L,H,B.kat[2],x=>9*u+sirt(x,L,3,9*u,[2,3,5]));
 }else if(b==='I'){
  siluet(c,L,H,B.kat[0],x=>{const a=Math.abs(x-L*.3)/(150*u),d=Math.abs(x-L*.78)/(95*u);return 34*u+sirt(x,L,2,7*u,[2,5])+Math.max(0,1-a)**1.25*96*u+Math.max(0,1-d)**1.2*50*u});
  cok(c,L*.3,H-131*u,L*.3+30*u,H-100*u,L*.3+17*u,H-103*u,L*.3+9*u,H-93*u,L*.3-3*u,H-102*u,L*.3-13*u,H-94*u,L*.3-20*u,H-103*u,L*.3-31*u,H-99*u);dol(c,'#fbfdff');
  siluet(c,L,H,B.kat[1],x=>25*u+sirt(x,L,1,9*u,[1,3]));
  for(let i=0;i<16;i++){const x=L*.5+i*14*u+r()*8*u,b=(22+r()*24)*u,e=(5+r()*3)*u,y=H-18*u;cok(c,x-e*1.5,y,x-e*.55,y-b,x+e*.55,y-b,x+e*1.5,y);dol(c,i%2?'#e6cfa5':'#dcc192');cok(c,x-e*1.05,y-b+2*u,x,y-b-11*u,x+e*1.05,y-b+2*u);dol(c,'#a9835f')}
  siluet(c,L,H,B.kat[2],x=>13*u+sirt(x,L,5,6*u,[1,2,5]));
 }else if(b==='K'){
  siluet(c,L,H,B.kat[0],x=>86*u+sirt(x,L,2,26*u,[2,3,7]));siluet(c,L,H,B.kat[1],x=>60*u+sirt(x,L,1,26*u,[2,5,8]));
  c.fillStyle='#ffffff70';for(let i=0;i<9;i++)oval(c,r()*L,H-(38+r()*22)*u,(60+r()*50)*u,7*u,'#ffffff55');
  const f=x=>30*u+sirt(x,L,4,18*u,[1,3,6]);siluet(c,L,H,B.kat[2],f);
  serp(11,x=>{const y=H-f(x)+3*u;c.fillStyle='#f3ead9';c.fillRect(x-6*u,y-9*u,12*u,10*u);cok(c,x-8*u,y-8*u,x,y-15*u,x+8*u,y-8*u);dol(c,'#b8422e')});
  for(let i=0;i<90;i++){const x=r()*L,y=H-f(x)+(4+r()*20)*u,e=(3+r()*2)*u;cok(c,x-e,y+e*2,x,y-e*2,x+e,y+e*2);dol(c,'#2f6640')}
 }else if(b==='D'){
  const f=x=>58*u+keskin(x,L,4,.1)*58*u+keskin(x,L,9,.35)*24*u+keskin(x,L,19,.7)*9*u;siluet(c,L,H,B.kat[0],f);c.save();c.globalCompositeOperation='source-atop';c.beginPath();c.moveTo(0,0);for(let x=0;x<=L;x+=9*u)c.lineTo(x,H-(88+((x/(9*u))%2?11:-4)+sirt(x,L,3,6,[3,5]))*u);c.lineTo(L,0);c.closePath();dol(c,'#f7fbff');c.restore();
  siluet(c,L,H,B.kat[1],x=>34*u+keskin(x,L,6,.6)*30*u+sirt(x,L,1,6*u,[2,3]));siluet(c,L,H,B.kat[2],x=>16*u+sirt(x,L,2,9*u,[1,3,4]));
 }else{
  siluet(c,L,H,B.kat[0],x=>48*u+kis(sirt(x,L,2,34*u,[1,2]),-10*u,12*u));const f=x=>26*u+Math.exp(-(((x-L*.62)/(130*u))**2))*52*u+sirt(x,L,1,5*u,[2,3]);siluet(c,L,H,B.kat[1],f);
  for(let i=0;i<64;i++){const x=L*.62+(r()*2-1)*140*u,y=H-f(x)+(r()*26)*u,g=(9+r()*9)*u,b=(8+r()*8)*u;c.fillStyle=['#e8cfa0','#dcbd8a','#f0dcb4'][i%3];c.fillRect(x-g/2,y-b,g,b+3*u);c.fillStyle='#8c6544';c.fillRect(x-1.5*u,y-b*.6,3*u,4*u)}
  c.fillStyle='#ead2a4';c.fillRect(L*.62-2*u,H-f(L*.62)-34*u,5*u,38*u);cok(c,L*.62-3*u,H-f(L*.62)-33*u,L*.62+.5*u,H-f(L*.62)-44*u,L*.62+4*u,H-f(L*.62)-33*u);dol(c,'#9a7450');
  siluet(c,L,H,B.kat[2],x=>13*u+sirt(x,L,5,6*u,[1,2,5]));
 }
 return kapak[ad]={t,L,H};
}
/* ---- yol kenari: (0,0) yerde, s piksel = 1 birim ---- */
const KENAR={
 kavak(c,s,r){c.fillStyle='#7a5a3c';c.fillRect(-.03*s,-.3*s,.06*s,.3*s);oval(c,0,-.95*s,.17*s,.75*s,'#5d8a3c');oval(c,-.05*s,-1*s,.09*s,.6*s,'#79a54e')},
 cinar(c,s){c.fillStyle='#7a5a3c';c.fillRect(-.05*s,-.45*s,.1*s,.45*s);oval(c,0,-.85*s,.48*s,.45*s,'#4f8a42');oval(c,-.14*s,-.98*s,.26*s,.24*s,'#6ba854')},
 zeytin(c,s){c.strokeStyle='#6b5642';c.lineWidth=.07*s;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-.08*s,-.2*s,.03*s,-.4*s);c.stroke();oval(c,.02*s,-.56*s,.38*s,.27*s,'#6f8a5c');oval(c,-.1*s,-.64*s,.2*s,.13*s,'#93ab7c')},
 palmiye(c,s){c.strokeStyle='#8a6a48';c.lineWidth=.08*s;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.06*s,-.7*s,-.03*s,-1.35*s);c.stroke();c.strokeStyle='#3f8a45';c.lineWidth=.075*s;c.lineCap='round';c.beginPath();for(const [x,y] of [[-.55,-.02],[-.42,.3],[.5,-.02],[.4,.3],[-.25,-.28],[.22,-.28]]){c.moveTo(-.03*s,-1.35*s);c.quadraticCurveTo(x*.55*s,(-1.52+y*.2)*s,x*s,(-1.3+y)*s)}c.stroke();c.lineCap='butt'},
 portakal(c,s){c.fillStyle='#7a5a3c';c.fillRect(-.04*s,-.3*s,.08*s,.3*s);oval(c,0,-.56*s,.34*s,.32*s,'#3f8d44');for(const [x,y] of [[-.17,-.5],[.06,-.7],[.17,-.48],[-.04,-.42],[-.12,-.72]])oval(c,x*s,y*s,.05*s,.05*s,'#ff9a2e')},
 sera(c,s){c.fillStyle='#eef7f6';c.beginPath();c.moveTo(-.6*s,0);c.lineTo(-.6*s,-.25*s);c.quadraticCurveTo(0,-.72*s,.6*s,-.25*s);c.lineTo(.6*s,0);c.fill();c.strokeStyle='#b7d2d0';c.lineWidth=.02*s;c.beginPath();for(const x of [-.3,0,.3]){c.moveTo(x*s,0);c.lineTo(x*s,-.43*s)}c.stroke()},
 aycicek(c,s){for(const [x,h] of [[-.42,.5],[-.2,.62],[.02,.54],[.24,.66],[.46,.52]]){c.strokeStyle='#4f8a3a';c.lineWidth=.035*s;c.beginPath();c.moveTo(x*s,0);c.lineTo(x*s,-h*s);c.stroke();oval(c,(x-.07)*s,-h*.5*s,.07*s,.03*s,'#5f9a44');oval(c,x*s,-h*s,.115*s,.115*s,'#ffc928');oval(c,x*s,-h*s,.055*s,.055*s,'#6b4423')}},
 bugday(c,s){c.strokeStyle='#e9c65a';c.lineWidth=.03*s;c.beginPath();for(let i=-6;i<7;i++){c.moveTo(i*.08*s,0);c.lineTo((i*.085+.03)*s,(-.3-(i&1)*.06)*s)}c.stroke()},
 cay(c,s){for(let j=0;j<3;j++)for(let i=-1;i<2;i++)oval(c,(i*.36+j*.1)*s,(-.13-(2-j)*.17)*s,.24*s,.15*s,['#3d8a45','#4b9c50','#5cae5c'][j])},
 cam(c,s){c.fillStyle='#6a4a34';c.fillRect(-.04*s,-.25*s,.08*s,.25*s);for(let i=0;i<3;i++){const y=-.2-i*.33,g=.38-i*.09;cok(c,-g*s,y*s,0,(y-.52)*s,g*s,y*s);dol(c,['#2c6a44','#34794d','#3f8a58'][i])}},
 peri(c,s){cok(c,-.24*s,0,-.12*s,-.95*s,.12*s,-.95*s,.26*s,0);dol(c,'#e2c99c');cok(c,.02*s,0,.06*s,-.95*s,.12*s,-.95*s,.26*s,0);dol(c,'#cdb082');cok(c,-.24*s,-.92*s,0,-1.3*s,.24*s,-.92*s);dol(c,'#9c7853');yk(c,-.05*s,-.45*s,.1*s,.17*s,.05*s);dol(c,'#6e4e35')},
 koyun(c,s){for(const [x,y] of [[-.35,0],[.1,.02],[.42,-.05]]){c.fillStyle='#4a3b34';c.fillRect((x-.1)*s,(y-.1)*s,.03*s,.1*s);c.fillRect((x+.07)*s,(y-.1)*s,.03*s,.1*s);oval(c,x*s,(y-.2)*s,.16*s,.11*s,'#f6f1e4');oval(c,(x+.16)*s,(y-.24)*s,.055*s,.05*s,'#4a3b34')}},
 tas(c,s){oval(c,-.1*s,-.1*s,.26*s,.17*s,'#a79f8f');oval(c,-.16*s,-.15*s,.14*s,.08*s,'#c4bcab');oval(c,.24*s,-.06*s,.14*s,.1*s,'#948b7c')},
 tasduvar(c,s){for(let i=0;i<7;i++){yk(c,(-.62+i*.18)*s,-.13*s,.16*s,.13*s,.03*s);dol(c,i%2?'#c9bda3':'#b8ab90');yk(c,(-.54+i*.18)*s,-.24*s,.16*s,.11*s,.03*s);dol(c,i%2?'#bfb296':'#d3c8ae')}},
 fistik(c,s){c.fillStyle='#7a5a3c';c.fillRect(-.04*s,-.3*s,.08*s,.3*s);oval(c,0,-.5*s,.36*s,.25*s,'#7c9448');oval(c,-.08*s,-.58*s,.2*s,.12*s,'#9db060');for(const [x,y] of [[-.2,-.44],[.1,-.42],[.2,-.55]])oval(c,x*s,y*s,.05*s,.035*s,'#d98b7a')},
 ev(c,s){c.fillStyle='#f4ead6';c.fillRect(-.42*s,-.55*s,.84*s,.55*s);cok(c,-.52*s,-.53*s,0,-.92*s,.52*s,-.53*s);dol(c,'#c4553a');c.fillStyle='#7a4a34';c.fillRect(-.08*s,-.32*s,.17*s,.32*s);c.fillStyle='#6fa7c4';c.fillRect(-.32*s,-.4*s,.16*s,.16*s);c.fillRect(.17*s,-.4*s,.16*s,.16*s)},
 yaylaev(c,s){c.fillStyle='#a8a397';c.fillRect(-.42*s,-.25*s,.84*s,.25*s);c.fillStyle='#9a6238';c.fillRect(-.46*s,-.66*s,.92*s,.42*s);c.strokeStyle='#7f4e2b';c.lineWidth=.02*s;c.beginPath();for(let i=1;i<4;i++){c.moveTo(-.46*s,(-.66+i*.105)*s);c.lineTo(.46*s,(-.66+i*.105)*s)}c.stroke();cok(c,-.58*s,-.64*s,0,-1.02*s,.58*s,-.64*s);dol(c,'#7c3328');c.fillStyle='#ffe2a0';c.fillRect(-.28*s,-.54*s,.17*s,.18*s);c.fillRect(.1*s,-.54*s,.17*s,.18*s)},
 tasev(c,s){c.fillStyle='#e4c896';c.fillRect(-.45*s,-.6*s,.9*s,.6*s);c.fillStyle='#d2b27c';c.fillRect(-.5*s,-.66*s,1*s,.08*s);for(const x of [-.26,.06]){yk(c,x*s,-.44*s,.2*s,.3*s,[.1*s,.1*s,0,0]);dol(c,'#7d5a3b')}},
 direk(c,s){c.strokeStyle='#6d6a68';c.lineWidth=.045*s;c.beginPath();c.moveTo(0,0);c.lineTo(0,-1.7*s);c.moveTo(-.25*s,-1.55*s);c.lineTo(.25*s,-1.55*s);c.stroke()}
};
/* ---- arka sahne ---- */
function manzara(c,D,o){
 const {W,hy,taban,cx}=D,v=vakit(o.gun),u=kis(D.s/195,.55,1.5),cam=o.yol;
 let g=c.createLinearGradient(0,0,0,hy);g.addColorStop(0,v.ust);g.addColorStop(1,v.alt);c.fillStyle=g;c.fillRect(0,0,W,hy+2);
 if(o.gun>.7){const a=kis((o.gun-.7)/.2),r=rng(7);c.fillStyle='#fff';for(let i=0;i<46;i++){c.globalAlpha=a*(.4+.5*Math.abs(sin(o.t*.8+i)));const x=r()*W,y=r()*hy*.75,e=.8+r()*1.3;c.fillRect(x,y,e,e)}c.globalAlpha=1}
 // gunes / ay
 const gp=o.gun<.8?o.gun/.8:null;if(gp!==null){const x=o.gok?o.gok.x:W*(.16+.7*gp),y=o.gok?o.gok.y:hy*(.62-.42*sin(Math.PI*Math.min(1,.12+gp*.95))),r=22*u;g=c.createRadialGradient(x,y,r*.6,x,y,r*3.2);g.addColorStop(0,gp>.6?'#ffd9a0aa':'#fff7d6aa');g.addColorStop(1,'#fff7d600');c.fillStyle=g;c.fillRect(x-r*4,y-r*4,r*8,r*8);oval(c,x,y,r,r,gp>.6?'#ffb05c':'#fff3c4')}else{const x=o.gok?o.gok.x:W*.76,y=o.gok?o.gok.y:hy*.24;oval(c,x,y,17*u,17*u,'#fff6d8');oval(c,x-6*u,y-4*u,4*u,4*u,'#e8dcb4');oval(c,x+5*u,y+5*u,2.6*u,2.6*u,'#e8dcb4')}
 // bulut
 c.globalAlpha=.85-.55*v.koyu;for(let i=0;i<4;i++){const L=W+260*u,x=((i*.31*L+o.t*4*(1+i*.2)-cam*1.5)%L+L)%L-130*u,y=o.gok?o.gok.b+((i*7)%4)*9*u:hy*(.2+.13*((i*7)%4)),e=(16+i*4)*u*(o.gok?.7:1);c.fillStyle=o.gun>.6?'#ffd9c2':'#fff';c.beginPath();c.ellipse(x,y,e*2.1,e*.55,0,0,T);c.ellipse(x-e*.6,y-e*.45,e*.8,e*.6,0,0,T);c.ellipse(x+e*.45,y-e*.6,e,e*.75,0,0,T);c.fill()}c.globalAlpha=1;
 const katman=(b,a)=>{const k=ufuk(b,W,u);c.globalAlpha=a;const x=-(((cam*5*u)%k.L)+k.L)%k.L;for(let i=x;i<W;i+=k.L)c.drawImage(k.t,i,hy-k.H+2,k.L,k.H);c.globalAlpha=1};
 const e=o.eski&&o.gecis<1;if(e)katman(o.eski,1);katman(o.bolge,e?o.gecis:1);
 // yer
 const B=BOLGE[o.bolge],E=e?BOLGE[o.eski]:B,y1=kar(E.yer[0],B.yer[0],e?o.gecis:1),y2=kar(E.yer[1],B.yer[1],e?o.gecis:1);
 g=c.createLinearGradient(0,hy,0,taban);g.addColorStop(0,y2);g.addColorStop(1,y1);c.fillStyle=g;c.fillRect(0,hy,W,taban-hy+30);
 const F=300*u,yer=z=>hy+F/z;
 c.fillStyle='#00000010';for(let i=0;i<16;i++){const z=1+i*.9+(.9-(cam%1.8)/2)*1,z2=z+.45;if(z<.4)continue;c.fillRect(0,yer(z2),W,yer(z)-yer(z2))}
 // asfalt
 const sB=taban-hy+30,yolX=(k,s)=>cx+k*s;
 const serit=(a,b,renk)=>{cok(c,cx,hy,yolX(a,sB),hy+sB,yolX(b,sB),hy+sB);dol(c,renk)};
 serit(-1.34,1.34,'#c9b48c');serit(-1.16,1.16,'#50525e');serit(-1.06,1.06,'#5b5d6a');serit(-1.05,-1.0,'#f3f0e6');serit(1.0,1.05,'#f3f0e6');
 c.fillStyle='#f3f0e6';for(let i=0;i<22;i++){const z=i*.62+.62-(cam*1.0%.62)+.35,z2=z+.27,s=F/z,s2=F/z2;if(s2>sB)continue;for(const k of [-.3335,.3335]){cok(c,cx+(k-.016)*s2,hy+s2,cx+(k+.016)*s2,hy+s2,cx+(k+.016)*Math.min(s,sB+40),hy+Math.min(s,sB+40),cx+(k-.016)*Math.min(s,sB+40),hy+Math.min(s,sB+40));c.fill()}}
 // kenar nesneleri, uzaktan yakina
 const ara1=.78,bas=Math.floor(cam/ara1);for(let i=22;i>=0;i--){const no=bas+i,z=no*ara1-cam+.45;if(z<.5)continue;const s=F/z;for(const yan of [-1,1]){const r=rng(no*13+yan*5+3),x=yan*(1.62+r()*1.5);if(Math.abs(x*s)>W/2+s*.8)continue;const l=(e&&r()>o.gecis?E:B).kenar,ad=no%6===0&&yan>0?'direk':l[Math.floor(r()*l.length)];c.save();c.globalAlpha=kis((14-z)/3);c.translate(cx+(ad==='direk'?yan*1.42:x)*s,hy+s);c.scale(yan,1);KENAR[ad](c,s*(.62+r()*.16));c.restore()}
  if(i%2===0&&z<9){c.fillStyle='#eceff2';for(const yan of [-1,1]){c.fillRect(cx+yan*1.24*s-.018*s,hy+s-.2*s,.036*s,.2*s);c.fillStyle='#e5484d';c.fillRect(cx+yan*1.24*s-.018*s,hy+s-.17*s,.036*s,.05*s);c.fillStyle='#eceff2'}}}
 if(v.koyu>.01){g=c.createLinearGradient(0,hy*.3,0,hy*.85);g.addColorStop(0,'rgba(12,14,52,0)');g.addColorStop(1,'rgba(12,14,52,'+v.koyu+')');c.fillStyle=g;c.fillRect(0,0,W,taban+30);
  if(v.koyu>.2){g=c.createRadialGradient(cx,taban,10,cx,taban,D.s*1.75);const a=kis((v.koyu-.2)*1.5)*.5;g.addColorStop(0,'rgba(255,236,170,'+a+')');g.addColorStop(1,'rgba(255,236,170,0)');c.save();cok(c,cx-D.s*1.5,taban+20,cx-D.s*.8,hy+D.s*.28,cx+D.s*.8,hy+D.s*.28,cx+D.s*1.5,taban+20);c.clip();c.fillStyle=g;c.fillRect(0,hy,W,taban-hy+30);c.restore()}}
 return v;
}
/* ---- plaka: genislik w, ortasi (x,y) ---- */
function plaka(c,x,y,w,yazi,{bos=false,isik=''}={}){
 const h=w*.27,b=w*.1;c.save();c.translate(x-w/2,y-h/2);
 if(isik){c.shadowColor=isik;c.shadowBlur=w*.22}yk(c,-w*.018,-w*.018,w*1.036,h+w*.036,h*.2);dol(c,isik||'#15151c');c.shadowBlur=0;
 yk(c,0,0,w,h,h*.14);dol(c,'#fdfdfb');yk(c,0,0,b,h,[h*.14,0,0,h*.14]);dol(c,'#1f4fc0');
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='alphabetic';c.font='700 '+(b*.72)+'px '+YAZI;c.fillText('TR',b/2,h*.86);
 const [kod,...kalan]=yazi.split(' '),alt=kalan.join(' '),k=h*1.0,m=b+(w-b)/2;c.textAlign='left';
 c.font='700 '+k+'px '+YAZI;const g1=c.measureText(kod).width;c.font='700 '+k*.8+'px '+YAZI;const g2=alt?c.measureText(alt).width:0,ar=alt?h*.2:0,top=g1+ar+g2,o=Math.min(1,(w-b)*.94/top);
 c.translate(m-top*o/2,h*.85);c.scale(o,1);c.fillStyle=bos?'#b9bcc6':'#14141b';c.font='700 '+k+'px '+YAZI;c.fillText(kod,0,0);c.fillStyle='#14141b';c.font='700 '+k*.8+'px '+YAZI;c.fillText(alt,g1+ar,-h*.05);c.restore();
}
/* ---- araclar: arkadan gorunum, w genislik, (x,y) yerde orta nokta ---- */
const RENK=['#c8402f','#2f6fc4','#e9e4d6','#3f8f6a','#e0a02c','#7b4fa0','#8fa3b5','#d9723a'];
const SOZ=['Rampada beni bekle','Selam söyle sılaya','Yavaş git, çay soğumasın','Yol uzun, muhabbet bol','Kısmetse geliriz','Sollama, sohbet edelim','Acele işe Kuzgo karışır','Önüm arkam sağım yol'];
function tekerler(c,a=-40,b=40,g=15){for(const x of [a,b]){yk(c,x-g/2,-13,g,14,3);dol(c,'#1b1b22')}}
function farlar(c,x,y,w,h,fren,r=2.5){for(const k of [-1,1]){yk(c,k*x-w/2,y,w,h,r);if(fren){c.shadowColor='#ff3b30';c.shadowBlur=14}dol(c,fren?'#ff4a3d':'#b3231f');c.shadowBlur=0;yk(c,k*x-w/2+w*.15,y+h*.12,w*.7,h*.22,1);dol(c,fren?'#ffd0c4':'#e2574a')}}
const cam=(c,...p)=>{cok(c,...p);const g=c.createLinearGradient(0,-90,0,-40);g.addColorStop(0,'#5f7f96');g.addColorStop(1,'#27394a');dol(c,g)};
const ARAC={
 sedan(c,r,f){tekerler(c);yk(c,-30,-74,60,14,[13,13,0,0]);dol(c,r);cok(c,-34,-46,-28,-72,28,-72,34,-46);dol(c,r);cam(c,-29,-47,-24,-69,24,-69,29,-47);oval(c,-11,-52,5,6,'#17222e');oval(c,11,-52,5,6,'#17222e');yk(c,-48,-49,96,40,[9,9,6,6]);dol(c,r);yk(c,-48,-49,96,9,[9,9,0,0]);dol(c,'#ffffff30');c.fillStyle='#00000022';c.fillRect(-48,-17,96,4);yk(c,-50,-15,100,8,4);dol(c,'#c9ced6');farlar(c,41,-41,11,15,f);return{y:-28,w:66,b:76}},
 hatch(c,r,f){tekerler(c);yk(c,-37,-82,74,40,[17,17,4,4]);dol(c,r);cam(c,-31,-49,-26,-76,26,-76,31,-49);c.strokeStyle='#17222e';c.lineWidth=1.6;c.beginPath();c.moveTo(2,-51);c.lineTo(18,-60);c.stroke();yk(c,-46,-51,92,43,[10,10,7,7]);dol(c,r);yk(c,-46,-51,92,7,[10,10,0,0]);dol(c,'#ffffff2e');yk(c,-48,-14,96,8,4);dol(c,'#30343e');farlar(c,40,-47,9,23,f,4);return{y:-28,w:64,b:84}},
 taksi(c,r,f){yk(c,-15,-86,30,12,3);dol(c,'#fff');c.fillStyle='#14141b';c.font='700 9.5px '+YAZI;c.textAlign='center';c.textBaseline='alphabetic';c.fillText('TAKSİ',0,-76.5);const k=ARAC.sedan(c,'#f6c21c',f);for(let i=0;i<12;i++){c.fillStyle=i%2?'#14141b':'#fff';c.fillRect(-36+i*6,-46,6,4)}return{...k,b:88}},
 dolmus(c,r,f){tekerler(c,-34,34);yk(c,-43,-108,86,100,[15,15,6,6]);dol(c,'#f2efe4');c.fillStyle='#2f6fc4';c.fillRect(-43,-55,86,9);c.fillStyle='#f0a62e';c.fillRect(-43,-46,86,4);cam(c,-34,-61,-34,-97,34,-97,34,-61);c.strokeStyle='#f2efe4';c.lineWidth=2.5;c.beginPath();c.moveTo(0,-97);c.lineTo(0,-61);c.stroke();oval(c,-18,-70,6,7,'#17222e');oval(c,17,-68,6,7,'#17222e');yk(c,-24,-107,48,10,2);dol(c,'#1b2360');c.fillStyle='#ffd23f';c.font='700 9px '+YAZI;c.textAlign='center';c.textBaseline='alphabetic';c.fillText('KÖYE GİDER',0,-98.8);yk(c,-45,-13,90,7,3);dol(c,'#4a4e59');farlar(c,38,-42,8,22,f);return{y:-28,w:64,b:109}},
 otobus(c,r,f){tekerler(c,-34,34,18);yk(c,-46,-124,92,116,[12,12,6,6]);dol(c,'#f7f7f4');cok(c,-46,-62,46,-84,46,-50,-46,-30);dol(c,r);cok(c,-46,-26,46,-46,46,-40,-46,-20);dol(c,r);cam(c,-37,-76,-37,-113,37,-113,37,-84);c.fillStyle='#ffffff22';cok(c,-30,-80,-14,-113,-4,-113,-20,-80);c.fill();farlar(c,40,-48,8,30,f);yk(c,-48,-13,96,7,3);dol(c,'#3a3e49');return{y:-29,w:64,b:125}},
 kamyon(c,r,f,no){tekerler(c,-33,33,22);c.fillStyle='#2b2d36';c.fillRect(-44,-24,88,13);yk(c,-49,-112,98,86,3);dol(c,'#8d4a26');const k=[['#1f7a5a','#ffd23f'],['#1d4fb8','#ff8a3d'],['#a52a3a','#ffe08a']][no%3];yk(c,-45,-108,90,78,2);dol(c,k[0]);c.strokeStyle=k[1];c.lineWidth=2;yk(c,-41,-104,82,70,5);c.stroke();
  // kasa arkasi resmi
  c.save();yk(c,-34,-98,68,34,4);c.clip();c.fillStyle='#bfe3f2';c.fillRect(-34,-98,68,34);oval(c,14,-86,6,6,'#ffd23f');cok(c,-34,-70,-14,-92,2,-74,14,-84,34,-68,34,-60,-34,-60);dol(c,'#5f8f6a');cok(c,-14,-92,-19,-86,-14,-87,-9,-86);dol(c,'#fff');c.fillStyle='#4aa0c9';c.fillRect(-34,-68,68,6);c.restore();c.strokeStyle='#fff';c.lineWidth=1.2;yk(c,-34,-98,68,34,4);c.stroke();
  for(const x of [-37,37])for(const y of [-100,-38]){for(let i=0;i<5;i++)oval(c,x+Math.cos(i*T/5)*2.6,y+sin(i*T/5)*2.6,1.7,1.7,k[1]);oval(c,x,y,1.5,1.5,'#fff')}
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='alphabetic';let p=11.5;const s=SOZ[no%SOZ.length];c.font='700 '+p+'px '+YAZI;while(c.measureText(s).width>74&&p>7){p-=.5;c.font='700 '+p+'px '+YAZI}c.fillText(s,0,-49);farlar(c,39,-38,9,8,f);return{y:-25,w:60,b:113}},
 kamyonet(c,r,f){tekerler(c);yk(c,-34,-86,68,34,[12,12,0,0]);dol(c,r);cam(c,-28,-56,-25,-80,25,-80,28,-56);for(const [x,y,e] of [[-31,-58,11],[-10,-61,12],[12,-60,11],[32,-58,10],[-20,-69,10],[2,-72,11],[22,-69,10]]){oval(c,x,y,e,e*.92,'#2f7a3c');c.strokeStyle='#1c5528';c.lineWidth=1.7;for(const k of [-.55,0,.55]){c.beginPath();c.ellipse(x+k*e*.7,y,e*.18,e*.82,0,0,T);c.stroke()}}yk(c,-48,-55,96,46,[4,4,6,6]);dol(c,r);yk(c,-42,-51,84,6,2);dol(c,'#ffffff33');yk(c,-49,-14,98,7,3);dol(c,'#c9ced6');farlar(c,42,-44,9,18,f);return{y:-29,w:64,b:87}}
};
const TUR=['sedan','hatch','dolmus','kamyon','otobus','kamyonet','taksi'];
function arac(c,o){
 const {x,y,w,tur,renk=0,no=0,yazi,fren=false,solgun=0,isik='',bos=false}=o,k=w/100;
 c.save();c.translate(x,y);c.fillStyle='#00000040';oval(c,0,1,w*.56,w*.065);c.fill();c.scale(k,k);if(solgun)c.globalAlpha=1-solgun;
 const p=ARAC[tur](c,RENK[renk%RENK.length],fren,no);plaka(c,0,p.y,p.w*1.16,yazi,{isik,bos});c.restore();return p.b*k;
}
/* ---- tabela ---- */
const IKI={Kahramanmaraş:['Kahraman','maraş'],Afyonkarahisar:['Afyon','karahisar']};
function tabela(c,x,y,w,h,yazi,{renk='#1d4fb8',alt='',durum='',solgun=0,egim=0,ok=false,buyuk=.52}={}){
 c.save();c.translate(x,y);c.rotate(egim);if(solgun)c.globalAlpha=1-solgun;
 const R=durum==='dogru'?'#12874f':durum==='yanlis'?'#c62f34':renk,r=Math.min(12,h*.14);if(durum==='dogru'){c.shadowColor='#7dffb8';c.shadowBlur=h*.4}
 yk(c,-w/2,-h/2,w,h,r);dol(c,R);c.shadowBlur=0;c.strokeStyle='#fff';c.lineWidth=Math.max(1.6,h*.035);const k=h*.055;yk(c,-w/2+k,-h/2+k,w-k*2,h-k*2,r*.7);c.stroke();
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';if(w<h*2&&IKI[yazi]){const p=h*(alt?.27:.33);c.font='700 '+p+'px '+YAZI;IKI[yazi].forEach((t,i)=>c.fillText(t,0,(i?.18:-.16)*h-(alt?h*.12:0)));yazi=''}const sat=alt?-h*.13:0,en=w-k*2-h*.16;let p=h*buyuk;c.font='700 '+p+'px '+YAZI;const g=c.measureText(yazi).width;if(g>en){const o=en/g;if(o>.72){c.save();c.translate(0,sat);c.scale(o,1);c.fillText(yazi,0,p*.04);c.restore()}else{p*=o/.78;c.font='700 '+p+'px '+YAZI;c.save();c.translate(0,sat);c.scale(.78,1);c.fillText(yazi,0,p*.04);c.restore()}}else c.fillText(yazi,0,sat+p*.04);
 if(alt){p=h*.27;c.font='700 '+p+'px '+YAZI;c.fillStyle=durum?'#fff':'#ffe27a';c.fillText(alt,0,h*.27)}
 c.restore();
}
// Yolun ustundeki demir kopru; s olcek, alt tabela altinin yuksekligi.
function kopru(c,D,s){const {cx,hy}=D,x=1.2*s,ust=hy-1.2*s,k=.055*s;c.strokeStyle='#8c939f';c.lineWidth=k;c.beginPath();c.moveTo(cx-x,hy+s*.98);c.lineTo(cx-x,ust);c.lineTo(cx+x,ust);c.lineTo(cx+x,hy+s*.98);c.stroke();c.lineWidth=k*.45;c.beginPath();c.moveTo(cx-x,ust+.16*s);c.lineTo(cx+x,ust+.16*s);for(let i=0;i<16;i++){const a=cx-x+i*x/8;c.moveTo(a,ust+(i%2?.16*s:0));c.lineTo(a+x/8,ust+(i%2?0:.16*s))}c.stroke()}
/* ---- on pano ---- */
function pano(c,D,o){
 const {W,H,taban,yatay}=D,h=H-taban;c.save();
 let g=c.createLinearGradient(0,taban-14,0,H);g.addColorStop(0,'#9a5a3a');g.addColorStop(.32,'#7c4229');g.addColorStop(1,'#4c2418');
 c.beginPath();c.moveTo(0,H);c.lineTo(0,taban+4);c.quadraticCurveTo(W/2,taban-22,W,taban+4);c.lineTo(W,H);c.closePath();dol(c,g);
 c.strokeStyle='#e8c79a';c.lineWidth=2;c.setLineDash([7,5]);c.beginPath();c.moveTo(0,taban+14);c.quadraticCurveTo(W/2,taban-12,W,taban+14);c.stroke();c.setLineDash([]);
 // dantel ortu
 const dx=D.ortu||(yatay?54:Math.max(70,W/2-Math.min(W,620)/2+76)),dy=taban+h*(yatay?.5:.34),r=yatay?46:66;c.fillStyle='#fbf3df';for(let i=0;i<22;i++){const a=i*T/22;oval(c,dx+Math.cos(a)*r,dy+sin(a)*r*.3,9,4.4);c.fill()}oval(c,dx,dy,r,r*.3,'#fbf3df');c.strokeStyle='#d9c6a0';c.lineWidth=1.1;for(const k of [.82,.55]){c.beginPath();c.ellipse(dx,dy,r*k,r*.3*k,0,0,T);c.stroke()}c.beginPath();for(let i=0;i<14;i++){const a=i*T/14;c.moveTo(dx+Math.cos(a)*r*.55,dy+sin(a)*r*.165);c.lineTo(dx+Math.cos(a)*r*.95,dy+sin(a)*r*.285)}c.stroke();
 if(o.koyu>.05){c.fillStyle='rgba(16,14,50,'+o.koyu*.7+')';c.beginPath();c.moveTo(0,H);c.lineTo(0,taban+4);c.quadraticCurveTo(W/2,taban-22,W,taban+4);c.lineTo(W,H);c.fill()}
 c.restore();
}
/* Nazar boncugu: ustten sarkar, arabayla sallanir */
function nazar(c,x,y,b,a){c.save();c.translate(x,y);c.rotate(a);c.strokeStyle='#f3ead9';c.lineWidth=1.6;c.beginPath();c.moveTo(0,0);c.lineTo(0,b);c.stroke();oval(c,0,b+9,10,10,'#1c3fa8');oval(c,0,b+9,6.4,6.4,'#fff');oval(c,0,b+9,4.2,4.2,'#69b7ea');oval(c,0,b+9,2.1,2.1,'#11131f');c.strokeStyle='#c8402f';c.lineWidth=1.4;c.beginPath();for(const k of [-3,0,3]){c.moveTo(0,b+19);c.lineTo(k,b+31)}c.stroke();c.restore()}
return{duzen,vakit,BOLGE,manzara,plaka,arac,tabela,kopru,pano,nazar,TUR,RENK,ARAC,yk,oval,kis,ara,rng,YAZI,tuvalYap,yaziBuyut:s=>s.toLocaleUpperCase('tr-TR')};
});
