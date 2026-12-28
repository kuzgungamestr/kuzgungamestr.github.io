/* KayKit Adventurers 1.0 by Kay Lousberg (CC0); role design, team palettes and arena by Hrafel Studio. */
import * as T from './three/three.module.min.js';
import {GLTFLoader} from './three/loaders/GLTFLoader.js';
import {clone} from './three/utils/SkeletonUtils.js';
const role={p:'Rogue_Hooded',n:'Knight',b:'Mage',r:'Barbarian',q:'Mage',k:'Knight'};
const symbols={p:'P',n:'A',b:'F',r:'K',q:'V',k:'Ş'},names={p:'Piyon',n:'At',b:'Fil',r:'Kale',q:'Vezir',k:'Şah'};
const palette={w:{trim:0xe3bb69,cloth:0x2c827c,label:'#ffe4a1',base:0xded6ba},b:{trim:0xc17d55,cloth:0x603346,label:'#ffd1b3',base:0x303a4c}};
const equipment=new Set(['1H_Sword_Offhand','Badge_Shield','Rectangle_Shield','Round_Shield','Spike_Shield','1H_Sword','2H_Sword','1H_Axe_Offhand','Barbarian_Round_Shield','1H_Axe','2H_Axe','Mug','Knife_Offhand','1H_Crossbow','2H_Crossbow','Knife','Throwable','Spellbook','Spellbook_open','1H_Wand','2H_Staff']);
const gear={p:['Knife'],n:['1H_Sword','Badge_Shield'],b:['2H_Staff'],r:['2H_Axe'],q:['1H_Wand','Spellbook'],k:['1H_Sword','Round_Shield']};
let pending=null;
export async function loadWarriors(){if(!pending){pending=(async()=>{let l=new GLTFLoader(),data={};await Promise.all([...new Set(Object.values(role))].map(async f=>{let a=await l.loadAsync(new URL('./warriors/'+f+'.glb',import.meta.url).href);if(!a.animations.some(c=>c.name==='Idle')||!a.scene.getObjectByName('hips'))throw Error('Rig veya animasyon eksik: '+f);data[f]=a}));return data})().catch(e=>{pending=null;throw e})}return pending}
const teamMats=new Map(),baseMats=new Map(),labelMaps=new Map();
function colorsFor(m,c){let key=m.uuid+':'+c;if(teamMats.has(key))return teamMats.get(key);let copy=m.clone();copy.roughness=.48;copy.metalness=.18;
 if(m.map?.image){let img=m.map.image,can=document.createElement('canvas');can.width=img.width||256;can.height=img.height||256;let x=can.getContext('2d');x.drawImage(img,0,0,can.width,can.height);let d=x.getImageData(0,0,can.width,can.height);for(let i=0;i<d.data.length;i+=4){let r=d.data[i],g=d.data[i+1],b=d.data[i+2],v=Math.max(r,g,b),lo=Math.min(r,g,b),sat=v-lo;
  if(v<38)continue;
  let skin=r>g&&g>b&&r/g<1.62&&g/b>1.04&&v>100;if(sat>25&&!skin&&(b>r*1.10||g>r*1.13||r>g*1.40&&r>b*1.40)){let L=(r+g+b)/3/255, rgb=c==='w'?[.18,.43,.40]:[.43,.15,.22];for(let k=0;k<3;k++)d.data[i+k]=Math.min(255,rgb[k]*255*(.48+L*.92)+L*34)}
  else if(sat<24&&v>85){let shift=c==='w'?1.12:.62;d.data[i]=Math.min(255,r*shift+(c==='w'?10:0));d.data[i+1]=Math.min(255,g*shift);d.data[i+2]=Math.min(255,b*shift+(c==='b'?13:0))}
 }x.putImageData(d,0,0);let map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;map.flipY=m.map.flipY;map.magFilter=T.NearestFilter;map.minFilter=T.LinearMipmapLinearFilter;copy.map=map}
 teamMats.set(key,copy);return copy}
