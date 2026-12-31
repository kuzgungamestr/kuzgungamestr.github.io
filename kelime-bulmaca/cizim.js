/* Kelime Rotası — Canvas-only neighbourhood, tram and passenger.
   Renderer reads the scene state; it does not decide rules, score or input. */
(function(root){
'use strict';
const C={navy:'#1b1846',road:'#75637f',cream:'#fff2d1',rail:'#855521',red:'#d8343c',gold:'#ffd23f',orange:'#ff7a3c',unseen:'#e6dcf0',ink:'#261d45'};
const tau=2*Math.PI, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const poly=(c,pts,col)=>{c.beginPath();c.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)c.lineTo(...pts[i]);c.closePath();c.fillStyle=col;c.fill()};
const box=(c,x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),Math.min(r,w/2,h/2));c.fill()};
const circle=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
const line=(c,x,y,X,Y,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
const hash=(x,y,seed=0)=>{let z=Math.imul(x+137,0x27d4eb2d)^Math.imul(y+79,0x165667b1)^Math.imul(seed+5,0x85ebca6b);z=Math.imul(z^(z>>>15),0x2c1b3c6d);return ((z^(z>>>12))>>>0)/4294967296};
const font=(size)=>`${size}px "Paytone One",sans-serif`;
const text=(c,s,x,y,size,col)=>{c.font=font(size);c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)};
const roofColors=[['#d16646','#b34d37','#ae493a'],['#e2924d','#c47636','#b66235'],['#ab5578','#8e4165','#79395e'],['#c4574d','#a7453e','#963b39'],['#8f6d9e','#75577f','#68476f']];
// The desktop district is drawn in a softer twilight palette; only tracks,
// active letter stones and the tram should be high-contrast focal points.
const duskRoofs=[['#82676a','#6d575d','#614e55'],['#8b705d','#725e51','#624f4c'],['#79617a','#65576d','#564d65'],['#845e60','#6c5359','#5b4851'],['#6c607b','#585269','#4b485f']];
function quietRoof(c,x,y,w,h,k,seed,outer){
 const pad=Math.max(2,Math.min(w,h)*.055),rx=x+pad,ry=y+pad,ww=w-pad*2,hh=h-pad*2;
 c.save();if(outer)c.globalAlpha=.48;
 if(k>.82){box(c,rx,ry,ww,hh,Math.min(w,h)*.10,'#4f635f');box(c,rx+ww*.32,ry,ww*.34,hh,1,'#6a6b63');const r=Math.min(ww,hh)*.16;circle(c,rx+ww*.20,ry+hh*.69,r,'#35564f');circle(c,rx+ww*.18,ry+hh*.63,r*.88,'#57776a');if(k>.93){circle(c,rx+ww*.77,ry+hh*.27,r,'#385b53');circle(c,rx+ww*.74,ry+hh*.23,r*.86,'#607b6c')}}
 else{const v=duskRoofs[Math.floor(k*duskRoofs.length/.82)%duskRoofs.length];box(c,rx+1,ry+3,ww,hh,Math.min(w,h)*.07,'#28253c');box(c,rx,ry,ww,hh-1,Math.min(w,h)*.07,v[0]);poly(c,[[rx+ww*.07,ry+hh-2],[rx+ww*.47,ry+hh*.47],[rx+ww*.55,ry+hh*.47],[rx+ww*.93,ry+hh-2]],v[1]);poly(c,[[rx+ww*.93,ry+hh-2],[rx+ww*.55,ry+hh*.47],[rx+ww*.93,ry+hh*.10]],v[2]);if(seed>.70&&!outer){const sm=Math.min(ww,hh);box(c,rx+ww*.72,ry+hh*.18,sm*.12,sm*.14,2,'#a79877')}}
 c.restore();
}
function roof(c,x,y,w,h,k,seed){
 const pad=Math.max(1.1,Math.min(w,h)*.045),rx=x+pad,ry=y+pad,ww=w-pad*2,hh=h-pad*2;
 if(k>.85){ // Courtyard, paving and orange tree lamps.
  box(c,rx,ry,ww,hh,w*.12,'#839966');box(c,rx+ww*.31,ry,ww*.38,hh,0,'#bdb584');
  circle(c,rx+ww*.22,ry+hh*.72,ww*.21,'#43795d');circle(c,rx+ww*.19,ry+hh*.64,ww*.2,'#54a17a');
  if(k>.93){circle(c,rx+ww*.76,ry+hh*.24,ww*.18,'#486e50');circle(c,rx+ww*.72,ry+hh*.19,ww*.17,'#73aa68')}
  return;
 }
 const v=roofColors[Math.floor(k*roofColors.length/.85)%roofColors.length];
 box(c,rx,ry+2,ww,hh,w*.09,'#533b5a');box(c,rx,ry,ww,hh-1,w*.075,v[0]);
 poly(c,[[rx+ww*.06,ry+hh-2],[rx+ww*.44,ry+hh*.47],[rx+ww*.57,ry+hh*.47],[rx+ww*.94,ry+hh-2]],v[1]);
 poly(c,[[rx+ww*.94,ry+hh-2],[rx+ww*.57,ry+hh*.47],[rx+ww*.94,ry+hh*.1]],v[2]);
 const sm=Math.min(ww,hh);if(seed>.27)box(c,rx+ww*.68,ry+hh*.18,sm*.17,sm*.19,2,'#ffedbc');
 if(seed>.75){box(c,rx+ww*.12,ry+hh*.14,ww*.14,hh*.20,2,'#684050');box(c,rx+ww*.10,ry+hh*.12,ww*.19,hh*.07,1,'#fff0c2')}
}
// Station shelter behind the desktop controls. The foreground control sign is
// intentionally quiet; a covered platform and two small lamps supply context.
function quietStation(c,x,W,H){
 const bw=W-x;if(bw<280)return;
 c.fillStyle='#302b42';c.fillRect(x,0,bw,H);
 const pad=Math.max(16,bw*.06),bx=x+pad,ww=bw-2*pad,top=Math.max(48,H*.11),bottom=H-top;
 box(c,bx+4,top+6,ww,bottom-top,22,'#252137');box(c,bx,top,ww,bottom-top,22,'#40374c');
 box(c,bx+12,top+12,ww-24,Math.min(64,H*.09),14,'#514556');
 for(const f of [.22,.78]){const lx=bx+ww*f;line(c,lx,top+18,lx,top+35,3,'#74605e');circle(c,lx,top+40,7,'#a99977')}
 const y=bottom-48;box(c,bx+18,y,ww-36,26,8,'#504657');
 line(c,bx+28,y+13,bx+ww-28,y+13,2,'#685b66');
}
function layout(p,W,H,top=65,sceneBottom=Math.min(434,H*.57)){
 const sx=Math.min(W>620&&H>=551?84:W>620?73:43, Math.floor((W-26)/p.w), Math.floor((sceneBottom-top-10)/p.h));
 return {x:(W-sx*p.w)/2,y:top+(sceneBottom-top-sx*p.h)/2,s:sx,w:p.w,h:p.h,bottom:sceneBottom};
}
const pos=(e,i)=>[e.x+(e.dir==='across'?i:0),e.y+(e.dir==='down'?i:0)];
const cellKey=(x,y)=>x+','+y;
const center=(g,x,y)=>[g.x+(x+.5)*g.s,g.y+(y+.5)*g.s];
function route(c,g,e,len=Infinity){
 const n=Math.min(e.answer.length,len);if(n<=0)return;
 const [x,y]=center(g,...pos(e,0));const [X,Y]=center(g,...pos(e,n-1));const s=g.s,h=e.dir==='across',d=s*.36,ext=s*.44;
 c.save();c.globalAlpha=.93;
 for(const sign of [-1,1]){if(h){line(c,x-ext,y+sign*d,X+ext,Y+sign*d,s*.065,C.rail);line(c,x-ext,y+sign*d-1,X+ext,Y+sign*d-1,s*.025,'#fce5a0')}
 else {line(c,x+sign*d,y-ext,X+sign*d,Y+ext,s*.065,C.rail);line(c,x+sign*d-1,y-ext,X+sign*d-1,Y+ext,s*.025,'#fce5a0')}}
 c.restore();
}
function tramTop(c,x,y,s,angle=0,t=0){
 c.save();c.translate(x,y);c.rotate(angle);const w=s*.69,h=s*1.65; 
 // Direction is positive local y; cream roof and the chassis shadow imply depth.
 box(c,-w*.53+2,-h*.5+3,w*1.1,h,6,'#412a50');
 box(c,-w*.5,-h*.5,w,h,6,C.red);
 box(c,-w*.36,-h*.39,w*.72,h*.76,5,'#fff1c7');
 box(c,-w*.21,-h*.23,w*.42,h*.43,4,'#d9c6a2');
 box(c,-w*.41,-h*.32,w*.12,h*.65,2,'#b1232e');
 box(c,w*.29,-h*.32,w*.12,h*.65,2,'#b1232e');
 box(c,-w*.31,-h*.43,w*.62,h*.08,2,'#572a47');
 circle(c,-w*.29,h*.42,Math.max(2,s*.08),'#fff0ab');circle(c,w*.29,h*.42,Math.max(2,s*.08),'#fff0ab');
 const glow=c.createRadialGradient(0,h*.42,1,0,h*.52,s*.60);glow.addColorStop(0,'#ffec9c65');glow.addColorStop(1,'#ffec9c00');c.fillStyle=glow;c.beginPath();c.arc(0,h*.43,s*.6,0,tau);c.fill();
 c.restore();
}
function city(c,state){
 const {W,H,puzzle:p}=state,sceneW=state.sceneWidth||W,g=state.grid||layout(p,W,H,state.top||65,state.sceneBottom),s=g.s;
 const quiet=W>=900&&H>=551&&sceneW<W;
 c.fillStyle=quiet?'#363342':C.road;c.fillRect(0,0,W,H);if(quiet)quietStation(c,sceneW,W,H);
 const cells=new Map();for(const e of p.entries)for(let i=0;i<e.answer.length;i++){const [x,y]=pos(e,i),k=cellKey(x,y);if(!cells.has(k))cells.set(k,{x,y,entries:[]});cells.get(k).entries.push(e)}
 const solved=new Set(state.solved||[]),active=p.entries.find(e=>e.id===state.active),selected=new Set(active?[...active.answer].map((_,i)=>cellKey(...pos(active,i))):[]);
 // Extend the same neighbourhood past the board on all four sides.
 const built=new Set();
 if(quiet){c.save();c.beginPath();c.rect(0,0,sceneW,H);c.clip()}
 const lastCol=Math.ceil(((quiet?sceneW:W)-g.x)/s)+1,lastRow=Math.ceil((H-g.y)/s)+1;
 for(let row=-Math.ceil(g.y/s)-1;row<lastRow;row++)for(let col=-Math.ceil(g.x/s)-1;col<lastCol;col++){
   const x=g.x+col*s,y=g.y+row*s,k=cellKey(col,row);if(cells.has(k)||built.has(k))continue;
   const shape=hash(col,row,91),hue=hash(col,row,p.id||2),free=(a,b)=>!cells.has(cellKey(a,b))&&!built.has(cellKey(a,b));
   let cols=1,rows=1;
   const outer=quiet&&(col<-1||col>=g.w+1||row<-1||row>=g.h+1);
   if(outer&&col+1<lastCol&&row+1<lastRow&&free(col+1,row)&&free(col,row+1)&&free(col+1,row+1)) {cols=2;rows=2;}
   else if(hue<.84&&shape<.41&&col+1<lastCol&&free(col+1,row))cols=2;
   else if(hue<.84&&shape>.70&&row+1<lastRow&&free(col,row+1))rows=2;
   for(let a=0;a<cols;a++)for(let b=0;b<rows;b++)built.add(cellKey(col+a,row+b));
   if(quiet)quietRoof(c,x,y,s*cols,s*rows,hue,hash(row,col,71),outer);else roof(c,x,y,s*cols,s*rows,hue,hash(row,col,71));
 }
 if(quiet)c.restore();
 // Unbuilt tracks are pale stones. Solved stones are solid sunshine yellow.
 for(const [k,a] of cells){let x=g.x+a.x*s,y=g.y+a.y*s;
  const done=a.entries.some(e=>solved.has(e.id)),isSel=selected.has(k)&&!done;
  let bounce=0;if(state.wave?.[k]!=null)bounce=Math.sin(Math.PI*clamp(state.wave[k],0,1))*s*.13;else if(state.pulse?.key===k)bounce=Math.sin(Math.PI*clamp(state.pulse.progress,0,1))*s*.11;
  if(state.shake&&isSel)x+=Math.sin(state.shake*35)*s*.075*state.shake;
  const gap=Math.max(1.5,s*.055),w=s-gap*2,h=s-gap*2;
  box(c,x+gap,y+gap+s*.045,w,h,s*.12,'#55476e');box(c,x+gap,y+gap-bounce,w,h,s*.12,done?C.gold:isSel?C.orange:quiet?'#a8a4bb':C.unseen);
  if(isSel)box(c,x+gap+2.2,y+gap+2.2-bounce,w-4.4,h-4.4,s*.09,'#fffdf9');
 }
 for(const e of p.entries)if(solved.has(e.id))route(c,g,e,state.routeBuild?.id===e.id?state.routeBuild.len:Infinity);
 // Letters are painted by the renderer, not by an unrelated DOM grid.
 for(const [k,a] of cells){let x=g.x+a.x*s,y=g.y+a.y*s;
  const done=a.entries.find(e=>solved.has(e.id));let letter=done?done.answer[done.dir==='across'?a.x-done.x:a.y-done.y]:state.letters?.[k]||'';if(state.inFlight===k&&!done)letter='';
  if(letter&&!state.hideText){const bounce=state.wave?.[k]!=null?Math.sin(Math.PI*clamp(state.wave[k],0,1))*s*.13:state.pulse?.key===k?Math.sin(Math.PI*clamp(state.pulse.progress,0,1))*s*.11:0;if(state.shake&&selected.has(k)&&!done)x+=Math.sin(state.shake*35)*s*.075*state.shake;text(c,letter,x+s*.5,y+s*.53-bounce,s*.59,C.ink)}
  if(state.stolen===k&&!done){ // Feather placed on the missing tile.
   c.save();c.translate(x+s*.5,y+s*.5);c.rotate(-.45);poly(c,[[0,-s*.29],[s*.15,-s*.13],[s*.10,s*.14],[0,s*.26],[-s*.13,s*.10],[-s*.13,-s*.08]],'#4567a1');line(c,0,-s*.21,0,s*.28,1.6,'#27345f');c.restore()
  }
 }
 // The tram is part of the solved route, never attached to the UI.
 if(state.park){const q=state.park;box(c,q.x-s*.74,q.y-s*.39,s*1.48,s*.78,5,'#b4a7ab');for(const a of [-1,1])line(c,q.x-s*.69,q.y+a*s*.26,q.x+s*.69,q.y+a*s*.26,2,'#6e5364');tramTop(c,q.x,q.y,s*.75,q.angle||0,state.t)}
 if(state.tram){const t=state.tram,e=p.entries.find(e=>e.id===t.id)||active;if(e){const m=clamp(t.at,0,e.answer.length-1),[x,y]=center(g,e.x+(e.dir==='across'?m:0),e.y+(e.dir==='down'?m:0));tramTop(c,x,y,s,e.dir==='across'?-Math.PI/2:0,state.t)}}
 // The shared Kuzgo renderer carries a tile over an empty rooftop: no new mascot.
 if(state.kuzgo){let {x,y,letter}=state.kuzgo;const t=state.t||0;
  const bx=g.x+x*s,by=g.y+y*s;
  if(root.Kuzgo?.ciz)root.Kuzgo.ciz(c,bx,by,Math.min(64,s*1.55),t,{yon:-1,kanat:5,egim:-.08});
  if(letter){c.save();let tx=bx,ty=by+s*.77;if(state.kuzgo.flight){const f=state.kuzgo.flight,[a,b]=f.from.split(',').map(Number),[fx,fy]=center(g,a,b),p=clamp(f.p,0,1);tx=fx+(tx-fx)*p;ty=fy+(ty-fy)*p-Math.sin(p*Math.PI)*s*.5}c.translate(tx,ty);c.rotate(.1*Math.cos(t*3));box(c,-s*.33,-s*.30,s*.66,s*.66,4,'#b88327');box(c,-s*.35,-s*.35,s*.66,s*.66,4,C.gold);box(c,-s*.28,-s*.28,s*.52,s*.52,3,'#fffbef');if(!state.hideText)text(c,letter,0,0,s*.44,'#af751c');c.restore()}
  const bubble=state.kuzgo.bubble;if(bubble&&!state.hideText){
   c.font='600 14px Rubik,sans-serif';const bw=Math.min(262,Math.max(100,c.measureText(bubble).width+20)),bh=31;
   const options=[{x:clamp(bx-bw/2,5,sceneW-bw-5),y:by-s*1.3-bh},{x:clamp(bx-bw/2,5,sceneW-bw-5),y:by+s*1.25},{x:clamp(bx-bw-26,5,sceneW-bw-5),y:by-s*.55}];
   function overlaps(r){return r.y<57||r.y+bh>g.bottom||[...cells].some(([k,a])=>selected.has(k)&&r.x<g.x+(a.x+1)*s&&r.x+bw>g.x+a.x*s&&r.y<g.y+(a.y+1)*s&&r.y+bh>g.y+a.y*s)}
   const r=options.find(z=>!overlaps(z));if(r){box(c,r.x,r.y,bw,bh,13,'#fff');poly(c,[[clamp(bx,r.x+12,r.x+bw-12)-7,r.y+bh-1],[clamp(bx,r.x+12,r.x+bw-12)+7,r.y+bh-1],[clamp(bx,r.x+12,r.x+bw-12),r.y+bh+8]],'#fff');c.fillStyle=C.ink;c.font='600 14px Rubik,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(bubble,r.x+bw/2,r.y+bh/2,bw-12);}
  }
 }
 return g;
}
function sideTram(c,x,y,w,t=0){
 const h=w*.48;c.save();c.translate(x,y);const bounce=Math.sin(t*3)*1.2;c.translate(0,bounce);
 box(c,0,h*.96,w,h*.10,3,'#261d45');for(const a of [.2,.78]){circle(c,w*a,h*1.01,h*.12,'#2e253d');circle(c,w*a,h*1.01,h*.049,'#b5a3b5')}
 box(c,0,0,w,h,11,C.red);box(c,-3,-5,w+6,h*.15,10,'#a71e31');
 box(c,w*.035,h*.14,w*.93,h*.43,6,'#fff0cb');
 for(let i=0;i<5;i++){const wx=w*(.075+i*.18);box(c,wx,h*.19,w*.145,h*.34,5,'#7c4250');box(c,wx+2,h*.205,w*.145-4,h*.31,4,'#ffe096');if(i%2===0){circle(c,wx+w*.072,h*.41,h*.057,'#eeb282');box(c,wx+w*.025,h*.45,w*.095,h*.078,4,i===2?'#426c5c':'#59355e')}}
 box(c,w*.025,h*.64,w*.95,h*.048,0,C.gold);box(c,w*.04,h*.14,w*.075,h*.79,5,'#b22232');box(c,w*.885,h*.14,w*.075,h*.79,5,'#b22232');
 for(const a of [.01,.99])circle(c,w*a,h*.83,h*.055,'#fff0a8');
 box(c,w*.36,-h*.20,w*.28,h*.17,5,C.ink);text(c,'KELİME',w*.50,-h*.107,h*.11,C.gold);
 line(c,w*.59,-h*.20,w*.69,-h*.57,3,'#332344');c.restore();
}
function destination(c,x,y,w,theme=''){
 const t=theme.toLocaleLowerCase('tr-TR');c.save();c.translate(x,y);let category=/sofra|mutfak|yemek|kahve|kebap|çay|fırın|meyve|sebze|kahvaltı|tatlı|lokanta|bakkal|pazar|lezzet|baharat|simit|dondurma/.test(t)?'food':/doğa|orman|bahçe|çiçek|yayla|tarla|ağaç|kuş|kır|çiftlik|park/.test(t)?'garden':/okul|kitap|edebiyat|yaz|kütüphane|müze|tarih|sanat|film|sinema/.test(t)?'books':/deniz|göl|yüz|balık|plaj|liman|sahil/.test(t)?'sea':'travel';
 box(c,0,0,w,7,3,'#a67848');box(c,w*.09,5,w*.08,28,2,'#765039');box(c,w*.83,5,w*.08,28,2,'#765039');
 if(category==='food'){box(c,w*.03,-8,w*.40,9,4,'#fff3d7');circle(c,w*.25,-10,w*.105,'#d9983e');box(c,w*.55,-27,w*.16,27,4,'#fff2cb');box(c,w*.57,-24,w*.12,18,3,'#9c492b');box(c,w*.75,-16,w*.15,16,3,'#d34d42')}
 else if(category==='garden'){for(let i=0;i<3;i++){let X=w*(.19+i*.30);box(c,X-9,-15,18,15,3,'#cf8b50');line(c,X,-16,X,-35,3,'#397a51');circle(c,X,-37,7,['#ffce4a','#e36f74','#e4e1fe'][i])}}
 else if(category==='books'){for(let i=0;i<4;i++){const z=w*(.15+i*.18);box(c,z,-24-(i%2)*5,w*.14,24+(i%2)*5,3,['#d65a54','#ffe18b','#6596be','#7da77d'][i]);box(c,z+2,-8,w*.10,3,1,'#fff3df')}}
 else if(category==='sea'){box(c,w*.10,-30,w*.72,30,8,'#62b8c4');poly(c,[[w*.24,-12],[w*.74,-12],[w*.58,-2],[w*.31,-2]],'#a84b42');poly(c,[[w*.48,-14],[w*.48,-34],[w*.72,-14]],'#ffebad')}
 else {box(c,w*.10,-30,w*.40,30,5,'#a24b47');box(c,w*.19,-37,w*.21,8,3,'#e8c88e');box(c,w*.58,-22,w*.34,22,5,'#c09150');box(c,w*.67,-29,w*.17,7,2,'#e8c88e')}
 c.restore();
}
function evening(c,state){
 const {W,H}=state,base=state.base??H*.48,t=state.t||0;
 const sky=c.createLinearGradient(0,0,0,base);sky.addColorStop(0,'#2b245c');sky.addColorStop(1,'#854d7e');c.fillStyle=sky;c.fillRect(0,0,W,H);
 for(let i=0;i<38;i++){let x=hash(i,10)*W,y=hash(i,81)*base*.57;circle(c,x,y,hash(i,27)*1+.5,'#e5c9e0')}
 // skyline, distinct building heights and warm staggered windows.
 for(let layer=0;layer<2;layer++)for(let i=-1;i<Math.ceil(W/72)+1;i++){
  const w=70+hash(i,layer,4)*35,x=i*74-(layer?22:0),h=base*(.35+hash(i,layer,61)*.40),y=base-h;
  const col=layer?['#62446d','#7a4c6b','#543963'][Math.floor(hash(i,layer,99)*3)]:'#52365f';
  box(c,x,y,w,h+5,2,col);box(c,x-3,y-4,w+6,6,2,layer?'#533658':'#4d315b');
  for(let row=0;row<Math.floor(h/31);row++)for(let j=0;j<Math.floor(w/27);j++){const lit=hash(i*4+j,row,layer)>.39;circle(c,x+16+j*28,y+23+row*31,layer?9:7,lit?(layer?'#ffde8a':'#dcbf79'):'#432c54')}
 }
 // A wire draws across the whole street and the tram sits on rails.
 c.beginPath();c.moveTo(0,base*.39);c.quadraticCurveTo(W*.5,base*.46,W,base*.39);c.lineWidth=2;c.strokeStyle='#352541';c.stroke();
 c.fillStyle='#69516e';c.fillRect(0,base-19,W,25);line(c,0,base-12,W,base-12,3,'#b9a9bf');line(c,0,base-4,W,base-4,3,'#d5c0cf');
 const tw=Math.min(state.result?250:280,W*(state.result?(W<=350?.53:.65):.72)),tx=W>=850?(W-tw)*.5-45:(W-tw)*(state.result?.22:.37)+(state.result?0:Math.sin(t*.9)*3);poly(c,[[tx+3,base-tw*.10-15],[Math.max(0,tx-tw*.18),base-15],[Math.max(0,tx-tw*.18),base-45]],'#b88b75');sideTram(c,tx,base-tw*.48-15,tw,state.result?0:t);if(state.result)destination(c,tx+tw+10,base-35,Math.min(91,W-tx-tw-15),state.theme);
 if(state.kuzgoImage?.complete&&state.kuzgoImage.naturalWidth){
  const kh=Math.min(base*.32,124),kw=kh*state.kuzgoImage.naturalWidth/state.kuzgoImage.naturalHeight;
  c.drawImage(state.kuzgoImage,tx+tw-kw*.3,base-kh-11,kw,kh);
 }
 c.fillStyle=C.navy;c.fillRect(0,base+6,W,H-base-6);
}

/* The second journey begins at a real fork in the same neighbourhood. */
function transfer(c,state){
 const W=state.W,H=state.H,base=state.base||Math.min(H*.62,450),t=state.t||0,scale=Math.min(W/390,base/420),ox=(W-390*scale)/2,oy=(base-420*scale)/2;
 c.fillStyle='#1b1846';c.fillRect(0,0,W,H);c.save();c.beginPath();c.rect(0,0,W,base);c.clip();c.translate(ox,oy);c.scale(scale,scale);
 c.fillStyle='#75637f';c.fillRect(0,0,390,420);
 const path=(side)=>{c.beginPath();c.moveTo(195,415);c.lineTo(195,315);c.bezierCurveTo(195,255,side?303:87,258,side?303:87,198);c.lineTo(side?303:87,80)};
 // Same roof palette, a 44px open paving corridor remains around the rails.
 const tracks=[{x:195,y:400},{x:195,y:357},{x:195,y:310},{x:178,y:274},{x:212,y:274},{x:146,y:255},{x:244,y:255},{x:103,y:235},{x:287,y:235},{x:87,y:198},{x:303,y:198},{x:87,y:155},{x:303,y:155},{x:87,y:110},{x:303,y:110},{x:87,y:75},{x:303,y:75}];
 for(let y=-20;y<425;y+=44)for(let x=-15;x<400;x+=44){let cx=x+22,cy=y+22;if(tracks.some(q=>Math.hypot(q.x-cx,q.y-cy)<48))continue;roof(c,x,y,44,44,hash(x,y,52),hash(y,x,91))}
 c.lineJoin='round';c.lineCap='round';
 for(let side=0;side<2;side++){path(side);c.lineWidth=57;c.strokeStyle='#5a4866';c.stroke();path(side);c.lineWidth=48;c.strokeStyle='#d9cfe5';c.stroke();path(side);c.lineWidth=34;c.strokeStyle=side?'#8ac9bc':'#ffd23f';c.stroke();path(side);c.lineWidth=20;c.strokeStyle=side?'#406f70':'#895c31';c.stroke();path(side);c.lineWidth=14;c.strokeStyle='#d9cfe5';c.stroke();path(side);c.setLineDash([2,12]);c.lineWidth=17;c.strokeStyle='#9b879e';c.stroke();c.setLineDash([])}
 // Rail-switch lever and two station islands.
 for(let side=0;side<2;side++){let x=side?303:87,y=95,col=side?'#81cbbb':'#ffd23f';box(c,x-45,y-42,90,88,12,'#49365d');box(c,x-45,y-47,90,88,12,col);box(c,x-38,y-39,76,69,8,'#fff2d2');
  for(let i=0;i<(side?3:2);i++){let xx=x-(side?25:18)+i*17;box(c,xx,y-24+i%2*4,14,37-i%2*4,3,side?['#376777','#517ea0','#398578'][i]:['#d47734','#ba5849'][i]);line(c,xx+3,y-15,xx+11,y-15,1.8,'#fff4d7');line(c,xx+3,y-9,xx+11,y-9,1.4,'#fff4d7')}
  circle(c,x-28,y+43,9,'#2b244c');circle(c,x+28,y+43,9,'#2b244c');circle(c,x-28,y+43,4,col);circle(c,x+28,y+43,4,col)
 }
 box(c,176,270,38,39,8,'#493660');box(c,185,278,20,24,4,'#e1cbb7');c.save();c.translate(195,289);c.rotate(state.choice===1?.55:state.choice===0?-.55:Math.sin(t*2)*.1);line(c,0,9,0,-14,5,'#533b5a');circle(c,0,-15,5,'#ffdd83');c.restore();
 let u=state.progress||0;let x=195,y=357,angle=Math.PI;if(u){const edge=state.choice===1?303:87;if(u<.2){y=357-42*u/.2}else if(u<.8){const v=(u-.2)/.6,z=1-v;x=z*z*z*195+3*z*z*v*195+3*z*v*v*edge+v*v*v*edge;y=z*z*z*315+3*z*z*v*255+3*z*v*v*258+v*v*v*198;const dx=6*z*v*(edge-195),dy=3*z*z*(255-315)+6*z*v*(258-255)+3*v*v*(198-258);angle=Math.atan2(-dx,dy)}else{x=edge;y=198-92*(u-.8)/.2}}
 tramTop(c,x,y,46,angle,t);
 if(state.kuzgoImage?.complete&&state.kuzgoImage.naturalWidth){c.drawImage(state.kuzgoImage,260,284,83,92)}
 c.restore();
}
function sahne(c,state){if(state.kind==='city')return city(c,state);return evening(c,state)}
root.RotaCizim={sahne,city,evening,transfer,layout,center,tramTop,sideTram,C};
})(typeof window!=='undefined'?window:globalThis);
