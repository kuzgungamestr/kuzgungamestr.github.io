/* Kuzgo Kalesi: original, optional 3D presentation. Chess state stays authoritative in app.mjs. */
import * as T from './three/three.module.min.js';
import {makeActor,releaseModels} from './chess3d-models.mjs';
const files='abcdefgh', pos=s=>new T.Vector3(files.indexOf(s[0])-3.5,.15,8-Number(s[1])-3.5);
const mat=(color,roughness=.86,metalness=.05)=>new T.MeshStandardMaterial({color,roughness,metalness});
const ease=t=>t*t*(3-2*t), clamp=t=>Math.max(0,Math.min(1,t));
export function createBoard3D(stage,{onSquare,onFailure,onAnimation}){
 let disposed=false,raf=0,latest=null,battle=null,black=false,top=false,motion=true,projectionDirty=true;
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));renderer.setClearColor(0x16202d);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
 const canvas=renderer.domElement;canvas.setAttribute('aria-hidden','true');stage.append(canvas);
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-5,5,5,-5,.1,80), closeup=new T.PerspectiveCamera(43,1,.1,40);
 scene.add(new T.HemisphereLight(0xffe9c4,0x536489,2.3));
 const sun=new T.DirectionalLight(0xffd6a2,3);sun.position.set(-4,9,7);scene.add(sun);
 const fill=new T.DirectionalLight(0xa7c9ff,1.7);fill.position.set(5,5,-5);scene.add(fill);
 const ground=mat(0x263141),stone=mat(0x525b69),brass=mat(0xa2733d,.51,.45),dark=mat(0x344d65),light=mat(0xbcc2b3);
 const geoms=new Set(),mats=new Set([ground,stone,brass,dark,light]);
 function box(w,h,d,x,y,z,m){let g=new T.BoxGeometry(w,h,d),o=new T.Mesh(g,m);geoms.add(g);o.position.set(x,y,z);scene.add(o);return o}
 box(13,.18,13,0,-.81,0,ground);box(8.82,.42,8.82,0,-.39,0,stone);box(8.54,.17,8.54,0,-.09,0,brass);
 const tileGeom=new T.BoxGeometry(.982,.14,.982);geoms.add(tileGeom);
 for(let [par,m] of [[0,light],[1,dark]]){let a=new T.InstancedMesh(tileGeom,m,32),i=0;for(let z=0;z<8;z++)for(let x=0;x<8;x++)if((x+z)%2===par){a.setMatrixAt(i++,new T.Matrix4().makeTranslation(x-3.5,.06,z-3.5))}scene.add(a)}
 // Low courtyard walls on corners and four carved miniature watchtowers; no obstruction of tiles.
 for(let x of [-4.55,4.55])for(let z of [-4.55,4.55]){
  box(.52,.65,.52,x,-.02,z,stone);box(.62,.13,.62,x,.37,z,brass);
  for(let a of [-1,1])for(let b of [-1,1])box(.15,.17,.15,x+a*.2,.50,z+b*.2,stone);
 }
 const characters=new Map(), overlay=new T.Group();scene.add(overlay);
 const shadowGeom=new T.CircleGeometry(.36,18),shadowMat=new T.MeshBasicMaterial({color:0x141b23,transparent:true,opacity:.24,depthWrite:false});geoms.add(shadowGeom);mats.add(shadowMat);
 const markerGeom=new T.RingGeometry(.34,.445,4,1,Math.PI/4),dotGeom=new T.CircleGeometry(.09,18);geoms.add(markerGeom);geoms.add(dotGeom);
 const markerMats={selected:0x27efc3,legal:0x75f8c5,capture:0xff7655,last:0xffd36a,check:0xff4c55,premove:0xc69aff,hint:0xffffff};
 for(let k of Object.keys(markerMats)){markerMats[k]=new T.MeshBasicMaterial({color:markerMats[k],transparent:true,opacity:k==='last'?.48:.90,depthWrite:false,side:T.DoubleSide});mats.add(markerMats[k])}
 const glowMat=new T.MeshBasicMaterial({color:0xffd795,transparent:true,opacity:.85,depthWrite:false});const sparkGeom=new T.OctahedronGeometry(.055);geoms.add(sparkGeom);mats.add(glowMat);
 const sparks=new T.Group();for(let i=0;i<12;i++)sparks.add(new T.Mesh(sparkGeom,glowMat));sparks.visible=false;scene.add(sparks);
 const caption=document.createElement('span');caption.className='battle-caption';caption.textContent='KALEDE ÇARPIŞMA';caption.hidden=true;stage.append(caption);
 const labels=document.createElement('div');labels.className='coordinates3d';labels.setAttribute('aria-hidden','true');stage.append(labels);
 for(let i=0;i<16;i++){let e=document.createElement('span');labels.append(e)}
 const cast=new T.Raycaster(),groundPlane=new T.Plane(new T.Vector3(0,1,0),-.135);
 function cameraPose(){projectionDirty=true;let sign=black?-1:1;camera.position.set(0,top?19:13.5,(top?6.2:8.6)*sign);camera.lookAt(0,.1,0);camera.updateMatrixWorld()}
 function resize(){if(disposed)return;let w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);let a=w/h,half=5.15;camera.left=-half*Math.max(1,a);camera.right=-camera.left;camera.top=half*Math.max(1,1/a);camera.bottom=-camera.top;camera.updateProjectionMatrix();cameraPose();draw()}
 const ro=new ResizeObserver(resize);ro.observe(stage);
 function project(v){let p=v.clone().project(camera);return{x:(p.x+1)*stage.clientWidth/2,y:(1-p.y)*stage.clientHeight/2}}
 function draw(){if(disposed||!stage.clientWidth||!stage.clientHeight)return;renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight);renderer.render(scene,camera);
 if(battle?.capture&&battle.focus){let size=Math.floor(stage.clientWidth*.38),height=Math.floor(size*.72),x=stage.clientWidth-size-8,y=stage.clientHeight-height-8,focus=battle.focus;closeup.aspect=size/height;closeup.position.set(focus.x+1.45,1.55,focus.z+2.15);closeup.lookAt(focus.x,.48,focus.z);closeup.updateProjectionMatrix();renderer.setViewport(x,y,size,height);renderer.setScissor(x,y,size,height);renderer.setScissorTest(true);renderer.clear();renderer.render(scene,closeup);renderer.setScissorTest(false);renderer.setViewport(0,0,stage.clientWidth,stage.clientHeight)}
 stage.dataset.calls=renderer.info.render.calls;stage.dataset.triangles=renderer.info.render.triangles;if(!projectionDirty)return;projectionDirty=false;let centres={};for(let s of files)for(let r=1;r<=8;r++)centres[s+r]=project(pos(s+r));stage.dataset.squares=JSON.stringify(centres);
 for(let i=0;i<8;i++){let f=black?files[7-i]:files[i],r=black?i+1:8-i,p=project(new T.Vector3(files.indexOf(f)-3.5,.16,black?-4.14:4.14)),q=project(new T.Vector3(black?4.14:-4.14,.16,8-r-3.5));let a=labels.children[i],b=labels.children[i+8];a.textContent=f;a.style.transform='translate('+p.x+'px,'+p.y+'px)';b.textContent=r;b.style.transform='translate('+q.x+'px,'+q.y+'px)'}
 }
 function spawn(p){let actor=makeActor(p.color,p.type),shadow=new T.Mesh(shadowGeom,shadowMat);shadow.rotation.x=-Math.PI/2;scene.add(actor,shadow);actor.userData.square=p.square;return {actor,shadow,color:p.color,type:p.type,square:p.square}}
 function place(o,s){let v=pos(s);o.actor.position.copy(v);o.actor.rotation.set(0,o.color==='w'?Math.PI:0,0);o.actor.scale.setScalar(1);o.shadow.position.set(v.x,.137,v.z);o.shadow.scale.setScalar(1);o.square=s;o.actor.userData.square=s;let a=o.actor.getObjectByName('weapon-arm');if(a)a.rotation.set(0,0,o.type==='n'?-.13:0)}
 function remove(o){scene.remove(o.actor,o.shadow)}
 function reconcile(s){const target=new Map(s.pieces.map(p=>[p.square,p]));for(let [sq,o] of characters){let p=target.get(sq);if(!p||p.color!==o.color||p.type!==o.type){remove(o);characters.delete(sq)}}for(let p of s.pieces){let o=characters.get(p.square);if(!o){o=spawn(p);characters.set(p.square,o)}place(o,p.square)}stage.dataset.position=JSON.stringify([...characters].map(([sq,o])=>[sq,o.color+o.type]).sort())}
 function mark(sq,kind,dot=false){if(!sq)return;let o=new T.Mesh(dot?dotGeom:markerGeom,markerMats[kind]);o.rotation.x=-Math.PI/2;o.position.copy(pos(sq));o.position.y=.143+(kind==='selected'?.004:0);overlay.add(o)}
 function highlights(s){overlay.clear();mark(s.last?.from,'last');mark(s.last?.to,'last');mark(s.premove?.from,'premove');mark(s.premove?.to,'premove');mark(s.preselected,'premove');mark(s.hint,'hint');mark(s.check,'check');mark(s.selected,'selected');for(let m of s.legal)mark(m.to,m.captured?'capture':'legal',!m.captured)}
 function finish(){if(raf)cancelAnimationFrame(raf);raf=0;sparks.visible=false;caption.hidden=true;battle=null;stage.dataset.animating='false';onAnimation(false);if(latest){reconcile(latest);highlights(latest)}draw()}
 function animate(s){let m=s.last,a=characters.get(m.from);if(!a)return false;let target=m.flags?.includes('e')?m.to[0]+m.from[1]:m.to,d=m.captured?characters.get(target):null;if(m.captured&&!d)return false;const from=pos(m.from),to=pos(m.to),dest=to.clone(),delta=to.clone().sub(from),len=delta.length(),dir=delta.clone().normalize(),duration=d?1100:190;
 battle={start:performance.now(),duration,capture:!!d,focus:d?to.clone().addScaledVector(dir,-.30):null};caption.hidden=!d;stage.dataset.animating='true';stage.dataset.animationKind=d?'capture':'move';onAnimation(true);
 const arm=a.actor.getObjectByName('weapon-arm'),face=Math.atan2(delta.x,delta.z),defFace=face+Math.PI;
 a.actor.rotation.y=face;if(d)d.actor.rotation.y=defFace;
 function tick(now){if(disposed||!battle)return;let t=clamp((now-battle.start)/duration);if(d){let reach=Math.max(.1,len-.52),travel=ease(clamp(t/.42));a.actor.position.copy(from).addScaledVector(dir,reach*travel);if(a.type==='n')a.actor.position.y+=Math.sin(travel*Math.PI)*.16;
  let strike=clamp((t-.28)/.34);if(arm){if(a.type==='b')arm.rotation.x=-.8*Math.sin(strike*Math.PI);else if(a.type==='r')arm.rotation.x=-2*Math.sin(strike*Math.PI);else arm.rotation.z=-1.8*Math.sin(strike*Math.PI)}
  if(t>.58){let q=ease(clamp((t-.58)/.42));a.actor.position.copy(from).addScaledVector(dir,reach+(len-reach)*q);d.actor.rotation.z=.85*q;d.actor.scale.setScalar(Math.max(.001,1-q));d.shadow.scale.setScalar(Math.max(.001,1-q))}
  sparks.visible=t>.39&&t<.81;if(sparks.visible){let p=clamp((t-.39)/.42);sparks.position.copy(dest);for(let i=0;i<sparks.children.length;i++){let a=i*Math.PI*2/12,o=sparks.children[i];o.position.set(Math.cos(a)*p*.55,.45+Math.sin(Math.PI*p)*.54,Math.sin(a)*p*.55);o.scale.setScalar(Math.max(.001,1-p))}}
 }else{a.actor.position.lerpVectors(from,to,ease(t));if(a.type==='n')a.actor.position.y+=Math.sin(t*Math.PI)*.16}
 a.shadow.position.x=a.actor.position.x;a.shadow.position.z=a.actor.position.z;draw();if(t>=1)finish();else raf=requestAnimationFrame(tick)}
 raf=requestAnimationFrame(tick);return true
 }
 function sync(s){if(disposed)return;let prev=latest;let changed=!prev||s.key!==prev.key||s.rev!==prev.rev||s.fen!==prev.fen;
  if(battle&&changed)finish();latest=s;let orientation=black!==(s.orientation==='b');black=s.orientation==='b';if(orientation)cameraPose();
  if(changed){let next=prev&&s.key===prev.key&&s.rev===prev.rev+1&&s.last&&s.animate&&motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.hidden;if(next&&animate(s)){highlights(s);return}reconcile(s)}highlights(s);draw()
 }
 function squareAt(e){const rect=canvas.getBoundingClientRect(),pointer=new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);cast.setFromCamera(pointer,camera);let hit=new T.Vector3(),sq=null;if(cast.ray.intersectPlane(groundPlane,hit)){let x=Math.floor(hit.x+4),z=Math.floor(hit.z+4);if(x>=0&&x<8&&z>=0&&z<8)sq=files[x]+(8-z)}
 if(latest?.selected&&latest.legal.some(m=>m.to===sq))return sq;
 let hits=cast.intersectObjects([...characters.values()].map(o=>o.actor),true);if(hits.length){let obj=hits[0].object;while(obj&&!obj.userData.square)obj=obj.parent;if(obj?.userData.square)return obj.userData.square}return sq}
 let down=null;canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;if(battle){finish();down=null;return}down={sq:squareAt(e),x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId)});
 canvas.addEventListener('pointerup',e=>{if(!down||down.id!==e.pointerId)return;let d=down;down=null;let s=squareAt(e);if(!s)return;let drag=Math.hypot(e.clientX-d.x,e.clientY-d.y)>12;if(drag&&d.sq&&d.sq!==s){onSquare(d.sq);onSquare(s)}else onSquare(s)});
 canvas.addEventListener('pointercancel',()=>down=null);
 const lost=e=>{e.preventDefault();onFailure('3D görüntü bağlantısı kesildi. Klasik tahta açık.')};canvas.addEventListener('webglcontextlost',lost);
 const visibility=()=>{if(document.hidden&&battle)finish()};document.addEventListener('visibilitychange',visibility);
 resize();
 return {sync,skip:finish,camera(){top=!top;cameraPose();draw();return top},motion(v){motion=v;if(!motion&&battle)finish()},dispose(){if(disposed)return;disposed=true;if(raf)cancelAnimationFrame(raf);ro.disconnect();document.removeEventListener('visibilitychange',visibility);canvas.removeEventListener('webglcontextlost',lost);for(let g of geoms)g.dispose();for(let m of mats)m.dispose();releaseModels();renderer.dispose();renderer.forceContextLoss();canvas.remove();labels.remove();caption.remove()}}
}
