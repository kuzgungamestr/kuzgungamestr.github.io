/* Pure visual projection: no gameplay or UI dependency. Original Sarnıç art. */
(function(root){'use strict';
const W=1060,H=570,P=['#252550','#334060','#3a5470','#22637b','#2c4159'];
const R=(c,x,y,w,h,fill,r=0)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const E=(c,x,y,rx,ry,fill)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
const poly=(c,a,fill)=>{c.fillStyle=fill;c.beginPath();c.moveTo(...a[0]);a.slice(1).forEach(p=>c.lineTo(...p));c.closePath();c.fill();};
const line=(c,x,y,x2,y2,color,w=2)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();};
const jewel=(c,x,y,got,role)=>{if(got)return;const cl=role===0?'#ffd23f':'#99e9ec';poly(c,[[x,y-19],[x+13,y-4],[x+10,y+11],[x,y+17],[x-10,y+11],[x-13,y-4]],cl);poly(c,[[x,y-19],[x+13,y-4],[x,y+1]],'#fff4c8');line(c,x,y+1,x,y+17,'#42869a',2)};
function arch(c,x,y,w,h,bg,edge){c.fillStyle=edge;c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w/2);c.arc(x+w/2,y+w/2,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.fill();c.fillStyle=bg;c.beginPath();c.moveTo(x+15,y+h);c.lineTo(x+15,y+w/2);c.arc(x+w/2,y+w/2,w/2-15,Math.PI,0);c.lineTo(x+w-15,y+h);c.fill();}
function stone(c,p,live,t){if(p.type==='light'&&!live){c.globalAlpha=.45;line(c,p.x,p.y+3,p.x+p.w,p.y+3,'#f9ca72',3);for(let x=p.x+7;x<p.x+p.w;x+=17)R(c,x,p.y+7,9,4,'#8c7299',2);c.globalAlpha=1;return}
const col=p.type==='sail'?'#c47a56':p.type==='light'?'#f3b75a':'#60858d',sh=p.type==='sail'?'#704447':p.type==='light'?'#c27f46':'#36556b';
R(c,p.x,p.y,p.w,p.h||22,sh,5);R(c,p.x,p.y,p.w,7,col,4);
for(let x=p.x+27;x<p.x+p.w-10;x+=42)line(c,x,p.y+9,x,p.y+18,'#2e445c',1.7);
if(p.type==='light'&&live){for(let x=p.x+14;x<p.x+p.w;x+=28)E(c,x,p.y+3,2.3,2.3,'#fff1b4')}
if(p.type==='sail'){const mx=p.x+p.w/2;line(c,mx,p.y,mx,p.y-58,'#aa775d',5);poly(c,[[mx,p.y-57],[mx+36,p.y-12],[mx,p.y-12]],'#afdcd9');line(c,mx+8,p.y-43,mx+30,p.y-13,'#6ab8bc',3);R(c,mx-16,p.y-13,55,9,'#d6a379',3)}
}
function person(c,p,t,active){const x=p.x,y=p.y,flip=p.face<0?-1:1,bob=p.ground&&Math.abs(p.vx||0)>10?Math.sin(t*16)*2:0,stretch=p.squash||0;
c.save();c.translate(x,y+bob);const sc=p.scale||1;c.scale(flip*(1+stretch)*sc,(1-stretch)*sc);const f=p.role===0;
E(c,0,0,17,4,'#1a2645');R(c,-14,-21,10,21,f?'#753c48':'#264c75',5);R(c,4,-21,10,21,f?'#753c48':'#264c75',5);R(c,-16,-5,14,6,'#e1bf8b',3);R(c,3,-5,14,6,'#e1bf8b',3);
R(c,-17,-43,34,29,f?'#bc5964':'#4f9cbe',10);poly(c,[[-14,-41],[-20,-32],[-27,-31],[-24,-42],[-14,-48]],f?'#dd795c':'#5ebfc6');E(c,-2,-50,18,19,f?'#bd6a52':'#66b1c7');E(c,2,-49,15,15,f?'#ffdc99':'#f4d8a1');E(c,1,-53,2.8,4,'#1c2446');E(c,10,-53,2.8,4,'#1c2446');line(c,4,-44,9,-45,'#925747',1.8);
if(f){R(c,6,-69,17,7,'#7e4143',3);R(c,-15,-66,32,9,'#d98a57',4);line(c,16,-37,24,-30,'#e0a76d',7);R(c,21,-39,16,25,'#774a42',4);R(c,24,-35,10,17,'#ffe5a1',3);R(c,19,-42,20,4,'#d18b48',3);line(c,26,-42,26,-49,'#ba854e',3)}else{poly(c,[[-13,-68],[13,-69],[24,-61],[15,-56],[-17,-57]],'#c1e7e2');line(c,-19,-61,6,-61,'#267e9f',5);poly(c,[[-13,-37],[-26,-28],[-30,-17],[-19,-22],[-10,-32]],'#b1e3db');E(c,16,-35,4,4,'#f1d49d')}
c.restore();if(active){line(c,x-19,y-82,x+19,y-82,'#fff3c4',3);poly(c,[[x-5,y-77],[x+5,y-77],[x,y-70]],'#fff3c4')}
}
function bird(c,b,t){if(!b)return;let y=b.y+(b.flight?Math.sin(t*9)*5:Math.sin(t*3)*2);if(root.Kuzgo?.ciz){root.Kuzgo.ciz(c,b.x,y,b.scale||70,t,{yon:b.face||1});}else if(root.FenerBird?.complete&&root.FenerBird.naturalWidth)c.drawImage(root.FenerBird,b.x-27,y-48,56,66);
if(b.key){jewel(c,b.x+21,y+19,false,0);line(c,b.x+21,y+21,b.x+37,y+21,'#ffd23f',4)}
}
function drawDoor(c,d,open,ready){arch(c,d.x-33,d.y-99,66,103,open?'#ffda77':'#102a42','#a67c69');if(!open){for(let i=-24;i<=24;i+=12)line(c,d.x+i,d.y-78,d.x+i,d.y,'#596c7c',4);R(c,d.x-29,d.y-50,58,10,'#ba9b77',3);E(c,d.x,d.y-45,7,7,ready?'#ffdc75':'#914e65');}else{poly(c,[[d.x-14,d.y-78],[d.x+14,d.y-78],[d.x+48,d.y+5],[d.x-48,d.y+5]],'#fff1b6');}}
function flower(c,x,y){line(c,x,y,x-2,y-15,'#769991',2);E(c,x-2,y-17,5,5,'#a2a4b0')}
function backdrop(c,cam,worldW,worldH,t,theme=0){R(c,cam.x-500,cam.y-800,worldW+1000,worldH+1600,P[theme%P.length]);R(c,-150,-320,W+300,110,'#171b3b');R(c,-150,-206,W+300,120,'#323960');E(c,850,-205,51,51,'#e3cf9b');for(let i=0;i<12;i++){const x=i*109-70;R(c,x,-125,87,55+(i%3)*19,'#353d64',4);R(c,x+10,-111,16,14,'#d3a96a',2)}
for(let x=-190;x<W+210;x+=155){arch(c,x,-70,139,565,'#243b58','#49627a');arch(c,x+23,-46,92,500,'#17334f','#344d68');E(c,x+69,83,13,16,'#213d56');
line(c,x+16,480,x+16,37,'#718c8c',2);line(c,x+122,482,x+122,53,'#30475f',2);for(let y=160;y<520;y+=52)line(c,x+4,y,x+16,y,'#385368',3);
R(c,x+7,453,28,8,'#779294',3);R(c,x+6,432,30,20,'#456d72',4);flower(c,x+18,432)}
for(let x=80;x<W;x+=154){const y=235+(x%5)*10;R(c,x-42,y,84,44,'#3b5170',9);R(c,x-36,y+5,72,34,'#2d4664',7);E(c,x,y+21,9,9,'#6b8292');poly(c,[[x,y+5],[x+9,y+21],[x,y+36],[x-9,y+21]],'#819893');for(let j=0;j<3;j++)E(c,x-25+j*25,y+21,2.5,2.5,'#b49f80')}for(let x=22;x<W;x+=160){const y=60+(x%3)*14;line(c,x,y-170,x,y-8,'#797499',3);for(let a=y-156;a<y-8;a+=20)R(c,x-3,a,6,11,'#777e9c',3);E(c,x,y+19,29,34,'#546071');R(c,x-16,y-7,32,51,'#78666d',9);R(c,x-11,y,22,33,'#e2b278',5);R(c,x-6,y+3,12,24,'#ffe3a8',4);R(c,x-19,y-10,38,7,'#b27e6e',4);R(c,x-17,y+35,34,8,'#b27e6e',4);for(let b=0;b<5;b++){const z=y+86+b*51;R(c,x-58,z,30,8,'#374761',2);R(c,x+25,z+21,33,8,'#374761',2)}}for(let i=0;i<50;i++){const x=(i*123.47)%1060,y=(i*83.37)%430+25;E(c,x,y+Math.sin(t*.7+i)*3,1.2,1.2,'#8aaeb1')}
}
function view(c,s,t,cam,w,h,opts={}){c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.scale(cam.zoom,cam.zoom);c.translate(-cam.x,-cam.y);backdrop(c,cam,w/cam.zoom,h/cam.zoom,t,s.theme||0);
const water=s.water??552;if(water<H+20){R(c,-700,water,W+1400,H+500-water,'#1a526c');R(c,-700,water,W+1400,6,'#629eb0');for(let i=0;i<28;i++){const x=((i*57+t*12)%1280)-100;line(c,x,water+12+(i%3)*13,x+16+(i%4)*11,water+12+(i%3)*13,'#397a91',2)}}
let p0=s.players[0];if(p0){const a=p0.face||1;c.globalAlpha=.25;poly(c,[[p0.x+a*21,p0.y-38],[p0.x+a*195,p0.y-145],[p0.x+a*210,p0.y+36]],'#ffd981');c.globalAlpha=1;}
for(const p of s.platforms||[])stone(c,p,p.live||p.type!=='light',t);
for(const plate of s.plates||[]){R(c,plate.x-18,plate.y-7,36,10,plate.on?'#ffd68b':'#77899e',4);R(c,plate.x-12,plate.y-9,24,5,plate.on?'#fff3bd':'#adbdc6',2);if(plate.role===0)E(c,plate.x,plate.y-16,5,5,plate.on?'#ffe4a2':'#bd5968');else poly(c,[[plate.x,plate.y-22],[plate.x+6,plate.y-16],[plate.x,plate.y-10],[plate.x-6,plate.y-16]],plate.on?'#ffe4a2':'#93e0e6')}
for(const wheel of s.wheels||[]){let d=wheel.angle||0;line(c,wheel.x,wheel.y,wheel.x,wheel.y+32,'#826963',6);E(c,wheel.x,wheel.y,19,19,'#334b66');for(let q=0;q<4;q++){let a=d+q*1.57,bx=wheel.x+Math.cos(a)*24,by=wheel.y+Math.sin(a)*24;line(c,wheel.x,wheel.y,bx,by,'#a4d7d8',5)}E(c,wheel.x,wheel.y,7,7,wheel.on?'#ffd983':'#bac9bb')}
for(const sp of s.spikes||[]){for(let x=sp.x;x<sp.x+sp.w;x+=14)poly(c,[[x,sp.y],[x+7,sp.y-13],[x+14,sp.y]],'#bc6980')}
if(s.keyDrop&&!s.keyDrop.got){jewel(c,s.keyDrop.x,s.keyDrop.y,false,0);line(c,s.keyDrop.x,s.keyDrop.y+5,s.keyDrop.x+15,s.keyDrop.y+5,'#ffd23f',4)}for(const j of s.jewels||[])jewel(c,j.x,j.y+Math.sin(t*3+j.role)*3,j.got,j.role);
if(s.celebrate){E(c,440,145,49,49,'#735b81');E(c,440,145,32,32,'#f0d29a');for(let i=0;i<8;i++){let a=i*Math.PI/4;line(c,440+Math.cos(a)*39,145+Math.sin(a)*39,440+Math.cos(a)*52,145+Math.sin(a)*52,'#c2a77d',2)}}if(s.gate)drawDoor(c,s.gate,s.open,s.ready);
if(s.bird)bird(c,s.bird,t);
for(const p of s.players||[])person(c,opts.reduced?{...p,squash:0}:p,t,opts.active===p.role&&opts.active>=0);
for(const z of s.windRings||[]){c.globalAlpha=Math.max(0,1-z.t/.32);for(let i=0;i<3;i++)line(c,z.x+z.face*(24+i*30+z.t*180),z.y-12+i*10,z.x+z.face*(39+i*30+z.t*180),z.y-12+i*10,'#c9f1f0',3);c.globalAlpha=1;}
c.restore();}
function render(canvas,state,t=0,opts={}){const c=canvas.getContext('2d'),rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height,dpr=Math.min(2,root.devicePixelRatio||1);if(!w||!h)return;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}c.setTransform(dpr,0,0,dpr,0,0);
const landscape=!opts.split&&w/h>1.25,zoom=opts.zoom??(landscape?Math.min(w/W,h/H):Math.max(.72,Math.min(.94,h/720)));const cw=w/zoom,ch=h/zoom,active=opts.active===1?1:0,focus=state.players[active]||{x:W/2,y:H/2};const x=landscape?(opts.cameraX!=null?opts.cameraX-cw*.5:(W-cw)/2):Math.max(-14,Math.min(W-cw+14,(opts.cameraX??focus.x)-cw*.48));const y=opts.cameraY??(landscape?(H-ch)/2+42:ch>H?(H-ch)/2+55:Math.max(-40,Math.min(H-ch+34,focus.y-ch*.70)));view(c,state,t,{x,y,zoom},w,h,opts);}
root.FenerArt={render,view,W,H};})(typeof window!=='undefined'?window:globalThis);
