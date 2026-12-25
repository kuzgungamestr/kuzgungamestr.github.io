/* Bilgi Merdiveni sahnesi. Dunya birimi: 1 basamak = R piksel, y yukari dogru artar. */
(function(kok,kur){if(typeof module==='object')module.exports=kur();else kok.BilgiCizim=kur()})(typeof globalThis!=='undefined'?globalThis:this,()=>{
'use strict';
const TAU=Math.PI*2,K='#1d1838';
const kut=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},dair=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()},yam=(c,p,f)=>{c.fillStyle=f;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()},elips=(c,x,y,a,b,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,0,0,TAU);c.fill()};
/* gok: alttan uste iki renk cifti [zemin ust,zemin alt,tepe ust,tepe alt] */
const YER=[
 {gok:['#7a4326','#b8743c','#5f3320','#8a4f2c'],ic:true},{gok:['#6fc3ec','#d8f0f0','#3f8fd8','#a8dcf4']},{gok:['#f0a35a','#fbe0a8','#b0508a','#f0a35a']},
 {gok:['#3a6fc0','#9ad8ea','#1f3f8a','#5f9fd8']},{gok:['#5a4a9a','#f08a6a','#231f5a','#6a4aa8']},{gok:['#1b2360','#5a4aa8','#0c0a28','#231f5a'],yildiz:true}
];
const karis=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join()+')'};
const bulut=(c,x,y,s,f)=>{c.fillStyle=f;c.beginPath();c.arc(x-26*s,y,15*s,0,TAU);c.arc(x,y-9*s,22*s,0,TAU);c.arc(x+27*s,y,16*s,0,TAU);c.roundRect(x-40*s,y-2*s,82*s,17*s,8*s);c.fill('nonzero')};
/* Her yer icin merdivenin dayandigi yapi. x: orta, B: genislik, Y(b): basamak -> ekran y */
const YAPI=[
 (c,x,B,Y,n,H,R)=>{const w=B*1.05,L=x-w/2;kut(c,L-14,Y(n)-20,14,H*3,4,'#4a2614');kut(c,L+w,Y(n)-20,14,H*3,4,'#4a2614');for(let i=0;i<=n;i+=1.5){const y=Y(i);if(y<-90||y>H+140)continue;const rk=['#e5484d','#ffd23f','#5fbf6f','#5a9bff','#ff8a4a','#c78ae0'];for(let k=0,q=L+16;q<L+w-30;k++){const g=26+((k*7+i*4)%3)*10,h=R*(.5+((k*5+i*2)%4)*.13),t=(k+i*2)%3;c.fillStyle=rk[(k*3+Math.round(i*2))%6];if(t===0){kut(c,q,y-h,g,h,5,rk[(k*3+Math.round(i*2))%6]);kut(c,q,y-h*.68,g,h*.34,0,'#fff3d8')}else if(t===1){kut(c,q,y-h*.86,g,h*.86,9,rk[(k*3+Math.round(i*2))%6]+'cc');kut(c,q+3,y-h,g-6,h*.17,3,'#5f3320')}else{dair(c,q+g/2,y-g/2,g/2,rk[(k*3+Math.round(i*2))%6])}q+=g+9}kut(c,L-6,y,w+12,11,3,'#6d3d20');kut(c,L-6,y,w+12,4,3,'#a8703c')}},
 (c,x,B,Y,n,H,R)=>{const w=B,L=x-w/2,t=Y(n);kut(c,L,t,w,H*3,0,'#c96f4a');c.save();c.beginPath();c.rect(L,t,w,H*3);c.clip();c.fillStyle='#b55f3d';for(let y=Math.max(t,-40);y<H;y+=1){const i=Math.floor((y-t)/16);if((y-t)%16>1)continue;for(let q=0;q<w/44;q++)c.fillRect(L+q*44+(i%2)*22,y,20,6)}c.restore();for(let i=1.5;i<n;i+=3)for(const s of [-1,1]){const y=Y(i)-R*.9,q=x+s*w*.33;kut(c,q-34,y-6,68,96,6,'#fff2dc');kut(c,q-28,y,56,84,4,(i+s)%2?'#ffdf80':'#2f4a7a');c.fillStyle='#fff2dc';c.fillRect(q-2,y,4,84);c.fillRect(q-28,y+36,56,4);kut(c,q-40,y+88,80,10,3,'#8f4430');for(let k=-1;k<2;k++)dair(c,q+k*20,y+84,9,k?'#e5484d':'#5fbf6f')}kut(c,L-16,t-16,w+32,22,5,'#8f4430')},
 (c,x,B,Y,n,H,R)=>{const w=B*.86,L=x-w/2,t=Y(n);kut(c,L,t,w,H*3,0,'#d8b48a');c.fillStyle='#c39c70';for(let i=0;i<n*4+30;i++){const y=t+i*26;if(y<-30||y>H)continue;for(let q=0;q*58+(i%2)*28<w-2;q++)c.fillRect(L+q*58+(i%2)*28,y,3,26);c.fillRect(L,y,w,3)}for(let i=2;i<n;i+=3)for(const s of [-1,1]){const y=Y(i),q=x+s*w*.32;c.fillStyle='#5f4028';c.beginPath();c.arc(q,y-26,17,Math.PI,0);c.lineTo(q+17,y+16);c.lineTo(q-17,y+16);c.fill()}kut(c,L-18,t-8,w+36,18,4,'#a87a50');kut(c,L-6,t-60,w+12,54,0,'#d8b48a');for(let q=0;q<5;q++){c.fillStyle='#5f4028';c.beginPath();c.arc(L+w*(q+.5)/5,t-32,11,Math.PI,0);c.lineTo(L+w*(q+.5)/5+11,t-8);c.lineTo(L+w*(q+.5)/5-11,t-8);c.fill()}yam(c,[[L-22,t-58],[x,t-190],[L+w+22,t-58]],'#5a6f9a');yam(c,[[x,t-190],[L+w+22,t-58],[x+16,t-58]],'#48598a');c.fillStyle='#ffd23f';c.fillRect(x-2,t-214,4,28)},
 (c,x,B,Y,n,H,R)=>{const w0=B*.7,t=Y(n);const g=b=>w0*(1-.02*b);for(let i=-2;i<n;i++){const y1=Y(i),y2=Y(i+1);if(y1<-20||y2>H+20)continue;const a=g(i)/2,b=g(i+1)/2;yam(c,[[x-a,y1+1],[x-b,y2],[x+b,y2],[x+a,y1+1]],Math.floor((i+30)/1.5)%2?'#e5484d':'#fff6e4');yam(c,[[x+a*.45,y1+1],[x+b*.45,y2],[x+b,y2],[x+a,y1+1]],'#00000018')}const b=g(n);kut(c,x-b/2-16,t-10,b+32,16,4,'#26305e');for(let q=0;q<9;q++)c.fillRect(x-b/2-12+q*(b+20)/8,t-34,3,26);kut(c,x-b/2-14,t-37,b+28,5,2,'#26305e');kut(c,x-b*.3,t-86,b*.6,78,4,'#ffe27a');for(let q=0;q<4;q++)kut(c,x-b*.3+q*b*.2-2,t-86,4,78,0,'#26305e');yam(c,[[x-b*.4,t-84],[x,t-134],[x+b*.4,t-84]],'#e5484d');const p=c.createLinearGradient(x,0,x+B*1.6,0);p.addColorStop(0,'#fff6c080');p.addColorStop(1,'#fff6c000');yam(c,[[x+b*.3,t-62],[x+B*1.8,t-150],[x+B*1.8,t+20],[x+b*.3,t-32]],p)},
 (c,x,B,Y,n,H,R)=>{const g=b=>B*(.92-.62*b/n);c.lineCap='round';for(let i=-2;i<n;i++){const y1=Y(i),y2=Y(i+1);if(y1<-20||y2>H+20)continue;const a=g(i)/2,b=g(i+1)/2;c.strokeStyle=Math.floor((i+30)/3)%2?'#f4efe6':'#e5484d';c.lineWidth=11;c.beginPath();c.moveTo(x-a,y1);c.lineTo(x-b,y2);c.moveTo(x+a,y1);c.lineTo(x+b,y2);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(x-a,y1);c.lineTo(x+b,y2);c.moveTo(x+a,y1);c.lineTo(x-b,y2);c.moveTo(x-b,y2);c.lineTo(x+b,y2);c.stroke()}const t=Y(n);kut(c,x-5,t-120,10,122,3,'#f4efe6');dair(c,x,t-122,10,'#ff5a4d');dair(c,x,t-122,24,'#ff5a4d40');elips(c,x+B*.2,t+30,22,30,'#dfe6f4');elips(c,x+B*.215,t+30,15,22,'#aab4d0')},
 (c,x,B,Y,n,H,R)=>{for(let i=0;i<=n;i+=1.5){const y=Y(i)+R*.7,s=i*2%2?1:-1;if(y>-60&&y<H+60)bulut(c,x+s*B*(.36+.06*(i%3)),y,1.15,i<n*.6?'#ffffff30':'#ffffff18')}const t=Y(n);c.save();dair(c,x,t-118,170,'#fff3c414');dair(c,x,t-104,112,'#ffe9a8');for(const [a,b,r] of [[-46,-34,17],[34,-58,12],[52,4,20],[-14,26,14],[-62,22,10],[4,-76,9]])dair(c,x+a,t-104+b,r,'#eccb78');c.restore()}
];
function cocuk(c,x,y,s,g){ // sirtindan gorunen tirmanan cocuk; y: ayak bastigi basamak
 const p=g.p||0,a=Math.sin(p*Math.PI*2)*11,dus=g.dus||0;c.save();c.translate(x,y);if(dus)c.rotate(Math.sin(dus*9)*.35);c.scale(s,s);c.lineCap='round';c.lineJoin='round';
 c.lineWidth=11;c.strokeStyle='#26305e';c.beginPath();c.moveTo(-8,-40);c.lineTo(-14,-22);c.lineTo(-11,-4-Math.max(0,a));c.moveTo(8,-40);c.lineTo(14,-22);c.lineTo(11,-4-Math.max(0,-a));c.stroke();
 kut(c,-19,-8-Math.max(0,a),16,9,4,'#fff');kut(c,3,-8-Math.max(0,-a),16,9,4,'#fff');
 const el1=dus?-104:-92-a,el2=dus?-104:-92+a;c.lineWidth=10;c.strokeStyle='#e5484d';c.beginPath();c.moveTo(-14,-68);c.lineTo(-25,-74);c.lineTo(-22,el1+9);c.moveTo(14,-68);c.lineTo(25,-74);c.lineTo(22,el2+9);c.stroke();dair(c,-22,el1,6.500,'#eebc94');dair(c,22,el2,6.500,'#eebc94');
 kut(c,-18,-78,36,42,13,'#e5484d');kut(c,-13,-72,26,28,8,'#ffb02e');kut(c,-13,-60,26,4,0,'#d98a10');
 if(g.ip){c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(0,-42);c.lineTo(0,-150);c.stroke();kut(c,-19,-46,38,7,3,'#43e07a')}
 dair(c,0,-90,15,'#5a3a22');dair(c,-15,-88,4,'#eebc94');dair(c,15,-88,4,'#eebc94');c.fillStyle='#ffd23f';c.beginPath();c.arc(0,-93,16.500,Math.PI,0);c.fill();kut(c,-17,-95,34,6,3,'#e0a820');c.restore();
}
/* o: {W,H,taban,R,x,cam,n,yer,t,cocuk:{b,p,dus},kuzgo:{x,b},ceviz} */
function sahne(c,o,kuzgoCiz){
 const {W,H,R,x,n}=o,y0=o.taban,Y=b=>y0-(b-o.cam)*R,g=YER[o.yer],u=Math.max(0,Math.min(1,o.cam/n)),B=Math.min(o.en*.8,420);
 const s=c.createLinearGradient(0,0,0,H);s.addColorStop(0,karis(g.gok[0],g.gok[2],u));s.addColorStop(1,karis(g.gok[1],g.gok[3],u));c.fillStyle=s;c.fillRect(0,0,W,H);
 if(g.yildiz||(!g.ic&&u>.5&&o.yer>3))for(let i=0;i<46;i++){const a=.35+.4*Math.abs(Math.sin(o.t*.8+i));dair(c,(i*137.5)%W,((i*89.3+o.cam*R*.12)%(H+40))-20,i%5?1.4:2.3,'rgba(255,255,255,'+a.toFixed(2)+')')}
 if(!g.ic&&o.yer<5)for(let i=0;i<5;i++)bulut(c,((i*271+o.t*(5+i))%(W+240))-120,((i*193+o.cam*R*.35)%(H+200))-100,.8+i%3*.35,'#ffffff'+(o.yer<3?'70':'38'));
 if(o.yer>0&&o.yer<5){const zy=Y(-.15);if(zy<H+20){kut(c,-5,zy,W+10,H*2,0,o.yer===3?'#3f7f8a':'#5b5570');kut(c,-5,zy,W+10,9,0,o.yer===3?'#7fc0c0':'#efeaf4');for(let i=0;i<9;i++)elips(c,(i*97+30)%W,zy+2,26,14,o.yer===3?'#8a8fa0':'#4a9a5f')}}
 YAPI[o.yer](c,x,B,Y,n,H,R);
 // merdiven
 const mw=Math.min(74,R*1.05),alt=Math.min(H+30,Y(-.6)),ust=Math.max(-30,Y(n)-(o.yer===5?6:20));c.fillStyle='#00000026';c.fillRect(x-mw/2+5,ust+6,mw+6,alt-ust);
 for(const q of [-1,1]){kut(c,x+q*mw/2-5,ust,10,alt-ust,4,'#8a5528');kut(c,x+q*mw/2-5,ust,4,alt-ust,3,'#c98a4a')}
 for(let b=Math.max(0,Math.floor(o.cam-(H-y0)/R)-1);b<=n;b++){const y=Y(b);if(y<-20)break;if(y>H+20)continue;const sh=b>0&&b%3===0&&b<n;if(sh){kut(c,x-mw*1.25,y-3,mw*2.5,15,5,'#8a5528');kut(c,x-mw*1.25,y-3,mw*2.5,6,4,'#ffd23f');for(const q of [-1,1])kut(c,x+q*mw*1.12-3,y-26,6,24,3,'#c98a4a')}else kut(c,x-mw/2,y-4,mw,9,4,b===n?'#ffd23f':'#c98a4a');
  if(b>0&&!o.yazisiz){c.font="17px 'Paytone One',sans-serif";c.textAlign='center';c.textBaseline='middle';const tx=x-mw*(sh?1.25:.5)-22;dair(c,tx,y,14,b<=o.enY?'#ffd23f':'#120f2ea6');c.fillStyle=b<=o.enY?'#231c3d':'#fff';c.fillText(b,tx,y+1)}}
 { // tepe bayragi
  const y=Y(n);c.fillStyle='#fff';c.fillRect(x+mw*.72,y-74,5,76);const d=Math.sin(o.t*4)*4;yam(c,[[x+mw*.72+5,y-74],[x+mw*.72+52,y-62+d],[x+mw*.72+5,y-46]],'#ffd23f')}
 if(o.ceviz)for(let i=0;i<2;i++){const y=Y(o.cocuk.b+1+i)-19;dair(c,x,y,13,'#7a4a24');dair(c,x-1,y-1,11,'#c98a4a');c.strokeStyle='#8a5528';c.lineWidth=2.5;c.beginPath();c.moveTo(x,y-11);c.bezierCurveTo(x-5,y-4,x+5,y+4,x,y+10);c.stroke()}
 cocuk(c,x,Y(o.cocuk.b)+1,R/72,o.cocuk);
 if(o.kuzgo)kuzgoCiz(c,x+o.kuzgo.x,Y(o.kuzgo.b),R*1.02,o.t,{yon:o.kuzgo.x>0?-1:1,kanat:o.kuzgo.hiz||6});
 for(const p of o.parca||[]){c.save();c.globalAlpha=Math.min(1,(p.s-p.t)*3);c.translate(p.x,p.y);c.rotate(p.a+p.t*6);c.fillStyle=p.r;c.fillRect(-p.b/2,-p.b/3,p.b,p.b*.66);c.restore()}
}
return {YER,sahne,cocuk,kut,dair};
});
