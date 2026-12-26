(function(root){'use strict';
// New 390×760 world, scene-only canvas, independent of rules and interface.
const W=390,H=760,P=Math.PI,T=P*2,C={ink:'#1b1846',sky:'#543b84',sky2:'#745086',light:'#e28c8c',horizon:'#f5a770',roof:'#aa4557',darkroof:'#79354a',wall:'#e6a66e',shadow:'#623d66',stone:'#b5776f',floor:'#a76667',wood:'#854d3b',beam:'#573347',leaf:'#227d5c',leaf2:'#469a60',leaf3:'#82b65a',cream:'#fff2c8',basket:'#bb793f',basketL:'#eac183'};
const colors=[{base:'#7c48c2',shadow:'#4c328e',light:'#c7a4ee',mark:'#e8d2ff'},{base:'#a1ce4e',shadow:'#568a42',light:'#dbef91',mark:'#315d38'},{base:'#e96781',shadow:'#ac3e67',light:'#ffc1ae',mark:'#ffecd0'},{base:'#e6a24a',shadow:'#b96735',light:'#ffe0a2',mark:'#804b39'}];
function rr(c,x,y,w,h,r,col){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()}
function el(c,x,y,a,b,col){c.beginPath();c.ellipse(x,y,a,b,0,0,T);c.fillStyle=col;c.fill()}
function poly(c,p,col){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()}
function line(c,p,col,w){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineCap='round';c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function curve(c,p,col,w){c.beginPath();c.moveTo(p[0],p[1]);c.bezierCurveTo(...p.slice(2));c.lineCap='round';c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function leaf(c,x,y,a=0,s=1,k=0){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);const co=[C.leaf,C.leaf2,C.leaf3,'#1d614f'][k%4];c.beginPath();c.moveTo(0,16);c.bezierCurveTo(-8,9,-23,11,-23,-1);c.lineTo(-32,-8);c.lineTo(-19,-15);c.lineTo(-9,-13);c.lineTo(0,-33);c.lineTo(9,-13);c.lineTo(19,-15);c.lineTo(32,-8);c.lineTo(23,-1);c.bezierCurveTo(23,11,8,9,0,16);c.fillStyle=co;c.fill();curve(c,[0,13,-2,0,3,-12,0,-25],'#315f4c',2.7);c.restore()}
function grape(c,x,y,r,k,rot=0){const a=colors[k%4];c.save();c.translate(x,y);c.rotate(rot);el(c,1,3,r,r*.96,a.shadow);el(c,-1,-2,r*.98,r*.94,a.base);el(c,-r*.28,-r*.37,r*.29,r*.19,a.light);el(c,-r*.56,-r*.14,r*.08,r*.07,a.light);
 if(k===0){line(c,[[-r*.3,r*.15],[r*.17,r*.45]],a.mark,2.5);line(c,[[-r*.02,r*.02],[r*.44,r*.34]],a.mark,2.5)}else if(k===1)poly(c,[[-r*.30,r*.30],[r*.1,r*.02],[r*.32,r*.32],[r*.05,r*.56]],a.mark);else if(k===2)el(c,r*.06,r*.28,r*.20,r*.20,a.mark);else line(c,[[-r*.29,r*.36],[r*.32,r*.36]],a.mark,2.8);c.restore()}
function house(c,x,y,w,h,wall,roof){rr(c,x+4,y+4,w,h,4,'#5e3e68');rr(c,x,y,w,h,3,wall);poly(c,[[x-8,y+2],[x+w*.5,y-34],[x+w+8,y+2]],roof);rr(c,x-7,y,w+14,10,4,C.darkroof);for(let i=0;i<3;i++){let xx=x+12+i*(w-22)/3;rr(c,xx-3,y+17,22,33,3,'#72435d');rr(c,xx,y+20,16,27,2,'#ffce85');line(c,[[xx+8,y+20],[xx+8,y+47]],'#c98758',3);rr(c,xx-4,y+48,24,5,2,'#8c4f63')}rr(c,x+w*.4,y+h-56,w*.25,56,6,'#82455b');}
function plant(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);el(c,3,26,33,8,'#734056');poly(c,[[-29,0],[29,0],[20,37],[-20,37]],'#9e4d50');rr(c,-31,-4,62,9,4,'#e39768');for(let i=0;i<7;i++)leaf(c,(i-3)*8,-4-Math.sin(i/6*P)*25,(i-3)*.28,.55,i%3);c.restore()}
function jar(c,x,y,w,h,fill='#783b64'){rr(c,x+3,y+4,w,h,9,'#62394f');rr(c,x,y,w,h,9,'#b76b70');rr(c,x+3,y+7,w-6,h-10,6,fill);rr(c,x+5,y+10,5,h-23,3,'#dd9e9a');rr(c,x-2,y-4,w+4,12,5,'#e4ad73');rr(c,x+4,y+17,w-8,h*.38,4,'#f4d9a6');}
function cauldron(c,x,y,f=.45){c.save();c.translate(x,y);el(c,2,32,47,11,'#673c52');line(c,[[-35,0],[-48,0],[-44,17],[-34,18]],'#75403f',7);line(c,[[35,0],[48,0],[44,17],[34,18]],'#75403f',7);c.beginPath();c.moveTo(-40,-5);c.quadraticCurveTo(-37,29,-21,33);c.quadraticCurveTo(0,40,21,33);c.quadraticCurveTo(37,29,40,-5);c.fillStyle='#d58a50';c.fill();el(c,0,-5,42,13,'#974b47');el(c,0,-5,35,8,f>.65?'#763259':'#ad5873');el(c,-12,-7,17,3,'#e9ad97');line(c,[[-32,12],[-26,26],[-12,30]],'#f3bc80',5);c.restore()}
function basket(c,x,y,tilt=0,fill=0){c.save();c.translate(x,y);c.rotate(tilt);el(c,0,26,54,10,'#78434e');c.beginPath();c.moveTo(-54,-7);c.quadraticCurveTo(-46,33,-29,39);c.quadraticCurveTo(0,49,29,39);c.quadraticCurveTo(46,33,54,-7);c.closePath();c.fillStyle=C.basket;c.fill();c.save();c.clip();for(let n=-50;n<=50;n+=13)line(c,[[n,-6],[n-3,44]],'#e0a45b',5);for(let y=4;y<44;y+=10)line(c,[[-54,y],[54,y]],'#995b3e',5);c.restore();el(c,0,-7,56,14,'#eac183');el(c,0,-7,45,8,'#70433c');if(fill)for(let i=0;i<Math.min(fill,12);i++)grape(c,-35+(i%6)*14,-9+Math.floor(i/6)*7,8,i%4);c.restore()}
function child(c,x,y,phase,t,flip=1,speed=1,fill=0,tilt=0){c.save();c.translate(x,y);c.scale(flip,1);let bob=Math.sin(t*12)*2.1*speed,run=Math.sin(t*14)*8*speed;c.translate(0,bob);el(c,0,57,36,9,'#6c3d54');
 for(const [dx,z] of [[-12,run],[12,-run]]){line(c,[[dx,22],[dx+z*.65,42],[dx+z,54]],'#38566d',12);rr(c,dx+z-11,49,24,10,5,'#364053');rr(c,dx+z-10,56,22,4,2,'#f9e7cc')}
 rr(c,-25,-15,50,52,13,'#d95453');rr(c,-22,-13,43,32,9,'#f27854');rr(c,-21,9,45,7,4,'#ffe2ba');line(c,[[-22,1],[-32,16],[-10,22]],'#e4a36d',12);line(c,[[22,0],[39,15],[51,16]],'#efb57a',12);
 el(c,0,-30,27,29,'#d98c62');el(c,2,-34,25,26,'#f6b978');el(c,-24,-26,6,9,'#e5a36c');el(c,25,-26,6,9,'#e5a36c');poly(c,[[-25,-35],[-24,-52],[-12,-61],[8,-61],[23,-54],[27,-37],[14,-43],[0,-35],[-12,-41],[-24,-28]],'#563951');rr(c,-16,-50,30,7,4,'#795061');el(c,-8,-32,7,6,C.cream);el(c,11,-32,7,6,C.cream);el(c,-6,-32,3.5,4.3,C.ink);el(c,9,-32,3.5,4.3,C.ink);el(c,2,-24,5,3,'#d28a61');curve(c,[-9,-16,-4,-8,9,-8,13,-17],'#8c4a4f',3.3);el(c,-16,-22,5,3,'#e68a73');el(c,18,-22,5,3,'#e68a73');
 basket(c,55,23,Math.sin(t*8)*.035*speed+tilt,fill);el(c,10,19,7,5,'#edb47b');el(c,95,18,7,5,'#edb47b');c.restore()}
function sling(c,x,y,t,fruit=3,pull=null){c.save();c.translate(x,y);el(c,0,23,34,9,'#5e3b51');line(c,[[0,26],[0,-5],[-28,-38]],'#673c41',18);line(c,[[0,-5],[28,-38]],'#673c41',18);line(c,[[0,23],[0,-5],[-28,-38]],'#e0a56b',10);line(c,[[0,-5],[28,-38]],'#e0a56b',10);const dx=typeof pull==='number'?0:pull?.x||0,dy=typeof pull==='number'?pull:pull?.y||0,px=dx,py=-8+dy;line(c,[[-28,-38],[-26,-30],[px,py],[26,-30],[28,-38]],'#542e4c',8);line(c,[[-26,-33],[px,py-1],[26,-33]],'#f0ac77',3);if(fruit!=null)grape(c,px,py,14,fruit);c.restore()}
function bunch(c,x,y,balls,rot=0){c.save();c.translate(x,y);c.rotate(rot);curve(c,[0,-52,-5,-38,9,-27,0,-5],'#774639',7);leaf(c,-5,-45,-.7,.53,1);for(const b of balls)line(c,[[0,-35],[b.x*.5,b.y-15],[b.x,b.y]],'#8a5a49',4);for(const b of balls)grape(c,b.x,b.y,b.r||18,b.k||0,b.rot||0);c.restore()}
const bigBunch=[{x:-36,y:-34,k:0},{x:2,y:-35,k:0},{x:39,y:-34,k:0},{x:-54,y:0,k:0},{x:-16,y:0,k:0},{x:22,y:0,k:0},{x:60,y:0,k:0},{x:-36,y:34,k:0},{x:2,y:34,k:0},{x:40,y:34,k:0},{x:-17,y:67,k:0},{x:21,y:67,k:0},{x:2,y:99,k:0}];
const foliage=Array.from({length:28},(_,i)=>({x:(i*67%420)-15,y:8+i*29%100,a:(i%7-3)*.35,s:.82+(i%5)*.10,k:i%4}));
// The landscape wings extend the same courtyard, using the original game's
// palette and objects; the interactive arbor remains in its exact 390×760 coordinates.
function wideBackground(c,t,extent){
 if(!extent)return;
 const L=extent.left,R=extent.right;
 for(const [y,h,col] of [[0,130,'#3d3375'],[130,142,'#5f4684'],[272,95,'#8c5881'],[367,96,'#d08979'],[463,36,'#825477'],[499,31,'#e4a47e'],[530,133,'#b77972'],[663,97,'#83526a']])rr(c,L,y,R-L,h,0,col);
 for(let i=Math.floor(L/150)-1;i<=Math.ceil(R/150);i++){
   let x=i*150;poly(c,[[x-18,280],[x+52,204+(i%3)*15],[x+134,280],[x+150,480],[x-18,480]],'#674775');
   poly(c,[[x-15,315],[x+66,259+(i%2)*14],[x+145,315],[x+150,480],[x-15,480]],'#825477');
 }
 // The side buildings end behind the arbor posts and never compete with the grapes.
 for(let i=Math.floor(L/132)-1;i<=Math.ceil(R/132);i++){
   const x=i*132;if(x+132>0&&x<390)continue;
   house(c,x+6,365+(Math.abs(i)%3)*18,118,160-(Math.abs(i)%3)*18,['#bd6974','#e6a06e','#c97871'][Math.abs(i)%3],['#a2475c','#b84d58','#a64558'][Math.abs(i)%3]);
 }
 for(let row=0;row<4;row++)for(let i=Math.floor(L/56)-1;i<=Math.ceil(R/56);i++){const x=i*56+(row%2)*28;rr(c,x+2,530+row*34,52,30,5,(i+row)%3?'#bc8176':'#cf9680')}
 for(let i=Math.floor(L/55)-1;i<=Math.ceil(R/55);i++)rr(c,i*55,675,50,70,7,'#9a6171');
 rr(c,L,47,R-L,26,6,C.beam);rr(c,L,48,R-L,10,4,'#a96b55');
 for(let i=Math.floor(L/97)-1;i<=Math.ceil(R/97);i++)line(c,[[i*97,0],[i*97+43,49]],'#654050',16);
 // Larger leaves trail from the side beams; quiet silhouettes above controls.
 for(let i=Math.floor(L/84)-1;i<=Math.ceil(R/84);i++){let x=i*84;if(x>-38&&x<428)continue;curve(c,[x-43,55,x-25,74,x+18,50,x+40,68],'#694049',6);leaf(c,x,18+Math.sin(t*.9+i)*2,.3,.92,Math.abs(i)%4);leaf(c,x+38,78+Math.sin(t+i)*1.8,-.7,.74,(Math.abs(i)+1)%4)}
 // Side courtyard furnishings, not artificial blank bars.
 for(const [x,flip] of [[L+(0-L)*.48,-1],[390+(R-390)*.5,1]]){
  plant(c,x-45*flip,527,.9);
  rr(c,x-82,631,164,14,5,'#815047');rr(c,x-80,627,160,8,4,'#cb8a66');
  for(const d of [-65,65])rr(c,x+d,643,15,70,4,'#614355');
  if(flip<0){jar(c,x-48,583,31,46);jar(c,x-7,575,35,54);jar(c,x+35,585,29,44)}
  else{basket(c,x-26,604,-.07,10);basket(c,x+35,582,.05,5)}
 }
}
function background(c,t,extent){if(extent)wideBackground(c,t,extent);rr(c,0,0,W,H,0,C.sky);rr(c,0,0,W,130,0,'#3d3375');rr(c,0,130,W,142,0,'#5f4684');rr(c,0,272,W,95,0,'#8c5881');rr(c,0,367,W,96,0,'#d08979');el(c,305,219,51,51,'#ffc693');el(c,305,219,39,39,'#fff1bd');
 poly(c,[[0,278],[65,220],[140,275],[213,198],[282,260],[390,217],[390,480],[0,480]],'#674775');poly(c,[[0,314],[88,252],[175,319],[277,267],[390,304],[390,485],[0,485]],'#825477');
 house(c,-13,377,132,147,'#bd6974','#a2475c');house(c,120,408,117,117,'#e6a06e','#b84d58');house(c,248,354,146,171,'#c97871','#a64558');
 // Courtyard arch, warm windows and foreground terraces fill central area but are low contrast relative to fruit.
 rr(c,0,499,W,31,3,'#e4a47e');rr(c,0,525,W,138,0,'#b77972');for(let r=0;r<4;r++)for(let i=-1;i<9;i++){let x=i*56+(r%2)*28;rr(c,x+2,530+r*34,52,30,5,(i+r)%3?'#bc8176':'#cf9680')}
 rr(c,0,663,W,97,0,'#83526a');for(let i=0;i<8;i++)rr(c,i*55,675,50,70,7,'#9a6171');
 for(const x of [14,376]){rr(c,x-9,51,19,594,7,C.beam);rr(c,x-9,51,10,594,4,'#a76452');el(c,x,646,20,7,'#6b3f59')}
 rr(c,0,47,W,26,6,C.beam);rr(c,0,48,W,10,4,'#a96b55');for(let i=0;i<5;i++)line(c,[[i*97,0],[i*97+43,49]],'#654050',16);
 plant(c,45,525,.63);plant(c,345,527,.67);rr(c,8,650,374,17,5,'#815047');rr(c,12,649,366,8,4,'#cb8a66');rr(c,24,667,14,62,4,'#614355');rr(c,350,667,14,62,4,'#614355');jar(c,25,679,25,39);jar(c,55,672,29,47);jar(c,88,686,24,34);cauldron(c,337,689,.55);
}
function canopy(c,t,shift=0){curve(c,[-20,65+shift,55,85+shift,111,38+shift,195,68+shift],'#694049',9);curve(c,[168,65+shift,245,40+shift,278,83+shift,410,62+shift],'#694049',8);for(const v of foliage)leaf(c,v.x,v.y+shift+Math.sin(t*.9+v.x)*1.4,v.a,v.s,v.k)}
function perch(c,mascot,x,y,sz=112){if(!mascot?.complete||!mascot.naturalWidth)return;const ww=sz*mascot.naturalWidth/mascot.naturalHeight;el(c,x,y+5,30,8,'#5c3b58');c.drawImage(mascot,x-ww/2,y-sz,ww,sz)}
function draw(c,state={}){const t=state.t||0,q=Math.max(0,Math.min(1,state.phase??.65));c.clearRect(0,0,W,H);background(c,t,state.extent);canopy(c,t);const layout=[[1,1,3,3,2,2,0,0,0],[1,1,3,3,2,2,0,0],[1,3,3,2,2,0,0,0,1],[1,1,3,2,null,0,null,1],[null,1,2,null,null,null,null,null,null]];for(let r=0;r<layout.length;r++)for(let j=0;j<layout[r].length;j++){const k=layout[r][j];if(k==null||(state.menuHero&&r<3&&j>=2&&j<=6))continue;grape(c,43+j*38+(r%2)*19,128+r*33,18,k)}
 // Bend the branch right at the bird, then separate the cut stem and visible intact cluster.
 curve(c,[320,66,315,91,305,134,329,166],'#70434a',10);if(!state.menuHero)perch(c,state.mascot,328,167,111);grape(c,319,172,19,0);line(c,[[211,180],[207,218],[217,243]],'#8b554b',7);line(c,[[208,242],[218,246]],'#f9e3b8',4);
 const bx=227-8*q,by=294+Math.pow(q,1.4)*180;line(c,[[211,188],[214,217],[207,244]],'#865344',7);line(c,[[205,243],[216,250]],'#f9e3b8',4);line(c,[[201,254],[190,264]],'#f9d099',4);line(c,[[220,253],[232,263]],'#f9d099',4);if(q<.96)bunch(c,bx,by,bigBunch,-.25+q*.4);for(let i=0;i<8;i++){let a=i*T/8;el(c,bx+Math.cos(a)*(29+q*31),by-21+Math.sin(a)*32,4,3,colors[0].light)}
 const men=!!state.menuHero;child(c,men?132:164,men?483:568,q,t,1,men?.25:1,q>=.96?8:0);if(men)perch(c,state.mascot,323,537,144);sling(c,195,704,t,3,{x:-6,y:10})
}
function drawGame(c,s,opt={}){const t=s.time||0,M=root.SalkimMotor; c.clearRect(0,0,W,H);background(c,t,opt.extent);canopy(c,t,s.offset*.25);for(const v of s.board.filter(v=>v.r===0)){const p=M.pos(v.r,v.c,s.offset);curve(c,[p.x,62,p.x-15,90,p.x+13,p.y-28,p.x,p.y-12],'#75454b',5)}
 // Actual bounce surfaces align with the child-facing walls. No decorative board chrome.
 rr(c,M.LEFT-M.R-5,105,6,430,3,'#71445d');rr(c,M.RIGHT+M.R,105,6,430,3,'#71445d');
 for(const v of s.board){const p=M.pos(v.r,v.c,s.offset);grape(c,p.x,p.y,M.R,v.k)}
 const bm=s.birdMotion, flying=!!(bm&&root.Kuzgo&&t-bm.at<.72);
 if(s.bird){const p=M.pos(s.bird.r,s.bird.c,s.offset),low=Math.max(...s.board.map(v=>M.pos(v.r,v.c,s.offset).y)),x=p.x>195?318:72,y=Math.min(500,Math.max(316,low+112));curve(c,[p.x,p.y-7,p.x+(x-p.x)*.4,p.y+12,x,y-30,x,y-10],'#75454b',6);if(!flying)perch(c,opt.mascot,x,y,Math.min(127,Math.max(102,y-low+16)));c.save();c.strokeStyle='#fff3cf';c.lineWidth=3.3;c.beginPath();c.arc(p.x,p.y,22,0,T);c.stroke();c.restore();for(let i=0;i<3;i++)el(c,p.x-11+i*11,p.y+26,4,4,i<s.bird.shots?'#fff2cc':'#68435d');}
 if(flying){const f=Math.max(0,Math.min(1,(t-bm.at)/.72)),dest=s.bird?{x:bm.to.x>195?318:72,y:Math.min(500,Math.max(316,Math.max(...s.board.map(v=>M.pos(v.r,v.c,s.offset).y))+112))-53}:bm.to,x=bm.from.x+(dest.x-bm.from.x)*f,y=bm.from.y+(dest.y-bm.from.y)*f-35*Math.sin(f*P);root.Kuzgo.ciz(c,x,y,99,t,{yon:dest.x>bm.from.x?1:-1,egim:bm.kind==='eat'?-.2:0})}

 if(opt.preview){for(const p of opt.preview.points.filter((p,i)=>p.bounces<=2&&i%6===0))el(c,p.x,p.y,3.7,3.7,C.cream);if(opt.preview.snap){const q=opt.preview.snap;c.strokeStyle=C.cream;c.lineWidth=3;c.beginPath();c.arc(q.x,q.y,17,0,T);c.stroke()}}
 for(const p of s.particles){const q=Math.min(1,p.age/.45);c.save();c.globalAlpha=1-q;for(let i=0;i<7;i++){const a=i*T/7;el(c,p.x+Math.cos(a)*q*30,p.y+Math.sin(a)*q*30,4*(1-q)+1,3,colors[p.k].light)}c.restore()}
 for(const d of s.drops){if(d.age<.78){c.save();c.globalAlpha=.85;el(c,d.x,601,Math.min(48,22+d.n*3),10,'#fff2c8');for(const dx of [-27,27]){line(c,[[d.x+dx,570],[d.x+dx,584],[d.x+dx-6,579]],'#fff2c8',3)}c.restore()}const n=d.age<.32?Math.sin(d.age/.32*P)*6:0; if(d.age<.32){line(c,[[d.x-8,d.y-28],[d.x-1,d.y-51]],C.cream,4);line(c,[[d.x+10,d.y-26],[d.x+17,d.y-42]],C.cream,4)}bunch(c,d.x+n,d.y,d.balls,d.rot)}
 const flip=s.basket<155?-1:1,cx=s.basket-flip*55,ip=s.impact,age=ip?t-ip.at:99,pulse=age<.32?Math.sin(age/.32*P):0;child(c,cx,584+(ip?.caught?pulse*5:0),0,t,flip,Math.min(1,Math.abs(s.basket-s.basketTarget)/12),s.caught,ip?.caught?pulse*.12:0);if(ip&&age<.46){let f=age/.46;for(let i=0;i<Math.min(11,ip.n+3);i++){const a=i*P/10;el(c,ip.x+Math.cos(a)*(20+f*46),600-Math.sin(a)*(14+f*42),4*(1-f)+1,3,colors[ip.k].light)}}if(s.fallen>0)cauldron(c,337,689,Math.min(1,.45+s.fallen/35));
 if(s.caught>0&&t-s.lastCatch<.5){for(let i=0;i<9;i++){let a=i*P/8;el(c,s.basket+Math.cos(a)*49,600-Math.sin(a)*(30+(t-s.lastCatch)*12),4,3,'#fff2cf')}}
 sling(c,195,702,t,s.phase==='ready'?s.current:null,opt.pull||opt.draw||0);if(s.phase==='ready'){el(c,255,709,22,22,'#5f3e57');grape(c,255,709,14,s.next)}if(s.shot){let p=s.shot.points[s.shot.i];if(p)grape(c,p.x,p.y,M.R-1,s.shot.k)}
}
function menuWorld(c,t,mascot,jars=0,extent=null){draw(c,{t,extent,phase:.43+Math.sin(t*.85)*.025,mascot,menuHero:true});for(let i=0;i<Math.min(7,jars);i++)jar(c,22+i*17,611-(i%2)*8,15,31+(i%2)*8)}
function resultWorld(c,t,mascot,stats={},extent=null){background(c,t,extent);canopy(c,t);rr(c,28,441,334,27,8,'#6f414f');rr(c,28,435,334,12,6,'#ce996b');c.save();c.translate(168,326);const a=stats.bestBunch?.length?stats.bestBunch:bigBunch.slice(0,6);const bunchExtent=Math.max(42,...a.map(v=>Math.max(Math.abs(v.x),Math.abs(v.y))));c.scale(Math.min(1.48,82/bunchExtent),Math.min(1.48,82/bunchExtent));bunch(c,0,0,a,Math.sin(t*.8)*.06);c.restore();basket(c,79,411,-.08,stats.caught||0);perch(c,mascot,309,434,151);for(let i=0;i<3;i++)jar(c,134+i*39,388-(i%2)*12,35,54+(i%2)*12,stats.win?'#76365e':'#a56868');}
function coverWorld(c,t,mascot,w=1200,h=630){c.clearRect(0,0,w,h);c.save();const scale=w/390;c.scale(scale,scale);c.translate(0,-118);draw(c,{t,phase:.52,mascot,menuHero:true});c.restore()}
root.SalkimScene={W,H,colors,draw,drawGame,menuWorld,resultWorld,coverWorld,grape,bunch,child,basket,sling,background};})(globalThis);
