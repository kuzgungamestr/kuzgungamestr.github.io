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
// Pose is a pure function of real movement/interaction state. No collision coordinates change.
function pose(p,t,opt={}){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),red=!!opt.reduced, speed=clamp(Math.abs(p.vx||0)/225,0,1),air=!p.ground,up=air&&(p.vy||0)<-45;
 const walk=p.ground&&!red?speed:0,phase=(p.x||0)*.103,cycle= Math.sin(phase),lift=Math.cos(phase);
 const breeze=p.role===1?clamp((p.windWait||0)/.36,0,1):0,blow=breeze>0?Math.sin(Math.PI*Math.pow(breeze,.62))*.75+.25*breeze:0;
 const light=clamp(opt.light||0,0,1),cheer=opt.celebrate&&!red?(.5+.5*Math.sin(t*4+p.role)):0;
 const breath=red?0:Math.sin(t*2.7+p.role*1.8)*1.15, blink=red?1:((t+p.role*1.35)%4.6<.13?.13:1);
 const body=red?0:-Math.abs(lift)*2.8*walk+breath*(1-walk),lean=red?0:.17*walk+.20*blow+(air?.09:0);
 const footA=air?(up?11:-10):cycle*14*walk,footB=air?(up?-10:11):-cycle*14*walk;
 return {walk,air,up,blow,light,cheer,body,lean,blink,footA,footB,raiseA:air?(up?9:4):Math.max(0,lift)*7*walk,raiseB:air?(up?5:10):Math.max(0,-lift)*7*walk,
  armA:air?-15:-cycle*10*walk,armB:air?12:cycle*10*walk,scarf:red?0:Math.sin(t*15+p.role)*3*(.3+walk+blow),stretch:red?0:(p.squash||0)};
}
function person(c,p,t,active,opt={}){
 const x=p.x,y=p.y,flip=p.face<0?-1:1,f=p.role===0,a=pose(p,t,opt),sc=p.scale||1;
 const boot='#e1bf8b',pants=f?'#753c48':'#264c75',shade=f?'#a34c59':'#3b86ab',coat=f?'#d06c66':'#61b3d0',scarf=f?'#dd795c':'#b1e3db',skin=f?'#ffdc99':'#f4d8a1';
 c.save();c.translate(x,y);c.scale(flip*sc,sc);
 // Feet plant at the stone; a separate head/body/arm rig creates clear silhouettes.
 E(c,0,2,18,4,'#1a2645');
 function leg(hip,step,raise,back){
   const ankle=hip+step,ay=-3-raise,ky=-11-raise*.45,kx=hip+step*.6;
   line(c,hip,-22,kx,ky,back?'#48435d':pants,9);line(c,kx,ky,ankle,ay-2,pants,8);
   R(c,ankle-5,ay-4,14,6,boot,3);R(c,ankle-5,ay+1,13,2,'#9f795e',1);
 }
 leg(-7,a.footA,a.raiseA,true);leg(7,a.footB,a.raiseB,false);
 c.translate(0,-22+a.body);c.rotate(a.lean);c.scale(1+a.stretch,1-a.stretch);c.translate(0,22);
 // Far arm and scarf tail swing in the opposite direction to the legs.
 const far=-17+a.armA,farY=-28-(a.air?8:0)-a.cheer*14;
 line(c,-11,-39,far,-34,shade,8);line(c,far,-34,far-4,farY,coat,7);E(c,far-4,farY,3.6,4.2,skin);
 poly(c,[[-10,-42],[-24-a.walk*8,-36+a.scarf],[-31-a.walk*9,-25+a.scarf*1.5],[-19,-28],[-10,-35]],scarf);
 R(c,-17,-43,34,29,shade,10);R(c,-13,-40,26,23,coat,8);R(c,-12,-20,24,5,pants,2);
 // Head has controlled independent tilt and a natural blink.
 c.save();c.translate(0,-48);c.rotate((a.lean*.2)-(a.blow*.12));c.translate(0,48);
 E(c,-2,-50,18,19,f?'#bd6a52':'#66b1c7');E(c,2,-49,15,15,skin);E(c,4,-44,13,9,f?'#f2bd84':'#eac18a');E(c,2,-51,13,12,f?'#ffe0a5':'#ffe1ad');
 E(c,1,-53,2.8,Math.max(.5,4*a.blink),'#1c2446');E(c,10,-53,2.8,Math.max(.5,4*a.blink),'#1c2446');if(a.blink>.6){E(c,1,-54,1,1,'#fff2cf');E(c,10,-54,1,1,'#fff2cf')}
 line(c,-3,-58,3,-59,'#705153',1.4);line(c,8,-59,13,-57,'#705153',1.4);
 if(a.blow>.1){E(c,12,-45,4.5,3.7,'#efc48c');E(c,15,-44,2.7,2.4,'#925747')}else if(a.cheer>.15){E(c,7,-44,4,2.8,'#925747')}else line(c,4,-44,9,-45,'#925747',1.8);
 if(f){R(c,6,-69,17,7,'#7e4143',3);R(c,-15,-66,32,9,'#d98a57',4);R(c,-12,-66,20,3,'#efb17b',2)}
 else{poly(c,[[-13,-68],[13,-69],[24,-61],[15,-56],[-17,-57]],'#c1e7e2');line(c,-19,-61,6,-61,'#267e9f',5)}
 c.restore();
 if(f){
   // Lantern is actually held by its handle and rises as a hidden bridge charges.
   const hx=25+a.armB*.27+a.light*4,hy=-35-a.light*10-(a.air?7:0)+a.cheer*-6;
   line(c,13,-37,hx-6,hy+4,coat,8);line(c,hx-6,hy+4,hx,hy,skin,6);
   c.save();c.translate(hx,hy);c.rotate(opt.reduced?0:Math.sin(t*9)*.09*a.walk-.09*a.lean);
   line(c,0,0,0,-8,'#ba854e',3);R(c,-8,-2,16,25,'#774a42',4);R(c,-5,2,10,17,'#ffe5a1',3);R(c,-3,4,6,13,'#fff4c3',2);line(c,-3,1,-3,19,'#c69257',1.2);R(c,-10,-5,20,4,'#d18b48',3);c.restore();
 }else{
   const hx=18+a.armB*.9+10*a.blow,hy=-29-12*a.blow-(a.air?8:0)-a.cheer*13;
   line(c,12,-36,hx-5,hy+3,coat,8);line(c,hx-5,hy+3,hx,hy,skin,6);E(c,hx,hy,4.2,4.5,skin);
   line(c,-10,-36,10,-31,'#c7e9d9',3);
   poly(c,[[-14,-40],[-29-10*a.blow,-32+a.scarf],[-36-10*a.blow,-23+a.scarf],[-20,-27],[-11,-32]],scarf);
 }
 c.restore();if(active){line(c,x-19,y-82,x+19,y-82,'#fff3c4',3);poly(c,[[x-5,y-77],[x+5,y-77],[x,y-70]],'#fff3c4')}
}
function bird(c,b,t){if(!b)return;let y=b.y+(b.flight?Math.sin(t*9)*5:Math.sin(t*3)*2);if(root.Kuzgo?.ciz){root.Kuzgo.ciz(c,b.x,y,b.scale||70,t,{yon:b.face||1});}else if(root.FenerBird?.complete&&root.FenerBird.naturalWidth)c.drawImage(root.FenerBird,b.x-27,y-48,56,66);
if(b.key){jewel(c,b.x+21,y+19,false,0);line(c,b.x+21,y+21,b.x+37,y+21,'#ffd23f',4)}
}
function drawDoor(c,d,open,ready){arch(c,d.x-33,d.y-99,66,103,open?'#ffda77':'#102a42','#a67c69');if(!open){for(let i=-24;i<=24;i+=12)line(c,d.x+i,d.y-78,d.x+i,d.y,'#596c7c',4);R(c,d.x-29,d.y-50,58,10,'#ba9b77',3);E(c,d.x,d.y-45,7,7,ready?'#ffdc75':'#914e65');}else{poly(c,[[d.x-14,d.y-78],[d.x+14,d.y-78],[d.x+48,d.y+5],[d.x-48,d.y+5]],'#fff1b6');}}
function flower(c,x,y){line(c,x,y,x-2,y-15,'#769991',2);E(c,x-2,y-17,5,5,'#a2a4b0')}
function backdrop(c,cam,worldW,worldH,t,theme=0,presentation=false){
 const palettes=[['#142b45','#25425a','#435b6e','#28465d'],['#202c4b','#343b62','#4a5977','#2b425c'],['#193b49','#30525e','#566c72','#244a53'],['#202d50','#384661','#505d78','#253b58'],['#1d394a','#30495a','#58727b','#30495c']];
 const [deep,mid,edge,inner]=palettes[theme%palettes.length]||palettes[0];
 R(c,cam.x-500,cam.y-800,worldW+1000,worldH+1600,deep);
 // Far arcade: large independent architecture, not a tiled wall.
 R(c,-300,-340,W+600,245,'#171b3a');R(c,-300,-95,W+600,570,mid);
 for(const [x,w,h] of [[-210,215,480],[18,232,485],[286,205,460],[530,252,490],[812,228,460],[1070,236,490]]){
   arch(c,x,-45,w,h,deep,edge);
   arch(c,x+25,-25,w-50,h-22,deep,inner);
   // Recessed window through a deep stone frame, deliberately muted.
   const xx=x+w*.5, yy=122+(Math.floor((x+210)/70)%3)*15;
   arch(c,xx-27,yy-48,54,112,'#233c54','#344d64');
   R(c,xx-17,yy-13,34,52,'#263f58',4);
   for(let q=-10;q<=10;q+=10)line(c,xx+q,yy-9,xx+q,yy+34,'#526477',2);
   line(c,xx-18,yy+9,xx+18,yy+9,'#526477',2);
   // Stone footing and uneven weathering, stays lower contrast than play objects.
   R(c,x+4,419,25,56,edge,3); R(c,x+w-29,419,25,56,edge,3);
   for(let j=0;j<4;j++){const yy=210+j*58;R(c,x+5,yy,25,6,inner,2);R(c,x+w-27,yy+25,22,6,inner,2);}
 }
 // Three lit fixtures separated by darker recesses; chain and warm lens.
 for(const [x,y,d] of [[117,72,1],[418,116,.83],[715,78,1],[994,139,.76]]){
   if(presentation&&x===418)continue;
   line(c,x,-150,x,y-10,'#6b677f',3);for(let a=-130;a<y-12;a+=20)R(c,x-3,a,6,11,'#6d7189',3);
   E(c,x,y+19,32*d,37*d,'#4c5969');R(c,x-17*d,y-8,34*d,52*d,'#725e67',9);
   R(c,x-11*d,y,22*d,31*d,'#daa976',5);R(c,x-6*d,y+3,12*d,24*d,'#ffe3a8',4);R(c,x-19*d,y-10,38*d,7*d,'#b27e6e',4);R(c,x-18*d,y+34*d,36*d,8*d,'#b27e6e',4);
 }
 // Quiet masonry ledges, reeds and a dripping pipe near the waterline.
 for(const [x,y,w] of [[58,348,76],[325,309,108],[610,354,97],[895,312,72]]){
 R(c,x,y,w,30,inner,6);R(c,x+5,y+5,w-10,20,deep,4);
 poly(c,[[x+w*.5,y+5],[x+w*.5+6,y+15],[x+w*.5,y+25],[x+w*.5-6,y+15]],'#567477');
 for(let j=0;j<2;j++)E(c,x+17+j*(w-34),y+15,2.5,2.5,'#887e73');
 }
 for(const [x,y] of [[42,453],[242,475],[493,455],[784,475],[1031,451]]){
 R(c,x-13,y,29,8,'#66818a',3);R(c,x-12,y-14,27,17,'#395a64',4);flower(c,x,y-9);
 }
 for(let i=0;i<26;i++){const x=(i*123.47)%1060,y=(i*83.37)%430+25;E(c,x,y+Math.sin(t*.7+i)*2,1,1,'#6c9199')}
}

