(function(root){'use strict';
// Original Turkish neighborhood confectionery. Art renderer deliberately independent of game rules / controls.
const W=390,H=760,N=7,C=47,OX=30,OY=272,TAU=Math.PI*2;
const types=[{name:'Lokum',base:'#ef5579',dark:'#b33c60',light:'#ffb9b8',symbol:'#ffebd7'},{name:'Akide',base:'#e9a544',dark:'#b47222',light:'#ffe18a',symbol:'#fff1bc'},{name:'Badem',base:'#f4e4bd',dark:'#a99164',light:'#fff9df',symbol:'#b2a185'},{name:'Cezerye',base:'#dc6939',dark:'#a63e25',light:'#ffad61',symbol:'#f9e6ba'},{name:'Naneli',base:'#35b6a2',dark:'#237d79',light:'#a2ecd0',symbol:'#def8dd'},{name:'Menekşe',base:'#9872e4',dark:'#594579',light:'#c6a6e9',symbol:'#eee0fb'}];
function path(c,a,fill,stroke,l=1){c.beginPath();for(let i=0;i<a.length;i++)i?c.lineTo(...a[i]):c.moveTo(...a[i]);c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=l;c.lineJoin='round';c.stroke()}}
function rr(c,x,y,w,h,r,f,s,l=1){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
function e(c,x,y,rx,ry,f,s,l=1){c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}}
function line(c,p,col,w=1){c.beginPath();p.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.lineJoin='round';c.stroke()}
function candy(c,x,y,t,s=1,angle=0,special=''){const k=types[t%types.length];c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);e(c,1,13,16,6,'#3d252c60');
 if(t===0){rr(c,-17,-16,34,32,7,k.dark,'#6c3442',1.5);rr(c,-16,-16,32,27,7,k.base);rr(c,-12,-13,24,4,2,k.light);[[-7,-4],[5,2],[-3,5],[9,-9]].forEach(([a,b])=>e(c,a,b,1.4,1.4,k.symbol))}
 else if(t===1){path(c,[[-18,-7],[-10,-15],[10,-15],[18,-7],[18,7],[10,15],[-10,15],[-18,7]],k.dark,'#75471d',1.3);path(c,[[-17,-8],[-10,-14],[10,-14],[17,-8],[14,6],[7,10],[-10,10],[-17,4]],k.base);line(c,[[-10,-10],[-2,-10],[4,-5]],k.light,3);line(c,[[-11,4],[2,-7],[14,1]],k.symbol,3)}
 else if(t===2){c.rotate(-.35);e(c,0,0,15,19,k.dark,'#776044',1.2);e(c,-1,-2,14,17,k.base);e(c,-5,-8,6,7,k.light);line(c,[[5,-10],[8,-2],[5,7]],k.symbol,2)}
 else if(t===3){path(c,[[-18,-10],[9,-17],[18,-8],[18,12],[-9,16],[-18,7]],k.dark,'#71331f',1.3);path(c,[[-18,-10],[9,-17],[18,-8],[-8,-1]],k.light);path(c,[[-8,-1],[18,-8],[18,10],[-8,15]],k.base);for(let i=0;i<5;i++)line(c,[[-6+i*4,-7+i%2*3],[-5+i*4,-6+i%2*3]],k.symbol,1.5)}
 else if(t===4){path(c,[[-16,-11],[-10,-7],[-10,7],[-18,12],[-20,-1]],k.dark,'#276f66');path(c,[[16,-11],[10,-7],[10,7],[18,12],[20,-1]],k.dark,'#276f66');e(c,0,0,15,16,k.dark,'#245e60',1.2);e(c,-1,-2,14,13,k.base);line(c,[[-8,-8],[5,-2],[-6,6]],k.symbol,3);e(c,-5,-10,4,2,k.light)}
 else{e(c,0,0,17,17,k.dark,'#57436c',1.2);e(c,-1,-2,15,14,k.base);for(let i=0;i<5;i++){let a=i*TAU/5-.9;e(c,Math.cos(a)*6,Math.sin(a)*6,4,4,k.light)}e(c,0,0,3,3,k.symbol)}
 if(special){c.strokeStyle='#ffedaf';c.lineWidth=2.5;c.beginPath();c.roundRect(-19,-19,38,38,8);c.stroke();if(special==='row'||special==='col'){c.save();if(special==='col')c.rotate(Math.PI/2);line(c,[[-14,1],[14,1]],'#fff3bc',3);path(c,[[10,-5],[17,1],[10,7]],'#fff3bc');path(c,[[-10,-5],[-17,1],[-10,7]],'#fff3bc');c.restore()}else{line(c,[[-12,-12],[12,12]],'#fff3bc',3);line(c,[[12,-12],[-12,12]],'#fff3bc',3)}}c.restore()}
