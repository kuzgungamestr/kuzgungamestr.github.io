(function(root){
'use strict';
// Salkim Saçak — sahne provasi. Bu dosya oyun motoru ve arayuzden bagimsiz.
const W=390,H=760,PI=Math.PI,TAU=PI*2;
const colors=[
 {base:'#8051a6',shadow:'#45315f',light:'#cba9e8',mark:'#e6d3f2'}, // koyu mor, cift izgara
 {base:'#9cba42',shadow:'#56792f',light:'#ddeb7a',mark:'#4c642b'}, // yesil, yaprak
 {base:'#df7069',shadow:'#a23f51',light:'#ffc2a5',mark:'#ffdfbe'}, // pembe, nokta
 {base:'#e7a837',shadow:'#9a6123',light:'#ffe283',mark:'#805123'} // kehribar, cizgi
];
function rr(c,x,y,w,h,r,f,s,l=1){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
function ellipse(c,x,y,rx,ry,f,s,l=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=f;c.fill();if(s){c.lineWidth=l;c.strokeStyle=s;c.stroke()}}
function poly(c,a,f,s,l=1){c.beginPath();for(let i=0;i<a.length;i++)i?c.lineTo(...a[i]):c.moveTo(...a[i]);c.closePath();c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=l;c.lineJoin='round';c.stroke()}}
function line(c,p,col,w=1){c.beginPath();for(let i=0;i<p.length;i++)i?c.lineTo(...p[i]):c.moveTo(...p[i]);c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
function curve(c,points,col,w){c.beginPath();c.moveTo(points[0],points[1]);c.bezierCurveTo(...points.slice(2));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.stroke()}
function leaf(c,x,y,ang,s,kind=0){c.save();c.translate(x,y);c.rotate(ang);c.scale(s,s);
 c.beginPath();c.moveTo(0,12);c.bezierCurveTo(-9,5,-25,5,-21,-7);c.bezierCurveTo(-29,-12,-11,-17,-8,-18);c.bezierCurveTo(-5,-28,0,-28,0,-33);c.bezierCurveTo(9,-25,12,-19,12,-14);c.bezierCurveTo(29,-16,26,-3,23,3);c.bezierCurveTo(14,11,4,10,0,12);
 c.fillStyle=['#486a38','#6b873d','#91a149','#315e3e'][kind%4];c.fill();c.strokeStyle='#3c5940';c.lineWidth=1.1;c.stroke();line(c,[[0,12],[0,-24]],'#c5bc775c',1.5);line(c,[[0,-3],[-12,-10]],'#c5bc775c',1);line(c,[[0,0],[14,-5]],'#c5bc775c',1);c.restore()}
function grape(c,x,y,r,k,rot=0,light=1){const col=colors[k%4];c.save();c.translate(x,y);c.rotate(rot);
 ellipse(c,2,r*.26,r*.96,r*.89,'#392d3c40');ellipse(c,0,0,r,r,col.shadow,'#3e303b',1.4);
 const shade=c.createRadialGradient(-r*.26,-r*.3,r*.05,r*.12,r*.2,r*1.02);shade.addColorStop(0,col.base);shade.addColorStop(.65,col.base);shade.addColorStop(1,col.shadow);ellipse(c,0,-.6,r*.94,r*.92,shade);ellipse(c,-r*.32,-r*.39,r*.24,r*.14,col.light);ellipse(c,-r*.63,-r*.12,r*.08,r*.05,col.light);
 c.globalAlpha=.78*light;
 if(k===0){line(c,[[-r*.38,r*.2],[r*.2,r*.48]],col.mark,1.7);line(c,[[-r*.08,r*.05],[r*.48,r*.32]],col.mark,1.7)}
 if(k===1){poly(c,[[-r*.3,r*.28],[r*.11,r*.03],[r*.33,r*.35],[r*.05,r*.58]],col.mark)}
 if(k===2)ellipse(c,r*.05,r*.31,r*.19,r*.19,col.mark);
 if(k===3)line(c,[[-r*.28,r*.35],[r*.31,r*.35]],col.mark,2);
 c.restore()}
function house(c,x,y,w,h,col,roof){rr(c,x-5,y+9,w+12,h,3,'#74584630');rr(c,x,y,w,h,2,col);
 poly(c,[[x-8,y+3],[x+w*.48,y-30],[x+w+8,y+3]],roof);
 for(let i=0;i<5;i++)line(c,[[x-7+i*w*.13,y+2],[x+w*.48,y-27]],'#d9a16d55',1);
 line(c,[[x-8,y+3],[x+w+8,y+3]],'#74493e',3);rr(c,x+1,y+7,w-2,4,1,'#89594140');
 for(let i=0;i<3;i++){let xx=x+10+i*w*.29;rr(c,xx,y+14,w*.16,23,2,'#7b5147');rr(c,xx+2,y+16,w*.16-4,19,1,'#ffd78e');line(c,[[xx+w*.08,y+16],[xx+w*.08,y+35]],'#a96e4f',1.7);line(c,[[xx+1,y+25],[xx+w*.16-1,y+25]],'#a96e4f',1.4);rr(c,xx-2,y+36,w*.16+4,3,1,'#986b52')}
 rr(c,x+w*.43,y+h-34,w*.19,34,2,'#7e5146');
}
function jar(c,x,y,w,h,fill){rr(c,x,y,w,h,7,'#8e655044');rr(c,x+2,y+1,w-4,h-2,6,fill,'#8b5539');rr(c,x+3,y+5,w-6,h*.38,4,'#ffce8f40');rr(c,x-1,y-3,w+2,8,3,'#a37a44','#694837');line(c,[[x+6,y+10],[x+6,y+h-8]],'#fff2ba78',2)}
function cauldron(c,x,y,fill=.45){c.save();c.translate(x,y);ellipse(c,2,28,44,11,'#60443c55');line(c,[[-38,0],[-48,-4],[-47,12],[-34,16]],'#895332',5);line(c,[[38,0],[48,-4],[47,12],[34,16]],'#895332',5);
 c.beginPath();c.moveTo(-38,-2);c.quadraticCurveTo(-36,25,-22,29);c.quadraticCurveTo(0,37,22,29);c.quadraticCurveTo(36,22,38,-2);c.closePath();c.fillStyle='#c97943';c.fill();c.strokeStyle='#855034';c.lineWidth=2;c.stroke();
 ellipse(c,0,-2,39,12,'#805030','#633e32',2);ellipse(c,0,-1,34,8,fill>.65?'#652a47':'#9f5a55');ellipse(c,-8,-3,17,3,'#d7a15f90');line(c,[[-28,13],[-22,25],[-8,28]],'#efab6c',3);c.restore()}
function basket(c,x,y,tilt=0){c.save();c.translate(x,y);c.rotate(tilt);ellipse(c,0,7,43,11,'#5f3d3480');
 // acik agiz, orgu
 c.beginPath();c.moveTo(-44,-4);c.quadraticCurveTo(-40,24,-27,30);c.quadraticCurveTo(0,38,27,30);c.quadraticCurveTo(40,23,44,-4);c.closePath();c.fillStyle='#be8e48';c.fill();c.strokeStyle='#775331';c.lineWidth=2;c.stroke();
 c.save();c.clip();for(let a=-40;a<=40;a+=9){line(c,[[a,-3],[a-4,31]],'#8f633b',3);line(c,[[a+4,-3],[a,31]],'#ddb576',2)}for(let j=2;j<34;j+=6)line(c,[[-45,j],[45,j]],j%12?'#9e703f':'#eed0a0',2);c.restore();
 ellipse(c,0,-5,45,11,'#d4aa64','#795633',2);ellipse(c,0,-5,37,7,'#714b36');line(c,[[-39,-5],[39,-5]],'#e8c889',1.4);c.restore()}
function child(c,x,y,phase,t,flip=1){c.save();c.translate(x,y);c.scale(1.22*flip,1.22);const bob=Math.sin(t*11)*2,run=Math.sin(t*13)*8;
 ellipse(c,0,52,30,7,'#67423842');c.translate(0,bob);
 // leg and shoe, running stance
 for(const [dx,step] of [[-10,run],[10,-run]]){line(c,[[dx,19],[dx+step*.6,32],[dx+step,47]],'#5c5166',8);rr(c,dx+step-8,43,17,9,4,'#40343d');rr(c,dx+step-7,50,15,3,1,'#ead0af')}
 rr(c,-17,-10,34,41,11,'#d79249','#764d3f',1.5);rr(c,-14,-8,28,24,7,'#e8c09a');for(let j=0;j<3;j++)rr(c,-14,-6+j*8,28,4,1,'#63845a');
 line(c,[[-13,2],[-22,13],[-5,17]],'#d5a276',7);line(c,[[13,2],[28,12],[36,14]],'#d5a276',8);
 ellipse(c,0,-18,19,21,'#dcaa7c','#8c5e46',1.8);ellipse(c,-18,-16,5,6,'#d8a377');ellipse(c,18,-16,5,6,'#d8a377');
 poly(c,[[-18,-22],[-15,-37],[-5,-43],[9,-40],[18,-31],[17,-22],[9,-29],[2,-25],[-9,-29],[-15,-18]],'#543b39','#4c302f',1.5);ellipse(c,-6,-19,2,3,'#49373a');ellipse(c,7,-19,2,3,'#49373a');line(c,[[-4,-10],[1,-8],[5,-11]],'#9a6047',1.6);ellipse(c,-11,-12,3,2,'#bc7767');ellipse(c,12,-12,3,2,'#bc7767');
 basket(c,37,19,Math.sin(t*5)*.025);ellipse(c,12,13,5,4,'#dfac7d');ellipse(c,65,13,5,4,'#dfac7d');c.restore()}
function sling(c,x,y,t,fruit=3,draw=0){c.save();c.translate(x,y);ellipse(c,2,23,30,8,'#4c3b3c44');line(c,[[1,23],[-1,-6],[-25,-32]],'#694532',13);line(c,[[0,-6],[24,-32]],'#694532',13);line(c,[[-3,23],[-3,-6],[-26,-32]],'#cb9158',7);line(c,[[0,-6],[23,-32]],'#cb9158',7);line(c,[[-24,-32],[-23,-28],[0,-8+draw],[23,-28],[24,-32]],'#a24a3d',4);if(fruit!==null)grape(c,0,-8+draw,12,fruit);c.restore()}
const leafPoints=Array.from({length:32},(_,i)=>({x:(i*83%414)-12,y:12+(i*29%100),ang:(i%7-3)*.35,s:.72+(i%5)*.14,k:i%4}));
const cols=9,radius=19,spacing=38;
function fixedFruit(c,x,y,r,k){grape(c,x,y,r,k,.05*(x%3));}
function bunch(c,x,y,balls,rot=0){c.save();c.translate(x,y);c.rotate(rot);curve(c,[0,-64,-5,-46,5,-26,0,-8],'#705036',5);leaf(c,-6,-54,-.7,.49,2);for(let i=0;i<balls.length;i+=2){const b=balls[i];line(c,[[0,-42],[b.x*.5,b.y-18],[b.x,b.y]],'#76553c',2.4)}
 for(const b of balls)grape(c,b.x,b.y,b.r||18,b.k||0,b.rot||0);
 c.restore()}
const bigBunch=[{x:-36,y:-34,k:0},{x:2,y:-35,k:0},{x:39,y:-34,k:0},{x:-54,y:0,k:0},{x:-16,y:0,k:0},{x:22,y:0,k:0},{x:60,y:0,k:0},{x:-36,y:34,k:0},{x:2,y:34,k:0},{x:40,y:34,k:0},{x:-17,y:67,k:0},{x:21,y:67,k:0},{x:2,y:99,k:0}];
function background(c,t){c.fillStyle='#e6b17c';c.fillRect(0,0,W,H);
 // distant sky in three matte layers, not UI gradient
 rr(c,0,0,W,100,0,'#d57a60');rr(c,0,88,W,80,0,'#efa671');rr(c,0,168,W,270,0,'#f5d39b');
 ellipse(c,308,139,40,40,'#ffe5a4');
 poly(c,[[0,201],[67,147],[150,210],[217,155],[285,203],[390,150],[390,330],[0,330]],'#a3976a');poly(c,[[0,229],[93,189],[168,251],[257,203],[390,243],[390,400],[0,400]],'#9e926f');
 house(c,5,283,85,112,'#be8668','#93584f');house(c,86,255,97,139,'#d5a478','#986050');house(c,185,286,90,111,'#c59478','#97604e');house(c,275,239,114,159,'#d2a47a','#9d5e4d');
 // courtyard wall and foreground, stone brick
 rr(c,0,388,390,174,0,'#b29876');for(let row=0;row<7;row++)for(let col=-1;col<8;col++){let x=col*61+(row%2)*29;rr(c,x+1,391+row*24,58,21,4,(row+col)%3===0?'#d1ad84':'#c1a17c');}
 rr(c,0,385,390,8,1,'#9a765c');rr(c,0,562,390,198,0,'#9c7256');
 for(let r=0;r<5;r++)for(let col=-1;col<10;col++){let x=col*48+(r%2)*24;rr(c,x,564+r*41,46,37,8,(col+r)%3===0?'#b78c65':'#aa7f5e');}
 // Long, warm evening shadows give the courtyard depth.
 poly(c,[[0,390],[35,390],[165,760],[126,760]],'#76524424');poly(c,[[127,390],[148,390],[310,760],[284,760]],'#76524420');
 // logs supporting pergola
 for(const x of [17,373]){rr(c,x-8,48,18,541,5,'#765239','#543c32',1.3);line(c,[[x-3,58],[x-5,586]],'#b1804c',3);ellipse(c,x,585,20,6,'#75503c48')}
 rr(c,0,45,390,27,6,'#8e5e3a','#5e4031',2);line(c,[[0,51],[390,51]],'#c39456',3);
 for(let i=0;i<5;i++){line(c,[[i*97,0],[i*97+45,48]],'#825238',14);line(c,[[i*97+2,0],[i*97+47,48]],'#ae7a48',4)}
 // tabletop with jars, brass pot, woven texture
 rr(c,18,639,132,12,4,'#7c553b','#5f4236');rr(c,24,650,8,63,3,'#674735');rr(c,136,650,8,63,3,'#674735');line(c,[[24,643],[145,643]],'#d0a26e',2);
 jar(c,27,608,25,31,'#8a5038');jar(c,56,600,26,39,'#805138');jar(c,87,614,22,25,'#9b5844');cauldron(c,336,637,.5);
}
function draw(c,state={}){let t=state.t||0,mascot=state.mascot,phase=state.phase==null?1:state.phase; c.clearRect(0,0,W,H);background(c,t);
 // vines with depth and sparse leafy canopy; reserve top for future small HUD
 curve(c,[-20,67,55,93,111,35,195,71],'#634b34',7);curve(c,[168,66,245,43,278,88,409,64],'#634b34',6);
 for(const v of leafPoints){leaf(c,v.x,v.y+Math.sin(t*.8+v.x)*1.6,v.ang,v.s,v.k)}
 for(let i=0;i<cols;i++){const x=43+i*38;curve(c,[x,65,x-17,95,x+18,110,x,129],'#7f6442',3)}
 // attached grapes: irregular silhouette, varied hues but generous separation
 const layout=[[1,1,3,3,2,2,0,0,0],[1,1,3,3,2,2,0,0],[1,3,3,2,2,0,0,0,1],[1,1,3,2,null,0,null,1],[null,1,2,null,null,null,null,null,null]];
 for(let row=0;row<layout.length;row++)for(let col=0;col<layout[row].length;col++){let k=layout[row][col];if(k===null)continue;let x=43+col*38+(row%2)*19,y=128+row*33;fixedFruit(c,x,y,radius,k)}
 // actual cut stem and falling bunch, independent of time/UI
 line(c,[[211,188],[216,216],[205,235]],'#78513a',4);line(c,[[205,237],[212,241]],'#f0c185',3);
 const progress=Math.min(1,Math.max(0,phase));let bx=244-7*progress,by=312+Math.pow(progress,1.65)*188,rotation=-.18+progress*.34;
 if(progress>.9){bx=237;by=500+Math.sin((progress-.9)/.1*PI)*5;rotation=.14}
 // juice flecks indicate physical break, not HUD
 for(let i=0;i<8;i++){let a=i*TAU/8,rad=12+progress*35;ellipse(c,bx+Math.cos(a)*rad,by-45+Math.sin(a)*rad,2.5,3,'#c5a2cf88')}
 if(progress<.97)bunch(c,bx,by,bigBunch,rotation);
 // bird fixed in world, actual asset (not replacement)
 if(mascot?.complete&&mascot.naturalWidth){ellipse(c,330,104,26,5,'#44393060');c.drawImage(mascot,302,49,58,58)}
 const cx=154+38*progress;
 child(c,cx,581,progress,t);
 if(progress>=.97){for(let i=0;i<9;i++)grape(c,cx+23+i%5*11,592+Math.floor(i/5)*9,7.7,0,i%4*.2);for(let i=0;i<7;i++){const a=i*PI/6;ellipse(c,cx+45+Math.cos(a)*48,590-Math.sin(a)*24,3,2,'#aa83c3')}}
 sling(c,195,722,t,3,0);
}
function drawGame(c,s,opt={}){
 const t=s.time||0,M=root.SalkimMotor,mascot=opt.mascot;
 c.clearRect(0,0,W,H);background(c,t);
 const yShift=s.offset*.25;curve(c,[-20,67+yShift,55,93+yShift,111,35+yShift,195,71+yShift],'#634b34',7);curve(c,[168,66+yShift,245,43+yShift,278,88+yShift,409,64+yShift],'#634b34',6);
 for(const v of leafPoints)leaf(c,v.x,v.y+yShift+Math.sin(t*.8+v.x)*1.6,v.ang,v.s,v.k);
 const top=s.board.filter(v=>v.r===0);
 for(const v of top){const p=M.pos(v.r,v.c,s.offset);curve(c,[p.x,63+yShift,p.x-17,95,p.x+14,p.y-36,p.x,p.y-13],'#7f6442',3)}
 for(const v of s.board){const p=M.pos(v.r,v.c,s.offset);grape(c,p.x,p.y,M.R,v.k)}
 if(s.bird){const p=M.pos(s.bird.r,s.bird.c,s.offset);c.save();c.globalAlpha=.8;ellipse(c,p.x,p.y+2,21,22,'#ffd85340','#f9ce53',3);c.restore();if(mascot?.complete&&mascot.naturalWidth)c.drawImage(mascot,p.x-22,p.y-49,44,44);}
 if(opt.preview){const pts=opt.preview.points.filter((p,i)=>p.bounces<=2&&i%6===0);for(const p of pts){ellipse(c,p.x,p.y,2.8,2.8,'#fff5c9','#6d4935',.7)}if(opt.preview.snap){const q=opt.preview.snap;ellipse(c,q.x,q.y,17,17,'#f9dfad30','#fff2b9',2)}}
 for(const p of s.particles){const q=p.age/.45;c.save();c.globalAlpha=1-q;for(let i=0;i<6;i++){const a=i*TAU/6+p.age;ellipse(c,p.x+Math.cos(a)*q*25,p.y+Math.sin(a)*q*25,3*(1-q)+1,2,colors[p.k].light)}c.restore()}
 for(const d of s.drops)bunch(c,d.x,d.y,d.balls,d.rot);
 const flip=s.basket<105?-1:1,cx=s.basket-flip*45;
 child(c,cx,581,0,t,flip);
 if(s.lastCatch>0&&t-s.lastCatch<.75){for(let i=0;i<8;i++)grape(c,s.basket-20+i%4*13,593+Math.floor(i/4)*7,7,0);}
 sling(c,195,702,t,s.phase==='ready'?s.current:null,opt.draw||0);
 if(s.phase==='ready')grape(c,249,710,12,s.next);
 if(s.shot){let p=s.shot.points[s.shot.i];if(p)grape(c,p.x,p.y,M.R-1,s.shot.k);}
}
root.SalkimScene={W,H,colors,draw,drawGame,grape,bunch,child,basket,sling,background};
})(globalThis);
