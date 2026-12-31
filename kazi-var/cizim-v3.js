/* Kazı Var — V3 art direction. Rendering only: V1/V2 deterministic rules and saves are untouched. */
(function(root){
'use strict';
const old=root.KaziCizim,W=390,H=760,TAU=Math.PI*2;
const path='/kazi-var/sanat/',images={},cache=new Map();
const groups=['marble','cassette','cap','paper','key','watch','car','ring','top','radio','glass','bottle','cup','pen','pot','dish','tile','coin','lamp','amphora','seal','stag','ingot','rock','pipe'];
const files={world:'mahalle.webp',atlas:'eserler.webp',operator:'dede.webp'};
const ready=Promise.all(Object.entries(files).map(([k,file])=>new Promise(resolve=>{if(typeof Image==='undefined'){resolve(false);return}const im=new Image();images[k]=im;im.onload=()=>{cache.clear();resolve(true)};im.onerror=()=>resolve(false);im.src=path+file})));
const loaded=k=>!!images[k]?.naturalWidth;
function box(c,x,y,w,h,r=6){c.beginPath();c.roundRect(x,y,w,h,r)}
function rect(c,col,x,y,w,h,r=0){c.fillStyle=col;if(r){box(c,x,y,w,h,r);c.fill()}else c.fillRect(x,y,w,h)}
function dot(c,col,x,y,r,ry=r){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(.1,r),Math.max(.1,ry),0,0,TAU);c.fill()}
function line(c,col,w,points){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
function gradient(c,x,y,x2,y2,stops){const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([p,v])=>g.addColorStop(p,v));return g}
function glow(c,x,y,r,color='rgba(255,190,83,.28)',end='rgba(255,190,83,0)'){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,end);c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
function ring(c,col,width,x,y,r,a=0,b=TAU){c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
function canvas(w,h){const v=document.createElement('canvas');v.width=w;v.height=h;return v}
const grades=[['#ffd18e',.04],['#b3e8d5',.10],['#6ec9e6',.14],['#d9a7aa',.14],['#8d8cc9',.24]];
function environment(c,depth=0){
 const key='world-'+depth;
 if(!cache.has(key)){
  const v=canvas(780,1520),d=v.getContext('2d');d.scale(2,2);
  if(loaded('world')){const im=images.world;const split=Math.round(im.naturalHeight*.25);d.drawImage(im,0,0,im.naturalWidth,split,0,0,W,166);d.drawImage(im,0,split,im.naturalWidth,im.naturalHeight-split,0,166,W,H-166);}
  else {rect(d,gradient(d,0,0,0,H,[[0,'#183047'],[.22,'#d39252'],[.23,'#935c43'],[.57,'#59433c'],[1,'#162937']]),0,0,W,H);
    for(let y=180;y<760;y+=15)for(let x=7;x<390;x+=18){const v=Math.sin(x*1.73+y*.91);if(v>.56)dot(d,'#b28e7844',x+v*4,y,1.4+Math.abs(v),.8)}
  }
  const [col,alpha]=grades[depth%grades.length];d.save();d.globalAlpha=alpha;d.globalCompositeOperation='soft-light';rect(d,col,0,166,W,H-166);d.restore();
  rect(d,gradient(d,0,170,0,H,[[0,'rgba(7,20,26,.01)'],[.65,'rgba(9,20,28,.05)'],[1,'rgba(7,20,27,.28)']]),0,166,W,H-166);
  rect(d,gradient(d,0,0,W,0,[[0,'rgba(3,14,20,.32)'],[.13,'rgba(3,14,20,0)'],[.87,'rgba(3,14,20,0)'],[1,'rgba(3,14,20,.32)']]),0,166,W,H-166);
  cache.set(key,v);
 }c.drawImage(cache.get(key),0,0,W,H)
}
// The atlas is a single original 5-by-5 sheet. Trim each cell's alpha once, to keep the physical radius legible.
const atlasBounds=[[34, 40, 190, 194], [270, 51, 221, 171], [521, 50, 207, 177], [764, 47, 221, 177], [1048, 20, 160, 229], [45, 261, 161, 233], [262, 303, 235, 163], [528, 296, 199, 166], [780, 266, 183, 225], [1013, 272, 225, 206], [25, 518, 211, 213], [338, 505, 90, 234], [517, 548, 221, 162], [777, 513, 200, 212], [1033, 506, 184, 246], [15, 752, 231, 229], [276, 764, 206, 239], [514, 764, 217, 214], [759, 760, 210, 203], [1048, 752, 156, 231], [29, 1016, 214, 211], [290, 1003, 173, 230], [501, 1027, 243, 187], [758, 1014, 229, 207], [1017, 1014, 213, 206]];
function getAtlas(){if(!loaded('atlas'))return null;return atlasRects}
const atlasRects=Object.fromEntries(groups.map((k,i)=>{let [x,y,w,h]=atlasBounds[i];return[k,{x,y,w,h}]}));
function sprite(c,o,x,y,r){
 const type=o.kind||'rock',a=getAtlas()?.[type];
 if(!a){old.object(c,{...o,x,y,r,buried:false,target:false,revealed:false},0);return}
 const size=r*2.14,scale=size/Math.max(a.w,a.h),dw=a.w*scale,dh=a.h*scale;
 c.save();
 // Subtle variations distinguish specimens that share a silhouette without changing the collection IDs.
 if(o.id==='dugme')c.filter='hue-rotate(125deg) saturate(.65)';
 else if(o.id?.includes('gumus')||o.id==='roma_br')c.filter='saturate(.35) brightness(1.18)';
 else if(o.id==='iznik_gemi'||o.id==='iznik_tas')c.filter='hue-rotate(22deg)';
 else if(o.id==='iznik_pul'||o.id==='iznik_sarma')c.filter='hue-rotate(-28deg)';
 else if(o.id==='roma_cam'||o.id==='roma_kaburga')c.filter='hue-rotate(22deg) saturate(.78)';
 c.drawImage(images.atlas,a.x,a.y,a.w,a.h,x-dw/2,y-dh/2,dw,dh);c.restore();
 if(o.cracked&&type==='rock'){line(c,'#192b31',2,[[x-r*.25,y-r*.75],[x+r*.09,y-r*.1],[x-r*.17,y+r*.15],[x+r*.18,y+r*.75]]);}
}
function object(c,o,t=0){
 const {x,y,r=18}=o;c.save();
 if(o.buried){const sh=c.createRadialGradient(x,y+r*.4,0,x,y+r*.4,r*1.22);sh.addColorStop(0,'rgba(9,16,22,.72)');sh.addColorStop(1,'rgba(9,16,22,0)');dot(c,sh,x,y+r*.32,r*1.24,r*.85);}
 if(o.target){const pulse=.45+.16*Math.sin(t*3+x);glow(c,x,y,r*1.8,'rgba(255,205,91,.17)','rgba(255,205,91,0)');c.save();c.globalAlpha=pulse+.28;c.setLineDash([4,4]);ring(c,'#ffe3a1',1.6,x,y,r+6);c.restore();dot(c,'#f6cc64',x+r*.8,y-r*.8,3.3);dot(c,'#fff6bc',x+r*.8-.7,y-r*.8-.7,1.2);}
 sprite(c,o,x,y,r);
 if(o.revealed){const a=.8+.2*Math.cos(t*7);c.save();c.globalAlpha=a;glow(c,x+r*.4,y-r*.5,16,'rgba(255,222,98,.65)','rgba(255,222,98,0)');line(c,'#fff1a3',1.5,[[x+r*.4-5,y-r*.5],[x+r*.4+5,y-r*.5]]);line(c,'#fff1a3',1.5,[[x+r*.4,y-r*.5-5],[x+r*.4,y-r*.5+5]]);c.restore()}
 if(o.buried){const tint=gradient(c,x,y+r*.62,x,y+r*1.12,[[0,'rgba(118,77,45,0)'],[1,'rgba(55,31,31,.38)']]);rect(c,tint,x-r*.86,y+r*.55,r*1.72,r*.43,4);}
 c.restore()
}
function metal(c,x,y,r,angle){const g=gradient(c,x-r,y-r,x+r,y+r,[[0,'#e8cf95'],[.34,'#96704b'],[.55,'#594b42'],[1,'#c69c60']]);dot(c,'#0d2028',x+1,y+2,r+2);dot(c,g,x,y,r);ring(c,'#ecd7a780',1.4,x,y,r-2);dot(c,'#273c40',x,y,r*.57);for(let j=0;j<5;j++){let a=angle+j*TAU/5;line(c,'#bd976b',2,[[x+Math.cos(a)*r*.2,y+Math.sin(a)*r*.2],[x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72]])}dot(c,'#d6ba85',x,y,3)}
function beam(c,x,y,x2,y2,w=10){line(c,'#14242b',w+3,[[x+1,y+2],[x2+1,y2+2]]);line(c,gradient(c,x-5,y,x+7,y,[[0,'#6c4432'],[.39,'#d49b5c'],[.75,'#9d643b'],[1,'#553b31']]),w,[[x,y],[x2,y2]]);line(c,'#edbf8b99',1.4,[[x-2,y],[x2-2,y2]])}
function operator(c,t,strain=0){
 const im=images.operator;
 if(loaded('operator')){const h=112,w=h*im.naturalWidth/im.naturalHeight;c.save();c.translate(122-strain*3,162);c.rotate(strain*.035);c.drawImage(im,-w/2,-h,w,h);c.restore()}
 else{old.kuzgo(c,93,132,t);}
}
function rig(c,t,strain,crank){
 const a=crank||t*.15;glow(c,195,130,78,'rgba(252,186,82,.13)','rgba(252,186,82,0)');
 operator(c,t,strain);
 rect(c,gradient(c,0,151,0,173,[[0,'#efd5a3'],[.13,'#9c744f'],[.4,'#493d36'],[1,'#0d2025']]),79,151,235,19,4);
 for(let x=91;x<310;x+=35)dot(c,'#d3be87',x,157,1.6);
 beam(c,167,150,195,79,11);beam(c,227,150,195,79,11);beam(c,174,132,218,132,8);
 rect(c,gradient(c,0,88,0,142,[[0,'#b88a53'],[.25,'#e8ca87'],[.52,'#766243'],[1,'#4b3d32']]),167,94,55,43,8);
 for(let j=0;j<7;j++)line(c,'#5a4935b0',1.5,[[178+j*4.8,101],[178+j*4.8,129]]);
 metal(c,172,116,16,a);metal(c,220,116,15,-a);
 const ax=172+Math.cos(a)*15,ay=116+Math.sin(a)*15;line(c,'#342d28',4,[[172,116],[ax,ay],[ax-10,ay]]);dot(c,'#caa36b',ax-10,ay,4);
 beam(c,195,79,195,166,7);metal(c,195,166,9,a);
 }

function claw(c,x,y,angle,closed){c.save();c.translate(x,y);c.rotate(-angle);const g=gradient(c,-16,-8,18,20,[[0,'#f0d7a1'],[.18,'#a7c8c8'],[.51,'#55727a'],[.8,'#e0b66a'],[1,'#6b563f']]);line(c,'#17252b',8,[[0,-21],[0,-5]]);line(c,g,5,[[0,-21],[0,-5]]);dot(c,'#10262c',0,0,10);dot(c,g,0,-1,7);dot(c,'#fff3bf',-2,-3,2.1);const spread=closed?11:18;for(const dir of [-1,1]){const p=[[dir*4,3],[dir*spread,11],[dir*(spread-3),19],[dir*5,23]];line(c,'#12232a',8,p);line(c,g,5,p);line(c,'#d9e3cf',1.1,[[dir*4,3],[dir*spread,11],[dir*(spread-3),19]]);}c.restore()}
function rope(c,p,t,strain){const sag=Math.sin(t*7)*Math.min(3,strain*3),mid=[(195+p.x)/2+sag,(166+p.y)/2];line(c,'#14242a',4.8,[[195,166],mid,[p.x,p.y]]);line(c,strain>.65?'#ffbd76':'#e2c38a',2.5,[[195,166],mid,[p.x,p.y]]);line(c,'#fff0b266',.9,[[194.6,166],mid,[p.x-.4,p.y]])}
function cavity(c,h){const r=h.r||23,x=h.x,y=h.y;const grad=c.createRadialGradient(x,y,0,x,y,r*1.18);grad.addColorStop(0,'#111d28dd');grad.addColorStop(.72,'#252831aa');grad.addColorStop(1,'#58392800');dot(c,grad,x,y,r*1.18,r*.85);ring(c,'#c3926150',1.3,x,y,r,Math.PI,Math.PI*1.8);}
function scene(c,s={}){
 const t=s.reduce?0:s.t||0,depth=s.depth||0,angle=s.angle||0,p=s.hook||{x:195+Math.sin(angle)*30,y:166+Math.cos(angle)*30},held=s.held,strain=s.strain||0;
 environment(c,depth);
 for(const h of s.holes||[])cavity(c,h);
 for(let j=0;j<16;j++){const x=16+(j*53.81)%358,y=181+(j*75.12+(s.reduce?0:t*5*(j%2?1:-1)))%550;dot(c,'#f2c58a22',x,y,1.1+j%2*.5);}
 // Hook lamp casts a warm pool of light rather than revealing the answer.
 glow(c,p.x,p.y,64,'rgba(255,199,98,.16)','rgba(255,199,98,0)');
 for(const o of s.objects||[])if(!o.removed)object(c,o,t);
 if(s.bird){const b=s.bird;if(b.item&&(b.stage==='warn'||b.stage==='perch'))ring(c,'#ffe1a0',2,b.item.x,b.item.y,b.item.r+13,-.7,4.8);if(b.coin){if(b.item)object(c,{...b.item,x:b.x,y:b.y+24,r:Math.min(16,b.item.r),buried:false},t);else object(c,{kind:'coin',x:b.x,y:b.y+24,r:14},t)}old.kuzgo(c,b.x,b.y,t,b.air)}
 rig(c,t,strain,s.crank);
 if(s.phase==='swing'){const d=74;for(let j=1;j<=4;j++)dot(c,'#fce8b3',p.x+Math.sin(angle)*d*j/5,p.y+Math.cos(angle)*d*j/5,1.35)}
 rope(c,p,t,strain);
 if(held){const r=held.r||21,w=s.reduce?0:(s.pendulum||0);c.save();c.translate(p.x+Math.sin(w)*r*.8,p.y+17+r*.56);c.rotate(w);glow(c,0,0,r*1.5,'rgba(255,208,113,.15)','rgba(255,208,113,0)');object(c,{...held,x:0,y:0,buried:false,target:false},t);c.restore();if(held.fragile){const fx=p.x+r+14,fy=p.y+12;dot(c,'#a63f28',fx,fy,8);line(c,'#fff0be',2,[[fx,fy-4],[fx,fy+1]]);dot(c,'#fff0be',fx,fy+4,1);}}
 claw(c,p.x,p.y,angle,!!held);
 if(s.lastImpact&&s.t-s.lastImpact.t<.45&&!s.reduce){const q=Math.max(0,(s.t-s.lastImpact.t)/.45),x=s.lastImpact.x,y=s.lastImpact.y;c.save();c.globalAlpha=1-q;ring(c,'#ffdb91',2.4*(1-q)+.2,x,y,5+q*31);for(let j=0;j<16;j++){const a=j*2.4,d=7+q*(16+j%4*5);dot(c,j%3===0?'#f9d59b':'#ad8264',x+Math.cos(a)*d,y+Math.sin(a)*d+q*q*20,1.9+j%3,1.1+j%2)}c.restore()}
 if(s.water){glow(c,s.water.x,s.water.y,42,'rgba(100,224,230,.23)','rgba(100,224,230,0)');c.save();for(let i=0;i<15;i++){const a=(i*.09+t*1.1)%1;c.globalAlpha=1-a*.6;dot(c,'#9de8eb',s.water.x+Math.sin(i*3.8)*28*a,s.water.y-82*a+34*a*a,2.4,4.3-2*a)}c.restore()}
 if(s.phase==='settle'&&s.washed){const f=Math.max(0,1-(s.settle||0)/.5);glow(c,269,135,51,'rgba(255,221,134,.35)','rgba(255,221,134,0)');rect(c,'#26373b',242,150,53,9,4);object(c,{...s.washed,x:268,y:132-f*4,r:Math.min(22,s.washed.r),buried:false,target:true},t);for(let j=0;j<8;j++)dot(c,'#b5edf8',279-j*4,115+j*4+Math.sin(f*7+j)*2,1.5,2.5);}
 if(s.remaining!==undefined&&s.remaining<=10){rect(c,'#4b2726',0,0,W,4);rect(c,'#ff9a57',0,0,W*(s.remaining/10),4)}
}
function menu(c,t=0){
 environment(c,0);rect(c,gradient(c,0,0,0,340,[[0,'rgba(6,20,27,.84)'],[.25,'rgba(6,20,27,.26)'],[.65,'rgba(6,20,27,0)'],[1,'rgba(6,20,27,.26)']]),0,0,W,340);
 glow(c,208,212,145,'rgba(255,186,86,.22)','rgba(255,186,86,0)');
 if(loaded('operator')){const im=images.operator,h=225,w=h*im.naturalWidth/im.naturalHeight;dot(c,'#101a2177',132,332,91,12);c.drawImage(im,20,107,w,h)}else operator(c,t,0);
 glow(c,304,255,85,'rgba(248,199,96,.22)','rgba(248,199,96,0)');
 object(c,{kind:'tile',x:329,y:289,r:39},t);object(c,{kind:'pot',x:265,y:239,r:47},t);object(c,{kind:'coin',x:325,y:193,r:21},t);
 old.kuzgo(c,338,150,t,false);
 rect(c,gradient(c,0,296,0,400,[[0,'rgba(6,20,27,0)'],[1,'rgba(6,20,27,.95)']]),0,296,W,464);
}
function cabinet(c,items,t,shop=false){
 rect(c,gradient(c,0,0,0,H,[[0,'#0b222b'],[.35,'#27464a'],[1,'#0b1c24']]),0,0,W,H);glow(c,195,160,205,'rgba(237,186,102,.20)','rgba(237,186,102,0)');
 for(let x=22;x<390;x+=48)line(c,'#d0a85c18',1,[[x,0],[x,480]]);
 rect(c,gradient(c,0,155,0,294,[[0,'#4d5c53'],[.12,'#917a52'],[.22,'#263a3d'],[1,'#0c2128']]),33,159,324,136,10);
 rect(c,gradient(c,0,281,0,306,[[0,'#e2b77e'],[.27,'#967247'],[1,'#382c2a']]),24,279,342,25,6);
 if(shop){
  const ks=['oil','magnet','lamp','glove'];ks.forEach((kind,i)=>{const x=76+i*80,y=220;glow(c,x,y,36,'rgba(242,186,94,.18)','rgba(242,186,94,0)');const g=gradient(c,x-25,y-25,x+25,y+25,[[0,'#f8d092'],[.4,'#a8764c'],[1,'#52483c']]);if(kind==='oil'){rect(c,g,x-17,y-18,33,36,7);rect(c,'#5e756e',x-7,y-32,14,14,3);line(c,'#d0a76d',5,[[x+13,y-12],[x+29,y-28]]);rect(c,'#163a42',x-11,y-5,21,11,3)}else if(kind==='magnet'){ring(c,'#182e38',14,x,y-4,20,0,Math.PI);ring(c,'#bd5440',10,x,y-4,20,0,Math.PI);rect(c,'#d7dbcc',x-25,y-26,10,29,2);rect(c,'#d7dbcc',x+15,y-26,10,29,2)}else if(kind==='lamp'){rect(c,g,x-17,y-20,34,40,8);glow(c,x,y,22,'rgba(255,211,117,.65)','rgba(255,211,117,0)');rect(c,'#ffda85',x-10,y-13,20,24,4);ring(c,'#b99460',4,x,y-20,12,Math.PI,TAU)}else{rect(c,g,x-15,y-12,30,35,8);for(let j=0;j<4;j++)rect(c,g,x-17+j*8,y-28-(j%2)*5,8,25,4);line(c,'#d1a165',10,[[x-11,y+4],[x-24,y-10]]);rect(c,'#493d36',x-16,y+17,31,8,3)}})
 }else{
  const last=items.slice(-4);for(let i=0;i<4;i++){const x=77+i*79;glow(c,x,211,36,'rgba(243,188,93,.20)','rgba(243,188,93,0)');rect(c,'#142d33',x-31,252,62,8,3);if(last[i])object(c,{...last[i],x,y:217,r:28},t);else dot(c,'#294346',x,234,13,4)}
 }
}
function shop(c,t=0){cabinet(c,[],t,true);old.kuzgo(c,336,292,t)}
function result(c,items=[],t=0){cabinet(c,items,t);old.kuzgo(c,342,292,t)}
function draw(c,screen,s){c.save();c.scale(screen.width/W,screen.height/H);scene(c,s);c.restore()}
root.KaziCizim={...old,scene,object,menu,shop,result,draw,ready};
})(typeof globalThis!=='undefined'?globalThis:this);
