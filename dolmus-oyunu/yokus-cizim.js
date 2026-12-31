/* Original cutaway dolmuş scene. Canvas coordinates use 390×760 reference;
   actual world offsets are driven by route state, not by a static image. */
(function(root){
'use strict';
const T=Math.PI*2,C={sky:'#a9ddea',hill:'#d1bf9b',hill2:'#b2bda1',road:'#5c6570',pavement:'#dcc7ab',cream:'#fff0cf',body:'#f4c15d',bodyShade:'#e2a042',blue:'#2a657a',dark:'#273b46',glass:'#a3d8cf',seat:'#bd7654',seatShade:'#854b47',red:'#ce5f50'};
const box=(c,x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),Math.max(0,Math.min(w/2,h/2,r)));c.fill()};
const poly=(c,p,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(...p[0]);for(let q of p.slice(1))c.lineTo(...q);c.closePath();c.fill()};
const circ=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,T);c.fill()};
const ellipse=(c,x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,T);c.fill()};
const line=(c,x,y,a,b,w,col)=>{c.lineWidth=w;c.lineCap='round';c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
const txt=(c,s,x,y,z,col,align='center')=>{c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.font='700 '+z+'px Rubik,sans-serif';c.fillText(s,x,y)};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mod=(x,n)=>((x%n)+n)%n;
function cloud(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);circ(c,0,0,16,'#fff2d5');circ(c,16,-8,20,'#fff2d5');circ(c,34,0,15,'#fff2d5');box(c,-10,0,58,10,4,'#fff2d5');c.restore()}
function hill(c,x,y,w,h,col){poly(c,[[x-w*.5,y],[x-w*.34,y-h*.40],[x-w*.12,y-h*.79],[x+w*.08,y-h],[x+w*.28,y-h*.55],[x+w*.5,y]],col)}
function city(c,scroll,skyShift=0){
 c.fillStyle=C.sky;c.fillRect(0,0,390,760);circ(c,293,96,35,'#ffe6a6');cloud(c,36-mod(scroll*.02,430),113,.74);cloud(c,220-mod(scroll*.015,430),151,.58);
 for(let i=0;i<4;i++){let x=i*160-mod(scroll*.07,160);hill(c,x,276+skyShift,220,105,'#c2c9ad');hill(c,x+66,289+skyShift,240,92,'#9fae91')}
 for(let i=-1;i<9;i++){let x=i*61-mod(scroll*.18,61),h=39+(i*13%21+21)%21;box(c,x,294+skyShift-h,55,h+20,1,i%2?'#be9e82':'#d7b9a0');poly(c,[[x-4,294+skyShift-h],[x+25,280+skyShift-h],[x+59,294+skyShift-h]],'#ab765f');for(let j=0;j<3;j++){box(c,x+7+j*15,304+skyShift-h,9,13,1,'#6d8790');box(c,x+7+j*15,321+skyShift-h,9,13,1,'#84999a')}}
}
function building(c,x,y,w,h,kind){
 const shop=kind==='bakkal',school=kind==='okul';box(c,x,y,w,h,2,shop?'#dc9f7a':school?'#efcf99':'#c9ab95');box(c,x,y,w,8,2,'#aa7459');
 for(let row=0;row<2;row++)for(let j=0;j<Math.floor(w/30);j++){let xx=x+9+j*30,yy=y+20+row*36;box(c,xx,yy,19,24,2,'#7b665d');box(c,xx+2,yy+2,15,20,1,'#b9d7cd');line(c,xx+9,yy+2,xx+9,yy+22,1.5,'#88776d');line(c,xx+2,yy+12,xx+17,yy+12,1.5,'#88776d')}
 if(shop){box(c,x+5,y+h-54,w-10,50,2,'#789a92');box(c,x+9,y+h-49,w*.46,27,1,'#e0bd79');for(let j=0;j<4;j++)circ(c,x+13+j*9,y+h-30,3,'#c96b46');box(c,x+w*.62,y+h-50,w*.30,46,2,'#536e72');for(let j=0;j<6;j++)poly(c,[[x+j*w/6,y+h-61],[x+(j+1)*w/6,y+h-61],[x+(j+.96)*w/6,y+h-51],[x+(j-.08)*w/6,y+h-51]],j%2?'#fff0cb':'#b96056');box(c,x+9,y+h-77,w-18,14,1,'#335e6b');txt(c,'BAKKAL',x+w/2,y+h-70,9,'#ffedc6')}
 else{box(c,x+w*.36,y+h-45,w*.26,43,2,'#856d64');if(school){box(c,x+5,y+h-63,w-10,15,2,'#a56c56');txt(c,'OKUL',x+w/2,y+h-55,10,'#fff1cc')}}
}
function tree(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);box(c,-4,-46,8,46,2,'#967750');circ(c,-11,-47,23,'#729c79');circ(c,10,-48,25,'#80ab80');circ(c,0,-65,23,'#94b583');ellipse(c,0,2,24,5,'#a7aa8155');c.restore()}
function bench(c,x,y){box(c,x-26,y-21,52,8,3,'#9a6e4e');box(c,x-28,y-8,56,7,3,'#ad7950');line(c,x-21,y-2,x-21,y+7,3,'#6b6d66');line(c,x+21,y-2,x+21,y+7,3,'#6b6d66')}
function person(c,x,y,s,skin,shirt,hair,pose='stand',phase=0){
 c.save();c.translate(x,y);c.scale(s,s);ellipse(c,0,3,13,4,'#283f4930');
 const swing=pose==='walk'?Math.sin(phase*6)*6:0,lean=pose==='lean'?8:0;
 line(c,-4,-20,-7+swing,-4,5,'#4b6472');line(c,4,-20,7-swing,-4,5,'#4b6472');line(c,-7+swing,-4,-10+swing,-1,6,'#3b424a');line(c,7-swing,-4,11-swing,-1,6,'#3b424a');
 c.translate(lean,0);box(c,-9,-36,18,20,4,shirt);line(c,-8,-32,-14,-18,5,skin);
 if(pose==='wave'){line(c,8,-32,17,-44,5,skin);line(c,17,-44,17+Math.sin(phase*7)*3,-55,4,skin);circ(c,17+Math.sin(phase*7)*3,-56,3,skin)}
 else line(c,8,-32,14,-18,5,skin);
 circ(c,0,-43,8.5,skin);poly(c,[[-9,-46],[-5,-53],[5,-52],[9,-45],[5,-42],[3,-48],[-6,-46]],hair);circ(c,3,-42,1,'#343940');line(c,-1,-38,4,-38,1,'#875f4f');c.restore()
}
function destination(c,x,y,kind){
 c.save();c.translate(x,y);box(c,-9,-8,18,15,4,'#fff0ce');let ink='#315868';
 if(kind==='tree'){circ(c,0,-1,4,ink);line(c,0,2,0,5,1.7,ink)}
 else if(kind==='cross'){box(c,-5,-1,10,3,1,ink);box(c,-1,-5,3,10,1,ink)}
 else if(kind==='train'||kind==='bus'){box(c,-5,-4,10,8,2,ink);box(c,-3,-2,6,3,1,'#fff0ce');circ(c,-3,5,1.5,ink);circ(c,3,5,1.5,ink)}
 else if(kind==='bag'){box(c,-5,-1,10,6,1,ink);line(c,-3,-1,-2,-4,1.5,ink);line(c,-2,-4,2,-4,1.5,ink);line(c,2,-4,3,-1,1.5,ink)}
 else if(kind==='bread'){ellipse(c,0,0,5,3,ink);line(c,-2,-2,0,1,1,'#fff0ce');line(c,1,-2,3,1,1,'#fff0ce')}
 else if(kind==='square'){box(c,-5,-4,10,9,1,ink);circ(c,0,0,2.5,'#fff0ce')}
 else{poly(c,[[-6,-1],[0,-6],[6,-1]],ink);box(c,-4,-1,8,6,1,ink);box(c,-1,1,2,4,0,'#fff0ce')}
 c.restore()
}
function seat(c,x,y,occupied,trip=0){
 box(c,x-9,y-20,18,23,3,C.seatShade);box(c,x-9,y-21,15,20,3,C.seat);box(c,x-11,y-1,22,7,2,'#cf9468');line(c,x-6,y+5,x-6,y+13,2.4,'#4b5256');line(c,x+6,y+5,x+6,y+13,2.4,'#4b5256');
 if(!occupied)return;const p=occupied,lean=(p.lean||0)*9,skin=p.skin||'#e1a47d',hair=p.hair||'#5f4a49';
 c.save();c.translate(lean,0);box(c,x-8,y-20,16,18,4,p.color||'#678eaa');circ(c,x,y-27,7.7,skin);poly(c,[[x-8,y-29],[x-6,y-36],[x+3,y-35],[x+8,y-29],[x+5,y-24],[x+3,y-29],[x-7,y-26]],hair);circ(c,x+3,y-27,1,'#39404a');
 line(c,x-5,y-4,x+1,y+7,4,'#455a66');line(c,x+3,y-4,x+8,y+7,4,'#455a66');line(c,x+1,y+7,x+7,y+8,4,'#323d43');line(c,x+8,y+7,x+13,y+8,4,'#323d43');
 if(p.wave){line(c,x+6,y-16,x+13,y-38,4,skin);circ(c,x+13,y-39,2.8,skin)}else line(c,x+5,y-16,x+10,y-6,4,skin);
 if(p.icon){destination(c,x+4,y-48,p.icon);box(c,x-6,y-39,20,3,1.5,'#d3a479');box(c,x-6,y-39,20*clamp((p.left??p.patience)/p.patience,0,1),3,1.5,(p.left??p.patience)<8?'#b94e44':'#3f8a73')}
 c.restore()
}
function wheel(c,x,y,angle){circ(c,x,y,22,'#313a43');circ(c,x,y,19,'#424c55');circ(c,x,y,16,'#59666b');circ(c,x,y,11,'#c9cbb9');c.save();c.translate(x,y);c.rotate(angle);for(let i=0;i<5;i++){let a=i*T/5;line(c,0,0,Math.cos(a)*8,Math.sin(a)*8,2.5,'#728284')}circ(c,0,0,3,'#3f5860');c.restore()}
function bag(c,x,y,color='#df9c4d'){box(c,x-8,y-10,16,14,3,'#b47a46');box(c,x-7,y-12,14,15,3,color);line(c,x-4,y-11,x-3,y-17,2,'#946e4e');line(c,x+4,y-11,x+3,y-17,2,'#946e4e')}
function bus(c,state){
 const x=24,y=350,b=state.bus||{},lean=state.slope||0,t=state.t||0,degree=-lean*.36,px=b.offset||0,door=b.door||0,pass=state.passengers||[],bob=b.bounce||0;
 c.save();c.translate(195+px,456+bob);c.rotate(degree);c.translate(-195,-456);
 ellipse(c,194,531,158,13,'#3d555c48');
 // Body: long locally-inspired cream/yellow minibus, open side cutaway.
 box(c,x,y,339,172,17,C.bodyShade);box(c,x+1,y-4,337,164,16,C.body);
 poly(c,[[x+2,y+14],[x+9,y-14],[x+282,y-14],[x+313,y],[x+337,y+18]],C.cream);
 box(c,x+6,y+12,327,106,9,'#4f6970');
 box(c,x+10,y+17,317,99,7,'#b3d8cf');
 // Rear cutaway, two levels of seats representing 8 places.
 box(c,x+14,y+22,260,75,5,'#f8e5be');
 box(c,x+14,y+73,260,23,2,'#d2a375');
 for(let i=0;i<8;i++){let row=i<4?0:1,j=i%4;let xx=x+32+j*59+(row?17:0),yy=y+58+row*28;seat(c,xx,yy,pass[i],t)}
 // Driver, dashboard, steering wheel and windshield.
 box(c,x+276,y+18,49,75,5,'#9dc5c0');box(c,x+280,y+24,39,56,4,'#c7e2d3');poly(c,[[x+280,y+24],[x+300,y+24],[x+284,y+56],[x+280,y+56]],'#edf4d8a0');box(c,x+287,y+72,30,13,3,'#506d73');person(c,x+297,y+83,.65,'#db9f76','#6e9d80','#524345','stand',0);circ(c,x+313,y+69,7,'#455a62');circ(c,x+313,y+69,4,'#b3c6b9');
 // Cutaway frame stays readable without opaque windows.
 line(c,x+12,y+16,x+274,y+16,4,'#f9ebcd');line(c,x+13,y+101,x+274,y+101,4,'#f9ebcd');for(let j=0;j<4;j++)line(c,x+18+j*65,y+17,x+18+j*65,y+101,2,'#f5dfb7b5');
 // Nazar boncuğu and hand straps.
 line(c,x+255,y+18,x+255,y+38,1.5,'#775f4a');circ(c,x+255,y+41,6,'#294e88');circ(c,x+255,y+41,4,'#f1f1d8');circ(c,x+255,y+41,2.5,'#2f9eb5');circ(c,x+255,y+41,1.1,'#26384e');
 line(c,x+19,y+23,x+258,y+23,2,'#a97e57');for(let j=0;j<5;j++){let xx=x+37+j*48;line(c,xx,y+23,xx,y+29,1.1,'#9b755c');box(c,xx-4,y+29,8,7,2,'#ead0a2')}
 // Lower body stripe, door bay and step; door slides forward.
 box(c,x+6,y+119,328,30,4,'#f4c45f');box(c,x+22,y+119,85,14,3,'#315968');txt(c,'MAHALLE',x+64,y+126,10,'#fff0cb');box(c,x+9,y+130,322,8,2,C.blue);box(c,x+8,y+148,324,7,2,'#4d6d74');
 const dx=x+252,dy=y+28;box(c,dx,dy,25,118,4,'#436871');
 if(door>.01){box(c,dx+2,dy+2,21,111,3,'#6b655e');box(c,dx+2,dy+104,25,8,2,'#c3b098');box(c,dx+23*door,dy,12,116,2,'#f1d69d');line(c,dx+25*door,dy+10,dx+25*door,dy+98,2,'#5a8791')}
 else{box(c,dx+2,dy+2,21,110,3,'#c3dfd0');line(c,dx+12,dy+7,dx+12,dy+110,2,'#6f8e8c')}
 box(c,dx-2,y+143,30,5,1,'#b3b2a0');box(c,x+6,y+124,5,17,2,'#b95850');box(c,x+326,y+114,10,9,2,'#fff0aa');box(c,x+327,y+142,10,8,2,'#ead2b0');
 wheel(c,x+64,y+158,b.wheel||0);wheel(c,x+285,y+158,b.wheel||0);
 box(c,x+7,y+153,23,5,1,'#435b65');box(c,x+308,y+152,22,6,1,'#435b65');
 // Orange bag rolls during hard braking; regular bag tucked near a seat.
 bag(c,x+185+(b.bag||0),y+111,'#e5ab54');bag(c,x+110,y+113,'#a5ba80');
 if(state.birdImg?.complete&&state.birdImg.naturalWidth&&!state.scouting){const hh=42,ww=hh*state.birdImg.naturalWidth/state.birdImg.naturalHeight;c.drawImage(state.birdImg,dx-15,y+74,ww,hh)}
 c.restore()
}
function sahne(c,state){
 const w=state.W||390,h=state.H||760,wide=w/h>.8,sz=wide?w/390:Math.min(w/390,h/760),offX=(w-390*sz)/2,offY=wide?h*.54-450*sz:(h-760*sz)/2;
 c.fillStyle=C.sky;c.fillRect(0,0,w,h);c.save();c.translate(offX,offY);c.scale(sz,sz);c.translate(0,state.shiftY||0);const t=state.t||0,dist=state.distance||0,slope=state.slope||0;
 city(c,dist,state.skyShift||0);
 for(let i=-1;i<5;i++){const x=i*112-mod(dist*.53,112),kind=['bakkal','okul','ev'][mod(i+1,3)];building(c,x,203+((i%2)*12)+(state.buildShift||0),100,160,kind)}
 tree(c,331-mod(dist*.72,430),374,.9);tree(c,78-mod(dist*.72,430),365,.66);bench(c,182-mod(dist*.7,450),374);
 // Landscape and marked slope are independent from bus body rotation.
 const roadY=470,offset=slope*85;poly(c,[[0,roadY+offset-37],[390,roadY-offset-37],[390,760],[0,760]],C.pavement);
 poly(c,[[0,roadY+offset-13],[390,roadY-offset-13],[390,574-offset],[0,574+offset]],C.road);
 line(c,0,roadY+offset-13,390,roadY-offset-13,5,'#f4d5a7');line(c,0,574+offset,390,574-offset,4,'#c5ac96');
 for(let i=-1;i<8;i++){let x=i*70-mod(dist*1.15,70);line(c,x,555+offset-(x/390)*offset*2,x+37,555+offset-(x/390)*offset*2,3,'#f4d4a4')}
 // Sidewalk stop sign; waiting people and departing passenger are physical.
 const stopX=state.stopX??362,stopY=574+(1-stopX/390*2)*offset+19;
 // A curbside yellow bay and the moving stopping projection provide spatial feedback.
 if(state.stopDistance!==undefined&&state.stopDistance<36&&state.stopDistance>-10){
 let bx=stopX-8,by=574+(1-bx/390*2)*offset-8;
 line(c,bx-30,by,bx+25,by-55/390*offset*2,6,'#f2d577');
 line(c,bx-30,by,bx-30,by-12,4,'#f2d577');line(c,bx+25,by-55/390*offset*2,bx+25,by-12-55/390*offset*2,4,'#f2d577');
 if(state.braking){let px=302+state.brakeDistance*5;if(px<410){let py=574+(1-px/390*2)*offset-17;line(c,px,py-12,px,py+8,3,'#f9f1d2');circ(c,px,py-13,3,'#f9f1d2')}}
 }
 bus(c,state);
 if(state.shine){let at=[[-16,0],[16,-20],[0,18]];for(let [dx,dy] of at){let xx=335+dx,yy=350+dy+Math.sin(t*2)*3;line(c,xx-5,yy,xx+5,yy,2,'#fff2ba');line(c,xx,yy-6,xx,yy+6,2,'#fff2ba')}}
 line(c,stopX,stopY,stopX,stopY-64,4,'#657d80');box(c,stopX-17,stopY-74,34,28,5,'#f8e2b2');box(c,stopX-12,stopY-69,24,18,3,'#35788c');txt(c,'D',stopX,stopY-59,13,'#fff0c9');
 for(let i=0;i<(state.waiting||[]).length;i++){let p=state.waiting[i];person(c,stopX-68-i*26,stopY+20,.84,p.skin||'#deab83',p.color||'#9b775d',p.hair||'#6c5050','wave',t+i)}
 if(state.exiting){let p=state.exiting,xx=p.x??301,yy=p.y??618;person(c,xx,yy,1.16,p.skin||'#e5b28b',p.color||'#698da8',p.hair||'#624d46','wave',t);bag(c,xx-14,yy-16,'#dfa54b')}
 if(state.scouting&&state.birdImg?.complete){let hh=55,ww=hh*state.birdImg.naturalWidth/state.birdImg.naturalHeight;c.drawImage(state.birdImg,305-hh*.3,233,ww,hh)}
 // A sloping foreground sidewalk. Chalk small details and a manhole.
 ellipse(c,54,686,22,9,'#b0a49a');ellipse(c,54,686,17,6,'#9f968c');for(let i=0;i<10;i++)line(c,0,599+i*17+offset*.25,390,599+i*17-offset*.25,1,'#c7b7a6');for(let i=0;i<5;i++)line(c,i*86,640,i*86+17,760,1,'#c7b7a6');
 c.restore();return{scale:sz,x:offX,y:offY}
}
root.YokusCizim={sahne,bus,person,seat,C};
})(window);