function roleMat(c){if(!baseMats.has(c)){let p=palette[c];baseMats.set(c,{trim:new T.MeshStandardMaterial({color:p.trim,metalness:.55,roughness:.35}),cloth:new T.MeshStandardMaterial({color:p.cloth,roughness:.75}),base:new T.MeshStandardMaterial({color:p.base,roughness:.6,metalness:.1})})}return baseMats.get(c)}
function label(c,t){let key=c+t;if(labelMaps.has(key))return labelMaps.get(key);let cv=document.createElement('canvas');cv.width=128;cv.height=64;let x=cv.getContext('2d');x.fillStyle='#151e29';x.beginPath();x.roundRect(10,4,108,56,17);x.fill();x.strokeStyle=palette[c].label;x.lineWidth=3;x.stroke();x.font='bold 35px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=palette[c].label;x.fillText(symbols[t],64,34);let m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace;labelMaps.set(key,m);return m}
function primitive(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);return o}
function adornment(root,model,c,t,goal,mini){
 let h=model.getObjectByName('head');if(!h||!['q','k','n'].includes(t))return;let g=new T.Group(),p=roleMat(c),r=goal*.143,y=(mini?.17:0)+goal;
 if(t==='q'||t==='k'){g.add(primitive(new T.CylinderGeometry(r,r*.93,goal*.055,12),p.trim,0,0,0));let n=t==='q'?7:5;for(let i=0;i<n;i++){let a=i*Math.PI*2/n;g.add(primitive(new T.ConeGeometry(r*.22,goal*.11,5),p.trim,Math.sin(a)*r*.77,goal*.075,Math.cos(a)*r*.77))}}
 else{let crest=primitive(new T.BoxGeometry(goal*.07,goal*.14,goal*.19),p.cloth,0,goal*.02,0);crest.rotation.x=.20;g.add(crest)}
 root.add(g);g.position.set(0,y-goal*.035,0);root.updateMatrixWorld(true);h.attach(g);
}
function visibleBounds(model){model.updateMatrixWorld(true);let b=new T.Box3();model.traverse(o=>{if(o.isMesh&&o.visible&&/(Arm|Body|Head|Leg)/.test(o.name)){if(o.isSkinnedMesh)o.computeBoundingBox();let bb=o.boundingBox||o.geometry.boundingBox;if(!bb){o.geometry.computeBoundingBox();bb=o.geometry.boundingBox}if(bb)b.union(bb.clone().applyMatrix4(o.matrixWorld))}});if(b.isEmpty())b.setFromObject(model);return b}
export function makeWarrior(pack,color,type,{mini=false}={}){
 let a=pack[role[type]],model=clone(a.scene),root=new T.Group(),mixer=new T.AnimationMixer(model),actions=new Map();
 model.traverse(o=>{if(equipment.has(o.name))o.visible=gear[type].includes(o.name);if(type==='q'&&o.name==='Mage_Hat')o.visible=false;if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(m=>colorsFor(m,color)):colorsFor(o.material,color)});
 root.add(model);let action=null,clipName=null;
 function pose(name,t=0){if(!actions.has(name)){let clip=a.animations.find(x=>x.name===name)||a.animations.find(x=>x.name==='Idle');actions.set(name,mixer.clipAction(clip))}let next=actions.get(name);if(action!==next){if(action)action.stop();action=next;action.reset().setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();clipName=name}action.paused=false;action.time=Math.max(0,Math.min(t,action.getClip().duration-.0001));mixer.update(0);model.updateMatrixWorld(true)}
 pose('Idle',.2);let box=visibleBounds(model),height=Math.max(.5,box.max.y-box.min.y),c=box.getCenter(new T.Vector3()),goal=mini?({p:.83,n:1.05,b:1.05,r:1.05,q:1.18,k:1.19}[type]):2.15;
 let sc=goal/height;model.scale.setScalar(sc);model.position.set(-c.x*sc,(mini?.17:0)-box.min.y*sc,-c.z*sc);root.updateMatrixWorld(true);
 // Preserve rig rather than bake characters: the exact same licensed clips play in battle.
 if(mini){let p=roleMat(color);root.add(primitive(new T.CylinderGeometry(.32,.36,.105,22),p.base,0,.053,0),primitive(new T.CylinderGeometry(.34,.34,.035,22),p.trim,0,.12,0));let plate=new T.Sprite(new T.SpriteMaterial({map:label(color,type),transparent:true,depthTest:false,depthWrite:false,sizeAttenuation:true}));plate.scale.set(.32,.15,1);plate.position.set(0,.14,.30);plate.renderOrder=5;root.add(plate)}
 adornment(root,model,color,type,goal,mini);
 root.userData={color,type,warrior:{pose,mixer,model,get clip(){return clipName}}};return root
}
export function createDuelArena(pack){
 let scene=new T.Scene();scene.background=new T.Color(0x101720);scene.fog=new T.FogExp2(0x202934,.055);
 let camera=new T.PerspectiveCamera(37,1,.05,50),hemi=new T.HemisphereLight(0xc8d9f2,0x34251d,2.1);scene.add(hemi);
 let key=new T.DirectionalLight(0xffd6a0,3.7);key.position.set(-4,5,4);key.castShadow=true;key.shadow.mapSize.set(512,512);Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:15});key.shadow.bias=-.001;key.shadow.normalBias=.02;scene.add(key);let rim=new T.DirectionalLight(0x6aafff,2.5);rim.position.set(3,3,-6);scene.add(rim);
 let mats=[],geoms=[],actors=[],active=null;
 function m(color,roughness=.7,metalness=.05){let x=new T.MeshStandardMaterial({color,roughness,metalness});mats.push(x);return x}
 let maps=[];function stoneTex(base){let c=document.createElement('canvas');c.width=c.height=128;let x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,128,128);let d=x.getImageData(0,0,128,128),z=312;for(let y=0;y<128;y++)for(let a=0;a<128;a++){z=(1664525*z+1013904223)>>>0;let k=(y*128+a)*4,n=(z/4294967296-.5)*17+Math.sin(a*.23+y*.14)*5+Math.sin(a*.04-y*.09)*7;for(let q=0;q<3;q++)d.data[k+q]=Math.max(0,Math.min(255,d.data[k+q]+n))}x.putImageData(d,0,0);x.strokeStyle='rgba(255,245,223,.15)';x.lineWidth=1;x.strokeRect(3,3,122,122);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;maps.push(t);return t}
 let stone=m(0x6a7279,.86),dark=m(0x303d48,.93),gold=m(0xb08a4b,.4,.5),trim=m(0x8a826f,.7),fire=m(0xe39038,.5);stone.map=stoneTex('#c8c0af');trim.map=stoneTex('#c5b8a4');fire.emissive.setHex(0xe16e18);fire.emissiveIntensity=2.0;
 function mesh(g,mat,x,y,z){geoms.push(g);let o=primitive(g,mat,x,y,z);o.receiveShadow=true;scene.add(o);return o}
 mesh(new T.BoxGeometry(15,.24,12),dark,0,-.24,0);
 const floorGeo=new T.BoxGeometry(.94,.13,.94);geoms.push(floorGeo);for(let [par,m] of [[0,stone],[1,trim]]){let floors=new T.InstancedMesh(floorGeo,m,65),i=0;for(let x=-6;x<=6;x++)for(let z=-5;z<=4;z++)if(((x+z)%2+2)%2===par)floors.setMatrixAt(i++,new T.Matrix4().makeTranslation(x,-.085,z));floors.receiveShadow=true;scene.add(floors)}
 // Arched window niches and masonry towers create a proper stage, not a magnified chess board.
 for(let x of [-6,-3,0,3,6]){
  mesh(new T.BoxGeometry(2.75,.8,.58),stone,x,.35,-3.8);
  mesh(new T.BoxGeometry(.38,3.15,.52),stone,x-1.25,2.04,-3.8);mesh(new T.BoxGeometry(.38,3.15,.52),stone,x+1.25,2.04,-3.8);
  const arch=mesh(new T.TorusGeometry(1.24,.25,7,20,Math.PI),stone,x,3.3,-3.8);
  mesh(new T.BoxGeometry(.48,.16,.70),gold,x-1.25,3.25,-3.75);mesh(new T.BoxGeometry(.48,.16,.70),gold,x+1.25,3.25,-3.75);
 }
 for(let x of [-3.35,3.35]){mesh(new T.CylinderGeometry(.14,.45,2.2,10),stone,x,1.1,-2.6);mesh(new T.CylinderGeometry(.40,.19,.17,12),gold,x,2.21,-2.6);mesh(new T.ConeGeometry(.16,.43,8),fire,x,2.49,-2.6);let l=new T.PointLight(0xffa455,9,5,2);l.position.set(x,2.6,-2.5);scene.add(l)}
 const bannerW=m(0x287e78,.74),bannerB=m(0x77314b,.74);for(let [x,ma] of [[-4.4,bannerW],[4.4,bannerB]]){mesh(new T.BoxGeometry(.08,2.25,1.05),ma,x,2,-2.9).rotation.y=Math.PI/2;mesh(new T.BoxGeometry(1.18,.06,.07),gold,x,3.13,-2.9)}
 const shade=document.createElement('canvas');shade.width=shade.height=64;let ctx=shade.getContext('2d'),gr=ctx.createRadialGradient(32,32,4,32,32,32);gr.addColorStop(0,'rgba(5,10,15,.65)');gr.addColorStop(1,'rgba(5,10,15,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,64,64);let shadowMap=new T.CanvasTexture(shade),sm=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false});mats.push(sm);let shadows=[mesh(new T.PlaneGeometry(1.45,1.45),sm,0,.012,0),mesh(new T.PlaneGeometry(1.45,1.45),sm,0,.012,0)];shadows.forEach(s=>s.rotation.x=-Math.PI/2);
 const sparkMat=new T.MeshBasicMaterial({color:0xffda95,transparent:true,opacity:.85,depthWrite:false});mats.push(sparkMat);let ring=mesh(new T.TorusGeometry(.36,.027,6,28),sparkMat,0,1.1,0);ring.visible=false;
 function clear(){for(let a of actors){scene.remove(a);a.userData.warrior?.mixer.stopAllAction()}actors=[];active=null;ring.visible=false}
 function start(attacker,defender){clear();let a=makeWarrior(pack,attacker.color,attacker.type),d=makeWarrior(pack,defender.color,defender.type);actors=[a,d];for(let q of actors)q.traverse(o=>{if(o.isMesh&&o.visible){o.castShadow=true;o.receiveShadow=true}});scene.add(a,d);active={a,d,atk:attacker.type,def:defender.type};update(0);return names[attacker.type]+' / '+names[defender.type]}
 function update(t){if(!active)return;let {a,d,atk}=active;let q=Math.max(0,Math.min(1,t));a.rotation.y=Math.PI/2;d.rotation.y=-Math.PI/2;let approach=Math.min(1,q/.29);a.position.set(-2.4+approach*1.36,0,0);d.position.set(.82,0,0);let attack=atk==='b'||atk==='q'?'Spellcast_Shoot':atk==='r'?'2H_Melee_Attack_Chop':atk==='p'?'1H_Melee_Attack_Stab':'1H_Melee_Attack_Slice_Diagonal';
 if(q<.28){a.userData.warrior.pose(atk==='n'?'Running_A':'Walking_A',q/.28*.58);d.userData.warrior.pose('Block',.17+q*.45)}
 else if(q<.67){a.userData.warrior.pose(attack,(q-.28)/.39*.92);d.userData.warrior.pose(q<.47?'Block':'Hit_A',q<.47?.45:(q-.47)/.2*.59)}
 else {a.userData.warrior.pose('Idle',.2);d.userData.warrior.pose('Death_A',(q-.67)/.33*.79)}
 if(q>.43&&q<.65){let f=(q-.43)/.22;ring.visible=true;ring.scale.setScalar(.5+f*1.5);ring.position.set(.12,1.03,0);ring.rotation.set(.35,.3,3*f);sparkMat.color.setHex(atk==='b'||atk==='q'?0x98f7e0:0xffc783);sparkMat.opacity=Math.sin(f*Math.PI)}else ring.visible=false;
 shadows[0].position.x=a.position.x;shadows[1].position.x=d.position.x;
 camera.position.set(.30-Math.sin(q*Math.PI)*.65,2.36,6.7-Math.sin(q*Math.PI)*.53);camera.lookAt(0,1.04,0)
 }
 function render(renderer,w,h){camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setViewport(0,0,w,h);renderer.setScissorTest(false);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.render(scene,camera);renderer.shadowMap.enabled=false}
 function dispose(){clear();for(let g of geoms)g.dispose();for(let m of mats)m.dispose();shadowMap.dispose();for(let map of maps)map.dispose()}
 return {start,update,clear,render,dispose}
}
