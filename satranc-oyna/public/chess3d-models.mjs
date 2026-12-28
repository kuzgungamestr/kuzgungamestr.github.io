/* Hrafel Studio original miniature character art. All meshes constructed here. */
import * as T from './three/three.module.min.js';
const M=(color,metalness=.08,roughness=.86,emissive=0)=>new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:emissive?0.3:0});
const factions={
 w:{armor:M(0xd9e1d8,.45,.32),trim:M(0xc79c4e,.68,.29),cloth:M(0x1e706b,.05,.62),leather:M(0x694938,.1,.7),dark:M(0x242e36,.18,.65),skin:M(0xc8a98a,.08,.63),blade:M(0xe5eef1,.65,.21),glow:M(0x83ebc9,.1,.3,0x196b5f)},
 b:{armor:M(0x414d64,.48,.31),trim:M(0xb97b51,.65,.31),cloth:M(0x662d47,.05,.63),leather:M(0x3e363c,.1,.7),dark:M(0x1b1c2b,.18,.65),skin:M(0xb69a83,.08,.6),blade:M(0xadb9d0,.65,.23),glow:M(0xe3a393,.1,.3,0x793546)}
};
for(let f of Object.values(factions))f.cloth.side=T.DoubleSide;
const cache=new Map(),tmp=new T.Object3D();
class Build{
 constructor(p){this.p=p;this.parts=new Map()}
 add(g,key,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){const m=this.p[key]||key;tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(sx,sy,sz);tmp.updateMatrix();let a=g.index?g.toNonIndexed():g.clone();a.applyMatrix4(tmp.matrix);let arr=this.parts.get(m)||[];arr.push(a);this.parts.set(m,arr);g.dispose();return this}
 box(key,x,y,z,w,h,d,rx=0,ry=0,rz=0){return this.add(new T.BoxGeometry(w,h,d),key,x,y,z,rx,ry,rz)}
 ball(key,x,y,z,r,sx=1,sy=1,sz=1){return this.add(new T.SphereGeometry(r,10,6),key,x,y,z,0,0,0,sx,sy,sz)}
 cyl(key,x,y,z,top,bottom,h,sides=10,rx=0,ry=0,rz=0){return this.add(new T.CylinderGeometry(top,bottom,h,sides,1),key,x,y,z,rx,ry,rz)}
 cone(key,x,y,z,r,h,n=6,rx=0,ry=0,rz=0){return this.cyl(key,x,y,z,0,r,h,n,rx,ry,rz)}
 lathe(key,points,x=0,y=0,z=0,sides=16){return this.add(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),sides),key,x,y,z)}
 ring(key,x,y,z,r,t,rx=0,ry=0,rz=0){return this.add(new T.TorusGeometry(r,t,4,14),key,x,y,z,rx,ry,rz)}
 tapered(key,x,y,z,width,height,depth,point=.7){const sh=new T.Shape();sh.moveTo(-width/2,-height/2);sh.lineTo(width/2,-height/2);sh.lineTo(width*.38,height*point/2);sh.lineTo(0,height/2);sh.lineTo(-width*.38,height*point/2);sh.closePath();let g=new T.ExtrudeGeometry(sh,{depth,bevelEnabled:true,bevelSize:.008,bevelThickness:.007,bevelSegments:1,curveSegments:4,steps:1});return this.add(g,key,x,y,z)}
 group(){let group=new T.Group();for(let [mat,geoms]of this.parts){let n=geoms.reduce((s,g)=>s+g.attributes.position.count,0),p=new Float32Array(n*3),norm=new Float32Array(n*3),o=0;for(let g of geoms){p.set(g.attributes.position.array,o);norm.set(g.attributes.normal.array,o);o+=g.attributes.position.array.length;g.dispose()}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3));geo.computeBoundingSphere();group.add(new T.Mesh(geo,mat))}this.parts.clear();return group}
}
function base(b,r=.33){
 b.lathe('dark',[[0,0],[r*.78,0],[r*.97,.018],[r,.043],[r*.97,.071],[r*.88,.087],[r*.88,.103],[r*.94,.116],[r*.94,.133],[r*.83,.146],[0,.146]]);
 b.ring('trim',0,.091,0,r*.89,.016,Math.PI/2);b.ring('trim',0,.135,0,r*.88,.012,Math.PI/2);
 b.cyl('armor',0,.145,0,r*.82,r*.87,.025,24);
 for(let i=0;i<12;i++){let a=i*Math.PI/6;b.ball('trim',Math.sin(a)*r*.92,.104,Math.cos(a)*r*.92,.021,.65,1,.65)}
}
function feet(b,y=.19,spread=.10){
 for(let x of [-spread,spread]){
  b.ball('leather',x,y+.016,.04,.105,.65,.5,1.27);b.ball('armor',x,y+.025,.085,.075,.94,.54,1);
  b.cyl('leather',x,y+.107,-.02,.065,.059,.15,12);b.tapered('armor',x,y+.13,.033,.105,.15,.024);
  b.ball('trim',x,y+.19,.056,.035,1,.85,.5);b.ring('trim',x,y+.055,0,.064,.009,Math.PI/2)
 }
}
function torso(b,y=.45,w=.14,h=.32){
 b.cyl('leather',0,y-h*.43,0,w*.64,w*.77,h*.30,12);
 b.ball('armor',0,y+.008,.017,w,1.0,h/(2*w),.78);
 b.tapered('armor',0,y+.04,.085,w*1.32,h*.64,.035);
 b.tapered('trim',0,y+.05,.126,w*.37,h*.43,.009);
 b.box('leather',0,y-h*.31,.069,w*1.4,.043,.063);b.box('trim',0,y-h*.31,.11,.055,.048,.025);
 for(let i=0;i<3;i++){let q=y-h*.25-i*.045;b.box('trim',0,q,.09,w*(1.15-i*.16),.013,.02)}
 for(let side of [-1,1]){
  let x=side*w*.92;
  b.ball('armor',x,y+h*.25,-.008,.102,1.05,.83,1.05);
  b.ball('trim',x,y+h*.27,.067,.061,1,.6,.37);
  b.cyl('armor',side*(w+.025),y-h*.035,-.01,.052,.062,h*.36,10,0,0,-side*.24);
  b.ball('leather',side*(w+.047),y-h*.22,.025,.047,.94,1,1);
 }
 b.cyl('dark',0,y+h*.57,0,.055,.07,.075,14);b.ring('trim',0,y+h*.52,0,.071,.015,Math.PI/2)
}
function helmet(b,y,r=.12,kind='plain'){
 b.ball('dark',0,y,0,r*.835,.87,1,.86);
 b.ball('armor',0,y+r*.23,-.014,r,1,1.04,1);
 b.tapered('armor',0,y-.03,.067,r*1.32,r*1.2,.032);
 b.box('dark',0,y+.008,r*.93,r*1.38,r*.22,r*.20);
 b.box('trim',0,y+r*.22,r*.91,r*1.48,.022,.026);
 b.box('trim',0,y-.045,r*.98,.016,.077,.023);
 for(let x of [-r*.5,r*.5])b.ball('glow',x,y+.008,r*.99,.013,1,.52,.48);
 b.ring('trim',0,y+r*.02,-.012,r*.89,.012,Math.PI/2);
 if(kind==='crest'){b.add(new T.TorusGeometry(r*.75,.028,5,18,Math.PI*.92),'cloth',0,y+r*.55,-.027,0,Math.PI/2,Math.PI*.04);b.cone('cloth',0,y+r*1.28,-.04,.045,.15,8,0,0,-.25)}
}
function shield(b,x=-.18,y=.42,z=.07,r=.15){
 let sh=new T.Shape();sh.moveTo(-r,r*.65);sh.quadraticCurveTo(0,r*1.12,r,r*.65);sh.lineTo(r*.8,-r*.32);sh.quadraticCurveTo(0,-r*1.25,-r*.8,-r*.32);sh.closePath();
 let g=new T.ExtrudeGeometry(sh,{depth:.036,bevelEnabled:true,bevelSize:.014,bevelThickness:.008,bevelSegments:1,curveSegments:4,steps:1});b.add(g,'trim',x,y,z);
 b.add(new T.ExtrudeGeometry(sh,{depth:.016,bevelEnabled:true,bevelSize:.006,bevelThickness:.005,bevelSegments:1,curveSegments:4,steps:1}),'cloth',x,y,z+.035,0,0,0,.82,.82,1);
 b.ball('trim',x,y+.014,z+.066,.046,1,1,.48);
 b.tapered('trim',x,y+.005,z+.083,r*.32,r*1.1,.006);
 for(let i=0;i<5;i++){let a=(i/5)*Math.PI*2;b.ball('trim',x+Math.cos(a)*r*.78,y+Math.sin(a)*r*.76,z+.058,.015)}
}
function swordArm(p,x=.19,y=.53,long=.34,kind='sword'){
 let a=new Build(p);a.ball('armor',0,-.04,0,.075,.95,1.2,.92);a.cyl('armor',.012,-.075,.028,.055,.063,.11,12,Math.PI/6);
 a.ring('trim',.022,-.105,.049,.053,.011,Math.PI/2);a.ball('leather',.026,-.12,.06,.052);
 if(kind==='staff'){
  a.cyl('leather',.025,.04,.08,.021,.026,long*1.25,10);a.ring('trim',.025,.21,.08,.05,.018,Math.PI/2);a.ball('glow',.025,.25,.08,.083,.85,1.14,.85);
  for(let i=0;i<4;i++){let r=i*Math.PI/2;a.cone('trim',.025+Math.cos(r)*.053,.25,.08+Math.sin(r)*.053,.023,.15,7,0,r)}
 }else if(kind==='hammer'){
  a.cyl('leather',.015,.02,.07,.026,.025,long*1.1,10);a.tapered('armor',.015,.18,.02,.21,.15,.12);a.box('trim',.015,.18,.079,.21,.039,.16);a.ball('glow',.015,.18,.17,.036,1,1,.35);
 }else{
  a.cyl('leather',.025,-.073,.065,.021,.023,.126,10);a.ball('trim',.025,-.143,.065,.033);
  a.box('trim',.025,-.007,.06,.18,.034,.055);a.ball('trim',-.06,-.007,.06,.025);a.ball('trim',.11,-.007,.06,.025);
  a.tapered('blade',.025,.15,.047,.07,long*.92,.025);a.box('trim',.025,.09,.076,.012,.22,.007);
 }
 let g=a.group();g.position.set(x,y,0);g.name='weapon-arm';return g
}
function cape(b,y=.47,w=.19,h=.4){
 // Curved drapery; hand-shaped panel with folds, not a sideways cone.
 let verts=[],indices=[],nx=12,ny=6;
 for(let row=0;row<=ny;row++)for(let col=0;col<=nx;col++){let u=col/nx,t=row/ny,xx=(u-.5)*2*w*(.66+.52*t),yy=y+h*.48-h*t,zz=-.065-.08*t-.045*Math.cos((u-.5)*Math.PI)+.018*Math.sin(u*6*Math.PI)*t;verts.push(xx,yy,zz)}
 for(let r=0;r<ny;r++)for(let c=0;c<nx;c++){let a=r*(nx+1)+c,d=a+nx+1;indices.push(a,d,a+1,a+1,d,d+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(indices);g.computeVertexNormals();b.add(g,'cloth');
 for(let x of [-w*.9,w*.9])b.ball('trim',x*.65,y+h*.43,-.08,.034,1,1,.7)
}
function crown(b,y,r=.15,queen=false){
 b.lathe('trim',[[0,0],[r*.84,0],[r,.025],[r*.96,.061],[r*.94,.072],[0,.072]],0,y,0,24);
 let n=queen?8:5;for(let i=0;i<n;i++){let a=i*Math.PI*2/n,xx=Math.sin(a)*r*.8,zz=Math.cos(a)*r*.8;b.cone('trim',xx,y+.12,zz,.041,.16,5);b.ball('glow',xx,y+.16,zz,.023)}
 b.ring('trim',0,y+.028,0,r*.92,.012,Math.PI/2);
 if(!queen){b.box('trim',0,y+.2,0,.035,.15,.034);b.box('trim',0,y+.235,0,.14,.035,.035)}else b.ball('glow',0,y+.175,0,.061)
}
function face(b,y,r=.12){b.ball('skin',0,y,0,r,.87,1.04,.86);b.ball('skin',0,y-.007,r*.82,.031,.62,1.2,.9);for(let x of [-r*.34,r*.34]){b.ball('dark',x,y+r*.12,r*.77,.013,1.4,.7,.48);b.box('dark',x,y+r*.26,r*.76,.05,.012,.014)}b.box('dark',0,y-r*.46,r*.69,.065,.017,.028)}
function makeTemplate(color,type){let p=factions[color],b=new Build(p),arm=null;base(b,type==='r'?.35:.33);
 if(type==='p'){feet(b);torso(b,.43,.125,.30);helmet(b,.665,.105,'crest');shield(b,-.164,.405,.06,.13);arm=swordArm(p,.166,.49,.32)}
 if(type==='n'){
  /* Mounted knight: visible horse profile and raised lance without external models. */
  for(let x of [-.115,.115])for(let z of [-.125,.11]){b.box('leather',x,.31,z,.09,.30,.105,0,0,z>0?.12:-.09);b.box('dark',x,.17,z+.014,.105,.07,.12)}
  b.ball('leather',0,.48,-.035,.205,.94,.75,1.55);b.ball('armor',0,.55,-.055,.175,1,.58,1.32);b.cyl('leather',0,.65,.145,.115,.18,.30,7,-.35);b.ball('leather',0,.79,.23,.129,.78,1.1,1.18);b.ball('armor',0,.81,.205,.105,.9,.82,1.05);b.ball('leather',0,.72,.34,.085,.88,.73,1.25);b.ring('trim',0,.735,.35,.078,.011,Math.PI/2);for(let x of [-.064,.064]){b.cone('leather',x,.94,.15,.045,.13,4,0,0,x*.6);b.ball('glow',x,.79,.28,.025)}b.box('dark',0,.69,.075,.08,.23,.12,-.24);
  torso(b,.80,.103,.22);helmet(b,1.01,.097,'crest');arm=swordArm(p,.145,.85,.39);arm.rotation.z=-.13
 }
 if(type==='b'){feet(b,.18,.085);b.lathe('cloth',[[0,0],[.21,0],[.215,.04],[.18,.18],[.115,.36],[.095,.39],[0,.39]],0,.18,0,20);b.cyl('trim',0,.2,0,.20,.205,.04,8);torso(b,.60,.126,.24);face(b,.8,.093);b.cone('armor',0,.94,0,.125,.23,6);b.box('trim',0,.91,.08,.032,.15,.018,0,0,.25);b.ball('glow',0,.84,.105,.037);arm=swordArm(p,.18,.63,.42,'staff')}
 if(type==='r'){feet(b,.18,.13);b.lathe('armor',[[0,0],[.23,0],[.23,.05],[.19,.10],[.195,.42],[.225,.47],[.225,.54],[0,.54]],0,.20,0,16);b.cyl('trim',0,.225,0,.235,.23,.07,8);b.cyl('dark',0,.70,0,.20,.20,.10,8);b.cyl('armor',0,.78,0,.255,.20,.1,8);for(let i=0;i<6;i++){let a=i*Math.PI/3;b.box('armor',Math.sin(a)*.19,.875,Math.cos(a)*.19,.14,.14,.12,0,a)}b.box('dark',0,.56,.192,.17,.17,.06);for(let row=0;row<4;row++)b.ring('trim',0,.30+row*.115,0,.201,.008,Math.PI/2);b.box('glow',0,.57,.229,.105,.049,.025);shield(b,-.226,.48,.06,.16);arm=swordArm(p,.25,.57,.30,'hammer')}
 if(type==='q'){feet(b,.18,.09);b.cyl('cloth',0,.38,0,.095,.215,.42,8);b.cyl('trim',0,.2,0,.202,.215,.05,8);cape(b,.57,.18,.48);torso(b,.65,.143,.29);face(b,.89,.116);b.ball('dark',0,.88,-.056,.116,1.1,1.1,.78);crown(b,1.005,.14,true);shield(b,-.19,.48,.04,.105);arm=swordArm(p,.19,.71,.43)}
 if(type==='k'){feet(b,.18,.10);b.cyl('cloth',0,.37,0,.145,.21,.38,8);cape(b,.50,.21,.51);torso(b,.66,.16,.33);face(b,.91,.125);b.box('dark',0,.86,.095,.13,.09,.04);crown(b,1.05,.15,false);shield(b,-.22,.50,.055,.158);arm=swordArm(p,.22,.72,.40)}
 let root=new T.Group();root.add(b.group());if(arm)root.add(arm);root.userData={color,type};return root
}
export function makeActor(color,type){let k=color+type;if(!cache.has(k))cache.set(k,makeTemplate(color,type));let g=cache.get(k).clone(true);g.userData={color,type};return g}
export function releaseModels(){for(let root of cache.values())root.traverse(o=>{if(o.isMesh)o.geometry.dispose()});cache.clear()}
export const actorHeight={p:.86,n:1.23,b:1.13,r:1.06,q:1.22,k:1.34};
