/* Kuzgo Kalesi: original, optional 3D presentation. Chess state stays authoritative in app.mjs. */
import * as T from './three/three.module.min.js';
import {makeActor,releaseModels} from './chess3d-models.mjs';
import {makeWarrior,createDuelArena} from './chess3d-warriors.mjs';
const files='abcdefgh', pos=s=>new T.Vector3(files.indexOf(s[0])-3.5,.15,8-Number(s[1])-3.5);
const mat=(color,roughness=.86,metalness=.05)=>new T.MeshStandardMaterial({color,roughness,metalness});
const ease=t=>t*t*(3-2*t), clamp=t=>Math.max(0,Math.min(1,t));
export function createBoard3D(stage,{onSquare,onFailure,onAnimation,onSound=()=>{},warriors=null}){
 let disposed=false,raf=0,latest=null,battle=null,black=false,top=stage.clientWidth<470,motion=true,projectionDirty=true,lastVisualKey='',lastRoleKey='',renderCount=0;
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.setClearColor(0x132438);
 renderer.info.autoReset=false;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10;
 const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('role','group');canvas.setAttribute('aria-label','3D satranç tahtası. Ok tuşlarıyla kare seç, Enter veya boşluk ile hamle yap.');stage.append(canvas);
 const arena=warriors?createDuelArena(warriors):null;
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-5,5,5,-5,.1,80), closeup=new T.PerspectiveCamera(43,1,.1,40);
 scene.add(new T.HemisphereLight(0xc6dbf1,0x51402b,1.12));
 const sun=new T.DirectionalLight(0xffd8a4,3.5);sun.position.set(-5,6,6);scene.add(sun);
 const fill=new T.DirectionalLight(0x9bcaff,2.1);fill.position.set(5,4,-5);scene.add(fill);
 const geoms=new Set(),mats=new Set(),textures=new Set();
 let seed=8309;const rng=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 function canvasTexture(type,base){let c=document.createElement('canvas');c.width=c.height=256;let x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
  let im=x.getImageData(0,0,256,256);for(let y=0;y<256;y++)for(let p=0;p<256;p++){let i=(y*256+p)*4;let n=(rng()-.5)*14+Math.sin(p*.10+y*.07)*4+Math.sin(p*.234-y*.146)*3;for(let k=0;k<3;k++)im.data[i+k]=Math.max(0,Math.min(255,im.data[i+k]+n))}x.putImageData(im,0,0);
  if(type==='marble'){for(let i=0;i<9;i++){let y=rng()*400-70;x.beginPath();x.moveTo(-5,y);for(let p=0;p<270;p+=6)x.lineTo(p,y+p*.20+Math.sin(p*.031+i)*15+Math.sin(p*.13)*2);x.strokeStyle=i%2?'rgba(236,224,198,.22)':'rgba(57,53,47,.16)';x.lineWidth=i%2?.7:1.3;x.stroke()}}
  if(type==='stone'){for(let row=0;row<4;row++)for(let col=-1;col<4;col++){let px=col*83+(row%2)*41,py=row*64;x.strokeStyle='rgba(14,17,22,.55)';x.lineWidth=2;x.strokeRect(px,py,83,64);x.strokeStyle='rgba(236,228,198,.12)';x.strokeRect(px+2,py+2,79,60)}}
  if(type==='tile'){x.strokeStyle='rgba(245,221,172,.22)';x.lineWidth=3;x.strokeRect(6,6,244,244);x.strokeStyle='rgba(18,23,28,.22)';x.lineWidth=1;x.strokeRect(12,12,232,232)}
  let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.add(t);return t
 }
 function surface(color,roughness=.75,metalness=.05,kind=null,base='#ffffff'){let m=mat(color,roughness,metalness);if(kind)m.map=canvasTexture(kind,base);mats.add(m);return m}
 const ground=surface(0x9babb3,.92,.03,'stone','#46525a'),stone=surface(0xc8b8a3,.85,.02,'stone','#69737b'),brass=surface(0xd1a253,.37,.57),dark=surface(0xffffff,.52,.10,'tile','#263b4f'),light=surface(0xffffff,.58,.08,'marble','#e9d3a9');
 const frame=surface(0x252b30,.72,.12,'marble','#93836d'),engrave=surface(0xf4d190,.46,.45),wallLight=surface(0x77756c,.78,.05),flameMat=surface(0xfcb461,.45,.05);flameMat.emissive.setHex(0xf08a2d);flameMat.emissiveIntensity=1.65;

 function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);geoms.add(g);o.position.set(x,y,z);scene.add(o);return o}
 function box(w,h,d,x,y,z,m){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
 function cyl(rt,rb,h,x,y,z,m,segments=16){return mesh(new T.CylinderGeometry(rt,rb,h,segments),m,x,y,z)}
 function bevel(w,h,d,b=.035){const sh=new T.Shape();let a=w/2,c=d/2;sh.moveTo(-a+b,-c);sh.lineTo(a-b,-c);sh.lineTo(a,-c+b);sh.lineTo(a,c-b);sh.lineTo(a-b,c);sh.lineTo(-a+b,c);sh.lineTo(-a,c-b);sh.lineTo(-a,-c+b);sh.closePath();let g=new T.ExtrudeGeometry(sh,{depth:h-b*2,bevelEnabled:true,bevelSize:b*.42,bevelThickness:b*.5,bevelSegments:1,steps:1});g.rotateX(-Math.PI/2);g.translate(0,-h/2+b,0);let p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)+w/2)/w,(p.getZ(i)+d/2)/d);uv.needsUpdate=true;g.computeVertexNormals();return g}
 box(18,.16,18,0,-.85,0,ground);
 box(9.32,.20,9.32,0,-.57,0,frame);box(9.14,.36,9.14,0,-.34,0,stone);box(8.84,.10,8.84,0,-.11,0,brass);box(8.61,.095,8.61,0,-.015,0,frame);
 for(let axis of [-1,1]){
  box(8.74,.022,.055,0,.005,axis*4.22,engrave);box(.055,.022,8.74,axis*4.22,.005,0,engrave);
  box(8.94,.035,.10,0,-.26,axis*4.55,brass);box(.10,.035,8.94,axis*4.55,-.26,0,brass)
 }
 const tileGeom=bevel(.963,.145,.963,.025);geoms.add(tileGeom);
 for(let [par,m] of [[0,light],[1,dark]]){let a=new T.InstancedMesh(tileGeom,m,32),i=0;for(let z=0;z<8;z++)for(let x=0;x<8;x++)if((x+z)%2===par){a.setMatrixAt(i,new T.Matrix4().makeTranslation(x-3.5,.075,z-3.5));let c=new T.Color().setScalar(.91+((i*17)%13)/130);a.setColorAt(i++,c)}scene.add(a)}
 // Tiny stone masonry towers, stepped bases, bronze parapets and warm lanterns stay outside every playable square.
 for(let x of [-4.46,4.46])for(let z of [-4.46,4.46]){
  box(.57,.15,.57,x,-.16,z,frame);cyl(.24,.28,.56,x,.12,z,stone,8);cyl(.30,.25,.09,x,.44,z,brass,8);cyl(.27,.27,.15,x,.53,z,wallLight,8);
  for(let i=0;i<8;i++){let a=i*Math.PI/4;let q=box(.14,.16,.105,x+Math.cos(a)*.23,.68,z+Math.sin(a)*.23,stone);q.rotation.y=-a}
  cyl(.08,.14,.13,x,.66,z,brass,10);mesh(new T.ConeGeometry(.068,.18,7),flameMat,x,.80,z);cyl(.15,.15,.025,x,.61,z,frame,12);
 }
 // Low flank galleries provide dimensional depth while preserving tile visibility from both seats.
 for(let side of [-1,1]){let x=side*4.72;for(let z of [-3,-1.5,0,1.5,3]){box(.25,.38,.31,x,-.20,z,stone);box(.32,.065,.38,x,.020,z,brass);box(.27,.085,.34,x,.08,z,stone)}
  box(.25,.16,6.25,x,-.29,0,frame)
 }
 // Decorative rivets and inset borders on the plinth, no moving world geometry.
 for(let i=-3;i<=3;i++){for(let sign of [-1,1]){mesh(new T.SphereGeometry(.022,6,4),engrave,i+.5,.016,sign*4.31);mesh(new T.SphereGeometry(.022,6,4),engrave,sign*4.31,.016,i+.5)}}
 const characters=new Map(), overlay=new T.Group();scene.add(overlay);
 const sh=document.createElement('canvas');sh.width=sh.height=64;const sx=sh.getContext('2d'),gr=sx.createRadialGradient(32,32,6,32,32,32);gr.addColorStop(0,'rgba(8,13,17,.72)');gr.addColorStop(.5,'rgba(8,13,17,.40)');gr.addColorStop(1,'rgba(8,13,17,0)');sx.fillStyle=gr;sx.fillRect(0,0,64,64);const st=new T.CanvasTexture(sh);textures.add(st);const shadowGeom=new T.PlaneGeometry(.82,.82),shadowMat=new T.MeshBasicMaterial({map:st,transparent:true,opacity:.76,depthWrite:false});geoms.add(shadowGeom);mats.add(shadowMat);
 const markerGeom=new T.RingGeometry(.34,.445,4,1,Math.PI/4),dotGeom=new T.CircleGeometry(.09,18);geoms.add(markerGeom);geoms.add(dotGeom);
 const markerMats={selected:0x27efc3,legal:0x75f8c5,capture:0xff7655,last:0xffd36a,check:0xff4c55,premove:0xc69aff,hint:0xffffff};
 for(let k of Object.keys(markerMats)){markerMats[k]=new T.MeshBasicMaterial({color:markerMats[k],transparent:true,opacity:k==='last'?.48:.90,depthWrite:false,side:T.DoubleSide});mats.add(markerMats[k])}
 const glowMat=new T.MeshBasicMaterial({color:0xffd795,transparent:true,opacity:.85,depthWrite:false});const sparkGeom=new T.OctahedronGeometry(.055);geoms.add(sparkGeom);mats.add(glowMat);
 const sparks=new T.Group();for(let i=0;i<12;i++)sparks.add(new T.Mesh(sparkGeom,glowMat));sparks.visible=false;scene.add(sparks);
 const slashGeo=new T.TorusGeometry(.35,.024,6,22,Math.PI*1.18),magicGeo=new T.TorusGeometry(.30,.018,6,24);geoms.add(slashGeo);geoms.add(magicGeo);const strikeMat=new T.MeshBasicMaterial({color:0xffe2a2,transparent:true,opacity:.85,depthWrite:false});mats.add(strikeMat);const slash=new T.Mesh(slashGeo,strikeMat),magic=new T.Mesh(magicGeo,strikeMat);slash.visible=magic.visible=false;scene.add(slash,magic);const typeName={p:'Piyon',n:'At',b:'Fil',r:'Kale',q:'Vezir',k:'Şah'};
 const caption=document.createElement('span');caption.className='battle-caption';caption.textContent='KALEDE ÇARPIŞMA';caption.hidden=true;stage.append(caption);
 const labels=document.createElement('div');labels.className='coordinates3d';labels.setAttribute('aria-hidden','true');stage.append(labels);
 for(let i=0;i<16;i++){let e=document.createElement('span');labels.append(e)}
 const roles=document.createElement('div');roles.className='roles3d';roles.setAttribute('aria-hidden','true');stage.append(roles);const roleGlyph={p:'♟',n:'♞',b:'♝',r:'♜',q:'♛',k:'♚'};
 function paintRoles(){if(!latest)return;let key=[latest.fen,black,top,stage.clientWidth,stage.clientHeight].join('|');if(lastRoleKey===key)return;lastRoleKey=key;roles.replaceChildren();for(let p of latest.pieces){let e=document.createElement('span'),v=pos(p.square);v.z+=(black?-1:1)*.30;let q=project(v);e.className='role-marker '+p.color;e.textContent=roleGlyph[p.type];e.title=typeName[p.type];e.style.left=q.x+'px';e.style.top=q.y+'px';roles.append(e)}}
 const keyboardFocus=document.createElement('span');keyboardFocus.className='keyboard-focus3d';keyboardFocus.hidden=true;keyboardFocus.setAttribute('aria-hidden','true');stage.append(keyboardFocus);
 const spoken=document.createElement('span');spoken.className='sr-only3d';spoken.setAttribute('role','status');spoken.setAttribute('aria-live','polite');stage.append(spoken);let keySquare=null;
 function paintKeyboard(){if(!keySquare||document.activeElement!==canvas){keyboardFocus.hidden=true;return}let q=project(pos(keySquare));keyboardFocus.style.left=q.x+'px';keyboardFocus.style.top=q.y+'px';keyboardFocus.hidden=false;let p=latest?.pieces.find(p=>p.square===keySquare);spoken.textContent=keySquare+(p?' '+(p.color==='w'?'Beyaz ':'Siyah ')+typeName[p.type]:', boş')+(latest?.selected===keySquare?', seçili':'')+(latest?.legal.some(m=>m.to===keySquare)?', yasal hedef':'')}
 canvas.addEventListener('keydown',e=>{let key=e.key;if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' ','Home','End'].includes(key))return;e.preventDefault();if(!keySquare)keySquare=black?'e7':'e2';if(battle)finish();if(key==='Enter'||key===' '){onSquare(keySquare);paintKeyboard();return}let x=files.indexOf(keySquare[0]),r=+keySquare[1],d=black?-1:1;if(key==='ArrowLeft')x-=d;if(key==='ArrowRight')x+=d;if(key==='ArrowUp')r+=d;if(key==='ArrowDown')r-=d;if(key==='Home')x=black?7:0;if(key==='End')x=black?0:7;keySquare=files[Math.max(0,Math.min(7,x))]+Math.max(1,Math.min(8,r));paintKeyboard()});
 canvas.addEventListener('focus',()=>{if(canvas.matches(':focus-visible')){keySquare=keySquare??(black?'e7':'e2');paintKeyboard()}});canvas.addEventListener('blur',()=>{keyboardFocus.hidden=true;spoken.textContent=''});
 const cast=new T.Raycaster(),groundPlane=new T.Plane(new T.Vector3(0,1,0),-.135);
 function cameraPose(){projectionDirty=true;let sign=black?-1:1;camera.position.set(0,top?23:13.5,(top?3.8:9.5)*sign);camera.lookAt(0,.1,0);camera.updateMatrixWorld()}
 function resize(){if(disposed)return;let w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,w<430?1.15:1.35));renderer.setSize(w,h,false);let a=w/h,half=w<470?4.27:4.6;camera.left=-half*Math.max(1,a);camera.right=-camera.left;camera.top=half*Math.max(1,1/a);camera.bottom=-camera.top;camera.updateProjectionMatrix();cameraPose();draw()}
 const ro=new ResizeObserver(resize);ro.observe(stage);
 function project(v){let p=v.clone().project(camera);return{x:(p.x+1)*stage.clientWidth/2,y:(1-p.y)*stage.clientHeight/2}}
 function draw(){if(disposed||!stage.clientWidth||!stage.clientHeight)return;stage.dataset.renderCount=String(++renderCount);renderer.info.reset();renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);if(battle?.capture&&arena){arena.render(renderer,stage.clientWidth,stage.clientHeight);stage.dataset.calls=renderer.info.render.calls;stage.dataset.triangles=renderer.info.render.triangles;stage.dataset.cinematic='true';return}stage.dataset.cinematic='false';renderer.render(scene,camera);if(!battle){paintRoles();paintKeyboard();}
 if(battle?.capture&&battle.focus){let size=Math.floor(stage.clientWidth*.49),height=Math.floor(size*.68),x=stage.clientWidth-size-8,y=stage.clientHeight-height-8,focus=battle.focus;closeup.aspect=size/height;let d=battle.direction;closeup.position.set(focus.x+d.z*1.9-d.x*.68,1.35,focus.z-d.x*1.9-d.z*.68);closeup.lookAt(focus.x,.53,focus.z);closeup.updateProjectionMatrix();renderer.setViewport(x,y,size,height);renderer.setScissor(x,y,size,height);renderer.setScissorTest(true);renderer.clear();renderer.render(scene,closeup);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight)}
 stage.dataset.calls=renderer.info.render.calls;stage.dataset.triangles=renderer.info.render.triangles;if(!projectionDirty)return;projectionDirty=false;let centres={};for(let s of files)for(let r=1;r<=8;r++)centres[s+r]=project(pos(s+r));stage.dataset.squares=JSON.stringify(centres);
 for(let i=0;i<8;i++){let f=black?files[7-i]:files[i],r=black?i+1:8-i,p=project(new T.Vector3(files.indexOf(f)-3.5,.16,black?-4.14:4.14)),q=project(new T.Vector3(black?4.14:-4.14,.16,8-r-3.5));let a=labels.children[i],b=labels.children[i+8];a.textContent=f;a.style.transform='translate('+p.x+'px,'+p.y+'px)';b.textContent=r;b.style.transform='translate('+q.x+'px,'+q.y+'px)'}
 }
 function spawn(p){let actor=warriors?makeWarrior(warriors,p.color,p.type,{mini:true}):makeActor(p.color,p.type),shadow=new T.Mesh(shadowGeom,shadowMat);shadow.rotation.x=-Math.PI/2;scene.add(actor,shadow);actor.userData.square=p.square;return {actor,shadow,color:p.color,type:p.type,square:p.square}}
 function place(o,s){let v=pos(s);o.actor.position.copy(v);o.actor.rotation.set(0,o.color==='w'?Math.PI:0,0);o.actor.scale.setScalar(1);o.actor.userData.warrior?.pose('Idle',.2);o.shadow.position.set(v.x,.137,v.z);o.shadow.scale.setScalar(1);o.square=s;o.actor.userData.square=s;let a=o.actor.getObjectByName('weapon-arm');if(a)a.rotation.set(0,0,o.type==='n'?-.13:0)}
 function remove(o){scene.remove(o.actor,o.shadow)}
 function reconcile(s){const target=new Map(s.pieces.map(p=>[p.square,p]));for(let [sq,o] of characters){let p=target.get(sq);if(!p||p.color!==o.color||p.type!==o.type){remove(o);characters.delete(sq)}}for(let p of s.pieces){let o=characters.get(p.square);if(!o){o=spawn(p);characters.set(p.square,o)}place(o,p.square)}stage.dataset.position=JSON.stringify([...characters].map(([sq,o])=>[sq,o.color+o.type]).sort())}
 function mark(sq,kind,dot=false){if(!sq)return;let o=new T.Mesh(dot?dotGeom:markerGeom,markerMats[kind]);o.rotation.x=-Math.PI/2;o.position.copy(pos(sq));o.position.y=.143+(kind==='selected'?.004:0);overlay.add(o)}
 function highlights(s){overlay.clear();mark(s.last?.from,'last');mark(s.last?.to,'last');mark(s.premove?.from,'premove');mark(s.premove?.to,'premove');mark(s.preselected,'premove');mark(s.hint,'hint');mark(s.check,'check');mark(s.selected,'selected');for(let m of s.legal)mark(m.to,m.captured?'capture':'legal',!m.captured)}
 function finish(){if(raf)cancelAnimationFrame(raf);raf=0;sparks.visible=slash.visible=magic.visible=false;caption.hidden=true;arena?.clear();battle=null;stage.dataset.animating='false';onAnimation(false);if(latest){reconcile(latest);highlights(latest)}draw()}
 function animate(s){let m=s.last,a=characters.get(m.from);if(!a)return false;let target=m.flags?.includes('e')?m.to[0]+m.from[1]:m.to,d=m.captured?characters.get(target):null;if(m.captured&&!d)return false;const from=pos(m.from),to=pos(m.to),dest=to.clone(),delta=to.clone().sub(from),len=delta.length(),dir=delta.clone().normalize(),duration=d?(arena?1450:1200):165;
 battle={start:performance.now(),duration,capture:!!d,direction:dir,focus:d?to.clone().addScaledVector(dir,-.30):null,swing:false,impact:false};caption.hidden=!d;if(d){caption.textContent=arena?arena.start(a,d):typeName[a.type]+' • '+typeName[d.type]+' ALIŞI'}stage.dataset.animating='true';stage.dataset.animationKind=d?'capture':'move';onAnimation(true);
 const arm=a.actor.getObjectByName('weapon-arm'),face=Math.atan2(delta.x,delta.z),defFace=face+Math.PI;
 a.actor.rotation.y=face;if(d)d.actor.rotation.y=defFace;
 function tick(now){if(disposed||!battle)return;let t=clamp((now-battle.start)/duration);if(d&&arena){if(t>=.25&&!battle.swing){battle.swing=true;if(t<.57)onSound('swing')}if(t>=.46&&!battle.impact){battle.impact=true;onSound('impact')}if(t>=1){finish();return}arena.update(t);draw();raf=requestAnimationFrame(tick);return}
 if(d){let reach=Math.max(.1,len-.52),travel=ease(clamp(t/.42));a.actor.position.copy(from).addScaledVector(dir,reach*travel);if(a.type==='n')a.actor.position.y+=Math.sin(travel*Math.PI)*.16;
  let strike=clamp((t-.28)/.34);if(arm){if(a.type==='b')arm.rotation.x=-.8*Math.sin(strike*Math.PI);else if(a.type==='r')arm.rotation.x=-2*Math.sin(strike*Math.PI);else arm.rotation.z=-1.8*Math.sin(strike*Math.PI)}
  if(t>.58){let q=ease(clamp((t-.58)/.42));a.actor.position.copy(from).addScaledVector(dir,reach+(len-reach)*q);d.actor.rotation.z=.85*q;d.actor.scale.setScalar(Math.max(.001,1-q));d.shadow.scale.setScalar(Math.max(.001,1-q))}
  let impact=t>.35&&t<.60;slash.visible=impact&&a.type!=='b'&&a.type!=='r';magic.visible=impact&&(a.type==='b'||a.type==='r');if(impact){let q=clamp((t-.35)/.25);strikeMat.opacity=Math.sin(q*Math.PI)*.9;strikeMat.color.setHex(a.type==='b'?0x9cf4df:a.color==='w'?0xffde99:0xffaa85);slash.position.copy(dest).addScaledVector(dir,-.26);slash.position.y=.58;slash.rotation.set(.30,face,.4+q*2);slash.scale.setScalar(.7+q*.5);magic.position.copy(dest);magic.position.y=a.type==='b'?.46:.20;magic.rotation.set(-Math.PI/2,0,0);magic.scale.setScalar(.6+q*1.6)}
  sparks.visible=t>.39&&t<.81;if(sparks.visible){let p=clamp((t-.39)/.42);sparks.position.copy(dest);for(let i=0;i<sparks.children.length;i++){let a=i*Math.PI*2/12,o=sparks.children[i];o.position.set(Math.cos(a)*p*.55,.45+Math.sin(Math.PI*p)*.54,Math.sin(a)*p*.55);o.scale.setScalar(Math.max(.001,1-p))}}
 }else{a.actor.position.lerpVectors(from,to,ease(t));a.actor.userData.warrior?.pose('Walking_A',t*.75);if(a.type==='n')a.actor.position.y+=Math.sin(t*Math.PI)*.16}
 a.shadow.position.x=a.actor.position.x;a.shadow.position.z=a.actor.position.z;draw();if(t>=1)finish();else raf=requestAnimationFrame(tick)}
 raf=requestAnimationFrame(tick);return true
 }
 function sync(s){if(disposed)return;let prev=latest;let changed=!prev||s.key!==prev.key||s.rev!==prev.rev||s.fen!==prev.fen;
  let key=JSON.stringify([s.key,s.rev,s.fen,s.orientation,s.selected,s.preselected,s.premove,s.last?.from,s.last?.to,s.legal.map(m=>[m.to,!!m.captured]),s.check,s.hint]);let orientation=black!==(s.orientation==='b');
  if(!changed&&!orientation&&key===lastVisualKey){latest=s;return}lastVisualKey=key;
  if(battle&&changed)finish();latest=s;black=s.orientation==='b';if(orientation)cameraPose();
  if(changed){let next=prev&&s.key===prev.key&&s.rev===prev.rev+1&&s.last&&s.animate&&motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.hidden;if(next&&animate(s)){highlights(s);return}reconcile(s)}highlights(s);draw()
 }
 // Always use the authoritative board's base plane, not the animated mesh geometry.
 // The down coordinate is resolved before skipping a cinematic and retained for a stationary tap.
 function squareAt(e,rect=canvas.getBoundingClientRect()){if(!rect.width||!rect.height)return null;const pointer=new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);cast.setFromCamera(pointer,camera);let hit=new T.Vector3();if(!cast.ray.intersectPlane(groundPlane,hit))return null;let x=Math.floor(hit.x+4),z=Math.floor(hit.z+4);return x>=0&&x<8&&z>=0&&z<8?files[x]+(8-z):null}
 let down=null;canvas.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary)return;keySquare=null;keyboardFocus.hidden=true;const rect=canvas.getBoundingClientRect(),sq=squareAt(e,rect);if(battle)finish();down={sq,x:e.clientX,y:e.clientY,id:e.pointerId};try{canvas.setPointerCapture(e.pointerId)}catch{}});
 canvas.addEventListener('pointerup',e=>{if(!down||down.id!==e.pointerId)return;let d=down;down=null;let drag=Math.hypot(e.clientX-d.x,e.clientY-d.y)>12,s=drag?squareAt(e):d.sq;if(!s)return;if(drag&&d.sq&&d.sq!==s){onSquare(d.sq);onSquare(s)}else onSquare(s)});
 canvas.addEventListener('pointercancel',()=>down=null);canvas.addEventListener('lostpointercapture',()=>down=null);
 const lost=e=>{e.preventDefault();onFailure('3D görüntü bağlantısı kesildi. Klasik tahta açık.')};canvas.addEventListener('webglcontextlost',lost);
 const visibility=()=>{if(document.hidden&&battle)finish()};document.addEventListener('visibilitychange',visibility);
 resize();
 return {sync,skip:finish,get top(){return top},camera(){top=!top;cameraPose();draw();return top},motion(v){motion=v;if(!motion&&battle)finish()},dispose(){if(disposed)return;disposed=true;if(raf)cancelAnimationFrame(raf);ro.disconnect();document.removeEventListener('visibilitychange',visibility);canvas.removeEventListener('webglcontextlost',lost);for(let g of geoms)g.dispose();for(let m of mats)m.dispose();for(let t of textures)t.dispose();arena?.dispose();releaseModels();renderer.dispose();renderer.forceContextLoss();canvas.remove();labels.remove();roles.remove();keyboardFocus.remove();spoken.remove();caption.remove()}}
}
