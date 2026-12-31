/* Serit Kacisi: cizim. Sahte uc boyutlu yol, butun sekiller kodla cizilir ve bir kez onbellege alinir. */
(function(kok,kur){if(typeof module==='object')module.exports=kur(require('./motor.js'));else kok.SeritCizim=kur(kok.SeritMotor)})(typeof globalThis!=='undefined'?globalThis:this,M=>{
'use strict';
const TAU=Math.PI*2,KOYU='#1d1838',SW=3.4,GERI=15;
let tuvalYap=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* Bes iklim */
const IKLIM=[
 {ad:'bozkir',gok:['#3f86d8','#a9d3ee','#ffe6b8'],dag:['#b79ac0','#d0a58c'],yer:['#e6bd58','#dcb04a'],omuz:'#c99a48',yol:['#5b5670','#555069'],kenar:['#fff','#e5484d'],cizgi:'#fff',sis:'#ffe6b8',yan:['kavak','kavak','saman','calı','tabela','ev']},
 {ad:'ege',gok:['#2aa0d8','#8fe0e6','#fff0cc'],dag:['#5f9fc0','#6fb08a'],deniz:'#2f8fd0',yer:['#93c760','#86bb55'],omuz:'#d9c08a',yol:['#5a5a74','#54546d'],kenar:['#fff','#2f8fe0'],cizgi:'#fff',sis:'#dff5ee',yan:['zeytin','zeytin','beyazev','servi','tabela','calı']},
 {ad:'yayla',gok:['#4d7f8c','#8fb8b4','#d6e6d8'],dag:['#5b8f86','#3f7a63'],yer:['#3f9a58','#38904f'],omuz:'#7d9a5a',yol:['#474c60','#42475a'],kenar:['#fff','#ffb02e'],cizgi:'#f2f6e8',sis:'#d6e6d8',yan:['cam','cam','ahsapev','cam','tabela','calı'],yagmur:1},
 {ad:'kar',gok:['#6a7fc4','#b9c6ea','#ffe4e0'],dag:['#c9d3f0','#e8edfb'],yer:['#f3f6ff','#e6ecfb'],omuz:'#d3dcf2',yol:['#6b7192','#656b8b'],kenar:['#e5484d','#fff'],cizgi:'#fff',sis:'#eef1fb',yan:['karcam','karcam','ahsapev','karcam','tabela','cit'],kar:1},
 {ad:'gece',gok:['#0f1440','#2b2a6e','#8a4a86'],dag:['#2a2a62','#221f52'],sehir:1,yer:['#2d2a5e','#292657'],omuz:'#3a3670',yol:['#34325a','#302e54'],kenar:['#ffd23f','#3a3670'],cizgi:'#e8e6ff',sis:'#3b3377',yan:['lamba','bina','lamba','bina','tabela','bina'],gece:1}
];
const ARABA=['#e5484d','#3f7ff0','#fffaf0','#2fb36a','#8f5bc0','#f08a3c'],DOLMUS=['#3f8fd8','#ffd23f','#e8705a'];
const OYUNCU=[{ad:'Sarı Şimşek',a:'#ffd23f',b:'#e0a412',s:'#231c3d'},{ad:'Domates',a:'#e5484d',b:'#b52f38',s:'#fff'},{ad:'Boğaz',a:'#2f8fe0',b:'#1d66ad',s:'#fff'},{ad:'Fıstık',a:'#5fbf4f',b:'#3f9236',s:'#ffd23f'},{ad:'Gece Kuşu',a:'#2b2a5e',b:'#1b1a40',s:'#ffd23f'}];

/* ---- sekiller: birim metre, taban ortasi (0,0), yukari eksi ---- */
const kut=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},
 yam=(c,p,f)=>{c.fillStyle=f;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()},
 dair=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()},
 yaz=(c,s,x,y,b,f)=>{c.fillStyle=f;c.font=`${b}px 'Paytone One',sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)};
const golge=(c,w)=>{c.fillStyle='#0a08204d';c.beginPath();c.ellipse(0,-.04,w*.58,.2,0,0,TAU);c.fill()};
const teker=(c,x)=>kut(c,x-.19,-.5,.38,.5,.08,'#17132b');
function binek(c,a,b,cam='#26305e',plaka=true){golge(c,2.3);teker(c,-.86);teker(c,.86);
 yam(c,[[-.78,-1.02],[-.6,-1.62],[.6,-1.62],[.78,-1.02]],b);yam(c,[[-.64,-1.05],[-.5,-1.5],[.5,-1.5],[.64,-1.05]],cam);yam(c,[[-.42,-1.05],[-.3,-1.5],[-.12,-1.5],[-.24,-1.05]],'#ffffff2e');
 kut(c,-1.08,-1.08,2.16,.8,.2,a);kut(c,-1.08,-.48,2.16,.22,.08,b);kut(c,-1,-.88,.42,.2,.05,'#ff5a4d');kut(c,.58,-.88,.42,.2,.05,'#ff5a4d');if(plaka)kut(c,-.32,-.74,.64,.17,.03,'#fff')}
const CIZ={
 araba:(c,r)=>binek(c,ARABA[r%6],koyult(ARABA[r%6]),r===2?'#3c4a80':'#26305e'),
 dolmus:(c,r)=>{const a=DOLMUS[r%3],b=koyult(a);golge(c,2.5);teker(c,-.88);teker(c,.88);kut(c,-1.12,-2.36,2.24,2.06,.24,a);kut(c,-1.12,-1.24,2.24,.2,0,'#fff');kut(c,-.9,-2.06,1.8,.74,.12,'#26305e');yam(c,[[-.5,-1.36],[-.3,-2.02],[0,-2.02],[-.2,-1.36]],'#ffffff2e');kut(c,-.62,-2.62,1.24,.3,.06,'#231c3d');yaz(c,'DOLMUŞ',0,-2.46,.23,'#ffd23f');kut(c,-1.04,-.98,.3,.3,.05,'#ff5a4d');kut(c,.74,-.98,.3,.3,.05,'#ff5a4d');kut(c,-1.12,-.5,2.24,.22,.06,b);kut(c,-.34,-.84,.68,.18,.03,'#fff')},
 kamyon:(c,r)=>{const a=['#e8705a','#4f86c0','#5a9e78','#e0a63c','#8b6cb8','#c95f86'][r%6];golge(c,2.7);teker(c,-.92);teker(c,.92);kut(c,-1.24,-3.3,2.48,2.72,.1,koyult(a));kut(c,-1.14,-3.2,2.28,2.52,.06,a);kut(c,-.03,-3.2,.06,2.52,0,koyult(a));for(const x of [-.55,.55]){c.strokeStyle='#fff';c.lineWidth=.09;c.beginPath();c.arc(x,-2,.32,0,TAU);c.stroke();dair(c,x,-2,.12,'#fff')}kut(c,-1.24,-.72,2.48,.26,.04,'#2a2547');for(let i=0;i<5;i++)kut(c,-1.2+i*.5,-.7,.26,.1,.02,i%2?'#fff':'#e5484d');kut(c,-1.16,-.96,.3,.18,.03,'#ff5a4d');kut(c,.86,-.96,.3,.18,.03,'#ff5a4d')},
 traktor:c=>{golge(c,2.9);kut(c,-1.4,-1,.6,1,.16,'#17132b');kut(c,.8,-1,.6,1,.16,'#17132b');kut(c,-1.32,-2.5,2.64,1.72,.24,'#e6b84e');for(const y of [-2.1,-1.7,-1.3])kut(c,-1.32,y,2.64,.07,0,'#c9922e');for(const x of [-.6,.55])kut(c,x,-2.5,.09,1.72,0,'#a8432f');for(let i=0;i<7;i++)yam(c,[[-1.2+i*.38,-2.46],[-1.05+i*.38,-2.74],[-.92+i*.38,-2.46]],'#f0cb6c');kut(c,-1.2,-.86,2.4,.2,.04,'#a8432f');kut(c,-.3,-.72,.6,.3,.04,'#ff8a2e')},
 bariyer:c=>{golge(c,2.7);for(const x of [-1,1]){kut(c,x-.08,-1.3,.16,1.3,.03,'#4a4568');kut(c,x-.3,-.12,.6,.12,.03,'#2a2547')}for(const y of [-1.3,-.76]){c.save();c.beginPath();c.roundRect(-1.35,y,2.7,.4,.08);c.clip();c.fillStyle='#fff';c.fillRect(-1.4,y,2.8,.4);for(let i=-4;i<5;i++)yam(c,[[i*.6,y+.4],[i*.6+.3,y+.4],[i*.6+.52,y],[i*.6+.22,y]],'#e5484d');c.restore()}dair(c,-1,-1.45,.15,'#ffb02e');dair(c,1,-1.45,.15,'#ffb02e')},
 engel:c=>{golge(c,3.2);kut(c,-1.62,-1.1,3.24,1.1,.12,'#8a5a35');for(const y of [-.84,-.5,-.2])kut(c,-1.62,y,3.24,.05,0,'#6d4526');for(const x of [-1.2,-.4,.4,1.2])dair(c,x,-1.18,.3,'#b57a48');for(const x of [-1.2,-.4,.4,1.2]){dair(c,x,-1.18,.18,'#d8a472');dair(c,x,-1.18,.07,'#8a5a35')}},
 rampa:c=>{golge(c,3);yam(c,[[-1.5,0],[1.5,0],[1.32,-1.02],[-1.32,-1.02]],'#ffd23f');yam(c,[[-1.32,-1.02],[1.32,-1.02],[1.32,-1.2],[-1.32,-1.2]],'#c98f0c');for(const y of [-.12,-.5])yam(c,[[-.75,y],[0,y-.38],[.75,y],[.75,y-.2],[0,y-.58],[-.75,y-.2]],'#231c3d')},
 koni:c=>{kut(c,-.3,-.1,.6,.1,.03,'#c9502e');yam(c,[[-.2,-.1],[.2,-.1],[.06,-.8],[-.06,-.8]],'#ff7a3c');yam(c,[[-.145,-.32],[.145,-.32],[.105,-.52],[-.105,-.52]],'#fff')},
 koyun:(c,r)=>{golge(c,1);const f=r%2?1:-1;for(const x of [-.32,-.1,.18,.36])kut(c,x-.05,-.34,.1,.34,.03,'#2a2547');for(const [x,y,q] of [[-.36,-.6,.26],[-.12,-.74,.3],[.18,-.72,.3],[.38,-.56,.24],[0,-.5,.32]])dair(c,x,y,q,r===2?'#6a5a78':'#fff7ea');dair(c,.52*f,-.78,.19,'#3a3050');dair(c,.57*f,-.82,.04,'#fff')},
 ceviz:c=>{c.fillStyle='#0a08204d';c.beginPath();c.ellipse(0,0,.5,.12,0,0,TAU);c.fill();dair(c,0,-.75,.52,'#7a4a24');dair(c,-.03,-.79,.45,'#c98a4a');c.strokeStyle='#8a5528';c.lineWidth=.075;c.beginPath();c.moveTo(0,-1.24);c.bezierCurveTo(-.2,-1,.2,-.7,0,-.28);c.stroke();for(const s of [-1,1]){c.beginPath();c.arc(s*.24,-.92,.12,0,Math.PI);c.stroke();c.beginPath();c.arc(s*.24,-.56,.12,Math.PI,TAU);c.stroke()}c.strokeStyle='#ffe9b8';c.lineWidth=.08;c.lineCap='round';c.beginPath();c.arc(-.03,-.79,.36,3.5,4.4);c.stroke()},
 bidon:c=>{c.fillStyle='#0a08204d';c.beginPath();c.ellipse(0,0,.7,.14,0,0,TAU);c.fill();kut(c,-.62,-1.72,1.24,1.44,.18,'#c8322f');kut(c,-.62,-1.72,1.24,1.2,.18,'#e5484d');kut(c,-.1,-1.98,.62,.2,.08,'#c8322f');kut(c,-.52,-1.98,.26,.3,.06,'#ffd23f');yam(c,[[.08,-1.5],[-.3,-.96],[-.02,-.96],[-.1,-.56],[.32,-1.1],[.04,-1.1]],'#ffd23f')},
 // yol kenari
 kavak:(c,r)=>{kut(c,-.16,-1.6,.32,1.6,0,'#7a5a3c');c.fillStyle=r%2?'#6fa04a':'#7fb055';c.beginPath();c.ellipse(0,-5.2,1.15,4,0,0,TAU);c.fill();c.fillStyle='#ffffff24';c.beginPath();c.ellipse(-.4,-5.6,.4,2.8,0,0,TAU);c.fill()},
 saman:c=>{golge(c,2.4);dair(c,0,-1.1,1.1,'#d99a35');dair(c,0,-1.1,.84,'#f0c05c');c.strokeStyle='#d99a35';c.lineWidth=.12;for(const r of [.3,.58]){c.beginPath();c.arc(0,-1.1,r,0,TAU);c.stroke()}},
 calı:(c,r)=>{const f=['#6f9a48','#5f8f52','#7aa65a'][r%3];for(const [x,y,q] of [[-.6,-.45,.55],[0,-.7,.75],[.65,-.45,.5]])dair(c,x,y,q,f)},
 tabela:(c,r)=>{kut(c,-1.5,-2.4,.14,2.4,0,'#8a86a8');kut(c,1.36,-2.4,.14,2.4,0,'#8a86a8');kut(c,-1.9,-4,3.8,1.75,.16,'#fff');kut(c,-1.8,-3.9,3.6,1.55,.12,r%2?'#2450b8':'#1f8a55');yaz(c,['ÇAY','LOKANTA','PETROL','ŞEHİR','KÖY','MOLA'][r%6],0,-3.1,.74,'#fff')},
 ev:(c,r)=>{const f=['#f3d9b0','#e8a87a','#f0c890'][r%3];kut(c,-2.4,-3,4.8,3,0,f);yam(c,[[-2.8,-3],[0,-4.9],[2.8,-3]],'#c0533a');kut(c,-.5,-1.8,1,1.8,.06,'#7a4a34');kut(c,-1.9,-2.2,.9,.9,.05,'#5f86b0');kut(c,1,-2.2,.9,.9,.05,'#5f86b0')},
 beyazev:c=>{kut(c,-2.3,-3.4,4.6,3.4,.1,'#fffaf2');kut(c,-1.2,-5,2.8,1.8,.1,'#f0eadf');kut(c,-.5,-1.9,1,1.9,.4,'#2f7fd0');kut(c,-1.8,-2.6,.8,1,.06,'#2f7fd0');kut(c,1,-2.6,.8,1,.06,'#2f7fd0');for(const [x,y] of [[-2.2,-.5],[-1.7,-.8],[-2.4,-1]])dair(c,x,y,.36,'#e0508c')},
 zeytin:(c,r)=>{yam(c,[[-.2,0],[.24,0],[.12,-1.6],[-.14,-1.6]],'#7d6650');for(const [x,y,q] of [[-.9,-2.2,.95],[.1,-2.8,1.15],[.95,-2.1,.9]])dair(c,x,y,q,r%2?'#6f9a62':'#7fa870');for(const [x,y] of [[-.9,-2.4],[.2,-3.1]])dair(c,x-.2,y-.2,.36,'#ffffff20')},
 servi:c=>{kut(c,-.14,-.8,.28,.8,0,'#6a4a34');yam(c,[[-.85,-.7],[.85,-.7],[.55,-4.6],[0,-7.4],[-.55,-4.6]],'#2f7a50');yam(c,[[-.85,-.7],[-.2,-.7],[-.15,-6.4],[-.55,-4.6]],'#3f8f60')},
 cam:(c,r)=>{kut(c,-.2,-1,.4,1,0,'#5f4230');const f=r%2?'#1f6a4a':'#287a54';for(const [y,w] of [[-.8,1.7],[-2.3,1.35],[-3.7,1]])yam(c,[[-w,y],[w,y],[0,y-2.5]],f)},
 karcam:(c,r)=>{CIZ.cam(c,r);for(const [y,w] of [[-1.7,1.05],[-3.2,.82],[-4.5,.66]])yam(c,[[-w,y],[-w*.4,y-.25],[0,y+.05],[w*.4,y-.25],[w,y],[0,y-1.6]],'#fff')},
 ahsapev:(c,r)=>{kut(c,-2.3,-2.8,4.6,2.8,0,'#8a5a3a');for(const y of [-2.3,-1.7,-1.1,-.5])kut(c,-2.3,y,4.6,.07,0,'#6d4526');yam(c,[[-2.8,-2.7],[0,-4.9],[2.8,-2.7]],r%2?'#4a4a68':'#5a3a3a');kut(c,-.45,-1.7,.9,1.7,.05,'#4a2f22');kut(c,-1.8,-2,.8,.8,.05,'#ffd97a');kut(c,1,-2,.8,.8,.05,'#ffd97a')},
 cit:c=>{for(const x of [-1.6,-.5,.6,1.7])kut(c,x-.1,-1.4,.2,1.4,.04,'#8a6a4e');for(const y of [-1.15,-.6])kut(c,-2,y,4,.16,.04,'#a5815f')},
 lamba:c=>{kut(c,-.1,-7,.2,7,0,'#6f6aa8');kut(c,-.1,-7.1,1.9,.18,.08,'#6f6aa8');kut(c,1.1,-7,.8,.2,.06,'#ffe9a0');yam(c,[[1.1,-6.8],[1.9,-6.8],[4,0],[-1,0]],'#ffe9a01f')},
 bina:(c,r)=>{const h=[9,12.5,7.5,11][r%4],f=['#4a4390','#5a3f86','#3f4a90','#6a4080'][r%4];kut(c,-3,-h,6,h,.1,f);for(let y=1;y<h-1.4;y+=1.7)for(let x=0;x<3;x++)kut(c,-2.3+x*1.7,-h+y,1.1,1,.05,(r*7+x*3+Math.floor(y))%3?'#ffdf80':'#2d2a5e')}
};
const OLCU={araba:[2.8,1.9],dolmus:[2.9,2.8],kamyon:[3.2,3.5],traktor:[3.3,2.9],bariyer:[3.1,1.8],engel:[3.7,1.7],rampa:[3.5,1.4],koni:[.8,.9],koyun:[1.7,1.2],ceviz:[1.3,1.4],bidon:[1.7,2.2],kavak:[2.6,9.4],saman:[2.7,2.4],calı:[2.7,1.7],tabela:[4,4.2],ev:[5.8,5.1],beyazev:[5.4,5.2],zeytin:[4,4.2],servi:[2,7.6],cam:[3.6,6.4],karcam:[3.6,6.4],ahsapev:[5.8,5.1],cit:[4.2,1.6],lamba:[8.4,7.3],bina:[6.2,12.7],oyuncu:[3,2.3]};
function koyult(h){const n=parseInt(h.slice(1),16),f=x=>Math.max(0,Math.round(x*.74)).toString(16).padStart(2,'0');return '#'+f(n>>16)+f(n>>8&255)+f(n&255)}
const bellek=new Map();
function resim(tip,r=0,pm=40){const k=tip+'|'+r+'|'+pm;let q=bellek.get(k);if(q)return q;const [w,h]=OLCU[tip],t=tuvalYap(Math.ceil(w*pm),Math.ceil((h+.3)*pm)),c=t.getContext('2d');c.setTransform(pm,0,0,pm,w*pm/2,h*pm);(tip==='oyuncu'?oyuncuCiz:CIZ[tip])(c,r);q={t,w,h,H:h+.3};bellek.set(k,q);return q}
function oyuncuCiz(c,r){const o=OYUNCU[r%5];binek(c,o.a,o.b,'#26305e',false);for(const x of [-.34,.12])kut(c,x,-1.62,.22,.12,0,o.s);for(const x of [-.34,.12])kut(c,x,-1.08,.22,.6,0,o.s);kut(c,-1.02,-1.34,2.04,.14,.05,o.b);kut(c,-.9,-1.24,.1,.2,0,o.b);kut(c,.8,-1.24,.1,.2,0,o.b);kut(c,-.36,-.5,.72,.2,.03,'#fff');yaz(c,'KZG 06',0,-.395,.17,'#231c3d');kut(c,-.8,-.3,.26,.12,.05,'#8a86a8');kut(c,.54,-.3,.26,.12,.05,'#8a86a8')}

/* ---- kamera ---- */
const karma=(i,q)=>{let h=Math.imul(i+q*7919,2654435761)>>>0;h^=h>>>15;return(Math.imul(h,2246822519)>>>0)/4294967296};
const viraj=z=>(Math.sin(z/310)*.62+Math.sin(z/173+2)*.38)*.00085*Math.min(1,z/250);
function kam(W,H,o,sars=0,manzara,ob=1){
 const f=Math.min(W*1.32,H*1.05),hor=H*(manzara?.hor??(H>W?.33:.36)),yer=H*(manzara?.yer??(H>W?.77:.86)),kh=(yer-hor)*GERI/f,k=viraj(o.z+40),cx=W/2+sars,kx=o.x*SW*.62;
 return {W,H,f,hor,kh,k,kx,cx,p(X,d,y=0){const s=f/d;return {x:cx+(X-kx)*s+k*d*f,y:hor+(kh-y)*s,s}},r(X,d){const q=this.p(X,d);q.y=Math.round(q.y*ob)/ob;return q}};
}
/* ---- arka ---- */
function gok(c,K,I,o,t){const {W,H,hor}=K,g=c.createLinearGradient(0,0,0,hor+4);I.gok.forEach((r,i)=>g.addColorStop(i/2,r));c.fillStyle=g;c.fillRect(0,0,W,hor+6);
 const kay=o.don*-W*.9;
 if(I.gece){for(let i=0;i<46;i++){c.fillStyle='#fff';c.globalAlpha=.3+.5*karma(i,3);const b=1+karma(i,4)*1.6;c.fillRect(((karma(i,1)*W*1.6+kay*.2)%(W*1.2)+W*1.2)%(W*1.2),karma(i,2)*hor*.8,b,b)}c.globalAlpha=1;dair(c,W*.78+kay*.1,hor*.3,H*.032,'#fff3cf');dair(c,W*.78+kay*.1+H*.013,hor*.3-H*.008,H*.028,'#1a1d52')}
 else if(!I.yagmur)dair(c,W*.24+kay*.1,hor*.42,H*.034,'#fff6d8');
 if(!I.gece)for(let i=0;i<5;i++){const x=((karma(i,8)*W*1.5+kay*.3+t*3*(1+i%2))%(W*1.5)+W*1.5)%(W*1.5)-W*.2,y=hor*(.18+.5*karma(i,9)),b=H*.017*(1+karma(i,7));c.fillStyle=I.yagmur?'#5f7f86a0':'#ffffffb0';c.beginPath();c.roundRect(x,y,b*5,b*1.1,b);c.roundRect(x+b,y-b*.8,b*2.6,b*1.6,b);c.fill()}
 for(let q=0;q<2;q++){const b=H*(q?.045:.085),ad=q?84:130;c.fillStyle=I.dag[q];c.beginPath();c.moveTo(0,hor+4);const x0=((kay*(q?.55:.32))%ad+ad)%ad-ad,i0=Math.floor(-(kay*(q?.55:.32))/ad);
  if(I.sehir){for(let x=x0,i=i0;x<W+ad;x+=ad,i++)for(let j=0;j<4;j++){const h=b*(.5+1.1*karma(i*4+j,20+q));c.rect(x+j*ad/4,hor+4-h,ad/4-1,h)}c.fill();if(q){c.fillStyle='#ffdf80';for(let x=x0,i=i0;x<W+ad;x+=ad,i++)for(let j=0;j<4;j++){const h=b*(.5+1.1*karma(i*4+j,21));for(let y=6;y<h-4;y+=8)if(karma(i*9+j,y)>.5)c.fillRect(x+j*ad/4+4,hor+4-h+y,3,3)}}
  }else{for(let x=x0,i=i0;x<W+ad*2;x+=ad,i++){c.lineTo(x,hor+4-b*.25);c.quadraticCurveTo(x+ad*.5,hor+4-b*(.7+1.3*karma(i,11+q)),x+ad,hor+4-b*.25)}c.lineTo(W,hor+4);c.fill()}}
 if(I.deniz){c.fillStyle=I.deniz;c.fillRect(0,hor-H*.012,W,H*.02);c.fillStyle='#ffffff70';for(let i=0;i<9;i++)c.fillRect(((karma(i,30)*W*1.3+kay)%(W*1.3)+W*1.3)%(W*1.3)-20,hor-H*.008+(i%3)*3,16,1.4)}
}
function yolCiz(c,K,I,o){
 const {W,H}=K,BANT=9,n=30,z0=o.z-GERI+3.4,ilk=Math.floor(z0/BANT);c.fillStyle=I.yer[0];c.fillRect(0,K.hor+3,W,H-K.hor);
 const yatay=(X1,X2,a,b,f)=>{c.fillStyle=f;c.beginPath();c.moveTo(a.x+X1*a.s,a.y);c.lineTo(a.x+X2*a.s,a.y);c.lineTo(b.x+X2*b.s,b.y);c.lineTo(b.x+X1*b.s,b.y);c.fill()};
 for(let i=n-1;i>=0;i--){const q=ilk+i,za=Math.max(z0,q*BANT),zb=(q+1)*BANT,da=za-o.z+GERI,db=zb-o.z+GERI;if(db<3)continue;const a=K.r(0,da),b=K.r(0,db),cift=q&1;
  if(cift){c.fillStyle=I.yer[1];c.fillRect(0,b.y,W,a.y-b.y)}
  const A=a;
  yatay(-SW*1.5-1.5,SW*1.5+1.5,A,b,I.omuz);yatay(-SW*1.5-.42,SW*1.5+.42,A,b,I.kenar[cift]);yatay(-SW*1.5-.08,SW*1.5+.08,A,b,I.yol[cift]);
  if(cift)for(const X of [-SW/2,SW/2])yatay(X-.09,X+.09,A,b,I.cizgi);
 }
 if(I.kar){c.fillStyle='#ffffff30';for(const X of [-SW,0,SW]){const a=K.p(X,5),b=K.p(X,200);c.beginPath();c.moveTo(a.x-a.s*1.3,a.y);c.lineTo(a.x-a.s*.95,a.y);c.lineTo(b.x,b.y);c.fill();c.beginPath();c.moveTo(a.x+a.s*1.3,a.y);c.lineTo(a.x+a.s*.95,a.y);c.lineTo(b.x,b.y);c.fill()}}
}
function koy(c,q,x,y,s,don=0,yat=1){const w=q.w*s*yat,h=q.H*s;if(x+w<0||x-w>c.__w)return;if(!don){c.drawImage(q.t,x-w/2,y-q.h*s,w,h);return}c.save();c.translate(x,y-q.h*s*.45);c.rotate(don);c.drawImage(q.t,-w/2,-q.h*s*.55,w,h);c.restore()}

/* ---- sahne ---- */
function sahne(c,g){
 const {o,L,t,W,H}=g,I=IKLIM[g.iklim],K=kam(W,H,o,g.sars||0,g.manzara,g.ob||1);c.__w=W;const pm=g.pm||40,oz=o.z;
 gok(c,K,I,{...o,don:g.don||0},t);yolCiz(c,K,I,o);
 const l=[];
 for(let i=Math.floor((oz-6)/13);i<(oz+M.UFUK)/13;i++)for(const y of [-1,1]){const a=karma(i,y>0?5:6);if(a<.24&&i>1)continue;const tip=I.yan[Math.floor(karma(i,y>0?1:2)*I.yan.length)],ev=/ev$|bina/.test(tip);let X=y*(SW*1.5+(tip==='tabela'?3.8:ev?7.5:tip==='lamba'?1.9:3.2)+karma(i,y>0?3:4)*(tip==='lamba'||tip==='tabela'?0:ev?9:15));l.push({z:i*13,X,q:resim(tip,Math.floor(karma(i,9+y)*6),ev||tip==='tabela'?22:18),ayna:tip==='lamba'&&y>0})}
 for(const n of L.nes)if(n.z>oz-GERI+3.4)l.push({z:n.z,n});
 l.push({z:oz,ben:1});if(g.kuzgo&&!g.kuzgo.ustte)l.push({z:oz+g.kuzgo.d,kz:g.kuzgo});
 l.sort((a,b)=>b.z-a.z);
 for(const e of l){const d=e.z-oz+GERI;if(d<3.2)continue;const uz=Math.min(1,Math.max(0,(M.UFUK+GERI-d)/30));
  c.globalAlpha=uz;
  if(e.q){const p=K.p(e.X,d);if(e.ayna){c.save();c.translate(p.x,0);c.scale(-1,1);koyA(c,e.q,0,p.y,p.s);c.restore()}else koy(c,e.q,p.x,p.y,p.s)}
  else if(e.ben)ben(c,K,g,pm);
  else if(e.kz){const p=K.p(e.kz.x*SW,d,e.kz.y),b=Math.max(26,2.6*p.s);g.kuzgoCiz(c,p.x,p.y,b,t,{yon:e.kz.yon||1,egim:e.kz.egim||0})}
  else nesne(c,K,e.n,d,g,I,pm);
  c.globalAlpha=1;
 }
 for(const q of g.parca){const a=1-q.t/q.s;c.globalAlpha=Math.max(0,a);if(q.yazi){c.font=`${q.b}px 'Paytone One',sans-serif`;c.textAlign='center';c.lineWidth=q.b*.2;c.lineJoin='round';c.strokeStyle=KOYU;c.strokeText(q.yazi,q.x,q.y);c.fillStyle=q.renk;c.fillText(q.yazi,q.x,q.y)}else{c.save();c.translate(q.x,q.y);c.rotate(q.a+q.d*q.t);c.fillStyle=q.renk;const b=q.b*(q.duman?1+q.t*3:a*.6+.4);if(q.duman){c.beginPath();c.arc(0,0,b,0,TAU);c.fill()}else c.fillRect(-b/2,-b/2,b,b*.7);c.restore()}}
 c.globalAlpha=1;hava(c,K,I,t,o,g);
 if(o.turboT>0||g.hizCizgi>0){const a=Math.min(1,o.turboT>0?1:g.hizCizgi);c.strokeStyle=I.kar?'#6a7fc4':'#fff';for(let i=0;i<26;i++){const q=(karma(i,41)+t*2.6)%1,u=karma(i,42)*TAU,r1=(.32+q*.7)*Math.max(W,H)*.62,x=W/2+Math.cos(u)*r1,y=K.hor+Math.sin(u)*r1;if(Math.abs(x-W/2)<W*.3&&y>K.hor)continue;c.globalAlpha=a*.55*q;c.lineWidth=1+q*2.4;c.beginPath();c.moveTo(x,y);c.lineTo(W/2+Math.cos(u)*r1*1.16,K.hor+Math.sin(u)*r1*1.16);c.stroke()}c.globalAlpha=1}
}
const koyA=(c,q,x,y,s)=>c.drawImage(q.t,x-q.w*s/2,y-q.h*s,q.w*s,q.H*s);
function nesne(c,K,n,d,g,I,pm){
 const {o,t}=g;let X=n.x*SW,y=0,don=0;
 if(n.savruk!=null){const a=o.t-n.savruk;X=n.x0*SW+n.yon*a*13*n.guc;y=Math.max(0,(9*a-11*a*a))*n.guc+.1;don=n.yon*a*7*n.guc}
 if(n.tip==='suru'){const a=n.kacis!=null?o.t-n.kacis:0;for(let i=0;i<5;i++){const q=[[-1.25,0],[-.45,1.1],[.35,-.2],[1.1,.8],[.1,2.2]][i],k=K.p(X+q[0]+(a?Math.sign(q[0]||1)*a*9:0),d+q[1],a?Math.max(0,6*a-9*a*a):Math.abs(Math.sin(t*9+i*1.3))*.13);koy(c,resim('koyun',(n.yon>0?1:0)+(i===3?0:0),pm),k.x,k.y,k.s*1.12)}return}
 if(n.tip==='ceviz'||n.tip==='bidon'){y=n.y?2.6:Math.abs(Math.sin(t*6+n.id))*.4;const p=K.p(X,d,y);if(n.tip==='bidon'){c.fillStyle='#ffffff40';c.beginPath();c.arc(p.x,p.y-p.s,p.s*(1.35+.12*Math.sin(t*5)),0,TAU);c.fill()}koy(c,resim(n.tip,0,pm),p.x,p.y,p.s,0,n.tip==='ceviz'?1:1);return}
 const p=K.p(X,d,y);if(I.gece&&n.v&&!don){c.fillStyle='#ff5a4d38';c.beginPath();c.ellipse(p.x,p.y+p.s*.1,p.s*1.5,p.s*.34,0,0,TAU);c.fill()}
 koy(c,resim(n.tip,n.renk||0,pm),p.x,p.y,p.s,don);
 if(n.sin&&!don&&(Math.floor((o.t-n.sin)*6)%2===0)){const s=Math.sign(n.s1-n.s0);c.fillStyle='#ffb02e';for(const h of [-1.05,-2.2]){c.beginPath();c.arc(p.x+s*1.12*p.s,p.y+h*p.s,Math.max(3,.24*p.s),0,TAU);c.fill()}c.beginPath();const u=Math.max(9,.8*p.s),ax=p.x+s*(1.5*p.s+4),ay=p.y-1.6*p.s;c.moveTo(ax+s*u,ay);c.lineTo(ax,ay-u*.75);c.lineTo(ax,ay+u*.75);c.fill()}
}
function ben(c,K,g,pm){
 const {o,t}=g,hv=o.hava>0?1-o.hava/o.havaS:0,y=o.hava>0?Math.sin(hv*Math.PI)*3.6:0,p=K.p(o.x*SW,GERI,y),s=p.s,yanip=o.korun>0&&!o.turboT&&Math.floor(t*14)%2;
 if(y){const q=K.p(o.x*SW,GERI,0);c.fillStyle='#0a08204d';c.beginPath();c.ellipse(q.x,q.y,s*1.2*(1-y*.12),s*.22,0,0,TAU);c.fill()}
 if(g.iklim===4){const f=K.p(o.x*SW,GERI+34);c.fillStyle='#fff3b01c';c.beginPath();c.moveTo(p.x-s*.7,p.y-s*.7);c.lineTo(f.x-f.s*4.6,f.y);c.lineTo(f.x+f.s*4.6,f.y);c.lineTo(p.x+s*.7,p.y-s*.7);c.fill()}
 if(o.turboT>0)for(const x of [-.67,.67]){const u=s*(1.1+.5*Math.sin(t*40+x*9));for(const [w,r,h] of [[.24,'#ff7a3c',1],[.13,'#ffe27a',.6]]){c.fillStyle=r;c.beginPath();c.ellipse(p.x+x*s,p.y+u*h*.4,w*s,u*h*.6,0,0,TAU);c.fill()}}
 const zip=o.v>8&&!y?Math.sin(t*34)*s*.018:0;c.globalAlpha=yanip?.45:1;koy(c,resim('oyuncu',g.arac||0,pm),p.x,p.y+zip,s,(o.egim||0)*.13+(o.hava?-.05*Math.cos(hv*Math.PI):0));c.globalAlpha=1;
 if(o.can===1&&o.evre==='kos'&&!y){for(let i=0;i<3;i++){const a=(t*1.4+i/3)%1;c.globalAlpha=.5*(1-a);dair(c,p.x+s*(.5+Math.sin(i*2+t)*.2),p.y-s*(1.4+a*1.8),s*(.16+a*.4),'#6a6680')}c.globalAlpha=1}
 if(g.kuzgo?.ustte&&g.kargaDur)g.kargaDur(c,p.x,p.y-1.55*s+zip,1.5*s,o.egim||0);
}
function hava(c,K,I,t,o,g){const {W,H}=K;if(g.az)return;
 if(I.yagmur){c.strokeStyle='#e6f4ff80';c.lineWidth=1.4;c.beginPath();for(let i=0;i<46;i++){const h=karma(i,50)*.4+.7,y=((karma(i,51)+t*1.9*h)%1)*H*1.1-20,x=karma(i,52)*W,u=(x-W/2)*.05;c.moveTo(x,y);c.lineTo(x+u,y+17*h)}c.stroke()}
 if(I.kar){c.fillStyle='#fff';for(let i=0;i<54;i++){const q=(karma(i,60)+t*(.24+.3*karma(i,61)))%1,u=karma(i,62)*TAU,r=q*Math.max(W,H)*.8,x=W/2+Math.cos(u)*r,y=K.hor*1.1+Math.sin(u)*r;c.globalAlpha=.85*q;c.beginPath();c.arc(x,y,1+q*3,0,TAU);c.fill()}c.globalAlpha=1}
}
const nokta=(W,H,o,X,z,y=0,m)=>kam(W,H,o,0,m).p(X*SW,z-o.z+GERI,y);
return {IKLIM,OYUNCU,sahne,nokta,viraj,SW,GERI,resim,set tuval(f){tuvalYap=f},temizle(){bellek.clear()}};
});