function jar(c,x,y,w,h,type){rr(c,x-2,y+3,w+4,h,7,'#3b454048');rr(c,x,y,w,h,7,'#abc6b6','#324c48',1.6);rr(c,x+3,y+5,w-6,h-9,5,'#e5dfbc');for(let i=0;i<5;i++)candy(c,x+w*.28+(i%2)*w*.43,y+h-9-Math.floor(i/2)*9,type,.25,i*.4);rr(c,x-2,y-2,w+4,7,3,'#b98b50','#674a35',1);rr(c,x+3,y+5,3,h-12,1.2,'#fff6db88')}
function customer(c,x,y,t,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);e(c,0,44,31,11,'#46382d44');rr(c,-25,9,50,63,16,t?'#d58456':'#386e6c','#2d4543',2);rr(c,-31,24,15,34,7,t?'#d58456':'#386e6c');rr(c,16,24,15,34,7,t?'#d58456':'#386e6c');e(c,0,-6,22,27,'#efb77e','#8d5c47',1.5);e(c,-21,-4,4,7,'#e6a66c');e(c,20,-4,4,7,'#e6a66c');if(t){path(c,[[-25,-16],[-17,-33],[3,-36],[20,-27],[25,-12],[16,-6],[11,-17],[-5,-18],[-12,-9]],'#754b43','#55352f',1.4)}else{e(c,0,-25,24,12,'#e1d0a8','#8f7b65',1.2);rr(c,-24,-23,48,5,2,'#c0ad86')};e(c,-8,-7,2.1,3,'#563d37');e(c,8,-7,2.1,3,'#563d37');line(c,[[-4,7],[0,9],[4,7]],'#954b46',1.5);if(!t){e(c,-7,5,8,4,'#fff1d5');e(c,7,5,8,4,'#fff1d5')};e(c,-19,48,8,6,'#efb77e');e(c,19,48,8,6,'#efb77e');c.restore()}
function box(c,x,y,w,h,open=1,filled=[]){c.save();c.translate(x,y);rr(c,-3,5,w+6,h,4,'#48372b45');path(c,[[0,0],[w,0],[w-6,h],[6,h]],'#f9ddb0','#ae7949',2);path(c,[[0,0],[8,12],[w-8,12],[w,0]],'#b67b50','#7b503a',1.2);if(open){path(c,[[0,0],[-8,-24],[w+8,-24],[w,0]],'#f6e4bd','#b68b60',1.5);line(c,[[4,-19],[w-4,-19]],'#d6b687',2);filled.forEach((t,i)=>candy(c,17+(i%3)*(w-34)/2,-2-Math.floor(i/3)*11,t,.52,((i%3)-1)*.2))}path(c,[[3,12],[w-3,12],[w-6,h],[6,h]],'#f5c980','#9a734e',1.2);rr(c,w*.32,19,w*.36,12,3,'#f7e5be','#bb9565');line(c,[[w*.35,25],[w*.65,25]],'#b66b50',1.3);c.restore()}

