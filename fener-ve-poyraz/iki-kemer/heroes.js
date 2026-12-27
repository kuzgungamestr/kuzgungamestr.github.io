const R=(c,x,y,w,h,fill,r=0)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();};
const E=(c,x,y,rx,ry,fill)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
const poly=(c,a,fill)=>{c.fillStyle=fill;c.beginPath();c.moveTo(...a[0]);a.slice(1).forEach(p=>c.lineTo(...p));c.closePath();c.fill();};
const line=(c,x,y,x2,y2,color,w=2)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();};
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