function view(c,s,t,cam,w,h,opts={}){c.save();c.beginPath();c.rect(0,0,w,h);c.clip();c.scale(cam.zoom,cam.zoom);c.translate(-cam.x,-cam.y);backdrop(c,cam,w/cam.zoom,h/cam.zoom,t,s.theme||0,opts.presentation);
const water=s.water??552;if(water<H+20){R(c,-700,water,W+1400,H+500-water,'#1a526c');R(c,-700,water,W+1400,6,'#629eb0');for(let i=0;i<28;i++){const x=((i*57+t*12)%1280)-100;line(c,x,water+12+(i%3)*13,x+16+(i%4)*11,water+12+(i%3)*13,'#397a91',2)}}
let p0=s.players[0];if(p0){const a=p0.face||1;c.globalAlpha=.25;poly(c,[[p0.x+a*21,p0.y-38],[p0.x+a*195,p0.y-145],[p0.x+a*210,p0.y+36]],'#ffd981');c.globalAlpha=1;}
for(const p of s.platforms||[])stone(c,p,p.live||p.type!=='light',t);
for(const plate of s.plates||[]){R(c,plate.x-18,plate.y-7,36,10,plate.on?'#ffd68b':'#77899e',4);R(c,plate.x-12,plate.y-9,24,5,plate.on?'#fff3bd':'#adbdc6',2);if(plate.role===0)E(c,plate.x,plate.y-16,5,5,plate.on?'#ffe4a2':'#bd5968');else poly(c,[[plate.x,plate.y-22],[plate.x+6,plate.y-16],[plate.x,plate.y-10],[plate.x-6,plate.y-16]],plate.on?'#ffe4a2':'#93e0e6')}
for(const wheel of s.wheels||[]){let d=wheel.angle||0;line(c,wheel.x,wheel.y,wheel.x,wheel.y+32,'#826963',6);E(c,wheel.x,wheel.y,19,19,'#334b66');for(let q=0;q<4;q++){let a=d+q*1.57,bx=wheel.x+Math.cos(a)*24,by=wheel.y+Math.sin(a)*24;line(c,wheel.x,wheel.y,bx,by,'#a4d7d8',5)}E(c,wheel.x,wheel.y,7,7,wheel.on?'#ffd983':'#bac9bb')}
for(const sp of s.spikes||[]){for(let x=sp.x;x<sp.x+sp.w;x+=14)poly(c,[[x,sp.y],[x+7,sp.y-13],[x+14,sp.y]],'#bc6980')}
if(s.keyDrop&&!s.keyDrop.got){jewel(c,s.keyDrop.x,s.keyDrop.y,false,0);line(c,s.keyDrop.x,s.keyDrop.y+5,s.keyDrop.x+15,s.keyDrop.y+5,'#ffd23f',4)}for(const j of s.jewels||[])jewel(c,j.x,j.y+Math.sin(t*3+j.role)*3,j.got,j.role);
if(s.celebrate){for(let i=0;i<9;i++){let a=i*2.4,x=404+Math.cos(a)*(65+i*5),y=260-Math.sin(a)*(45+i*3);poly(c,[[x,y-4],[x+3,y],[x,y+4],[x-3,y]],i%2?'#fff0bb':'#e8b953')}}if(s.gate)drawDoor(c,s.gate,s.open,s.ready);
if(s.bird)bird(c,s.bird,t);
for(const p of s.players||[]){const light=p.role===0?Math.max(0,...(s.platforms||[]).filter(q=>q.type==='light'&&!q.live).map(q=>(q.charge||0)/.28),s.bird?.stage===0?(s.bird.stun||0)/.25:0):0;person(c,p,t,opts.active===p.role&&opts.active>=0,{reduced:opts.reduced,light,celebrate:s.celebrate});}
for(const z of s.windRings||[]){c.globalAlpha=Math.max(0,1-z.t/.32);for(let i=0;i<3;i++)line(c,z.x+z.face*(24+i*30+z.t*180),z.y-12+i*10,z.x+z.face*(39+i*30+z.t*180),z.y-12+i*10,'#c9f1f0',3);c.globalAlpha=1;}
c.restore();}
function render(canvas,state,t=0,opts={}){const c=canvas.getContext('2d'),rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height,dpr=Math.min(2,root.devicePixelRatio||1);if(!w||!h)return;if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}c.setTransform(dpr,0,0,dpr,0,0);
const landscape=!opts.split&&w/h>1.25,zoom=opts.zoom??(landscape?Math.min(w/W,h/H):Math.max(.72,Math.min(.98,h/720)));const cw=w/zoom,ch=h/zoom,active=opts.active===1?1:0,focus=state.players[active]||{x:W/2,y:H/2};const x=landscape?(opts.cameraX!=null?opts.cameraX-cw*.5:(W-cw)/2):Math.max(-14,Math.min(W-cw+14,(opts.cameraX??focus.x)-cw*.48));const y=opts.cameraY??(landscape?(H-ch)/2+42:ch>H?(H-ch)/2+55:Math.max(-40,Math.min(H-ch+34,focus.y-ch*.70)));view(c,state,t,{x,y,zoom},w,h,opts);}
root.FenerArt={render,view,pose,W,H};})(typeof window!=='undefined'?window:globalThis);