const INK='#1b1846',PLUM='#40346a',TEAL='#318d81',CREAM='#fff0cd',CORAL='#d95862',WOOD='#6e474f',BRASS='#e1a85d';
function shop(c,t=0){
  rr(c,0,0,W,H,0,INK);
  // Three layers: twilight outside, illuminated shop, and physical counter / candy tray.
  rr(c,0,56,W,183,0,'#2e2855');
  for(let i=0;i<6;i++){let x=i*70-8,h=60+(i*29%55);rr(c,x,102-h,65,h+142,4,i%2?'#534278':'#453660');for(let j=0;j<2;j++)rr(c,x+12+j*26,120-h,13,19,3,'#e5a676')}
  rr(c,13,83,364,139,20,'#205e61');rr(c,23,93,344,119,14,'#5ab2a0');
  rr(c,25,101,340,106,12,'#366d71');rr(c,21,143,348,9,4,'#da9c6a');rr(c,21,194,348,9,4,'#da9c6a');
  for(let i=0;i<8;i++){let x=32+i*42;jar(c,x,110,31,31,(i+1)%6);jar(c,x,160,31,31,(i+4)%6)}
  // Large fabric awning, calm solid strip above for HUD. No logo or labels.
  for(let i=0;i<8;i++){let x=i*49,clr=i%2?'#ffdfad':'#d95663';path(c,[[x-4,56],[x+47,56],[x+51,92],[x-4,92]],clr);rr(c,x-4,86,55,12,6,i%2?'#f1c58f':'#ab3f5d')}
  rr(c,0,96,W,5,2,'#452d55');
  // Warm counter front and lower physical shelf.
  rr(c,0,218,W,37,2,'#9b695c');rr(c,0,218,W,10,5,'#efb275');rr(c,0,248,W,9,3,'#613f50');
  rr(c,0,257,W,503,0,'#8b5762');
  for(let r=0;r<4;r++)for(let i=0;i<5;i++){let x=i*100+(r%2)*-40;rr(c,x+2,260+r*97,94,92,7,(i+r)%3?'#a66e69':'#b57e72')}
  rr(c,0,625,W,135,0,'#382d61');
  rr(c,0,618,W,13,4,'#d4a263');rr(c,0,629,W,9,4,'#5c405a');
  // warm brass tray with rounded corners; individual cavities are the physical tray.
  rr(c,10,263,370,355,22,'#4a2e50');rr(c,8,257,374,355,22,'#e0a85d');rr(c,17,266,356,338,17,'#8b553f');
  rr(c,24,271,343,328,12,'#49365d');
  for(let r=0;r<N;r++)for(let col=0;col<N;col++){
    let x=OX+col*C,y=OY+r*C;rr(c,x,y,C-3,C-3,9,(r+col)%2?'#624e76':'#59446e');
    rr(c,x+4,y+4,C-11,5,2,(r+col)%2?'#756187':'#6c587e');
  }
  // row of closed packages, paper ribbon and coins at the front edge: the same real counter.
  box(c,24,690,103,43,0,[]);box(c,263,690,103,43,0,[]);
  for(const x of [26,265]){rr(c,x+43,688,13,42,4,'#d9666b');rr(c,x+9,701,84,10,3,'#e1797b')}
  rr(c,146,676,99,60,12,'#f3d5a6');rr(c,156,686,79,40,8,'#eabf8f');
  for(let i=0;i<3;i++){rr(c,159+i*28,687,24,37,5,'#ffead0')}
  rr(c,14,653,67,14,7,'#9b6677');rr(c,309,650,64,13,6,'#b77b83');e(c,29,665,19,7,'#d89b83');e(c,360,661,18,7,'#d89b83')
}
function raven(c,img,x,y,scale=139,holdType=null){
 if(!img?.complete||!img.naturalWidth)return;
 let w=img.naturalWidth/img.naturalHeight*scale;
 e(c,x,y+6,42,8,'#402e53');c.drawImage(img,x-w/2,y-scale,w,scale);
 if(holdType!=null)candy(c,x+26,y-scale*.64,holdType,.48,.2);
}
function bigOrderBox(c,x,y,w,h,filled,closed=false){
 c.save();c.translate(x,y);e(c,w/2,h+10,w*.49,9,'#654253');
 if(!closed){
  path(c,[[3,2],[-11,-36],[w+11,-36],[w-3,2]],'#fff0cd');path(c,[[0,0],[w,0],[w-10,h],[10,h]],'#bc795d');
  rr(c,5,0,w-10,34,6,'#63465a');rr(c,12,4,w-24,24,5,'#93615f');
  filled.slice(-8).forEach((t,i)=>candy(c,19+(i%4)*((w-38)/3),13-Math.floor(i/4)*12,t,.55,((i%3)-1)*.14));
 }else rr(c,-1,-8,w+2,31,8,'#fff0cd');
 path(c,[[4,25],[w-4,25],[w-10,h],[10,h]],'#f8cb83');
 rr(c,w*.18,30,w*.64,13,5,'#fff0cd');rr(c,w*.46,25,w*.1,h-25,4,'#e17b73');c.restore()
}
const xy=i=>({x:OX+(i%N+N)%N*C+(C-3)/2,y:OY+Math.floor(i/N)*C+(C-3)/2});
const ease=t=>1-(1-t)*(1-t),smooth=t=>t*t*(3-2*t);
function paintMoving(c,v,x,y,sc=.98,rot=0){if(v==null)return;const t=typeof v==='number'?v:v.type,sp=typeof v==='number'?'':v.special;candy(c,x,y,t,sc,rot,sp)}
function draw(c,tiles,opts={}){
 c.clearRect(0,0,W,H);shop(c,opts.t||0);
 const anim=opts.anim,p=Math.max(0,Math.min(1,opts.p??0)),v=ease(p);
 // customers and existing Kuzgo stand in front of jars, not inside interface cards.
 customer(c,63,160,0,1.28);customer(c,126,169,1,.9);
 if(anim?.type==='order'){
   bigOrderBox(c,147-v*92,205-v*20,126,48,opts.filled||[],true);
   if(p>.65)bigOrderBox(c,147,205,126,48,[],false);
 }else bigOrderBox(c,147,205,126,48,opts.filled||[],!!opts.closed);
 if(opts.goals?.length){
   const goals=opts.goals,n=goals.length;rr(c,0,625,W,135,0,'#382d61');rr(c,14,630,362,86,12,'#694653');
   rr(c,14,627,362,82,12,'#fff0cd');rr(c,22,635,346,66,9,'#f8d8ad');
   for(let i=0;i<n;i++){const g=goals[i],x=20+(i+.5)*350/n;
     if(i)line(c,[[20+i*350/n,639],[20+i*350/n,699]],'#dbab75',1.8);
     candy(c,x,653,g.type,.79,0);if((opts.counts?.[g.type]||0)>=g.amount){e(c,x+22,644,9,9,'#267b67');line(c,[[x+18,644],[x+21,647],[x+26,641]],'#fff3ce',2)}
   }
 }else (opts.goalTypes||[0,4,2]).slice(0,3).forEach((k,i)=>candy(c,171+i*28,705,k,.47,0));
 const fly=anim?.type==='birdMiss'||anim?.type==='birdPerch';
 if(fly&&root.Kuzgo?.ciz){let a=anim.type==='birdMiss'?p:1-p;root.Kuzgo.ciz(c,323+a*170,153-Math.sin(Math.PI*a)*38,116*(1-.35*a),opts.t||p,{yon:anim.type==='birdMiss'?1:-1})}
 else raven(c,opts.mascot,323,235,146,opts.bird?.type??(opts.sample?0:null));
 for(let r=0;r<N;r++)for(let col=0;col<N;col++){
   const id=r*N+col,tile=tiles[id];if(tile==null)continue;if((anim?.type==='swap'||anim?.type==='reject')&&(id===anim.a||id===anim.b))continue;if(anim?.type==='drop'&&anim.moves.some(m=>m.to===id))continue;
   const x=OX+col*C+(C-3)/2,y=OY+r*C+(C-3)/2,t=typeof tile==='number'?tile:tile.type,special=typeof tile==='number'?'':tile.special;
   if(opts.selected===id)rr(c,x-21,y-21,42,42,9,'#bd7b6a','#fff2c1',3);
   candy(c,x,y,t,.98,0,special);
   if((opts.bird?.at??(opts.sample?17:-1))===id){c.beginPath();c.arc(x,y,21,0,TAU);c.strokeStyle='#fff3cd';c.lineWidth=3;c.stroke();for(let j=0;j<(opts.bird?.left??3);j++)e(c,x-8+j*8,y+23,3.5,3.5,'#fff3cd')}
 }
 if(anim?.type==='swap'||anim?.type==='reject'){
   const a=xy(anim.a),b=xy(anim.b),q=anim.type==='reject'?1-smooth(p):smooth(p);
   paintMoving(c,tiles[anim.a],a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q,1+.05*Math.sin(p*Math.PI),.12*Math.sin(p*Math.PI));
   paintMoving(c,tiles[anim.b],b.x+(a.x-b.x)*q,b.y+(a.y-b.y)*q,1+.05*Math.sin(p*Math.PI),-.12*Math.sin(p*Math.PI));
 }
 if(anim?.type==='match'){
   for(const [j,m] of anim.removed.slice(0,20).entries()){
     let a=xy(m.at),need=(opts.goalTypes||[]).includes(m.type),dx=need?208:74,dy=need?218:691;
     let q=Math.max(0,Math.min(1,p*1.08-j*.008)),z=ease(q);
     let x=a.x+(dx-a.x)*z,y=a.y+(dy-a.y)*z-Math.sin(Math.PI*q)*35;
     c.save();c.globalAlpha=1-.22*q;e(c,x-9,y+10,7*(1-q)+3,3,'#fff0cd');
     candy(c,x,y,m.type,1.03-.47*q,(j%2?.5:-.5)*q);c.restore();
   }
 }
 if(anim?.type==='drop'){
   c.save();c.beginPath();c.rect(OX-5,OY-3,N*C+5,N*C+5);c.clip();
   // gravity-like arrival followed by a small landing bounce. Both curves are original.
   let q=opts.curve==='linear'?p:p<.82?Math.pow(p/.82,2):1-.055*Math.sin((p-.82)/.18*Math.PI);
   for(const m of anim.moves){let a=xy(m.from),b=xy(m.to);paintMoving(c,{type:m.type,special:m.special},a.x+(b.x-a.x)*q,a.y+(b.y-a.y)*q,1-.08*Math.sin(Math.PI*p));}
   c.restore();
 }
 if(anim?.type==='birdGift'){
   let x=349+(210-349)*v,y=141+(218-141)*v-Math.sin(Math.PI*p)*24;candy(c,x,y,anim.kind,.74-p*.2,.4*p);
 }
 if(opts.hint?.length===2){const a=xy(opts.hint[0]),b=xy(opts.hint[1]),pulse=1+.035*Math.sin((opts.t||0)*6);for(const k of [a,b]){c.beginPath();c.roundRect(k.x-22*pulse,k.y-22*pulse,44*pulse,44*pulse,10);c.strokeStyle='#fff6d1';c.lineWidth=2.5;c.stroke()}c.beginPath();c.moveTo(a.x,a.y-23);c.lineTo(b.x,b.y-23);c.strokeStyle='#fff6d1';c.lineWidth=3;c.stroke();}
 if(opts.sample){
   // The exact wordless exciting moment: three candies physically flying to the box.
   [ [205,213,0,.62,-.24],[183,260,0,.72,-.28],[202,299,0,.84,.05],[220,335,0,.97,.25] ].forEach(([x,y,k,z,a])=>{e(c,x-12,y+12,8,3,'#f8ccaf');candy(c,x,y,k,z,a)});
   for(let i=0;i<3;i++){let x=196+i*9,y=238+i*26;e(c,x,y,3,3,'#fff0cd')}
 }
}
// Menu uses the same world, reframed so the title is a real shop sign above the awning.
function drawMenu(c,tiles,opts={}){
 c.clearRect(0,0,W,H);rr(c,0,0,W,H,0,INK);
 c.save();c.translate(0,90);c.scale(1,.76);draw(c,tiles,opts);c.restore();
 rr(c,0,0,W,141,0,INK);rr(c,0,138,W,5,2,'#563d65');
 for(let i=0;i<6;i++){let x=16+i*71;e(c,x,94+(i%2)*18,2,2,'#a99bc4')}
}
// A completed delivery changes the world: no leftover playable tray behind the score.
function drawResult(c,opts={}){
 c.clearRect(0,0,W,H);rr(c,0,0,W,H,0,INK);
 c.save();c.translate(0,64);c.scale(1,.82);shop(c,opts.t||0);
 customer(c,62,163,0,1.28);customer(c,124,171,1,1.0);raven(c,opts.mascot,323,235,146,opts.win?null:(opts.bird?.type??0));c.restore();
 rr(c,0,0,W,130,0,INK);rr(c,0,129,W,6,2,'#563d65');
 rr(c,0,259,W,229,0,'#a66c61');rr(c,0,259,W,12,4,'#efb275');rr(c,0,476,W,14,3,'#684052');
 for(let i=0;i<4;i++)line(c,[[0,292+i*55],[W,292+i*55]],'#95645f',2);
 e(c,195,399,142,23,'#694651');bigOrderBox(c,69,305,252,93,opts.filled||[],!!opts.win);
 if(opts.win){
   path(c,[[69,297],[85,278],[306,278],[322,297]],'#fff0cd');rr(c,185,278,20,119,4,'#d95862');
   path(c,[[194,290],[157,270],[151,284],[169,298],[194,290]],'#e96d75','#aa4058',1.5);
   path(c,[[196,290],[232,270],[240,284],[220,298],[196,290]],'#e96d75','#aa4058',1.5);
   e(c,195,289,8,8,'#c84357');path(c,[[193,294],[166,323],[186,318],[197,298]],'#d95862');path(c,[[197,294],[222,323],[203,318],[193,298]],'#d95862');
   rr(c,224,317,52,24,5,'#fff1d2');
   for(let j=0;j<3;j++){const pts=[],x=234+j*16,y=329;for(let i=0;i<10;i++){let a=i*TAU/10-Math.PI/2,r=i%2?2.4:5;pts.push([x+Math.cos(a)*r,y+Math.sin(a)*r])}path(c,pts,j<(opts.stars||0)?'#bb851a':'#dbcbab')}
 }
 if(opts.win){const t=opts.t||0;for(let i=0;i<8;i++){let x=25+(i*49)%350,y=293+Math.sin(t+i*1.3)*6-((i*23)%26);e(c,x,y,3,3,['#e49b63','#f5d5a1','#b975b8','#56b69a'][i%4])}}
 for(let i=0;i<3;i++)candy(c,35+i*49,433,(i+1)%6,.66,(i-1)*.16);for(let i=0;i<3;i++)candy(c,254+i*48,433,(i+3)%6,.66,(1-i)*.16);
}
const demo=[0,1,2,3,4,5,0, 1,2,3,5,0,1,2, 4,3,0,1,2,5,3, 0,2,4,3,5,1,0, 2,4,1,5,0,3,4, 3,5,2,0,4,5,1, 5,0,3,2,1,4,2];
demo[17]={type:0,special:'row'};demo[29]={type:4,special:'parcel'};demo[16]=null;demo[18]=null;demo[25]=null;
root.SekerSahne={W,H,N,C,OX,OY,types,candy,box,bigOrderBox,raven,shop,draw,drawMenu,drawResult,xy,ease,smooth,demo};if(typeof module!=='undefined')module.exports=root.SekerSahne;
})(typeof window==='undefined'?globalThis:window);
