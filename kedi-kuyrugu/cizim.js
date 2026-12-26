(function(root){'use strict';
const D=root.KediDunya,P=Math.PI,T=P*2;
const C={sky:'#157d8f',ground:'#1d8e98',tile:'#29a2a7',tile2:'#36b0ad',curb:'#f3d7a6',shadow:'#135661',roof:'#dc5b4b',roofDark:'#a13748',wall:'#f0a46b',ink:'#242640',leaf:'#338759',bright:'#6dc569',water:'#176f91',white:'#fff6df'};
function rr(c,x,y,w,h,r,f){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill()}
function el(c,x,y,a,b,f){c.beginPath();c.ellipse(x,y,a,b,0,0,T);c.fillStyle=f;c.fill()}
function poly(c,p,f){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=f;c.fill()}
function line(c,p,f,w){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineCap='round';c.lineJoin='round';c.strokeStyle=f;c.lineWidth=w;c.stroke()}
function shadow(c,x,y,w,h){el(c,x+3,y+8,w,h,'#11536388')}
const PALETTE=[['#e99432','#f9bc59','#9e4e30'],['#8e9ba7','#d0d9dc','#4d6176'],['#f1d0a7','#fff1d4','#a86454'],['#e2a36d','#ffd5a1','#a75e42'],['#344966','#8296ad','#23354f']];
function cat(c,x,y,a,kind,t,id=0,rest=false){const co=PALETTE[((kind||0)%5+5)%5],phase=rest?0:Math.sin(t*15+id*1.5),bob=rest?0:Math.sin(t*15+id*1.5)*1.4,sc=kind===3?.88:1;c.save();c.translate(x,y);c.rotate(a||0);c.scale(sc,sc);shadow(c,-2,4,19,12);
 // The tail has its own readable silhouette, rather than a thin 1px stroke.
 c.beginPath();c.moveTo(-11,1);c.bezierCurveTo(-25,2,-26,-10+phase*4,-19,-10+phase*5);c.strokeStyle=co[2];c.lineWidth=7;c.lineCap='round';c.stroke();
 for(const side of [-1,1]){el(c,-8+phase*3*side,side*8,6,4,co[2]);el(c,7-phase*2*side,side*8,6,4,co[1])}
 el(c,-2,bob,13.2,10.8,co[0]);el(c,-4,bob-3,10,6,co[1]);if(kind===0||kind===1||kind===3){for(const z of [-8,-2,4])poly(c,[[z,-8+bob],[z+4,-8+bob],[z+1,0+bob]],co[2])}
 el(c,11,bob,11,9.8,co[1]);poly(c,[[6,-6+bob],[5,-16+bob],[15,-8+bob]],co[0]);poly(c,[[6,6+bob],[5,16+bob],[15,8+bob]],co[0]);poly(c,[[7,-9+bob],[7,-13+bob],[11,-8+bob]],'#da7881');poly(c,[[7,9+bob],[7,13+bob],[11,8+bob]],'#da7881');
 el(c,14,-4+bob,2.4,2.7,C.ink);el(c,14,4+bob,2.4,2.7,C.ink);el(c,20,bob,2.1,2,'#be5a62');c.restore()}
function fish(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);poly(c,[[-9,0],[-24,-10],[-20,0],[-24,10]],'#f8dfee');el(c,0,0,15,8.8,'#0f5879');el(c,0,-2,14,6.5,'#b1ecf0');poly(c,[[-3,-4],[0,-11],[7,-3]],'#60b8c8');el(c,8,-2,2.3,2.3,C.ink);c.restore()}
function person(c,x,y,a,t,hasFish=true,stretch=0){c.save();c.translate(x,y);c.rotate(a||0);const z=Math.sin(t*15)*5;shadow(c,-3,6,20,15);c.scale(1+stretch*.5,1-stretch*.35);
 for(const q of [-1,1]){rr(c,-16+z*q,q*9-5,16,10,5,'#273d65');rr(c,-20+z*q,q*9-5,10,10,5,'#faf1de')}
 rr(c,-12,-15,28,30,10,'#f0644f');rr(c,-9,-13,23,20,7,'#ff8257');rr(c,-11,-10,10,20,4,'#304977');el(c,9,0,14,13,'#d0875b');el(c,12,0,12,11,'#ffc68a');el(c,8,-3,12,13,'#683b4f');el(c,13,0,9,11,'#ffc68a');el(c,17,-3,2.3,2.6,C.ink);el(c,17,5,2.3,2.6,C.ink);
 el(c,6,15,6,6,'#fbc48a');if(hasFish)fish(c,20,16,1.02);c.restore()}
function dog(c,d,t,awake=false){c.save();c.translate(d.x,d.y);c.rotate(-.33);shadow(c,-3,8,32,19);el(c,-8,0,27,19,'#a95c40');el(c,-10,-3,23,16,'#d89551');line(c,[[-26,0],[-37,5],[-38,-2]],'#96513d',9);el(c,17,1,17,14,'#deab6e');el(c,13,-12,8,12,'#8b493e');el(c,13,13,8,12,'#8b493e');el(c,27,1,5,4,C.ink);if(awake){el(c,20,-5,3,3,C.ink);el(c,20,7,3,3,C.ink)}else{line(c,[[19,-6],[23,-4]],'#653a36',2.8);line(c,[[19,7],[23,5]],'#653a36',2.8)}c.restore()}
function leaf(c,x,y,s=1){shadow(c,x,y,20*s,12*s);el(c,x,y,19*s,16*s,'#225952');el(c,x-6*s,y-7*s,14*s,13*s,C.leaf);el(c,x+7*s,y-7*s,13*s,11*s,C.bright);el(c,x-4*s,y-13*s,7*s,5*s,'#96dc7c')}
function windowTop(c,x,y,w,h){rr(c,x-3,y-2,w+6,h+5,4,'#6e4d57');rr(c,x,y,w,h,3,'#24516b');rr(c,x+2,y+2,w*.42,h-4,2,'#65c0bc');rr(c,x,y+h-3,w,5,2,'#f9d8a5')}
function roof(c,b,i){const x=b.x,y=b.y,w=b.w,h=b.h;rr(c,x-6,y+5,w+18,h+20,9,'#125763');rr(c,x-4,y-5,w+8,h+11,7,C.curb);rr(c,x,y,w,h+7,6,i%3===1?'#dfad71':'#d69465');rr(c,x+3,y+2,w-6,h-10,6,i%3===1?'#efac58':i%3===2?'#e76452':'#df5750');
 const mid=x+w*.52;poly(c,[[mid,y+2],[x+w-3,y+2],[x+w-3,y+h-8],[mid,y+h-8]],i%3===1?'#c16c42':'#b9384d');rr(c,mid-4,y+2,8,h-10,3,i%3===1?'#f9c678':'#f18d63');
 for(let row=0;row<Math.floor((h-9)/24);row++){let yy=y+7+row*24;for(let j=0;j<2;j++){let xx=j?mid+8:x+8;for(let k=0;k<Math.floor(w*.44/25);k++){rr(c,xx+k*25,yy+(k%2)*3,21,16,5,j?(i%3===1?'#d78649':'#cb4850'):(i%3===1?'#f5b865':'#ee775f'))}}}
 rr(c,x+w-38,y+22,25,25,4,'#9a533d');rr(c,x+w-40,y+19,29,6,3,'#f3ce92');rr(c,x+12,y+h-12,w-24,17,4,'#dca274');for(let n=0;n<3;n++)windowTop(c,x+15+n*(w-35)/3,y+h-13,17,12);
}
function market(c,b,i){const x=b.x,y=b.y,w=b.w,h=b.h;rr(c,x-8,y+7,w+18,h+16,10,'#125763');rr(c,x-4,y-4,w+8,h+8,7,'#f6d5a5');rr(c,x,y,w,h,6,'#166f77');rr(c,x+8,y+18,w-16,h-24,4,'#cd915a');rr(c,x+7,y+6,w-14,45,6,'#bd4851');let n=7,sw=(w-14)/n;for(let j=0;j<n;j++)rr(c,x+7+j*sw,y+6,sw,43,3,j%2?'#fff5d9':'#e25852');rr(c,x+7,y+48,w-14,11,4,'#883f4d');rr(c,x+10,y+70,w-20,h-80,4,'#a56b44');for(let j=0;j<4;j++){let xx=x+13+j*(w-26)/4;rr(c,xx,y+73,(w-34)/4,h-86,4,'#f3ce8d');for(let k=0;k<3;k++)fish(c,xx+(w-34)/8,y+85+k*25,.63)}
}
function park(c,x,y,color,a){c.save();c.translate(x,y);c.rotate(a||0);rr(c,-26,-46,57,92,15,'#125763');rr(c,-23,-43,46,86,13,color);rr(c,-17,-22,34,24,8,'#244d71');rr(c,-17,12,34,17,6,'#91d7db');rr(c,-17,-37,34,9,5,'#fff1d4');for(let q of [-1,1])rr(c,q*13-4,33,8,7,3,'#e7524e');c.restore()}
function courtyard(c,center,t,amount=0,album=null,arrived=99){c.save();c.translate(center.x,center.y);el(c,3,6,80,69,'#135461');el(c,0,0,76,65,'#74c78a');el(c,0,0,61,51,'#f2d6a1');el(c,0,9,44,27,'#24647c');el(c,0,3,40,22,'#a8dfe4');el(c,0,0,34,18,'#fff0c7');for(let i=0;i<3;i++)fish(c,-18+i*18,-2,.65);for(let n=0;n<Math.min(amount,20);n++){let a=n*2.399,dist=43+(n%3)*7+(arrived<.75?Math.max(0,.75-arrived)*44:0);cat(c,Math.cos(a)*dist,Math.sin(a)*dist,a+P,album?album[n]%5:n%5,t,n,true)}for(let i=0;i<3;i++){leaf(c,-59+i*59,-52,.55)}c.restore()}
function kiosk(c,t,mascot){const b=D.ROOF;rr(c,b.x-29,b.y-23,58,56,10,'#135763');rr(c,b.x-25,b.y-29,50,54,8,'#e5ac72');rr(c,b.x-28,b.y-34,56,49,7,'#a94148');for(let i=0;i<4;i++)rr(c,b.x-26+i*14,b.y-32,12,45,4,i%2?'#ed805b':'#e25d4d');rr(c,b.x-28,b.y+11,56,7,4,'#983c48')}
function perched(c,mascot){const b=D.ROOF;shadow(c,b.x,b.y-8,28,11);if(mascot?.complete&&mascot.naturalWidth){const sz=104;const iw=mascot.naturalWidth,ih=mascot.naturalHeight,ww=sz*iw/ih;c.drawImage(mascot,b.x-ww/2,b.y+22-sz,ww,sz)}fish(c,b.x+25,b.y-53,.77)}
const cars=[{x:351,y:74,col:'#f7a858',a:0},{x:742,y:245,col:'#d45d4c',a:0},{x:213,y:603,col:'#e8d6a6',a:P/2},{x:691,y:770,col:'#498baf',a:0}];
function draw(c,s,w,h,cam,mascot){const sc=cam.scale||1,ox=cam.x,oy=cam.y,t=s.t||0;c.clearRect(0,0,w,h);c.fillStyle=C.sky;c.fillRect(0,0,w,h);c.save();c.scale(sc,sc);c.translate(-ox,-oy);rr(c,-480,-480,D.W+960,D.H+960,0,'#155b79');for(let i=-320;i<D.W+320;i+=125){for(let yy of [-140,D.H+85]){rr(c,i,yy,62,7,4,'#287f91');rr(c,i+35,yy+37,35,5,3,'#277c91')}}for(let j=-150;j<D.H+150;j+=120){rr(c,-120,j,47,6,3,'#287f91');rr(c,D.W+63,j+23,41,6,3,'#287f91')}for(let yy of [-98,D.H+90])for(let xx of [120,400,690,900]){c.save();c.translate(xx,yy);c.rotate((xx%3-1)*.09);el(c,5,8,36,13,'#0b4e62');poly(c,[[-42,0],[-24,-13],[30,-13],[43,0],[30,14],[-24,14]],'#d56b4b');rr(c,-23,-9,42,18,5,'#f4c98a');rr(c,-9,-10,12,20,3,'#6c7775');rr(c,5,-14,5,29,2,'#956044');c.restore()}rr(c,-10,-10,D.W+20,D.H+20,4,'#f3d7a6');rr(c,0,0,D.W,D.H,0,C.ground);c.save();c.beginPath();c.rect(0,0,D.W,D.H);c.clip();
 const sx=60,sy=33;for(let y=Math.floor(oy/sy)*sy-sy;y<oy+h/sc+sy;y+=sy){for(let x=Math.floor(ox/sx)*sx-sx;x<ox+w/sc+sx;x+=sx){let xx=x+((Math.floor(y/sy)%2+2)%2)*30;rr(c,xx+2,y+2,56,29,5,((Math.floor(x/sx)+Math.floor(y/sy))%5===0)?'#30a7aa':C.tile)}}
 for(const [x,y] of [[338,225],[434,565],[377,638],[733,639],[401,730],[407,1010],[567,610],[102,583]]){el(c,x,y,29,11,'#177997');rr(c,x-12,y-4,24,3,2,'#91e0dc')}
 c.restore();D.BLOCKS.forEach((b,i)=>b.kind==='market'?market(c,b,i):roof(c,b,i));for(const q of cars)park(c,q.x,q.y,q.col,q.a);
 for(const [x,y] of [[320,237],[447,327],[318,626],[655,595],[749,630],[446,145],[435,516],[334,842],[490,899]]){rr(c,x-8,y-3,22,20,5,'#a45744');leaf(c,x+3,y-6,.72)}
 const dep=s.depositFlight,depAge=dep?t-dep.start:99,arrive=dep&&depAge<.96&&!s.reduced?Math.min(dep.cats.length,Math.floor(depAge/.96*dep.cats.length)):dep?.cats.length||0;const shown=dep&&depAge<.96?(dep.savedBefore+arrive):s.savedCats||0;courtyard(c,D.COURT,t,shown,s.album||null,2);dog(c,D.DOG,t,s.dogAwake);
 const fly=s.birdFlight,flyAge=fly?t-fly.start:99,landing=flyAge>=.78||s.reduced;
 kiosk(c,t,mascot,false);if(s.bird==='stolen'&&landing&&!s.preview){const rad=Math.min(68,Math.max(43,(s.tail?.length||8)*5.35));const prog=Math.min(18,Math.floor(Math.abs(s.ringArc||0)/(P*5/3)*18));for(let i=0;i<18;i++){const a=(s.ringStart||0)+(s.ringArc<0?-1:1)*i*T/18;el(c,D.ROOF.x+Math.cos(a)*rad,D.ROOF.y+Math.sin(a)*rad,i<prog?4.4:3.2,i<prog?4.4:3.2,i<prog?'#ffd23f':'#f8e9cb')}}
 for(const k of s.cats||[]){if(k.follow||k.saved)continue;cat(c,k.x,k.y,k.a||0,k.kind,t,k.id,true);if(k.special!==null&&k.special!==undefined){el(c,k.x-12,k.y-16,5,5,'#fff1d5');el(c,k.x-12,k.y-16,2,2,'#db6675')}}
 const tail=s.tail||[];for(let i=tail.length-1;i>=0;i--){const k=tail[i];let f=k.joinedAt===undefined?1:Math.min(1,Math.max(0,(t-k.joinedAt)/.18));if(f<1&&!s.reduced){c.save();c.translate(k.x,k.y);c.scale(.8+f*.2,1+.25*Math.sin(f*P));cat(c,0,0,k.a||0,k.kind,t,k.id);c.restore();}else cat(c,k.x,k.y,k.a||0,k.kind,t,k.id)}
 if(dep&&depAge<.96&&!s.reduced){for(let i=arrive;i<Math.min(dep.cats.length,arrive+5);i++){let k=dep.cats[i],q=Math.max(0,Math.min(1,(depAge-i*.96/dep.cats.length)*2+1)),a=i*2.399,tx=D.COURT.x+Math.cos(a)*49,ty=D.COURT.y+Math.sin(a)*46;cat(c,k.x+(tx-k.x)*q,k.y+(ty-k.y)*q-Math.sin(q*P)*18,k.a,k.kind,t,k.id)}}
 for(const q of s.scatter||[]){let f=(t-q.start)/.55;if(f>=0&&f<1&&!s.reduced){let end=12*(1-f);cat(c,q.x+Math.cos(q.a)*end,q.y+Math.sin(q.a)*end-20*Math.sin(f*P),q.a,q.kind,t,q.id)}}
 if(s.player){const p=s.player;const age=t-(s.lastGather??-20);let ret=s.fishReturn,ra=ret?t-ret.start:99;person(c,p.x,p.y,p.a||0,t,s.bird!=='stolen'&&(ra>=.55||s.reduced),age<.18&&!s.reduced?Math.sin(age/.18*P)*.25:0);
 if(s.bird==='waiting'&&s.birdWarn<0&&s.preview===false&&root.Kuzgo){let a=p.a+1.4,x=Math.max(ox+55/sc,Math.min(ox+(w-55)/sc,p.x+Math.cos(a)*56)),y=Math.max(oy+116/sc,Math.min(oy+(h-113)/sc,p.y-64+Math.sin(t*1.8)*6));root.Kuzgo.ciz(c,x,y,73,t,{yon:Math.cos(p.a)>0?-1:1})}
 if(s.bird==='waiting'&&s.birdWarn>=0&&root.Kuzgo&&t-s.birdWarn<.72){let f=(t-s.birdWarn)/.72;root.Kuzgo.ciz(c,p.x+48*(1-f),p.y-75*(1-f)-8,89,t,{yon:-1,egim:.22})}
 if(s.bird==='stolen'&&fly&&!landing&&root.Kuzgo){let f=Math.max(0,Math.min(1,flyAge/.78)),x=fly.from.x+(D.ROOF.x-fly.from.x)*f,y=fly.from.y+(D.ROOF.y-50-fly.from.y)*f-74*Math.sin(f*P);root.Kuzgo.ciz(c,x,y,96,t,{yon:D.ROOF.x>fly.from.x?1:-1});fish(c,x+18,y-15,.83)}
 if(ret&&ra<.55&&!s.reduced){let f=ra/.55;if(root.Kuzgo)root.Kuzgo.ciz(c,D.ROOF.x-60*f,D.ROOF.y-50-100*f,95,t,{yon:-1});fish(c,D.ROOF.x+(p.x-D.ROOF.x)*f,D.ROOF.y-50+(p.y-D.ROOF.y+50)*f-32*Math.sin(f*P),.9)}
 if(t<4&&s.preview===false&&!s.reduced&&s.bird!=='stolen'){for(let i=0;i<3;i++){let a=p.a,d=34+i*15;el(c,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,3,3,'#f8e8bb')}}}
 if((s.bird==='stolen'&&landing)||s.preview)perched(c,mascot);
 if(s.mascotAt&&mascot?.complete&&mascot.naturalWidth){let b=s.mascotAt,sz=s.menuHero?138:110,ww=sz*mascot.naturalWidth/mascot.naturalHeight;c.drawImage(mascot,b.x-ww/2,b.y-sz,ww,sz)}
 const age=t-(s.lastDeposit??-20);if(age>=0&&age<.8){const r=age/.8;for(let i=0;i<9;i++){const a=i*T/9;el(c,D.COURT.x+Math.cos(a)*(48+r*28),D.COURT.y+Math.sin(a)*(40-r*20),4,4,'#fff1d0')}}c.restore();
 if(!s.preview&&s.notice){c.save();c.font='600 16px Rubik,sans-serif';c.textAlign='center';const sw=Math.min(w-24,Math.max(120,c.measureText(s.notice).width+26));rr(c,w/2-sw/2,74,sw,32,16,'#1b1846');c.fillStyle='#fff5df';c.fillText(s.notice,w/2,95,sw-14);c.restore()}
 // No form, buttons or scores in the scene renderer.
}
root.KediCizim={draw,cat,fish,person,courtyard};})(globalThis);
