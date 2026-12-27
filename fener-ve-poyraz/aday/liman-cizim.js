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
const col=p.type==='sail'?'#c47a56':p.type==='light'?'#f3b75a':'#85aeb0',sh=p.type==='sail'?'#704447':p.type==='light'?'#c27f46':'#3e6274';
R(c,p.x,p.y,p.w,(p.h||22)+5,sh,5);R(c,p.x,p.y,p.w,8,col,4);
for(let x=p.x+27;x<p.x+p.w-10;x+=42)line(c,x,p.y+9,x,p.y+18,'#2e445c',1.7);
if(p.type==='light'&&live){for(let x=p.x+14;x<p.x+p.w;x+=28)E(c,x,p.y+3,2.3,2.3,'#fff1b4')}
if(p.type==='sail'){const mx=p.x+p.w/2;line(c,mx,p.y,mx,p.y-58,'#aa775d',5);poly(c,[[mx,p.y-57],[mx+36,p.y-12],[mx,p.y-12]],'#afdcd9');line(c,mx+8,p.y-43,mx+30,p.y-13,'#6ab8bc',3);R(c,mx-16,p.y-13,55,9,'#d6a379',3)}
}
// Pose is a pure function of real movement/interaction state. No collision coordinates change.
function pose(p,t,opt={}){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),red=!!opt.reduced, speed=clamp(Math.abs(p.vx||0)/225,0,1),air=!p.ground,up=air&&(p.vy||0)<-45;
 const walk=p.ground&&!red?speed:0,phase=red?0:(p.x||0)*(p.role===0?.112:.085),cycle= Math.sin(phase),lift=Math.cos(phase);
 const breeze=p.role===1?clamp((p.windWait||0)/.36,0,1):0,blow=breeze>0?Math.sin(Math.PI*Math.pow(breeze,.62))*.75+.25*breeze:0;
 const light=clamp(opt.light||0,0,1),cheer=opt.celebrate&&!red?(.5+.5*Math.sin(t*4+p.role)):0;
 const breath=red?0:Math.sin(t*(p.role===0?2.3:4.1)+p.role*1.8)*(p.role===0?1.3:2.9), blink=red?1:((t+p.role*1.35)%4.6<.13?.13:1);
 const body=red?0:-Math.abs(lift)*2.8*walk+breath*(1-walk),lean=red?0:.17*walk+.20*blow+(air?.09:0);
 const footA=air?(up?11:-10):cycle*14*walk,footB=air?(up?-10:11):-cycle*14*walk;
 return {walk,air,up,blow,light,cheer,body,lean,blink,footA,footB,raiseA:air?(up?9:4):Math.max(0,lift)*7*walk,raiseB:air?(up?5:10):Math.max(0,-lift)*7*walk,
  armA:air?-15:-cycle*10*walk,armB:air?12:cycle*10*walk,scarf:red?0:Math.sin(t*15+p.role)*3*(.3+walk+blow),stretch:red?0:(p.squash||0)};
}
// These are two different creatures, not recolours: a brass lantern and a living northerly gust.
function curve(c,x,y,cx,cy,dx,dy,ex,ey,col,width=3){
 c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.bezierCurveTo(cx,cy,dx,dy,ex,ey);c.stroke();
}
function lantern(c,a,t,opt){
 const f=a.walk,light=a.light,tilt=opt.reduced?0:Math.sin(t*7)*.045*f;
 const foot=(x,step,raise,dark)=>{let xx=x+step*.88,yy=-4-raise;
  line(c,x,-18,x+step*.4,-11-raise*.35,dark?'#6f4146':'#9c513f',8);
  line(c,x+step*.4,-11-raise*.35,xx,yy,'#87483f',7);
  R(c,xx-7,yy-3,17,7,'#643f43',3);R(c,xx-7,yy-3,17,3,'#cb8b55',2);
 };
 foot(-10,a.footA,a.raiseA,true);foot(10,a.footB,a.raiseB,false);
 c.save();c.translate(0,-25+a.body);c.rotate(a.lean*.64+tilt);c.scale(1+a.stretch,1-a.stretch);c.translate(0,25);
 // Carrying loop tilts and rattles; glass is a face, not a human in a hat.
 c.save();c.translate(0,-62);c.rotate(-light*.20+tilt*2.5);c.strokeStyle='#925339';c.lineWidth=6;c.beginPath();c.arc(0,-4,14,Math.PI,0);c.lineTo(14,2);c.stroke();c.strokeStyle='#e5aa63';c.lineWidth=2;c.beginPath();c.arc(0,-4,14,Math.PI,0);c.stroke();c.restore();
 const farx=-24+a.armA*.65,fary=-30+(a.air?-11:0)-a.cheer*12;
 line(c,-17,-42,-21,-35,'#a95541',8);line(c,-21,-35,farx,fary,'#c57b45',7);E(c,farx,fary,5,4.8,'#f6cc85');
 R(c,-22,-61,44,46,'#733d3d',8);R(c,-17,-56,34,35,'#d98a4f',5);
 R(c,-13,-54,26,31,'#ffca68',6);R(c,-10,-51,20,25,'#fff0ad',6);
 // A little dancing flame is visible behind the glass; brightness follows actual light charge.
 const flame=opt.reduced?0:Math.sin(t*9)*2,flameH=5+light*7;
 c.fillStyle='#f2ad4a';c.beginPath();c.moveTo(-7,-28);c.quadraticCurveTo(-11,-33,-2+flame,-35-flameH);c.quadraticCurveTo(3+flame,-31,8,-32);c.quadraticCurveTo(10,-27,0,-26);c.fill();
 R(c,-21,-63,42,8,'#ad5c3c',3);R(c,-16,-64,33,3,'#f1be7a',2);R(c,-23,-21,46,8,'#a75e43',4);R(c,-19,-23,38,3,'#e7a45d',2);
 R(c,-19,-54,4,30,'#713e39',2);R(c,15,-54,4,30,'#713e39',2);
 const blink=Math.max(.6,4*a.blink);E(c,-4,-44,3.3,blink,'#33263b');E(c,7,-44,3.3,blink,'#33263b');if(a.blink>.6){E(c,-5,-45,1,1,'#fff7d0');E(c,6,-45,1,1,'#fff7d0')}
 line(c,-6,-49,-2,-50,'#9d5439',1.5);line(c,5,-50,9,-49,'#9d5439',1.5);
 if(a.air&& !a.up){E(c,2,-35,3.5,3.5,'#78423c')}else if(a.cheer>.12){E(c,2,-35,5,3.8,'#78423c');E(c,2,-33,2.6,1.2,'#ef8b71')}else curve(c,-2,-36,0,-34,3,-34,6,-36,'#78423c',2);
 const hx=22+a.armB*.65+light*9,hy=-31-light*12-(a.air?9:0)-a.cheer*18;
 line(c,17,-40,hx-3,hy+4,'#c57b45',8);E(c,hx,hy,5.6,5,'#f6cc85');
 c.restore();
}
function gust(c,a,t,opt){
 const b=a.blow,fl=opt.reduced?0:Math.sin(t*9)*3.0,tail=a.scarf, rise=a.air?0:4+Math.abs(a.body)*1.6;
 c.save();c.translate(0,-rise+a.body);c.rotate(a.lean*.8);c.scale(1+a.stretch,1-a.stretch);
 // Tapered swirl-shaped body, with a separate trailing curl and waving head crest.
 c.fillStyle='#305e89';c.beginPath();c.moveTo(-14,-56);c.bezierCurveTo(-34,-45,-27,-21,-9,-13);c.bezierCurveTo(4,-6,14,-12,8,-4);c.bezierCurveTo(20,-7,24,-17,16,-24);c.bezierCurveTo(33,-30,34,-49,21,-59);c.bezierCurveTo(16,-78,-3,-80,-14,-56);c.fill();
 c.fillStyle='#68c9d3';c.beginPath();c.moveTo(-11,-55);c.bezierCurveTo(-28,-47,-22,-27,-6,-20);c.bezierCurveTo(9,-15,15,-19,10,-11);c.bezierCurveTo(22,-14,18,-27,10,-26);c.bezierCurveTo(29,-29,28,-44,19,-56);c.bezierCurveTo(14,-69,-5,-70,-11,-55);c.fill();
 c.fillStyle='#b7eee9';c.beginPath();c.moveTo(-17,-50);c.bezierCurveTo(-29,-56,-23,-70,-10,-71);c.bezierCurveTo(-6,-80+fl,7,-83+fl,17,-71);c.bezierCurveTo(28,-76+fl,36,-65+fl,25,-60);c.bezierCurveTo(33,-47,20,-36,5,-37);c.bezierCurveTo(-12,-37,-21,-41,-17,-50);c.fill();
 // Side wisps move independently; read as wind even in silhouette.
 const ar=-25-a.walk*4-b*8, ay=-35+a.armA*.4+tail;
 curve(c,-13,-43,-22,-42,ar-10,ay-7,ar,ay,'#ade5e1',6);
 curve(c,ar,ay,ar-6,ay+6,ar-12,ay+2,ar-10,ay-2,'#67b9cc',3);
 const bx=23+b*8+a.armB*.55,by=-38-b*10-a.cheer*17;
 curve(c,17,-45,23,-47,bx-4,by+5,bx,by,'#b7eee9',7);E(c,bx,by,4.3,4.0,'#ddf6eb');
 // White eye shapes against a deep blue pupil; blush and mouth visibly puff on blow.
 E(c,-3,-59,6,7,'#f2fff0');E(c,11,-59,6,7,'#f2fff0');
 if(a.blink>.3){E(c,-1,-59,3.1,4.5*a.blink,'#18354b');E(c,13,-59,3.1,4.5*a.blink,'#18354b');E(c,0,-60,1,1,'#fff')}else{line(c,-7,-59,2,-59,'#295472',2);line(c,7,-59,16,-59,'#295472',2)}
 if(b>.12){E(c,20,-50,6,4.5,'#85d1d6');E(c,18,-49,3.5,3.8,'#235472')}
 else if(a.cheer>.18){c.fillStyle='#235472';c.beginPath();c.moveTo(3,-51);c.quadraticCurveTo(9,-48,16,-51);c.quadraticCurveTo(14,-40,9,-42);c.quadraticCurveTo(4,-42,3,-51);c.fill();E(c,9,-44,3,1.5,'#abe7e5')}
 else curve(c,4,-48,6,-45,10,-45,14,-48,'#235472',2.4);
 // The lower spirals travel around the body, never affect position or collisions.
 const p=opt.reduced?0:Math.sin(t*7+a.walk*3)*4;
 curve(c,-13,-31,-2,-25,13,-33,16,-35,'#d3f5ec',3.5);
 curve(c,-12,-23,-6+p,-18,7,-22,10,-24,'#b4efea',2.8);
 curve(c,-4,-13,13,-10,16,-17,8,-18,'#7ed4da',2.5);
 c.restore();
}
function person(c,p,t,active,opt={}){
 const x=p.x,y=p.y,flip=p.face<0?-1:1,sc=p.scale||1,a=pose(p,t,opt),f=p.role===0;
 c.save();c.translate(x,y);c.scale(flip*sc,sc);
 E(c,0,2,f?25:17,f?4.5:3.5,'#1a2645');
 if(!opt.reduced&&p.ground&&a.stretch>.035){const power=Math.min(1,a.stretch/.18);c.globalAlpha=power*.7;for(let i=0;i<4;i++){const k=(i%2?1:-1)*(18+(1-power)*17+Math.floor(i/2)*9);E(c,k,-3-(1-power)*5,3+power*2,2,'#b9c9bb')}c.globalAlpha=1;}
 if(f)lantern(c,a,t,opt);else gust(c,a,t,opt);
 c.restore();if(active){line(c,x-19,y-91,x+19,y-91,'#fff3c4',3);poly(c,[[x-5,y-86],[x+5,y-86],[x,y-79]],'#fff3c4')}
}
function bird(c,b,t){if(!b)return;let y=b.y+(b.flight?Math.sin(t*9)*5:Math.sin(t*3)*2);if(root.Kuzgo?.ciz){root.Kuzgo.ciz(c,b.x,y,b.scale||70,t,{yon:b.face||1});}else if(root.FenerBird?.complete&&root.FenerBird.naturalWidth)c.drawImage(root.FenerBird,b.x-27,y-48,56,66);
if(b.key){jewel(c,b.x+21,y+19,false,0);line(c,b.x+21,y+21,b.x+37,y+21,'#ffd23f',4)}
}
function drawDoor(c,d,open,ready){arch(c,d.x-33,d.y-99,66,103,open?'#ffda77':'#102a42','#a67c69');if(!open){for(let i=-24;i<=24;i+=12)line(c,d.x+i,d.y-78,d.x+i,d.y,'#596c7c',4);R(c,d.x-29,d.y-50,58,10,'#ba9b77',3);E(c,d.x,d.y-45,7,7,ready?'#ffdc75':'#914e65');}else{poly(c,[[d.x-14,d.y-78],[d.x+14,d.y-78],[d.x+48,d.y+5],[d.x-48,d.y+5]],'#fff1b6');}}
function flower(c,x,y){line(c,x,y,x-2,y-15,'#769991',2);E(c,x-2,y-17,5,5,'#a2a4b0')}
// Five authored places, each with its own architecture and silhouettes. Static art is rasterized once
// per room theme (bounded cache); foreground art remains on the real game canvas.
const LAND=[
 {base:'#142b45',sky:'#15223f',far:'#20364e',mid:'#29485c',stone:'#506a77',shade:'#344d63',accent:'#8b9688',water:'#1e566e',ripple:'#3b8190'},
 {base:'#1b2e48',sky:'#242947',far:'#2e3b55',mid:'#344b60',stone:'#70645f',shade:'#464654',accent:'#a18e74',water:'#285a72',ripple:'#4f7d8d'},
 {base:'#143842',sky:'#142d3b',far:'#20494d',mid:'#2d595b',stone:'#527573',shade:'#345553',accent:'#7c9983',water:'#225b61',ripple:'#4a8f87'},
 {base:'#202b49',sky:'#27263e',far:'#323952',mid:'#3d485c',stone:'#606773',shade:'#44475c',accent:'#98857a',water:'#264e6e',ripple:'#4e7c8e'},
 {base:'#263552',sky:'#23274a',far:'#3b4c68',mid:'#48566d',stone:'#737983',shade:'#4b586e',accent:'#9b9587',water:'#315d76',ripple:'#7295a6'}
];
const backdropCache=new Map();
const reef=(c,x,y,w,h,col,shade)=>{poly(c,[[x,y+h],[x+w*.06,y+h*.36],[x+w*.28,y+h*.10],[x+w*.43,y],[x+w*.69,y+h*.27],[x+w*.86,y+h*.19],[x+w,y+h]],col);poly(c,[[x+w*.43,y],[x+w*.69,y+h*.27],[x+w*.49,y+h*.43],[x+w*.39,y+h]],shade)};
function masonry(c,x,y,w,h,dark,lit){R(c,x,y,w,h,dark,3);for(let i=0;i<Math.floor(h/38);i++){let yy=y+i*38+8;R(c,x+(i%2)*5+3,yy,w-7-(i%2)*5,22,lit,3)}}
function columns(c,x,y,w,h,p){R(c,x-w/2-8,y-10,w+16,13,p.shade,3);R(c,x-w/2,y,w,h,p.stone,2);R(c,x-w/2+5,y,w*.27,h,p.accent,2);R(c,x+w/2-9,y,9,h,p.shade,2);for(let k=20;k<h-10;k+=72)line(c,x-w/2,y+k,x+w/2,y+k,p.shade,2);R(c,x-w/2-9,y+h-6,w+18,16,p.shade,3);R(c,x-w/2-7,y+h-7,w+14,6,p.stone,2)}
function niches(c,x,y,w,h,p){arch(c,x,y,w,h,p.far,p.shade);arch(c,x+9,y+12,w-18,h-15,p.sky,p.mid);R(c,x-5,y+h-8,w+10,7,p.stone,3);for(let k=14;k<w;k+=25)R(c,x+k,y+h-8,2,7,p.shade,1)}
function blockArch(c,x,y,w,h,p){
 const cx=x+w/2,cy=y+w/2;
 // Open architectural frame: preserve the distant scene through the arch, rather than painting a blank wall.
 c.fillStyle=p.shade;c.beginPath();c.moveTo(x,y+h);c.lineTo(x,cy);c.arc(cx,cy,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.lineTo(x+w-24,y+h);c.lineTo(x+w-24,cy);c.arc(cx,cy,w/2-24,0,Math.PI,true);c.lineTo(x+24,y+h);c.closePath();c.fill();
 c.strokeStyle=p.stone;c.lineWidth=11;c.beginPath();c.moveTo(x+8,y+h);c.lineTo(x+8,cy);c.arc(cx,cy,w/2-8,Math.PI,0);c.lineTo(x+w-8,y+h);c.stroke();

 for(let j=1;j<11;j++){let a=Math.PI+j*Math.PI/12;line(c,cx+Math.cos(a)*(w/2-23),cy+Math.sin(a)*(w/2-23),cx+Math.cos(a)*(w/2-2),cy+Math.sin(a)*(w/2-2),p.shade,3)}
}
function lamp(c,x,y,scale,p){c.save();c.translate(x,y);c.scale(scale,scale);
 line(c,0,-200,0,-22,p.shade,3);for(let k=-176;k<-25;k+=24)R(c,-3,k,6,14,p.stone,3);
 poly(c,[[-18,-18],[18,-18],[22,7],[17,38],[-17,38],[-22,7]],'#705d58');
 R(c,-13,-12,26,41,'#b98957',8);R(c,-9,-8,18,33,'#e2ba79',6);R(c,-5,-6,10,26,'#eed5a0',4);
 R(c,-20,-21,40,8,'#897260',3);R(c,-20,31,40,7,'#897260',4);
 c.restore();}
function fern(c,x,y,s,p){c.save();c.translate(x,y);c.scale(s,s);line(c,0,0,-2,-37,'#527b77',2);for(let k=0;k<5;k++){let yy=-7-k*6,a=17-k*2;E(c,-a*.55,yy-5,a*.44,3.8,p.accent);E(c,a*.55,yy-3,a*.44,3.5,p.stone)}c.restore()}
function wheelArt(c,x,y,r,p){E(c,x,y,r+9,r+9,p.shade);E(c,x,y,r,r,p.stone);E(c,x,y,r-10,r-10,p.far);
 for(let j=0;j<10;j++){const a=j*Math.PI/5;line(c,x+Math.cos(a)*10,y+Math.sin(a)*10,x+Math.cos(a)*(r-5),y+Math.sin(a)*(r-5),p.shade,8);line(c,x+Math.cos(a)*(r-1),y+Math.sin(a)*(r-1),x+Math.cos(a)*(r+10),y+Math.sin(a)*(r+10),p.accent,9)}E(c,x,y,13,13,p.stone);E(c,x,y,5,5,p.shade)}
function landscapeArt(c,k,p,presentation){
 // The far layer goes well above the visible playfield and beneath the current water level.
 R(c,-520,-500,2100,1500,p.base);R(c,-520,-500,2100,560,p.sky);
 if(k===0){
   // Basilica cistern: a receding arcade and massive carved pillars.
   poly(c,[[-500,0],[50,-175],[430,-110],[770,-160],[1560,-10],[1560,470],[-500,470]],p.far);
   for(const [x,w,yy] of [[-180,146,95],[40,156,120],[238,138,36],[460,154,85],[675,156,120],[888,150,50],[1100,154,75]])niches(c,x,yy,w,320,p);
   for(const x of [-50,230,510,790,1070]){R(c,x,302,128,27,p.shade,4);for(let j=0;j<5;j++){let xx=x+15+j*24;poly(c,[[xx,305],[xx+9,315],[xx,325],[xx-9,315]],j%2?p.stone:p.mid)}}
   for(const [x,w,yy] of [[-220,290,-90],[80,290,-76],[404,315,-100],[750,280,-70],[1050,300,-90]])blockArch(c,x,yy,w,560,p);
   for(const x of [-210,77,398,742,1044,1348])columns(c,x,73,37,431,p);
   for(const x of [125,478,822]){R(c,x,355,55,25,p.shade,3);poly(c,[[x+11,355],[x+28,339],[x+45,355]],p.accent)}
   // Broken stone plinths flanking the water, clearly behind the path.
   for(const [x,y,w] of [[-80,455,100],[307,470,86],[690,460,100],[1090,470,68]]){masonry(c,x,y,w,100,p.shade,p.mid);fern(c,x+w/2,y,1.05,p)}
   lamp(c,170,85,.74,p);if(!presentation)lamp(c,565,114,.8,p);lamp(c,920,105,.7,p);
 } else if(k===1){
   // Flooded underground wharf: timber supports, actual boats and a distant loading gallery.
   R(c,-500,108,2100,367,p.far);for(const x of [-190,30,267,550,813,1080,1320]){niches(c,x,45,155,290,p);R(c,x+16,190,123,8,p.shade,2)}
   for(const [x,y,w]of [[-180,20,320],[148,42,270],[471,22,280],[800,38,310],[1124,12,240]]){R(c,x,y,w,20,p.stone,4);R(c,x,y+20,w,18,p.shade,4);line(c,x+8,y+18,x+w-6,y+18,p.accent,2)}
   for(const x of [-90,220,535,835,1150]){R(c,x,-35,27,520,p.shade,4);R(c,x+3,10,7,470,p.stone,3);line(c,x+14,117,x+100,38,p.stone,13);line(c,x+14,117,x-80,35,p.shade,11);R(c,x-8,198,43,12,p.stone,4)}
   for(const [x,y,w]of [[-125,425,170],[350,398,220],[860,433,190]]){
    poly(c,[[x,y],[x+w,y],[x+w-25,y+28],[x+33,y+28]],'#62535e');R(c,x+12,y-8,w-24,8,'#827364',4);
    line(c,x+w*.55,y-5,x+w*.55,y-93,p.stone,4);poly(c,[[x+w*.55,y-90],[x+w*.86,y-16],[x+w*.55,y-16]],'#677f85');
    for(let z=30;z<w-26;z+=28)line(c,x+z,y+6,x+z-3,y+20,p.shade,1.7)
   }
   for(const [x,y]of [[-55,345],[310,328],[735,340],[1195,345]]){R(c,x,y,54,37,p.shade,4);R(c,x+3,y+3,48,6,p.stone,2);line(c,x+5,y+10,x+48,y+30,p.stone,3)}
   lamp(c,110,115,.69,p);if(!presentation)lamp(c,678,88,.7,p);lamp(c,1000,133,.7,p);
 } else if(k===2){
   // A root-grown underground cavern, not masonry recoloured green.
   for(const [x,y,w,h]of [[-220,-50,300,540],[10,70,280,400],[228,-10,400,510],[600,112,315,367],[825,-30,390,530],[1160,30,300,460]])reef(c,x,y,w,h,p.far,p.mid);
   poly(c,[[-520,-500],[1570,-500],[1570,80],[1200,26],[1110,88],[975,38],[885,112],[710,54],[645,102],[480,23],[358,59],[220,14],[125,96],[-10,45],[-120,114],[-520,60]],p.shade);
   for(const [x,y,h] of [[-85,45,105],[140,100,180],[382,75,110],[618,80,175],[895,70,154],[1120,56,185]]){
    poly(c,[[x-34,y],[x+24,y-10],[x+11,y+h*.63],[x+2,y+h], [x-10,y+h*.48]],p.stone);
    poly(c,[[x+5,y],[x+24,y-10],[x+2,y+h]],p.mid);
   }
   for(const [x,y,l]of [[62,67,137],[280,20,160],[690,78,168],[1020,48,200]]){
     curve(c,x,y,x-20,y+45,x+24,y+l*.65,x-18,y+l,p.accent,4);
     for(let j=0;j<5;j++){const yy=y+32+j*22,xx=x+Math.sin(j*1.4)*9;E(c,xx-8,yy,8,4,p.stone);E(c,xx+8,yy+7,7,3.5,p.accent)}
   }
   for(const [x,y,w,h]of [[-70,362,190,120],[246,391,177,100],[558,370,158,140],[831,388,196,110],[1115,360,150,150]]){
    reef(c,x,y,w,h,p.stone,p.shade);
    for(let j=0;j<3;j++){let xx=x+30+j*31,yy=y+74+j%2*11;poly(c,[[xx-8,yy],[xx-3,yy-30-j*6],[xx+8,yy-19],[xx+10,yy]],'#5c9497');poly(c,[[xx-3,yy-30-j*6],[xx+8,yy-19],[xx,yy]],'#93b7aa')}
    fern(c,x+w*.7,y+h*.62,1.2,p)
   }
   lamp(c,180,90,.65,p);if(!presentation)lamp(c,538,117,.64,p);lamp(c,984,105,.64,p);
 } else if(k===3){
   // Old waterworks: enormous silhouette gears and pipework behind playable wheels.
   R(c,-500,0,2100,480,p.far);for(const x of [-200,85,385,670,980,1270]){R(c,x,0,192,420,p.mid,9);R(c,x+18,18,155,345,p.sky,8);for(let y=68;y<360;y+=67)R(c,x+20,y,150,6,p.shade,2)}
   for(const [x,y,r]of [[120,273,84],[303,345,65],[728,241,105],[940,326,64],[1167,198,87]])wheelArt(c,x,y,r,p);
   for(const [x,y,ex,ey]of [[-130,106,385,190],[381,190,572,55],[615,55,1078,131],[1078,131,1350,305]]){
    curve(c,x,y,x+(ex-x)*.42,y,ex-(ex-x)*.34,ey,ex,ey,p.shade,26);curve(c,x,y,x+(ex-x)*.42,y,ex-(ex-x)*.34,ey,ex,ey,p.stone,17);
    curve(c,x,y-4,x+(ex-x)*.42,y-4,ex-(ex-x)*.34,ey-4,ex,ey-4,p.accent,3);E(c,ex,ey,12,13,p.shade);
   }
   for(const x of [-72,230,535,850,1160]){R(c,x,427,70,63,p.shade,6);R(c,x+5,431,60,8,p.stone,3);for(let j=0;j<4;j++)R(c,x+10+j*13,443,6,37,p.mid,2)}
   lamp(c,165,84,.69,p);if(!presentation)lamp(c,570,112,.66,p);lamp(c,1015,95,.65,p);
 } else {
   // An open ruined courtyard above the cistern, moonlight and distant Istanbul-inspired rooftops.
   R(c,-520,-500,2100,725,p.sky);
   if(!presentation)E(c,179,-26,54,54,'#a5a3a1');else E(c,810,-16,53,53,'#a5a3a1');
   for(let j=0;j<26;j++){let x=(j*147.2)%1500-200,y=-175+(j*51)%225;E(c,x,y,1.5,1.5,'#99a0b2')}
   poly(c,[[-520,237],[-180,68],[22,137],[188,65],[386,158],[560,88],[777,172],[996,67],[1240,145],[1580,78],[1580,500],[-520,500]],p.far);
   for(const [x,y,w] of [[-210,235,155],[-25,207,110],[120,235,180],[330,201,90],[456,217,155],[672,205,135],[880,219,125],[1038,202,175],[1270,221,120]]){R(c,x,y,w,170,p.mid,2);poly(c,[[x-8,y],[x+w*.5,y-42],[x+w+8,y]],p.shade);for(let r=0;r<2;r++)for(let j=14;j<w-14;j+=32)R(c,x+j,y+24+r*40,9,13,(j+r)%3?'#586981':'#a0a08d',2)}
   for(const [x,y,w]of [[100,185,102],[640,147,115],[1175,187,100]]){arch(c,x-w/2,y,w,218,p.shade,p.mid);R(c,x-3,y-30,6,35,p.shade,2);E(c,x,y-33,8,8,p.accent)}
   for(const [x,y,w,h]of [[-140,54,210,475],[102,-40,240,545],[480,85,175,420],[820,5,250,505],[1180,67,195,438]]){blockArch(c,x,y,w,h,p); // only ruins framing the view
    columns(c,x+3,y+w*.5,25,h-w*.5,p);
   }
   for(const [x,y]of [[30,414],[370,438],[780,410],[1120,425]]){reef(c,x-23,y,86,89,p.stone,p.shade);fern(c,x+23,y+10,1.5,p)}
   lamp(c,175,106,.72,p);lamp(c,980,128,.68,p);
 }
}
function backdrop(c,cam,worldW,worldH,t,theme=0,presentation=false,wide=false){
 const k=((theme%5)+5)%5,p=LAND[k],key=k+':'+Number(presentation);
 R(c,cam.x-500,cam.y-800,worldW+1000,worldH+1600,p.base);
 let layer=backdropCache.get(key);
 if(!layer&&typeof document!=='undefined'){
  layer=document.createElement('canvas');layer.width=1900;layer.height=1200;
  const q=layer.getContext('2d');q.translate(420,400);landscapeArt(q,k,p,presentation);
  backdropCache.set(key,layer);if(backdropCache.size>3)backdropCache.delete(backdropCache.keys().next().value);
 }
 // The backdrop shifts only slightly as the camera follows the player, giving a separate depth plane.
 const dx=cam.x*.11,dy=cam.y*.07+(wide?136:0);
 if(layer&&wide){
   // Join the painted architecture at a mirrored stone seam, no blank extension.
   c.save();c.beginPath();c.rect(-1000,-1800,1060+1000+dx,3600);c.clip();c.drawImage(layer,-420+dx,-400+dy);c.restore();
   c.save();c.beginPath();c.rect(1060+dx,-1800,2000,3600);c.clip();c.translate(2120+dx,0);c.scale(-1,1);c.drawImage(layer,-420,-400+dy);c.restore();
 }else if(layer)c.drawImage(layer,-420+dx,-400+dy);else{c.save();c.translate(dx,dy);landscapeArt(c,k,p,presentation);c.restore()}
 for(let i=0;i<(wide?27:14);i++){let x=(i*137.4)%(wide?2080:1060),y=(i*73.3)%420+30+(wide?136:0);E(c,x+Math.sin(t*.45+i)*3,y+Math.sin(t*.8+i)*2,1.1,1.1,p.accent)}
 return p;
}

// Pressed floor lever and visible counterweight linkage: geometry reflects actual bridge state.
function relayArt(c,r,s,t){
 const a=s.platforms[r.platform],p=s.platforms[r.source];if(!a||!p)return;
 const color=r.role===0?'#e6b66b':'#9ce1e3',x=r.x,y=r.y,latched=r.latched,w=a.w;
 // Visible cable runs between the plate and the chain pulley; no phantom collisions.
 c.globalAlpha=.82;line(c,x,y-13,x,y-49,'#6f7080',3);line(c,x,y-49,a.x+w*.5,y-49,'#7a858e',3);line(c,a.x+w*.5,y-49,a.x+w*.5,a.y+12,'#7a858e',3);c.globalAlpha=1;
 E(c,a.x+w*.5,y-49,10,10,'#334858');E(c,a.x+w*.5,y-49,5,5,'#c8b790');
 R(c,x-23,y-6,46,9,'#30495c',3);R(c,x-21,y-(r.held?6:15),42,10,r.held||latched?color:'#8b8c91',3);
 if(r.role===0){E(c,x,y-22,7,7,color);E(c,x,y-22,3,3,'#272e48')}else poly(c,[[x,y-30],[x+8,y-22],[x,y-14],[x-8,y-22]],color);
 if(!a.live){
   // Folded gate, attached to the wall, showing exactly where the crossing will unfold.
   let q=Math.max(0,Math.min(1,r.charge/.16)),len=w*(.20+.80*q);
   c.save();c.translate(a.x+w*.5,a.y+4);c.rotate(-Math.PI*.5*(1-q));R(c,-len/2,-8,len,18,'#655b61',4);R(c,-len/2,-8,len,5,color,2);c.restore();
   line(c,a.x,a.y+3,a.x+w,a.y+3,'#9a9090',2);
 }else{R(c,a.x,a.y,a.w,8,latched?'#f4d0a0':color,3);for(let z=a.x+16;z<a.x+w-10;z+=32)E(c,z,a.y+12,3.1,3.1,'#e9c89b')}
 const kx=a.x+w-13,ky=a.y-23;R(c,kx-9,ky-7,18,14,latched?'#d2b272':'#78696c',3);
 c.strokeStyle=latched?'#ffdf9c':'#b5b4b5';c.lineWidth=3;c.beginPath();c.arc(kx,ky-6,6,Math.PI,0);c.stroke();
}
function bonusArt(c,b,t){if(!b||b.got)return;let y=b.y+Math.sin(t*2.9)*2.1;E(c,b.x,y,13,14,'#9b6947');E(c,b.x,y,9,10,'#f4c37d');poly(c,[[b.x,y-7],[b.x+5,y],[b.x,y+7],[b.x-5,y]],'#fff2bc')}
function roleDoor(c,d,open,role){drawDoor(c,d,open,open);const col=role?'#a5e9e7':'#f5ce81';R(c,d.x-13,d.y-112,26,22,'#293d58',5);if(role)poly(c,[[d.x,d.y-111],[d.x+8,d.y-101],[d.x,d.y-91],[d.x-8,d.y-101]],col);else{E(c,d.x,d.y-101,8,8,col);E(c,d.x,d.y-101,3,3,'#293d58')}}
function machinery(c,s,t){
 const gold='#ffd99a',sea='#9ef6ef',ink='#17213e';
 const gem=(x,y,r,col)=>poly(c,[[x,y-r],[x+r*.63,y],[x,y+r],[x-r*.63,y]],col);
 const gear=(x,y,r,angle)=>{
  c.save();c.translate(x,y);c.rotate(angle);
  for(let i=0;i<8;i++){c.rotate(Math.PI/4);R(c,-r*.12,-r*1.12,r*.24,r*.43,'#bd8154',3)}
  E(c,0,0,r,r,'#bd8154');E(c,0,0,r*.81,r*.81,ink);
  for(let i=0;i<6;i++){c.rotate(Math.PI/3);R(c,-4,0,8,r*.87,'#bd8154')}
  E(c,0,0,8,8,gold);c.restore()
 };
 c.save();c.globalAlpha=.55;
 const x=s.width*.52,y=310;
 switch(s.theme){
 case 0:
  for(let i=-1;i<=1;i++){arch(c,x+i*117-54,138+Math.abs(i)*53,108,374,'#15213f','#526784');for(let j=0;j<3;j++)R(c,x+i*117-23+j*20,217+Math.abs(i)*53,9,485,'#356c85',5)}
  break;
 case 1:
  for(let i=-1;i<=1;i++){let u=x+245*i;line(c,u,115,u,590,ink,12);poly(c,[[u+8,150],[u+155,410],[u+8,448]],'#aa6856');poly(c,[[u-8,216],[u-87,405],[u-8,430]],'#dfaa70')}
  break;
 case 2:
  for(let i=-6;i<=6;i++){let u=x+74*i,r=85+60*Math.cos(i*4);gem(u,y,r,'#388f98');poly(c,[[u,y-r],[u+r*.63,y],[u,y+r]],'#6ec4b6')}
  break;
 case 3:gear(x,y,123,t*.18);gear(x+182,y+48,59,-t*.36);gear(x-194,y-40,68,-t*.3);break;
 case 4:E(c,x,232,100,100,'#bbaad7');E(c,x+33,203,87,87,'#302857');for(let i=0;i<32;i++)gem(40+i*39,128+i*83%290,3+i%6,'#e7d2fa')
 }
 c.restore();
 for(const p of s.platforms){
  const u=p.x+p.w/2,v=p.y;
  if(p.optional){c.setLineDash([5,7]);line(c,p.x,v-5,p.x+p.w,v-5,gold,3);c.setLineDash([])}
  if(p.ice)for(let i=0;i<6;i++)line(c,p.x+i*17,v+5,p.x+i*17+8,v-3,sea,4);
  if(p.spray||p.draft)for(let i=0;i<4;i++){let dy=(t*64+i*21)%82;line(c,u-16+i*11,v-dy,u-13+i*11,v-dy-10,sea,3)}
  if(p.draft)poly(c,[[u-14,v-60],[u,v-78],[u+14,v-60]],sea);
  if(p.spray){E(c,u,v-50,11,11,ink);line(c,u-12,v-39,u+12,v-61,'#ff957d',4)}
  if(p.portal){for(let i=0;i<2;i++){c.strokeStyle=i?gold:sea;c.lineWidth=4;c.beginPath();c.ellipse(u,v-37,20+i*7,32+i*6,0,t+i,t+i+5.3);c.stroke()}}
  if(p.lift){line(c,u,v,u,p.top-63,'#d49a64',4);gear(u,p.top-70,23,v/30);R(c,u+24,p.top-28-(v-p.top),30,34,'#936253',5)}
  if(p.shutter){const h=93*(1-s.slide);R(c,u-10,v-106,20,h,ink,3);R(c,u-4,v-106,8,h,gold);gear(u,v-106,16,s.slide*4)}
  if(p.clock){gear(u,v-90,21,s.t*1.57);line(c,u,v-90,u+17*Math.sin(s.t*1.57),v-90-17*Math.cos(s.t*1.57),gold,3)}
  if(p.mirror){line(c,u-16,s.rotated?v-8:v-40,u+16,s.rotated?v-40:v-8,sea,7);if(s.beam){line(c,s.players[0].x,s.players[0].y-36,u,v-24,gold,5);line(c,u,v-24,s.receiver.x,s.receiver.y,gold,4)}}
 }
 if(s.receiver)gem(s.receiver.x,s.receiver.y,17,s.lit?gold:ink);
 if(s.box){const b=s.box;R(c,b.goal-25,b.y-6,50,8,b.set?gold:sea,4);R(c,b.x-19,b.y-39,38,39,'#663f3d',4);R(c,b.x-16,b.y-36,32,32,'#b37851');line(c,b.x-14,b.y-6,b.x+14,b.y-34,gold,5);line(c,b.x-14,b.y-34,b.x+14,b.y-6,gold,5)}
 for(const a of s.players){
  if(s.scarf)for(let i=0;i<5;i++)E(c,a.x-a.face*(13+i*5),a.y-24+Math.sin(t*7+i)*3,5,4,a.role?'#e393ff':'#ff6653');
  if(a.squash>.03)for(const sign of [-1,1])E(c,a.x+sign*(30-a.squash*80),a.y-4,4,2,'#e6d3b4')
 }
}
function view(c,s,t,cam,w,h,opts={}){c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.scale(cam.zoom,cam.zoom);c.translate(-cam.x,-cam.y);const pal=backdrop(c,cam,w/cam.zoom,h/cam.zoom,t,s.theme||0,opts.presentation,!opts.presentation&&!s.legacy);
const WW=s.width||W,HH=s.height||H,water=s.water??552;if(water<HH+20){R(c,-700,water,WW+1400,HH+500-water,pal.water);R(c,-700,water+32,WW+1400,350,pal.mid);R(c,-700,water,WW+1400,4,pal.ripple);c.globalAlpha=.42;
for(const x of (WW>1060?[170,565,920,1200,1650,1960]:[170,565,920]))for(let j=0;j<6;j++){const y=water+10+j*10,w=11+j*6,xx=x+Math.sin(t*1.8+j)*5;R(c,xx-w/2,y,w,2,'#b59b72',1)}
c.globalAlpha=1;for(let i=0;i<(WW>1060?42:24);i++){const x=((i*63+t*9)%(WW+440))-180,yy=water+12+(i%5)*15;line(c,x,yy,x+23+(i%4)*12,yy,pal.ripple,1.5)}}
if(s.v9)machinery(c,s,t);let p0=s.players[0];if(p0&&!p0.dark){const a=p0.face||1;c.globalAlpha=.25;poly(c,[[p0.x+a*20,p0.y-43],[p0.x+a*195,p0.y-145],[p0.x+a*210,p0.y+36]],'#ffd981');c.globalAlpha=1;}
for(const p of s.platforms||[])if(p.clock&&!p.live){line(c,p.x,p.y,p.x+p.w,p.y,'#735975',3)}else if(p.type!=='relay'||p.live)stone(c,p,p.live||p.type!=='light',t);for(const r of s.relays||[])relayArt(c,r,s,t);bonusArt(c,s.bonus,t);
for(const plate of s.plates||[]){R(c,plate.x-18,plate.y-7,36,10,plate.on?'#ffd68b':'#77899e',4);R(c,plate.x-12,plate.y-9,24,5,plate.on?'#fff3bd':'#adbdc6',2);if(plate.role===0)E(c,plate.x,plate.y-16,5,5,plate.on?'#ffe4a2':'#bd5968');else poly(c,[[plate.x,plate.y-22],[plate.x+6,plate.y-16],[plate.x,plate.y-10],[plate.x-6,plate.y-16]],plate.on?'#ffe4a2':'#93e0e6')}
for(const wheel of s.wheels||[]){let d=wheel.angle||0;line(c,wheel.x,wheel.y,wheel.x,wheel.y+32,'#826963',6);E(c,wheel.x,wheel.y,19,19,'#334b66');for(let q=0;q<4;q++){let a=d+q*1.57,bx=wheel.x+Math.cos(a)*24,by=wheel.y+Math.sin(a)*24;line(c,wheel.x,wheel.y,bx,by,'#a4d7d8',5)}E(c,wheel.x,wheel.y,7,7,wheel.on?'#ffd983':'#bac9bb')}
for(const sp of s.spikes||[]){for(let x=sp.x;x<sp.x+sp.w;x+=14)poly(c,[[x,sp.y],[x+7,sp.y-13],[x+14,sp.y]],'#bc6980')}
if(s.keyDrop&&!s.keyDrop.got){jewel(c,s.keyDrop.x,s.keyDrop.y,false,0);line(c,s.keyDrop.x,s.keyDrop.y+5,s.keyDrop.x+15,s.keyDrop.y+5,'#ffd23f',4)}for(const j of s.jewels||[])jewel(c,j.x,j.y+Math.sin(t*3+j.role)*3,j.got,j.role);
if(s.celebrate){for(let i=0;i<9;i++){let a=i*2.4,x=404+Math.cos(a)*(65+i*5),y=260-Math.sin(a)*(45+i*3);poly(c,[[x,y-4],[x+3,y],[x,y+4],[x-3,y]],i%2?'#fff0bb':'#e8b953')}}if(s.doors?.length&&!opts.presentation)s.doors.forEach((d,i)=>roleDoor(c,d,s.open,i));else if(s.gate)drawDoor(c,s.gate,s.open,s.ready);
if(s.open&&s.v9)for(const d of s.doors)for(let i=0;i<6;i++)E(c,d.x-27+i*10,d.y-(t*50+i*22)%100,2,3,"#ffe5aa");if(s.bird)bird(c,s.bird,t);
for(const p of s.players||[]){const light=p.role===0?Math.max(0,...(s.platforms||[]).filter(q=>q.type==='light'&&!q.live).map(q=>(q.charge||0)/.28),s.bird?.stage===0?(s.bird.stun||0)/.25:0):0;person(c,p,t,opts.active===p.role&&opts.active>=0,{reduced:opts.reduced,light,celebrate:s.celebrate});}
for(const z of s.windRings||[]){c.globalAlpha=Math.max(0,1-z.t/.36);for(let i=0;i<3;i++){const x=z.x+z.face*(27+i*28+z.t*155),y=z.y-16+i*12;curve(c,x,y,x+z.face*16,y-12,x+z.face*32,y+12,x+z.face*49,y-3,'#c9f1f0',3.6-i*.5);}c.globalAlpha=1;}
c.restore();}
function render(canvas,state,t=0,opts={}){const c=canvas.getContext('2d'),rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height,dpr=Math.min(2,root.devicePixelRatio||1);if(!w||!h)return;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}c.setTransform(dpr,0,0,dpr,0,0);
const WW=opts.presentation?W:state.width||W,HH=opts.presentation?H:state.height||H;
const landscape=!opts.split&&w/h>1.25,desktop=opts.desktop??(opts.presentation&&landscape),active=opts.active===1?1:0,focus=state.players[active]||{x:WW/2,y:HH/2};
const zoom=opts.zoom??(desktop?Math.min(w/(WW+30),(h-100)/(HH+20)):opts.split?Math.max(.57,Math.min(.86,h/340)):landscape?Math.max(.66,Math.min(.92,h/450)):Math.max(.75,Math.min(1.03,h/760)));
const cw=w/zoom,ch=h/zoom;
const clamp=(v,a,b)=>Math.min(Math.max(a,b),Math.max(a,v));
const x=opts.presentation&&landscape?(opts.cameraX!=null?opts.cameraX-cw*.5:(WW-cw)/2):desktop?(WW-cw)/2:clamp((opts.cameraX??focus.x)-cw*.48,-15,WW-cw+15);
const y=opts.cameraY??(desktop?HH-(h-106)/zoom:clamp((opts.focusY??focus.y)-ch*(opts.split?.65:landscape?.57:.57),-150,HH-ch+145));
view(c,state,t,{x,y,zoom},w,h,opts);}
root.FenerArt={render,view,pose,W,H};})(typeof window!=='undefined'?window:globalThis);
