/* Hrafel Studio original miniature character art. All meshes constructed here. */
import * as T from './three/three.module.min.js';
const M=(color,metalness=.08,roughness=.86,emissive=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:emissive?0.3:0});
const factions={
 w:{armor:M(0xe6dec8,.25,.54),trim:M(0xd6a353,.58,.35),cloth:M(0x287a87),leather:M(0x69483d),dark:M(0x303944),skin:M(0xe4b88a),blade:M(0xe7edf1,.68,.28),glow:M(0x8cd9dc,.2,.46,0x14524f)},
 b:{armor:M(0x303d59,.25,.54),trim:M(0xc97d4a,.5,.42),cloth:M(0x594075),leather:M(0x49343a),dark:M(0x141d30),skin:M(0xc69780),blade:M(0x9caec8,.65,.34),glow:M(0xc6a7fc,.2,.46,0x4b276d)}
};
const cache=new Map(),tmp=new T.Object3D();
class Build{
 constructor(p){this.p=p;this.parts=new Map()}
 add(g,key,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){const m=this.p[key]||key;tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(sx,sy,sz);tmp.updateMatrix();let a=g.index?g.toNonIndexed():g.clone();a.applyMatrix4(tmp.matrix);let arr=this.parts.get(m)||[];arr.push(a);this.parts.set(m,arr);g.dispose();return this}
 box(key,x,y,z,w,h,d,rx=0,ry=0,rz=0){return this.add(new T.BoxGeometry(w,h,d),key,x,y,z,rx,ry,rz)}
 ball(key,x,y,z,r,sx=1,sy=1,sz=1){return this.add(new T.IcosahedronGeometry(r,1),key,x,y,z,0,0,0,sx,sy,sz)}
 cyl(key,x,y,z,top,bottom,h,sides=10,rx=0,ry=0,rz=0){return this.add(new T.CylinderGeometry(top,bottom,h,sides,1),key,x,y,z,rx,ry,rz)}
 cone(key,x,y,z,r,h,n=6,rx=0,ry=0,rz=0){return this.cyl(key,x,y,z,0,r,h,n,rx,ry,rz)}
 group(){let group=new T.Group();for(let [mat,geoms]of this.parts){let n=geoms.reduce((s,g)=>s+g.attributes.position.count,0),p=new Float32Array(n*3),norm=new Float32Array(n*3),o=0;for(let g of geoms){p.set(g.attributes.position.array,o);norm.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length;g.dispose()}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3));geo.computeBoundingSphere();group.add(new T.Mesh(geo,mat))}this.parts.clear();return group}
}
function base(b,r=.33){b.cyl('dark',0,.047,0,r*.92,r,.094,18).cyl('trim',0,.105,0,r,r*.96,.055,18).cyl('armor',0,.145,0,r*.84,r*.94,.045,18);for(let i=0;i<8;i++){let a=i*Math.PI/4;b.box('trim',Math.sin(a)*r*.84,.151,Math.cos(a)*r*.84,.045,.022,.045,0,a)}}
function feet(b,y=.19,spread=.10){for(let x of [-spread,spread]){b.box('leather',x,y+.04,.012,.116,.12,.17);b.box('trim',x,y+.025,.06,.124,.035,.105)}}
function torso(b,y=.45,w=.14,h=.32){b.cyl('armor',0,y,0,w*.84,w*.7,h,7);b.box('trim',0,y-h*.26,.084,w*1.1,.04,.04);b.ball('cloth',0,y+.055,-.075,w,.95,1.4,.65);b.box('trim',0,y+.035,.115,.035,.12,.024);for(let x of [-1,1]){b.ball('armor',x*w*.96,y+h*.28,0,.104,1,.75,1.05);b.box('trim',x*w*.96,y+h*.28,.08,.12,.025,.04)}}
function helmet(b,y,r=.12,kind='plain'){b.ball('skin',0,y,0,r*.82,0.9,1,0.9);b.ball('armor',0,y+r*.24,-.014,r,1,1.04,1);b.box('dark',0,y-.01,r*.72,r*1.34,r*.29,r*.35);b.box('trim',0,y+r*.13,r*.72,r*1.45,.022,.025);if(kind==='crest'){b.cone('cloth',0,y+r*1.35,-.025,.064,.13,5,0,0,-.15)}}
function shield(b,x=-.18,y=.42,z=.07,r=.15){b.cyl('trim',x,y,z,r,r,.035,7,Math.PI/2);b.cyl('cloth',x,y,z+.022,r*.82,r*.82,.02,7,Math.PI/2);b.ball('trim',x,y,z+.05,.055,1,.95,.45);b.box('trim',x,y-.035,z+.035,.025,r*.8,.025)}
function swordArm(p,x=.19,y=.53,long=.34,kind='sword'){let a=new Build(p);a.cyl('armor',0,-.055,0,.055,.07,.16,7,0,0,-.18);a.ball('leather',.026,-.12,.04,.05);if(kind==='staff'){a.cyl('leather',.025,.03,.08,.022,.025,long,8);a.cyl('trim',.025,.19,.08,.06,.04,.05,6);a.ball('glow',.025,.25,.08,.086,1,1,.9)}else if(kind==='hammer'){a.cyl('leather',.015,.02,.07,.026,.025,long*.95,7);a.box('armor',.015,.18,.07,.19,.14,.14);a.box('trim',.015,.18,.07,.19,.04,.16)}else{a.cyl('leather',.025,-.08,.06,.023,.023,.13,7);a.box('trim',.025,-.015,.06,.148,.035,.055);a.box('blade',.025,.12,.06,.071,long*.65,.026);a.cone('blade',.025,.12+long*.4,.06,.045,long*.18,4,0,Math.PI/4);a.box('trim',.025,.04,.079,.016,.12,.012)}let g=a.group();g.position.set(x,y,0);g.name='weapon-arm';return g}
function cape(b,y=.47,w=.19,h=.4){b.add(new T.CylinderGeometry(w*.75,w,h,5,1,false,Math.PI*.52,Math.PI*.96),'cloth',0,y,-.035,0,Math.PI/2,0,1,.95,.70);b.box('trim',0,y-h*.40,-w*.64,w*.85,.035,.035)}
function crown(b,y,r=.15,queen=false){b.cyl('trim',0,y,0,r,r*.92,.055,10);let n=queen?6:5;for(let i=0;i<n;i++){let a=2*Math.PI*i/n,x=Math.sin(a)*r*.79,z=Math.cos(a)*r*.79;b.cone('trim',x,y+.09,z,.042,.15,4);if(queen)b.ball('glow',x,y+.17,z,.028)}if(!queen){b.box('trim',0,y+.18,0,.04,.16,.04);b.box('trim',0,y+.21,0,.14,.038,.039)}else b.ball('glow',0,y+.16,0,.055)}
function makeTemplate(color,type){let p=factions[color],b=new Build(p),arm=null;base(b,type==='r'?.35:.33);
 if(type==='p'){feet(b);torso(b,.43,.125,.30);helmet(b,.665,.105,'crest');shield(b,-.164,.405,.06,.13);arm=swordArm(p,.166,.49,.32)}
 if(type==='n'){
  /* Mounted knight: visible horse profile and raised lance without external models. */
  for(let x of [-.115,.115])for(let z of [-.125,.11]){b.box('leather',x,.31,z,.09,.30,.105,0,0,z>0?.12:-.09);b.box('dark',x,.17,z+.014,.105,.07,.12)}
  b.ball('leather',0,.48,-.035,.205,.94,.75,1.55);b.ball('armor',0,.55,-.055,.175,1,.58,1.32);b.cyl('leather',0,.65,.145,.115,.18,.30,7,-.35);b.box('armor',0,.78,.19,.18,.16,.21,-.22);b.box('trim',0,.73,.29,.15,.075,.16);for(let x of [-.064,.064]){b.cone('leather',x,.94,.15,.045,.13,4,0,0,x*.6);b.ball('glow',x,.79,.28,.025)}b.box('dark',0,.69,.075,.08,.23,.12,-.24);
  torso(b,.80,.103,.22);helmet(b,1.01,.097,'crest');arm=swordArm(p,.145,.85,.39);arm.rotation.z=-.13
 }
 if(type==='b'){feet(b,.18,.085);b.cyl('cloth',0,.38,0,.095,.21,.39,8);b.cyl('trim',0,.2,0,.20,.205,.04,8);torso(b,.60,.126,.24);b.ball('skin',0,.8,0,.093);b.cone('armor',0,.94,0,.125,.23,6);b.box('trim',0,.91,.08,.032,.15,.018,0,0,.25);b.ball('glow',0,.84,.105,.037);arm=swordArm(p,.18,.63,.42,'staff')}
 if(type==='r'){feet(b,.18,.13);b.cyl('armor',0,.48,0,.195,.22,.52,8);b.cyl('trim',0,.225,0,.235,.23,.07,8);b.cyl('dark',0,.70,0,.20,.20,.10,8);b.cyl('armor',0,.78,0,.255,.20,.1,8);for(let i=0;i<6;i++){let a=i*Math.PI/3;b.box('armor',Math.sin(a)*.19,.875,Math.cos(a)*.19,.14,.14,.12,0,a)}b.box('dark',0,.56,.192,.17,.17,.06);b.box('glow',0,.57,.229,.105,.049,.025);shield(b,-.226,.48,.06,.16);arm=swordArm(p,.25,.57,.30,'hammer')}
 if(type==='q'){feet(b,.18,.09);b.cyl('cloth',0,.38,0,.095,.215,.42,8);b.cyl('trim',0,.2,0,.202,.215,.05,8);cape(b,.57,.18,.48);torso(b,.65,.143,.29);b.ball('skin',0,.89,0,.116);b.ball('dark',0,.88,-.056,.116,1.1,1.1,.78);crown(b,1.005,.14,true);shield(b,-.19,.48,.04,.105);arm=swordArm(p,.19,.71,.43)}
 if(type==='k'){feet(b,.18,.10);b.cyl('cloth',0,.37,0,.145,.21,.38,8);cape(b,.50,.21,.51);torso(b,.66,.16,.33);b.ball('skin',0,.91,0,.125);b.box('dark',0,.86,.095,.13,.09,.04);crown(b,1.05,.15,false);shield(b,-.22,.50,.055,.158);arm=swordArm(p,.22,.72,.40)}
 let root=new T.Group();root.add(b.group());if(arm)root.add(arm);root.userData={color,type};return root
}
export function makeActor(color,type){let k=color+type;if(!cache.has(k))cache.set(k,makeTemplate(color,type));let g=cache.get(k).clone(true);g.userData={color,type};return g}
export function releaseModels(){for(let root of cache.values())root.traverse(o=>{if(o.isMesh)o.geometry.dispose()});cache.clear()}
export const actorHeight={p:.86,n:1.23,b:1.13,r:1.06,q:1.22,k:1.34};
