/* Şehir Dedektifi — detective desk renderer. Only reads scene state.
   Province borders are from the existing public-domain Natural Earth map. */
(function(root){
'use strict';
const C={night:'#282139',wood:'#62443b',woodShadow:'#473044',paper:'#f4dfb6',paperShadow:'#cbb38e',ink:'#342942',lamp:'#ffe5a6',pin:'#d34b45',yellow:'#ffd23f',teal:'#476e72',dark:'#1b1846'};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),tau=Math.PI*2;
const circ=(c,x,y,r,fill)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()};
const rect=(c,x,y,w,h,r,fill)=>{c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),Math.max(0,Math.min(w/2,h/2,r)));c.fillStyle=fill;c.fill()};
const poly=(c,pts,fill)=>{c.beginPath();c.moveTo(...pts[0]);for(const q of pts.slice(1))c.lineTo(...q);c.closePath();c.fillStyle=fill;c.fill()};
const line=(c,a,b,d,e,w,col)=>{c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()};
const txt=(c,t,x,y,size,col,align='center',weight='600')=>{c.font=weight+' '+size+'px Rubik,sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y)};
const hash=(a,b)=>((Math.imul(a+5,0x45d9f3b)^Math.imul(b+19,0x27d4eb2d))>>>0)/4294967296;
const paths=()=>root.PlakaIller.map(row=>new Path2D(row[1]));
let P=null;
function mapLayout(W,H,{top=128,left=16,width=W-32}={}){
 const sc=width/2000;return {x:left,y:top,s:sc,w:width,h:845*sc}
}
function hit(c,g,x,y){if(x<g.x||y<g.y||x>g.x+g.w||y>g.y+g.h)return null;if(!P)P=paths();const xx=(x-g.x)/g.s,yy=(y-g.y)/g.s;c.save();c.setTransform(1,0,0,1,0,0);let id=null;for(let i=0;i<P.length;i++)if(c.isPointInPath(P[i],xx,yy)){id=i+1;break}c.restore();return id}
function point(g,code){const r=root.PlakaIller[code-1];return [g.x+r[2]*g.s,g.y+r[3]*g.s]}
function desk(c,W,H,t=0){
 c.fillStyle='#2e2234';c.fillRect(0,0,W,H);
 for(let i=0;i<8;i++){const y=H*i/8;c.fillStyle=i%2?'#473039':'#4b333c';c.fillRect(0,y,W,H/8-1);line(c,0,y,W,y,2,'#2c2131')}
 const light=c.createRadialGradient(W*.52,H*.29,12,W*.52,H*.29,Math.max(W*.80,H*.53));light.addColorStop(0,'#d5a36e8c');light.addColorStop(.48,'#ac79564d');light.addColorStop(1,'#211a337d');c.fillStyle=light;c.fillRect(0,0,W,H);
 // The single lamp's warm cone across the upper desk is intentionally asymmetric.
 poly(c,[[W*.69,83],[W*.85,83],[W*.98,332],[W*.18,328]],'#f4cf8220');
}
function lamp(c,x,y,w=88){
 c.save();c.translate(x,y);
 line(c,w*.12,0,w*.12,53,7,'#382735');line(c,w*.12,14,-w*.4,45,7,'#382735');
 circ(c,-w*.38,43,6,'#bd8b50');
 poly(c,[[-w*.55,43],[w*.06,43],[w*.35,75],[-w*.83,75]],'#385a62');
 poly(c,[[-w*.74,74],[w*.26,74],[w*.19,81],[-w*.65,81]],'#f2c783');
 rect(c,-w*.47,78,w*.63,5,2,'#ffe7b0');
 c.restore();
}
function paperMap(c,g,state){
 // Folded paper keeps the map recognizable when labels are removed.
 c.save();
 const x=g.x-8,y=g.y-32,w=g.w+16,h=g.h+65;
 poly(c,[[x+3,y+7],[x+w-5,y+9],[x+w+5,y+h+6],[x-1,y+h+5]],'#372b37');
 poly(c,[[x+4,y],[x+w-6,y+2],[x+w,y+h-6],[x+1,y+h]],'#f0d5a9');
 for(let i=0;i<54;i++){let dx=hash(i,8)*w,dy=hash(i,22)*h;circ(c,x+dx,y+dy,.45+hash(i,31)*.7,'#b9956e35')}
 line(c,x+7,y+5,x+w-8,y+6,1.4,'#ffe5ba');
 poly(c,[[x+w-27,y+2],[x+w-6,y+2],[x+w,y+25],[x+w-26,y+18]],'#e4c89e');
 line(c,x+w*.33,y+3,x+w*.33,y+h-2,1.2,'#d5bc9a');line(c,x+w*.67,y+3,x+w*.67,y+h-3,1.2,'#d5bc9a');
 if(!state.hideText){txt(c,'TÜRKİYE',x+19,y+17,13,'#634a43','left','800');txt(c,'KAYIP KUZGUN DOSYASI',x+w-16,y+h-11,8,'#88715a','right','700')}
 // Compass on the actual paper, no busy labels.
 line(c,x+w-28,y+h-19,x+w-28,y+h-34,2,'#806957');poly(c,[[x+w-33,y+h-30],[x+w-28,y+h-39],[x+w-23,y+h-30]],'#a65e45');
 if(!state.hideText)txt(c,'K',x+w-28,y+h-44,7,'#806957');
 if(!P)P=paths();c.translate(g.x,g.y);c.scale(g.s,g.s);c.lineJoin='round';
 const colors={M:'#deb28c',E:'#c9bc85',A:'#d6a882',K:'#9db3a1',D:'#ce9985',G:'#d3b58f',I:'#b4a291'};
 for(let i=0;i<P.length;i++){const row=root.PlakaIller[i],code=i+1,done=state.captured?.includes(code),focused=state.hover===code,correct=state.reveal===code;
  c.fillStyle=correct?C.yellow:done?'#93bda0':focused?'#ffe39a':colors[row[0]]||'#d9c09b';c.fill(P[i]);
  c.strokeStyle=correct?'#913e32':'#8a6b57';c.lineWidth=correct?12:7;c.stroke(P[i])
 }
 c.restore();
}
function pin(c,x,y,scale=1,good=false,rot=0){
 c.save();c.translate(x,y);c.rotate(rot);c.scale(scale,scale);line(c,0,0,1,-18,1.8,'#684337');circ(c,1,-19,8,'#7b333a');circ(c,0,-21,7,good?'#dfb72c':'#d34b45');circ(c,-2,-23,2,'#fff1c5');c.restore();
}
function thread(c,g,pins,target,progress=1){
 if(!pins?.length)return;
 const pairs=pins.map(n=>point(g,n));
 for(let i=1;i<pairs.length;i++)line(c,...pairs[i-1],...pairs[i],2,'#b94841');
 if(target){const a=pairs.at(-1),b=point(g,target),x=a[0]+(b[0]-a[0])*progress,y=a[1]+(b[1]-a[1])*progress;line(c,...a,x,y,2,'#c84543')}
}
function safHouse(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);
 rect(c,0,23,55,42,2,'#e8c7a3');rect(c,5,27,45,37,0,'#f4dfb6');
 poly(c,[[-5,24],[27,1],[60,24],[49,30],[6,30]],'#b04b3f');line(c,0,23,54,23,2,'#743c3d');
 for(let k=0;k<3;k++){rect(c,8+k*15,32,10,13,1,'#6c4f56');rect(c,9+k*15,33,8,10,1,'#d6bd82');line(c,13+k*15,33,13+k*15,43,1.5,'#6c4f56')}
 rect(c,23,48,10,17,1,'#785249');
 line(c,5,47,51,47,2,'#84594c');line(c,5,48,22,64,2,'#84594c');line(c,50,48,34,64,2,'#84594c');
 rect(c,43,9,7,12,1,'#683e3f');c.restore();
}
function monument(c,x,y,s=1,kind='heritage'){
 if(kind==='house'){safHouse(c,x,y,s);return}
 c.save();c.translate(x,y);c.scale(s,s);
 if(kind==='baklava'){rect(c,-10,15,73,51,5,'#ad7242');rect(c,-6,19,65,43,3,'#ecd192');for(let a=0;a<3;a++)for(let b=0;b<3;b++){let x=-4+b*21,y=20+a*14;poly(c,[[x+9,y],[x+20,y+7],[x+9,y+14],[x,y+7]],'#bb792d');poly(c,[[x+9,y+3],[x+15,y+7],[x+9,y+11],[x+4,y+7]],'#d6ac53');circ(c,x+9,y+7,1.8,'#7f965d')}}
 else if(kind==='piyaz'){circ(c,24,33,32,'#694754');circ(c,24,30,31,'#e5bd91');circ(c,24,30,25,'#927656');for(let j=0;j<12;j++){let a=j*tau/12;rect(c,20+Math.cos(a)*17,27+Math.sin(a)*16,9,6,3,'#f1dfa8')}circ(c,24,30,6,'#c4523c');}
 else if(kind==='pillars'){rect(c,-11,58,75,7,3,'#aa8869');for(let i=0;i<2;i++){let x=i*37;rect(c,x,17,12,42,2,'#bca48a');rect(c,x-8,12,28,12,2,'#e0c5a4');line(c,x+4,28,x+8,49,2,'#92725c')}}
 else if(kind==='mosque'){rect(c,-12,56,77,9,2,'#b58b65');rect(c,1,27,50,31,2,'#e7ceaa');c.fillStyle='#a6a59a';c.beginPath();c.arc(26,27,25,Math.PI,0);c.fill();for(let x of [-5,56]){rect(c,x,12,7,45,2,'#ded0b7');poly(c,[[x-3,14],[x+3,-3],[x+10,14]],'#8f8a90')}rect(c,22,42,10,16,2,'#775c60')}
 else if(kind==='chimney'){for(let i=0;i<3;i++){let x=8+i*19,h=[51,62,44][i];poly(c,[[x-10,61],[x-5,61-h],[x+5,61-h],[x+10,61]],'#d2a575');poly(c,[[x-10,61-h],[x,48-h],[x+10,61-h]],'#926951')}}
 else if(kind==='terrace'){for(let i=0;i<4;i++){rect(c,-10+i*8,12+i*12,70-i*14,14,6,'#f2e6d1');rect(c,-6+i*8,16+i*12,62-i*14,5,2,'#83acaa')}}
 else if(kind==='walls'){rect(c,-10,30,73,34,2,'#8e817d');for(let i=0;i<5;i++)rect(c,-10+i*15,23,10,11,1,'#8e817d');rect(c,22,43,12,21,4,'#503e44')}
 else if(kind==='mound'){poly(c,[[-10,60],[7,42],[20,18],[39,16],[53,35],[68,60]],'#be9a74');line(c,3,53,58,53,3,'#967453');line(c,14,40,48,40,3,'#967453')}
 else if(kind==='tea'){rect(c,3,12,43,46,13,'#d28f64');rect(c,7,19,35,32,10,'#a64d35');rect(c,0,56,51,7,3,'#f4ddb4');line(c,2,12,47,12,3,'#ead2a7')}
 else if(kind==='food'){rect(c,-9,51,64,8,2,'#bb8c54');circ(c,23,31,30,'#f2dbaf');circ(c,23,31,24,'#c99562');for(let i=0;i<4;i++)rect(c,3+i*11,23,10,19,2,i%2?'#bb792f':'#dda84d')}
 else if(kind==='mountain'){poly(c,[[-12,60],[8,23],[21,36],[40,3],[69,60]],'#7e7c83');poly(c,[[27,23],[40,3],[51,25],[43,21],[36,27]],'#eee0cb')}
 else {rect(c,-7,59,67,7,2,'#978066');poly(c,[[-10,18],[26,0],[64,18]],'#bf986f');rect(c,-5,17,64,8,1,'#e7c89d');for(let i=0;i<4;i++){rect(c,-1+i*17,25,9,32,1,'#d4b68c');rect(c,-4+i*17,24,15,5,1,'#ebd1a6');rect(c,-3+i*17,53,13,5,1,'#b89573')}}
 c.restore();
}
function popUp(c,g,code,theme,progress,img){
 const [px,py]=point(g,code),p=clamp(progress??1,0,1),s=Math.max(.2,p),W=g.w;
 const cx=clamp(px,g.x+68,g.x+W-84),cy=py+13,baseY=cy,kind=theme||'heritage';
 c.save();c.translate(cx,baseY);c.scale(s,s);
 // A raised cream paper flap folds out of the province like a little book.
 poly(c,[[-64,7],[59,8],[78,-9],[-50,-19]],'#5c394a90');
 poly(c,[[-65,3],[58,4],[70,-14],[-51,-19]],'#f2ddb4');
 poly(c,[[-51,-19],[70,-14],[65,-38],[-46,-48]],'#ddbe8d');
 line(c,-49,-18,67,-14,2,'#9c795d');
 if(kind==='house'){safHouse(c,-55,-82,.84);safHouse(c,-13,-100,.95)}
 else {monument(c,-47,-91,1.1,kind)}
 // Suitcase in front of the revealed site, with the real Kuzgo art.
 rect(c,22,-26,31,29,4,'#ad7144');rect(c,26,-22,23,22,2,'#c58f57');line(c,29,-25,29,-3,2,'#754d41');line(c,45,-25,45,-3,2,'#754d41');line(c,31,-29,44,-29,3,'#5b3838');
 if(img?.complete&&img.naturalWidth){const hh=89,ww=hh*img.naturalWidth/img.naturalHeight;c.drawImage(img,35-ww*.10,-hh-11,ww,hh)}
 pin(c,px-cx,py-baseY,.85,true);
 c.restore();
}
function cup(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);circ(c,2,3,21,'#47303f');circ(c,0,0,21,'#ecd7ae');circ(c,0,0,15,'#a78057');circ(c,0,0,12,'#75503d');c.strokeStyle='#ecd7ae';c.lineWidth=5;c.beginPath();c.arc(16,0,7,-1.5,1.5);c.stroke();c.restore();
}
function parcel(c,x,y,w,h,open=true){
 c.save();c.translate(x,y);
 rect(c,4,7,w,h,9,'#392532');
 rect(c,0,0,w,h,8,'#ab7752');rect(c,8,9,w-16,h-20,5,'#7e4f39');
 if(open){poly(c,[[0,3],[w,3],[w-20,-27],[18,-27]],'#dbb182');line(c,18,-25,w-21,-25,1.5,'#aa7957');poly(c,[[0,2],[8,9],[8,h-10],[0,h]],'#bb8a62');poly(c,[[w,2],[w-8,9],[w-8,h-10],[w,h]],'#b27d56')}
 else {rect(c,0,0,w,h,8,'#d5a777');rect(c,w*.42,0,w*.15,h,0,'#efd2a1')}
 c.restore();
}
function evidence(c,o,x,y,w,h,i=0){
 c.save();c.translate(x+w/2,y+h/2);c.rotate([-.08,.07,.045,-.06][i%4]);const sw=w*.87,sh=h*.83;
 if(!o.open){rect(c,-sw/2+2,-sh/2+6,sw,sh,5,'#493140');rect(c,-sw/2,-sh/2,sw,sh,5,'#dcb083');poly(c,[[-sw/2,-sh/2],[0,-sh*.03],[sw/2,-sh/2]],'#edc995');line(c,-sw/2,sh/2,0,-sh*.03,1.5,'#ad7c58');line(c,sw/2,sh/2,0,-sh*.03,1.5,'#ad7c58');circ(c,0,-sh*.02,12,'#a73e48');circ(c,0,-sh*.02,8,'#d56363');c.restore();return }
 if(o.type==='plate'){
  const r=Math.min(sw,sh)*.42;circ(c,4,7,r,'#493140');circ(c,0,0,r,'#e4c1a1');circ(c,0,0,r*.85,'#f9e9bf');circ(c,0,0,r*.65,'#bf8550');for(let j=0;j<6;j++){let a=j*tau/6;circ(c,Math.cos(a)*r*.40,Math.sin(a)*r*.40,r*.12,'#dda34c')}
 }else if(o.type==='stone'){
  const a=sw*.27,b=sh*.36;poly(c,[[-a+3,-b+6],[a*.4,-b*1.1+6],[a*1.2,1],[a*.83,b+7],[-a,b+9],[-a*1.2,0]],'#493240');
  poly(c,[[-a,-b],[a*.4,-b*1.1],[a*1.2,-b*.17],[a*.83,b],[-a,b+.5],[-a*1.2,0]],'#a98d82');poly(c,[[-a,-b],[a*.4,-b*1.1],[a,-b*.42],[-a*.15,-b*.17]],'#dfc3aa');line(c,-a*.2,-b*.2,a*.36,b*.62,2.2,'#705b5d');line(c,-a*.24,b*.55,-a*.54,b*.27,2.2,'#8d7770');line(c,a*.4,-b*.42,a*.8,-b*.15,1.6,'#8d7770');
 }else if(o.type==='ticket'){
  rect(c,-sw*.5+3,-sh*.33+5,sw,sh*.66,5,'#48323d');rect(c,-sw*.5,-sh*.33,sw,sh*.66,5,'#e7ba60');line(c,sw*.24,-sh*.28,sw*.24,sh*.28,1.5,'#b6864d');for(let j=0;j<5;j++)line(c,-sw*.40,-sh*.13+j*7,sw*.12,-sh*.13+j*7,1.8,'#9e6945');for(let j=-3;j<4;j++)circ(c,sw*.49,j*7,3,'#8b5946');rect(c,sw*.27,-sh*.17,sw*.13,sh*.10,2,'#ac6c48');
 }else {
  rect(c,-sw*.47+3,-sh*.43+6,sw*.94,sh*.86,3,'#48323c');rect(c,-sw*.47,-sh*.43,sw*.94,sh*.86,3,'#fff0d0');rect(c,-sw*.40,-sh*.36,sw*.80,sh*.62,2,'#8aa1a0');poly(c,[[-sw*.40,sh*.26],[-sw*.03,-sh*.31],[sw*.17,sh*.26]],'#c9ae7a');poly(c,[[-sw*.06,sh*.26],[sw*.19,-sh*.20],[sw*.40,sh*.26]],'#567573');circ(c,sw*.23,-sh*.17,6,'#f5d287')
 }
 c.restore()
}
function layout(W,H){const w=Math.min(W-34,510),left=(W-w)/2;return {map:mapLayout(W,H,{top:Math.min(146,H*.19),left,width:w}),parcel:{x:18,y:Math.min(398,H*.54),w:W-36,h:Math.min(286,H*.38)}}}
function desktopPlayLayout(W,H){const mt=103,parcelH=Math.max(165,Math.min(310,H*.31)),mw=Math.min(W-48,(H-mt-53-18-parcelH)/.4225),pw=Math.min(W-36,Math.max(520,Math.min(660,mw))),map=mapLayout(W,H,{top:mt,left:(W-mw)/2,width:mw}),py=map.y+map.h+53;return {map,parcel:{x:(W-pw)/2,y:py,w:pw,h:H-py-18}}}
function hardScene(c,W,H,puzzle,assignment,won,desktop=false){desk(c,W,H);lamp(c,W*.83,7,76);for(let i=0;i<3;i++){const n=puzzle.codes[i],x=W*(i+.5)/3,y=H*.57,w=Math.min(W/3-12,desktop?Math.min(250,W*.23):112),h=Math.min(H*.35,desktop?162:82);c.save();c.translate(x,y);rect(c,-w*.19,-h*.7,w*.38,h*.28,4,'#372637');rect(c,-w*.15,-h*.66,w*.3,h*.17,2,'#b58b5b');rect(c,-w/2+3,-h/2+5,w,h,9,'#372735');rect(c,-w/2,-h/2,w,h,8,won?'#c49950':'#ae674b');line(c,-w*.29,-h*.48,-w*.29,h*.48,5,'#e3b16f');line(c,w*.29,-h*.48,w*.29,h*.48,5,'#e3b16f');rect(c,-w*.21,-h*.11,w*.42,h*.23,4,'#e6d0ab');txt(c,String(n).padStart(2,'0'),0,0,18,'#634638');txt(c,root.SehirIlAdlari[n-1],0,h*.74,12,'#ffe5bc');for(let j=0;j<2;j++)circ(c,(j-.5)*17,h*.99,5,j<assignment.filter(a=>a===n).length?'#ffd246':'#514153');c.restore()}}
function resultScene(c,W,H,rounds,img,desktop=false){desk(c,W,H);lamp(c,W*.83,7,76);const mw=desktop?Math.min(W-48,(H-225)/.4225):W-32,g=mapLayout(W,H,{top:80,left:(W-mw)/2,width:mw});paperMap(c,g,{captured:rounds.map(r=>r.round.code),hideText:true});for(let i=0;i<rounds.length;i++){const r=rounds[i],x=W*(i+.5)/rounds.length,y=H-20;c.save();c.translate(x,y);if(desktop)c.scale(Math.min(1.8,(H-g.y-g.h-10)/100),Math.min(1.8,(H-g.y-g.h-10)/100));poly(c,[[-54,0],[51,0],[57,-17],[-46,-22]],'#e8c998');monument(c,-27,-75,.8,r.round.landmark);pin(c,7,-15,.65,true);if(i===rounds.length-1&&img?.complete&&img.naturalWidth){let hh=62,ww=hh*img.naturalWidth/img.naturalHeight;c.drawImage(img,17,-hh-12,ww,hh)}c.restore()}return g}
function sahne(c,state){
 const {W,H,t=0}=state,l=state.layout||layout(W,H),g=l.map;
 desk(c,W,H,t);
 paperMap(c,g,state);
 lamp(c,W*.83,4,69);
 thread(c,g,state.pins,state.reveal||state.wrongTarget,state.threadProgress??1);
 for(const n of state.pins||[]){if(n===state.reveal)continue;const [x,y]=point(g,n);pin(c,x,y,.9,false,-.08)}
 if(state.reveal){popUp(c,g,state.reveal,state.landmark,state.pop??1,state.kuzgoImage);const [px,py]=point(g,state.reveal);pin(c,px,py,.76,true);if(state.birdLine){const ww=Math.min(g.w-10,Math.max(120,state.birdLine.length*6+16));rect(c,g.x+3,g.y-17,ww,22,8,'#fff0d0');txt(c,state.birdLine,g.x+3+ww/2,g.y-6,10,'#3d2940','center','700')}}
 cup(c,38,state.menu?H*.65:g.y+g.h+37,.66);
 // A red thread spool ties the clue and the first pin into the scene.
 c.save();c.translate(W-52,state.menu?H*.67:g.y+g.h+43);c.scale(.76,.76);rect(c,-22,-11,44,22,7,'#b74d47');for(let j=0;j<7;j++)line(c,-17+j*5,-9,-17+j*5,9,2,'#d96a5a');circ(c,-22,0,12,'#aa815e');circ(c,-22,0,4,'#513b3e');c.restore();
 const v=l.parcel;parcel(c,v.x,v.y,v.w,v.h,!!state.objects?.length);if(state.menu){line(c,v.x+v.w*.5,v.y+3,v.x+v.w*.5,v.y+v.h-4,2,'#af7052');line(c,v.x+5,v.y+v.h*.48,v.x+v.w-5,v.y+v.h*.48,2,'#a97551');circ(c,v.x+v.w*.5,v.y+v.h*.48,7,'#9d5141')}
 const gap=10,iw=(v.w-28-gap)/2,ih=(v.h-26-gap)/2;if(state.menu&&state.kuzgoImage?.complete&&state.kuzgoImage.naturalWidth&&state.menuBird){const hh=Math.min(H*.31,126),ww=hh*state.kuzgoImage.naturalWidth/state.kuzgoImage.naturalHeight;c.save();c.globalAlpha=.23;circ(c,W-57,v.y+v.h*.13,ww*.44,'#332238');c.restore();c.drawImage(state.kuzgoImage,W-ww-12,v.y-hh+8,ww,hh)}
 for(let i=0;i<(state.menu?0:4);i++)evidence(c,state.objects?.[i]||{open:false},v.x+14+(i%2)*(iw+gap),v.y+13+Math.floor(i/2)*(ih+gap),iw,ih,i);
 if(state.hover&&!state.reveal){
 const [px,py]=point(g,state.hover),cx=clamp(px,50,W-50),cy=clamp(py-58,45,H-45);
 c.save();circ(c,cx,cy,43,'#47303f');circ(c,cx,cy,40,'#f3d7a4');c.beginPath();c.arc(cx,cy,37,0,tau);c.clip();c.translate(cx,cy);c.scale(g.s*1.7,g.s*1.7);const row=root.PlakaIller[state.hover-1];c.translate(-row[2],-row[3]);for(let i=0;i<P.length;i++){c.fillStyle=i===state.hover-1?'#ffd23f':'#ceb193';c.fill(P[i]);c.strokeStyle='#886a57';c.lineWidth=6;c.stroke(P[i])}c.restore();if(!state.hideText){rect(c,cx-47,cy+28,94,22,10,'#30283f');txt(c,root.SehirIlAdlari?.[state.hover-1]||String(state.hover),cx,cy+39,11,'#fff0d0')}
 }
 return l;
}
root.DedektifCizim={sahne,layout,desktopPlayLayout,mapLayout,point,hit,paperMap,pin,resultScene,thread,popUp,C,hardScene,evidence};
})(window);
