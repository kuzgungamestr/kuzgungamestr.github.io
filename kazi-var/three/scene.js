import * as T from './three.module.min.js';
import {forms} from './sculpted-forms.js';
const pi=Math.PI, clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)), S=(a,b,t)=>{let p=clamp((t-a)/(b-a));return p*p*(3-2*p)}, lerp=(a,b,t)=>a+(b-a)*t;
export const DURATION=26.0;
const FOREST=42;
export function createScene(canvas, rendererFactory=null){
 const r=rendererFactory?rendererFactory():new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});if(!rendererFactory){r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.09;}
 const scene=new T.Scene();scene.background=new T.Color(0xa2bfcc);scene.fog=new T.FogExp2(0xd6c2a3,.021);
 const camera=new T.PerspectiveCamera(43,1,.1,80);
 const hemi=new T.HemisphereLight(0xe6efff,0x6c5946,1.75);scene.add(hemi);
 const sun=new T.DirectionalLight(0xffd1a0,3.75);sun.position.set(-10,8,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:.5,far:40});sun.shadow.bias=-.0003;sun.shadow.normalBias=.025;scene.add(sun);sun.target.position.set(0,0,2);scene.add(sun.target);
 const fill=new T.DirectionalLight(0xbac7fa,1.15);fill.position.set(5,5,-6);scene.add(fill);
 const rim=new T.DirectionalLight(0xffc782,.72);rim.position.set(6,3,12);scene.add(rim);
 // Gradient sky dome, subtle warm horizon and blue zenith.
 const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 vDir; void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 vDir; float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);} void main(){vec3 d=normalize(vDir);float h=clamp(d.y,0.,1.);vec3 c=mix(vec3(.82,.77,.66),vec3(.255,.48,.68),pow(h,.48));vec2 u=d.xz/(h+.32)*3.;float n=noise(u)*.55+noise(u*2.1)*.28+noise(u*4.4)*.12+noise(u*8.)*.05;float cloud=smoothstep(.58,.78,n)*smoothstep(.05,.23,h)*(1.-smoothstep(.72,.98,h))*.65;c=mix(c,vec3(.97,.92,.83),cloud);gl_FragColor=vec4(c,1.);}'});
 const sky=new T.Mesh(new T.SphereGeometry(65,24,12),skyMat);scene.add(sky);sky.renderOrder=-100;

 const cache=new Map();const mat=(color,roughness=.85,metalness=0)=>{let k=[color,roughness,metalness].join();if(!cache.has(k))cache.set(k,new T.MeshStandardMaterial({color,roughness,metalness}));return cache.get(k)};
 const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g};
 function mesh(p,g,m,x=0,y=0,z=0,shadow=true){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;p.add(o);return o}
 const sphere=new T.SphereGeometry(1,24,18), box=new T.BoxGeometry(1,1,1);
 const decode=(value,Type)=>{const bytes=Uint8Array.from(atob(value),c=>c.charCodeAt(0));return new Type(bytes.buffer)};
 const shapes=new Map();
 function geometry(name){if(shapes.has(name))return shapes.get(name);const f=forms[name],g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(decode(f.p,Int16Array),n=>n/10000),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(decode(f.n,Int16Array),n=>n/10000),3));g.setIndex(new T.BufferAttribute(decode(f.i,Uint16Array),1));g.computeBoundingSphere();shapes.set(name,g);return g}
 function sculpt(p,m,name,x=0,y=0,z=0,sx=1,sy=1,sz=1){let o=mesh(p,geometry(name),m,x,y,z);o.scale.set(sx,sy,sz);return o}
 function rounded(p,m,x,y,z,sx,sy,sz){return sculpt(p,m,'roundbox',x,y,z,sx,sy,sz)}

 function ell(p,m,x,y,z,a,b,c){let o=mesh(p,sphere,m,x,y,z);o.scale.set(a,b,c);return o}
 function b(p,m,x,y,z,a,h,c){let o=mesh(p,box,m,x,y,z);o.scale.set(a,h,c);return o}
 function cyl(p,m,x,y,z,r1,r2,h,n=12){return mesh(p,new T.CylinderGeometry(r1,r2,h,n),m,x,y,z)}
 function bar(p,m,a,bv,radius=.045,r2=radius,n=10){let av=new T.Vector3(...a),bv2=new T.Vector3(...bv),d=bv2.sub(av),o=cyl(p,m,...av.clone().addScaledVector(d,.5).toArray(),r2,radius,d.length(),n);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o}
 let seed=8721;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 // Shared subtle material grain from a tiny procedural texture (no network assets).
 const grainCanvas=document.createElement('canvas');grainCanvas.width=grainCanvas.height=128;
 const gc=grainCanvas.getContext('2d');const grain=gc.createImageData(128,128);
 let gs=1723;for(let i=0;i<grain.data.length;i+=4){gs=(Math.imul(gs,1664525)+1013904223)>>>0;const v=232+(gs%24);grain.data[i]=grain.data[i+1]=grain.data[i+2]=v;grain.data[i+3]=255}gc.putImageData(grain,0,0);
 const grainTex=new T.CanvasTexture(grainCanvas);grainTex.wrapS=grainTex.wrapT=T.RepeatWrapping;grainTex.repeat.set(5,5);grainTex.colorSpace=T.SRGBColorSpace;
 const textured=(color)=>{const m=mat(color);m.map=grainTex;m.bumpMap=grainTex;m.bumpScale=.045;return m};
 // Slate paving with soft, hand-cut edges. Original procedural PBR surface.
 const pavingCanvas=document.createElement('canvas');pavingCanvas.width=pavingCanvas.height=512;const pc=pavingCanvas.getContext('2d');
 pc.fillStyle='#5e5d59';pc.fillRect(0,0,512,512);for(let row=0;row<8;row++){for(let c=-1;c<7;c++){let x=c*85+(row%2)*42,y=row*64;let tone=130+Math.floor(rand()*22);pc.fillStyle='rgb('+tone+','+(tone-3)+','+(tone-10)+')';pc.beginPath();pc.roundRect(x+2,y+2,81,60,7);pc.fill();pc.strokeStyle='rgba(241,224,203,.2)';pc.lineWidth=2;pc.stroke();pc.fillStyle='rgba(28,23,19,.15)';pc.fillRect(x+8,y+57,68,2)}} 
 const pavingTex=new T.CanvasTexture(pavingCanvas);pavingTex.colorSpace=T.SRGBColorSpace;pavingTex.anisotropy=4;pavingTex.wrapS=pavingTex.wrapT=T.RepeatWrapping;
 const pavingMat=new T.MeshStandardMaterial({color:0xc6bbb0,map:pavingTex,bumpMap:pavingTex,bumpScale:.028,roughness:.94});
 const stone=mat(0x9e8c72), road=mat(0x776f64), edge=mat(0xd0bd99), iron=mat(0x323e46,.6,.3), foliage=[mat(0x607647),mat(0x82954c),mat(0xa5a552)], roof=mat(0x8c4539), panel=mat(0x3a5b62), glass=mat(0x678b96,.25,.1), cream=mat(0xe6cda1), soil=mat(0x8b6545);
 for(let z=-24;z<30;z+=2)for(let x=-10;x<=10;x+=2)b(scene,pavingMat,x,-.12,z,2.01,.22,2.01);
 for(let i=-20;i<=22;i++){for(let j=0;j<3;j++){let c=[0xb9a58c,0xc6b299,0xab9881,0xd2bda0][Math.floor(rand()*4)]; b(scene,mat(c),-2.45-j*.56,.004,i*.7,.54,.11,.68);b(scene,mat(c),2.45+j*.56,.004,i*.7,.54,.11,.68)}}
 for(let i=-15;i<16;i++){b(scene,edge,-2.12,.07,i*1.05,.21,.17,1.01);b(scene,edge,2.12,.07,i*1.05,.21,.17,1.01)}
 // Narrow Ankara lanes: plaster, masonry trim, terracotta eaves, recessed doors, balconies.
 function house(x,z,w,h,d,col,side){
  const g=group(scene,x,0,z);g.rotation.y=side;
  b(g,textured(col),0,h/2,0,w,h,d);b(g,stone,0,.22,0,w+.07,.42,d+.07);
  b(g,cream,0,h-.09,0,w+.13,.16,d+.16);
  b(g,roof,0,h+.10,0,w+.16,.22,d+.12);
  // roof built as two sloped panels
  for(let s of [-1,1]){let p=b(g,roof,0,h+.35,s*d*.28,w+.45,.15,d*.63);p.rotation.x=s*.42;for(let k=-w/2;k<w/2;k+=.23){let tile=b(g,mat(k%2>.1?0xa95b45:0x9a493c),k,h+.44,s*d*.28,.215,.04,d*.63);tile.rotation.x=s*.42}}
  let front=d/2+.02;
  for(let y=1.2;y<h-.35;y+=1.26)for(let xx=-w/2+.65;xx<w/2-.38;xx+=1.15){
    if(y<1.3&&Math.abs(xx)<.48)continue;
    b(g,mat(0x806b56),xx,y,front,.78,.91,.085);b(g,cream,xx,y,front+.07,.70,.82,.08);b(g,glass,xx,y,front+.13,.56,.66,.035);
    b(g,panel,xx,y,front+.16,.04,.69,.04); 
    if(y>2.1&&rand()>.56){b(g,mat(0xd5ba8b),xx-.135,y+.07,front+.155,.13,.54,.02);b(g,mat(0xd5ba8b),xx+.135,y+.07,front+.155,.13,.54,.02)}
    if(y<1.3&&rand()>.5){b(g,mat(0x576660),xx-.46,y,front+.075,.17,.75,.08);b(g,mat(0x576660),xx+.46,y,front+.075,.17,.75,.08)}
b(g,panel,xx,y+.04,front+.16,.6,.04,.04);b(g,cream,xx,y-.46,front+.13,.88,.10,.32);
    if(y>2.1&&rand()>.65){b(g,cream,xx,y-.5,front+.35,1.05,.10,.64);for(let k=-.45;k<.5;k+=.15)bar(g,iron,[xx+k,y-.47,front+.63],[xx+k,y-.13,front+.63],.018);b(g,iron,xx,y-.12,front+.63,1.04,.035,.035)}
  }
  b(g,mat(0x5d4838),0,.8,front,.9,1.58,.1);b(g,mat(0x394e52),0,.82,front+.07,.72,1.45,.09);
  for(let i=0;i<4;i++)b(g,mat(0x536266),0,.3+i*.36,front+.13,.64,.022,.02);ell(g,mat(0xd4a54e,.4,.6),.23,.81,front+.16,.04,.04,.04);
  const stoop=b(g,edge,0,.09,front+.26,1.24,.18,.62);
  for(let side of [-1,1])for(let yy=1.35;yy<h-.4;yy+=1.45){b(g,cream,side*(w/2+.04),yy,-d*.23,.11,.82,.74);b(g,glass,side*(w/2+.10),yy,-d*.23,.03,.65,.56);b(g,panel,side*(w/2+.13),yy,-d*.23,.04,.65,.045);b(g,cream,side*(w/2+.13),yy-.43,-d*.23,.24,.09,.86)}

  // Recessed foundation stones, timber trim and awning give the lane local character.
  for(let xx=-w/2+.20;xx<w/2;xx+=.48){b(g,mat(0x8f7c65),xx,.23,front+.045,.445,.29,.10)}
  b(g,mat(0x6c5136),0,1.73,front+.28,1.40,.09,.59);
  for(let xx of [-.58,.58])bar(g,iron,[xx,1.49,front+.08],[xx,1.71,front+.53],.028);
  for(let xx of [-w/2+.26,w/2-.26])b(g,cream,xx,h/2,front+.035,.12,h-.5,.09);

 }
 for(let i=0;i<5;i++){house(-5.4,-10+i*4.4,3.9,3.6+rand()*1.4,3.2,[0xcab083,0xc49373,0xaab0aa,0xe1c59a,0xb39881][i],pi/2);if(i<3)house(5.7,-11+i*4.7,4.1,3.7+rand()*1.3,3.7,[0xe1b687,0xc8bc91,0xb6a58b][i],-pi/2)}
 for(let i=0;i<3;i++){house(-6.3,13+i*4.5,4.2,4.3,3.9,[0xd4b98b,0xbca28f,0xceb9a2][i],pi/2);house(8.5,12.5+i*5,4.5,4.5,4.1,[0xb9a486,0xc79879,0xcebca2][i],-pi/2)}
 house(5.9,-16.0,4.1,4.7,3.8,0xd6b58c,-pi/2);house(8.3,-.1,4.1,4.5,3.8,0xc3bca4,-pi/2);
 for(let i=0;i<5;i++)house(-9+i*4.3,-20.5,4.1,4.8+rand()*1.9,3.8,[0xd9b38a,0xbb9278,0xd6c3a5,0xb1b6ab,0xd0a68b][i],0);
 // Ankara-inspired hillside skyline behind the street; not a flat backdrop.
 const hillmat=mat(0x988f74),farHill=mat(0x829999),fort=mat(0xc1ad8e),capstone=mat(0x927c64);
 ell(scene,farHill,-12,-2,-33,21,10,10);ell(scene,hillmat,11,-2,-32,23,8.5,9);
 const castle=group(scene,-1,5.5,-30.5);b(castle,fort,0,.9,0,10.4,1.8,1.2);for(let x=-5;x<=5;x+=.85)b(castle,capstone,x,1.9,.08,.46,.35,.65);
 for(let x of [-4.8,0,4.8]){b(castle,fort,x,1.45,-.08,1.7,2.9,1.6);for(let k=-.55;k<=.56;k+=.55)b(castle,capstone,x+k,3.03,.58,.30,.35,.38);b(castle,mat(0x655b50),x,1.55,.75,.18,.55,.05)}

 const leafGeom=new T.IcosahedronGeometry(1,2);const lp=leafGeom.attributes.position;for(let i=0;i<lp.count;i++){const x=lp.getX(i),y=lp.getY(i),z=lp.getZ(i),s=1+.09*Math.sin(x*13+y*8+z*11)+.055*Math.cos(z*19-x*9);lp.setXYZ(i,x*s,y*s,z*s)}leafGeom.computeVertexNormals();
 function crown(p,m,x,y,z,sx,sy,sz){let o=mesh(p,leafGeom,m,x,y,z);o.scale.set(sx,sy,sz);return o}
 function tree(x,z,sz=1){let g=group(scene,x,0,z);g.scale.setScalar(sz);cyl(g,mat(0x745541),0,1,0,.13,.21,2);for(let i=0;i<7;i++){let a=i*2.399;bar(g,mat(0x745541),[0,1.35,0],[Math.cos(a)*.7,2.35,Math.sin(a)*.7],.075,.035);crown(g,foliage[i%3],Math.cos(a)*.62,2.45+rand()*.65,Math.sin(a)*.62,.66,.59,.63);crown(g,foliage[(i+1)%3],Math.cos(a)*.85,2.8+rand()*.4,Math.sin(a)*.85,.39,.42,.41)}crown(g,foliage[1],0,3.05,0,.78,.67,.76)}
 tree(-3.8,1.1,1.05);tree(3.7,-3.1,1.1);tree(-3.9,-7.5,.85);tree(8.8,8.8,.95);tree(7.6,10.8,1.1);tree(-7.1,5.2,1.2); tree(-5,9,1.3);
 for(let i=0;i<28;i++){let x=(i%2?1:-1)*(3.9+rand()*.6),z=-12+rand()*23;ell(scene,foliage[i%3],x,.22,z,.27+rand()*.18,.25,.32)}
 // Soft city skyline behind the excavation, to avoid an empty horizon.
 const backdrop=group(scene,0,0,0);for(let i=0;i<19;i++){let z=-22+i*2.65;let h=2.6+rand()*4.2;let x=11.5+rand()*3.5;b(backdrop,mat([0xb2a795,0xb9ab95,0xc7b59c][i%3]),x,h/2,z,3.0,h,2.3);b(backdrop,mat(0xa9755a),x,h+.10,z,3.2,.22,2.45);for(let j=1;j<h-.2;j+=1.1){b(backdrop,glass,x-1.53,j,z-.52,.055,.53,.50);b(backdrop,glass,x-1.53,j,z+.48,.055,.53,.50)}}
 // A lived-in lane: a few stone planters, a bench and street lamp.
 const wood=mat(0x79563c), green=mat(0x536943), terracotta=mat(0xa3593b);
 for(const [x,z] of [[-3.05,-1.1],[3.15,-5.2],[-3.1,5.2]]){cyl(scene,terracotta,x,.25,z,.30,.23,.48,14);ell(scene,green,x,.65,z,.42,.44,.38);for(let i=0;i<5;i++)ell(scene,foliage[i%3],x+.27*Math.cos(i*1.3),.80,z+.28*Math.sin(i*1.3),.17,.18,.17)}
 const lamp=group(scene,-2.7,0,2.6);cyl(lamp,iron,0,1.3,0,.045,.09,2.6);ell(lamp,iron,0,2.62,0,.20,.08,.20);b(lamp,mat(0xffe0a0,.36),0,2.46,0,.22,.27,.22);cyl(lamp,iron,0,2.30,0,.16,.16,.05,8);
 const perch=group(scene,.50,0,-.12);rounded(perch,stone,0,.10,0,.50,.20,.50);rounded(perch,stone,0,.385,0,.32,.48,.32);rounded(perch,cream,0,.68,0,.46,.10,.46);
 const bench=group(scene,-3.0,0,-5.9);bench.rotation.y=pi/2;for(let i=0;i<4;i++)b(bench,wood,0,.49,i*.115-.17,1.35,.075,.10);for(let x of [-.48,.48]){b(bench,iron,x,.23,0,.10,.43,.48);b(bench,iron,x,.76,-.24,.09,.58,.07)}for(let j=0;j<3;j++)b(bench,wood,0,.64+j*.135,-.25,1.35,.10,.08);
 // Excavation site and timber fence along right side; open doorway reveals crane.
 // Separate forest valley. The cut transports both characters to a distant environment;
 // a long trail and ridge establish the travel before the excavation is revealed.
 const wild=group(scene,FOREST,0,0);
 const grass=textured(0x7f9458),meadow=mat(0x718950),dirt=textured(0xa28a62);
 // Flat clearing perimeter, with no floor across the actual recessed excavation.
 b(wild,grass,-11,-.17,0,26,.30,40);b(wild,grass,16,-.17,0,16.5,.30,40);
 b(wild,grass,4.9,-.17,-9.35,5.7,.3,21.3);b(wild,grass,4.9,-.17,14.35,5.7,.3,11.3);
 // Overlapping soft hills form a layered horizon.
 for(const [x,z,sx,sy,sz,col] of [[-12,-21,17,5.6,11,0x7d917a],[10,-23,20,7.2,12,0x91a29a],[-17,16,13,5,18,0x70874f],[17,18,14,5,15,0x758d58],[1,27,21,7,10,0x819b82]])ell(wild,mat(col),x,-1.4,z,sx,sy,sz);
 // A winding trail constructed from a ribbon, with gravel edges and weathered soil.
 const trailPts=[[-7,-16],[-4,-11],[-1.5,-6],[-.7,-2],[-.60,-.67],[.8,1.25],[2.9,2.7],[3.5,3.78]];
 const trailPos=[],trailUV=[],trailIdx=[];
 for(let i=0;i<trailPts.length;i++){const [x,z]=trailPts[i],prev=trailPts[Math.max(0,i-1)],next=trailPts[Math.min(trailPts.length-1,i+1)];const dx=next[0]-prev[0],dz=next[1]-prev[1],len=Math.hypot(dx,dz);const wx=dz/len*(.88+.13*Math.sin(i*1.8)),wz=-dx/len*(.88+.13*Math.sin(i*1.8));trailPos.push(x-wx,.021,z-wz,x+wx,.021,z+wz);trailUV.push(0,i,1,i);if(i){const j=i*2;trailIdx.push(j-2,j-1,j,j-1,j+1,j)}}
 const trailGeo=new T.BufferGeometry();trailGeo.setAttribute('position',new T.Float32BufferAttribute(trailPos,3));trailGeo.setAttribute('uv',new T.Float32BufferAttribute(trailUV,2));trailGeo.setIndex(trailIdx);trailGeo.computeVertexNormals();
 const trailMat=new T.MeshStandardMaterial({color:0xbfaa7c,roughness:.96,map:grainTex,side:T.DoubleSide});mesh(wild,trailGeo,trailMat,0,0,0,false);
 // Native low-poly pine forms with overlapping angular branches and natural variation.
 const bark=mat(0x67543b),pineColors=[mat(0x315a42),mat(0x42684a),mat(0x577a4b),mat(0x6b8b55)];
 const pineCone=new T.ConeGeometry(1,1,8);const trunkGeo=new T.CylinderGeometry(.075,.13,1,9);
 function pine(x,z,size){
  const g=group(wild,x,0,z);g.scale.setScalar(size);g.rotation.y=rand()*pi*2;
  const tr=mesh(g,trunkGeo,bark,0,1.15,0);tr.scale.y=2.3;
  for(let i=0;i<5;i++){const o=mesh(g,pineCone,pineColors[i%4],0,1.25+i*.45,0);o.scale.set(1.0-i*.145,1.1,1.0-i*.145);o.rotation.y=i*.22;}
 }
 // Deliberately keep the trail and excavation clearance open.
 for(const [x,z,size] of [[-2.9,-4,1.2],[4.7,-5.0,1.0],[-4.1,1,.78],[-2.6,6.1,1.16],[8.9,3.0,1.3],[9.1,6.4,1.1],[-6.5,11.4,1.15],[-4.5,7.0,1.2],[7.1,10.3,.9],[-5.3,-8.5,1.35],[4.9,-9.5,1.20],[-5.5,-12,1.15]])pine(x,z,size);
 for(let i=0;i<44;i++){const x=(rand()-.5)*30,z=(rand()-.5)*35;if(x>-7&&x<10&&z>-11&&z<16)continue;pine(x,z,.75+rand()*.85)}
 // Forest-floor moss stones, shrubs, scattered grass tufts and old ruins.
 const forestStone=new T.DodecahedronGeometry(1,0);
 for(let i=0;i<92;i++){const x=(rand()-.5)*20,z=(rand()-.5)*24;if((x>1.8&&x<8&&z>1&&z<9)||Math.abs(x+.5)<1.2&&z<2)continue;const o=mesh(wild,forestStone,mat([0x82906b,0x8d8b77,0x6d795c][i%3]),x,.10,z,false);o.scale.set(.17+rand()*.30,.12+rand()*.22,.16+rand()*.24);o.rotation.y=rand()*pi}
 for(let i=0;i<100;i++){let x=(rand()-.5)*19,z=(rand()-.5)*23;if((x>1.8&&x<8&&z>1&&z<9)||Math.abs(x+.5)<1.15&&z<2)continue;let q=mesh(wild,pineCone,meadow,x,.12,z,false);q.scale.set(.11,.26,.09);q.rotation.z=(rand()-.5)*.42}
 const fallen=group(wild,-2.8,0,3.7);bar(fallen,bark,[-.55,.22,-.5],[.9,.23,.3],.24,.17,10);
 tree(FOREST-6,-6,.72);tree(FOREST+6.5,-8,.80);tree(FOREST+10.9,7.8,.84);tree(FOREST-6.5,9.5,.80);
 const ruin=group(wild,7.9,0,8.9);for(let row=0;row<3;row++)for(let i=0;i<5-row;i++)rounded(ruin,mat([0x9a9279,0xaaa08a,0x8f886d][(row+i)%3]),i*.49-1,.18+row*.31,0,.46,.27,.45);
 const site=group(scene,FOREST+4.9,0,5.0);
 // Open, layered excavation: ground is built around an actual recess, not a painted brown rectangle.
 const earth=textured(0x9c744b),subsoil=mat(0x805b3a),darkSoil=mat(0x534233);
 b(site,earth,0,.035,-2.25,5.7,.08,2.9);b(site,earth,0,.035,2.80,5.7,.08,1.8);
 b(site,earth,-2.375,.035,.55,.95,.08,2.7);b(site,earth,1.725,.035,.55,2.25,.08,2.7);
 b(site,darkSoil,-.65,-.43,.55,2.5,.12,2.7);
 for(let i=0;i<3;i++){const y=-.07-i*.12;const m=[soil,subsoil,mat(0x6d4d34)][i];b(site,m,-1.91,y,.55,.13,.12,2.7);b(site,m,.61,y,.55,.13,.12,2.7);b(site,m,-.65,y,-.81,2.5,.12,.13);b(site,m,-.65,y,1.91,2.5,.12,.13)}
 for(let z=-.7;z<1.8;z+=.32){b(site,wood,-1.98,.13,z,.14,.25,.23);b(site,wood,.68,.13,z,.14,.25,.23)}
 // A small pottery fragment and scattered stones make the goal readable without text.
 const shard=mesh(site,new T.CylinderGeometry(.16,.11,.30,12,1,true,0,pi*1.4),terracotta,-.8,-.24,.48);shard.rotation.z=.39;
 for(let i=0;i<6;i++)b(site,mat(0x8f6a47),-1.6+i*.28,-.36,-.21+.1*(i%2),.15,.06,.13);

 const rockGeom=new T.DodecahedronGeometry(1,1);
 for(let i=0;i<90;i++){let x=(rand()-.5)*5.5,z=(rand()-.5)*7.2; if(x>-2.02&&x<.73&&z>-.93&&z<2.03)continue;let o=mesh(site,rockGeom,mat([0xa77c53,0xc5a16d,0x755a42][i%3]),x,.09,z);o.scale.set(.05+rand()*.13,.045+rand()*.08,.06+rand()*.12);o.rotation.set(rand(),rand()*3,rand())}
 for(let z=-3.5;z<3.6;z+=.8){if(z>-1.3&&z<.9)continue; b(site,mat(0x90704d),-2.7,.55,z,.13,1.1,.14); b(site,mat(0xb09261),-2.7,.77,z+.4,.08,.16,.85);b(site,mat(0xa47c4b),-2.7,.34,z+.4,.08,.15,.85)}
 const crane=group(site,.8,0,1.0), mustard=mat(0xd6a33d,.75,.1);
 b(crane,iron,0,.28,0,1.58,.28,1.4);for(let x of [-.64,.64]){b(crane,mat(0x4d4844),x,.22,0,.44,.44,1.56);for(let z=-.63;z<=.66;z+=.2)b(crane,iron,x,.23,z,.45,.47,.06)}
 rounded(crane,mustard,0,.8,0,1.4,.71,1.18);b(crane,glass,-.35,1.03,.49,.57,.45,.04);rounded(crane,iron,0,1.29,0,1.48,.10,1.25);
 b(crane,glass,-.72,1.02,.05,.045,.47,.70);b(crane,iron,-.74,.80,.03,.055,.055,.72);
 b(crane,iron,-.74,1.02,.03,.05,.45,.04);for(let z=-.3;z<.4;z+=.1)b(crane,iron,.715,.79,z,.05,.20,.032);
 b(crane,mat(0x595248),.44,1.43,-.32,.11,.29,.10);ell(crane,mat(0xf3c045),.46,1.37,.46,.10,.08,.08);
 bar(crane,iron,[.09,1.29,.10],[-.63,2.30,-.17],.049);bar(crane,mat(0xb7b7a8,.35,.5),[-.12,1.62,.02],[-.58,2.51,-.22],.031);

 bar(crane,mustard,[.25,1.0,0],[.3,2.55,-.25],.14,.13);bar(crane,mustard,[.3,2.55,-.25],[-1.4,2.66,-.6],.115,.095);bar(crane,iron,[-1.4,2.66,-.6],[-1.4,.5,-.6],.025);
 const hook=mesh(crane,new T.TorusGeometry(.15,.045,8,20,pi*1.5),iron,-1.4,.48,-.6);hook.rotation.y=pi/2;
 b(site,mat(0x96633b),-1.3,.19,1.4,.56,.38,.36);
 for(let i=0;i<7;i++){let z=-1.7+i*.5;b(site,mat(0x6e543d),-1.75,.095,z,.12,.07,.46);b(site,mat(0xb29771),-1.64,.14,z,.17,.07,.46)}
 for(let i=0;i<4;i++){let x=-1.5+i*.8;b(site,mat(0x7f5d43),x,.08,-1.78,.75,.07,.12)}
 for(let i=0;i<5;i++){let x=-1.35+i*.65; b(site,mat(0xd2a65d),x,.15,2.7,.48,.24,.20)}

 // Three soft cloud formations and distant towers give the camera a complete horizon.
 
 // Batch static repeated meshes by material and geometry to reduce draw overhead.
 if(!rendererFactory){scene.updateMatrixWorld(true);const groups=new Map();scene.traverse(o=>{if(o.isMesh&&o!==hook){const key=o.geometry.uuid+':'+o.material.uuid;let list=groups.get(key);if(!list)groups.set(key,list=[]);list.push(o)}});for(let list of groups.values()){if(list.length<5)continue;const inst=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);inst.castShadow=true;inst.receiveShadow=true;list.forEach((o,i)=>{inst.setMatrixAt(i,o.matrixWorld);o.removeFromParent()});inst.instanceMatrix.needsUpdate=true;scene.add(inst);}}
 // Character: stylized hand-crafted Dede, articulated shoulders / elbows, knees and expressive eyes.
 const skin=mat(0xd9a07b,.82), blush=mat(0xa96a51,.85), hair=mat(0xe7e0cf,.95), hat=textured(0x655142), vest=textured(0x356c6a), shirt=textured(0xf2dcbc), pants=textured(0x394d5c), shoe=mat(0x4d382a,.58), white=mat(0xfff1db), black=mat(0x2e2929);
 const dede=group(scene,-.9,0,-3), hips=group(dede,0,.82,0), torso=group(hips,0,0,0);
 sculpt(torso,vest,'vest');ell(torso,shirt,0,.40,.171,.204,.338,.104);
 for(let y=.22;y<.58;y+=.12)ell(torso,mat(0x725039),.018,y,.278,.022,.022,.011);
 ell(torso,pants,0,.04,0,.31,.17,.22);
 // Handcrafted details: shawl collar, seams, pocket, worn shoulder satchel.
 for(let a of [-1,1]){bar(torso,vest,[a*.06,.64,.23],[a*.18,.49,.245],.014);bar(torso,vest,[a*.22,.46,.19],[a*.235,.12,.20],.009)}
 b(torso,mat(0x355658),-.20,.25,.224,.15,.15,.045);bar(torso,mat(0x7a5539),[-.24,.60,.225],[.24,.07,.235],.018);
 ell(torso,wood,.32,.05,-.03,.18,.24,.14);b(torso,mat(0x916745),.34,.14,.07,.26,.11,.07);ell(torso,mat(0xc9984f,.4,.4),.34,.1,.13,.033,.032,.018);

 const neck=group(torso,0,.68,0);cyl(neck,skin,0,.01,0,.13,.13,.18);
 const head=group(neck,0,.29,0);sculpt(head,skin,'face');sculpt(head,hair,'beard');
 for(let side of [-1,1]){ell(head,blush,side*.287,-.026,.019,.022,.055,.024)}

 const eyes=[],brows=[];for(let x of [-.116,.116]){
  ell(head,white,x,.073,.226,.060,.059,.028);let eye=ell(head,black,x,.075,.248,.031,.036,.014);eyes.push(eye);ell(head,white,x-.010,.09,.262,.009,.009,.005);
  let brow=ell(head,hair,x,.16,.23,.086,.027,.027);brow.rotation.z=x>0?-.12:.12;brows.push(brow);
 }
 sculpt(head,hair,'moustache');
 const mouth=ell(head,black,0,-.107,.291,.056,.012,.008);
 for(let s of [-1,1]){bar(head,blush,[s*.155,.02,.237],[s*.213,-.012,.201],.009);bar(head,blush,[s*.15,-.004,.244],[s*.19,-.04,.216],.008)}

 ell(head,hair,0,.208,-.06,.27,.12,.22);sculpt(head,hat,'cap');
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const sh=shadowCanvas.getContext('2d');let grad=sh.createRadialGradient(32,32,1,32,32,31);grad.addColorStop(0,'rgba(30,25,20,.65)');grad.addColorStop(1,'rgba(44,29,20,0)');sh.fillStyle=grad;sh.fillRect(0,0,64,64);
 const shadowTex=new T.CanvasTexture(shadowCanvas),shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false});const contact=mesh(scene,new T.PlaneGeometry(1.15,.86),shadowMat,0,.028,0,false);contact.rotation.x=-pi/2;contact.receiveShadow=false;
 const limbs=[];for(let s of [-1,1]){
 let shoulder=group(torso,s*.34,.55,0);ell(shoulder,shirt,0,-.10,0,.11,.17,.115);cyl(shoulder,shirt,0,-.175,0,.105,.093,.27);
 let elbow=group(shoulder,0,-.31,0);ell(elbow,shirt,0,-.115,0,.088,.145,.087);ell(elbow,skin,0,-.276,0,.075,.103,.070);ell(elbow,skin,.04,-.254,.035,.03,.052,.03);
 let thigh=group(hips,s*.16,-.04,0);cyl(thigh,pants,0,-.20,0,.13,.108,.40);let knee=group(thigh,0,-.4,0);cyl(knee,pants,0,-.16,0,.10,.079,.33);let foot=sculpt(knee,shoe,'boot');limbs.push({s,shoulder,elbow,thigh,knee,foot})}
 // Opening book: hinged leather covers and individually separated pages.
 const book=group(scene,-.60,.14,-.32),paper=mat(0xe9d0a3), leather=mat(0x855435), brass=mat(0xd8ab58,.45,.4);
 rounded(book,leather,0,0,0,.38,.055,.29);b(book,paper,0,.036,.006,.35,.043,.25);
 const cover=group(book,-.19,.06,0);rounded(cover,leather,.19,0,0,.38,.026,.29);b(cover,brass,.19,.017,-.10,.15,.008,.023);b(cover,brass,.19,.016,.10,.15,.008,.023);
 // Draw the actual clue on the book: hand-inked streets, compass, route and excavation mark.
 const page=group(book,0,.065,0);
 const mapCanvas=document.createElement('canvas');mapCanvas.width=768;mapCanvas.height=512;
 const ctx=mapCanvas.getContext('2d');ctx.fillStyle='#dfc89a';ctx.fillRect(0,0,768,512);
 for(let i=0;i<1200;i++){ctx.fillStyle=i%2?'#7b532211':'#fff5d51a';ctx.fillRect(rand()*768,rand()*512,2+rand()*14,1+rand()*4)}
 ctx.strokeStyle='#96744e';ctx.lineWidth=5;ctx.strokeRect(23,22,722,468);
 ctx.strokeStyle='#a88b64';ctx.lineWidth=22;ctx.lineCap='round';ctx.lineJoin='round';
 for(const poly of [[[78,391],[210,320],[274,179],[411,128],[678,72]],[[180,63],[242,170],[444,258],[690,310]],[[65,244],[267,280],[517,395],[681,415]]]){ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke()}
 ctx.fillStyle='#92734c';for(let i=0;i<9;i++){let x=78+(i%3)*63,y=237+Math.floor(i/3)*53;ctx.fillRect(x,y,40,28);ctx.strokeStyle='#6e5134';ctx.lineWidth=3;ctx.strokeRect(x,y,40,28)}
 ctx.fillStyle='#788151';ctx.strokeStyle='#5e6844';ctx.lineWidth=3;for(let i=0;i<16;i++){const x=380+(i%4)*75,y=75+Math.floor(i/4)*85;ctx.beginPath();ctx.moveTo(x,y-23);ctx.lineTo(x-17,y+16);ctx.lineTo(x+17,y+16);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillRect(x-2,y+16,4,12)}
 ctx.strokeStyle='#8d7856';ctx.lineWidth=4;for(let i=0;i<3;i++){const x=255+i*65,y=75+i*11;ctx.beginPath();ctx.moveTo(x-28,y+24);ctx.lineTo(x,y-24);ctx.lineTo(x+35,y+24);ctx.stroke()}

 ctx.strokeStyle='#9e3924';ctx.lineWidth=9;ctx.setLineDash([15,13]);ctx.beginPath();ctx.moveTo(115,389);ctx.lineTo(213,321);ctx.lineTo(276,179);ctx.lineTo(411,128);ctx.lineTo(586,91);ctx.stroke();ctx.setLineDash([]);
 ctx.translate(606,88);ctx.strokeStyle='#a63723';ctx.lineWidth=13;ctx.beginPath();ctx.moveTo(-24,-24);ctx.lineTo(24,24);ctx.moveTo(24,-24);ctx.lineTo(-24,24);ctx.stroke();
 ctx.setTransform(1,0,0,1,0,0);ctx.strokeStyle='#684a2e';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(686,372);ctx.lineTo(686,451);ctx.moveTo(646,411);ctx.lineTo(727,411);ctx.stroke();ctx.fillStyle='#684a2e';ctx.font='bold 24px serif';ctx.fillText('K',677,360);
 const tex=new T.CanvasTexture(mapCanvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const mapMat=new T.MeshStandardMaterial({map:tex,roughness:.93,side:T.DoubleSide});
 const map=mesh(page,new T.PlaneGeometry(.333,.238),mapMat,.001,.002,.003,false);map.rotation.x=-pi/2;

 // Recognizable Kuzgo with layered black feathers, orange beak, violet accents.
 const bird=group(scene,2,3,0), birdBody=group(bird);bird.scale.setScalar(.62);const feather=mat(0x252630),feather2=mat(0x44404d),violet=mat(0x7444be), beak=mat(0xf1a021);
 ell(birdBody,feather,0,.02,0,.31,.39,.26);ell(birdBody,feather2,0,-.07,.15,.22,.23,.16);
 for(let i=0;i<3;i++)for(let j=-1;j<=1;j++){let f=ell(birdBody,feather2,j*.10,-.13-i*.07,.24-i*.012,.065,.092,.026);f.rotation.z=j*-.22}

 const bh=group(birdBody,0,.34,.055);ell(bh,feather,0,0,0,.34,.32,.30);
 for(let i=0;i<3;i++){let o=ell(bh,feather2,-.07+i*.07,.29,-.08,.08,.21,.085);o.rotation.x=-.6;o.rotation.z=-.22}
 for(let s of [-1,1]){ell(bh,mat(0xf2be37),s*.14,.04,.245,.113,.117,.068);ell(bh,black,s*.14,.04,.30,.059,.065,.024);ell(bh,white,s*.14-.014,.068,.316,.018,.018,.01);ell(bh,violet,s*.315,.035,-.025,.064,.13,.10);}
 let bill=mesh(bh,new T.ConeGeometry(.15,.35,12),beak,0,-.075,.365);bill.rotation.x=pi/2;const jaw=ell(bh,beak,0,-.14,.30,.12,.046,.12);
 const wings=[];for(let s of [-1,1]){let wing=group(birdBody,s*.22,.10,0);ell(wing,feather, s*.24,0,-.02,.35,.12,.22);for(let i=0;i<5;i++){let o=ell(wing,feather2,s*(.16+i*.07),-.035,-.10-i*.04,.145,.06,.24);o.rotation.y=s*-.5}wings.push({s,wing});bar(birdBody,beak,[s*.10,-.30,.05],[s*.10,-.43,.08],.026);for(let j=-1;j<=1;j++)bar(birdBody,beak,[s*.10,-.43,.08],[s*.10+j*.052,-.43,.18],.018)}
 for(let i=0;i<5;i++){let o=ell(birdBody,feather2,(i-2)*.066,-.13,-.25,.07,.06,.25);o.rotation.x=.28}
 // Suspended dust motes near the excavation, never obscuring the subjects.
 const dust=new T.BufferGeometry();const arr=new Float32Array(105);for(let i=0;i<arr.length;i+=3){arr[i]=FOREST+2+rand()*5;arr[i+1]=.2+rand()*3;arr[i+2]=3+rand()*5}dust.setAttribute('position',new T.BufferAttribute(arr,3));const points=new T.Points(dust,new T.PointsMaterial({color:0xffe3af,size:.035,transparent:true,opacity:.6,depthWrite:false}));scene.add(points);
 function resize(){const w=canvas.clientWidth||390,h=canvas.clientHeight||760;r.setSize(w,h,false);camera.aspect=w/h;camera.fov=camera.aspect<.8?50:43;camera.updateProjectionMatrix()}
 function pose(t){
  const film=clamp(t,0,DURATION);
  // Six story shots with extra time devoted to the physical clue.
  const marks=[[0,0],[4,3.5],[7.4,5.2],[11.5,6.65],[15.5,8.95],[20.5,11.5],[26,14.4]];
  let mi=0;while(mi<marks.length-2&&film>=marks[mi+1][0])mi++;
  t=lerp(marks[mi][1],marks[mi+1][1],clamp((film-marks[mi][0])/(marks[mi+1][0]-marks[mi][0])));
  const walk1=S(0,3.5,t), bend=S(3.5,4.8,t)*(1-S(5.7,6.8,t)), walk2=S(9.1,13.9,t), phase=t*8.4;
  const walkStrength=(S(0,.25,t)*(1-S(3.0,3.55,t)))+(S(9,9.4,t)*(1-S(13.5,14.1,t)));
  dede.position.set(lerp(-.9,-.62,walk1)+walk2*4.3,0,lerp(-3.3,-.67,walk1)+walk2*4.5);
  contact.position.set(dede.position.x,.028,dede.position.z);dede.rotation.y=lerp(.04,.76,S(8.3,9.25,t))+.28*S(6.7,7.5,t)*(1-S(8.6,9.1,t));hips.position.y=.84-.34*bend+.035*Math.abs(Math.sin(phase))*walkStrength;
  torso.rotation.x=.78*bend+.07*walkStrength;torso.rotation.z=.045*Math.sin(phase)*walkStrength;head.rotation.x=-.25*bend+.16*S(3,4,t)*(1-S(6,7,t));head.rotation.y=.62*S(6.65,7.45,t)*(1-S(8.7,9.3,t))+.035*Math.sin(film*2.1);head.rotation.x+=.16*S(7.35,7.7,t)*(1-S(8.0,8.35,t));
  const surprise=S(5.35,5.85,t)*(1-S(7,7.45,t));for(let i=0;i<brows.length;i++){brows[i].position.y=.16+.055*surprise;brows[i].rotation.z=(i?-.12:.12)*(1+surprise)}
  mouth.scale.y=.012+.019*surprise+.014*Math.abs(Math.sin(film*13))*(S(11.65,11.85,film)*(1-S(12.62,12.82,film))+S(14.1,14.22,film)*(1-S(14.95,15.12,film)));torso.rotation.z+=.014*Math.sin(film*1.65);

  for(const q of limbs){const swing=Math.sin(phase+q.s*pi*.5)*walkStrength;q.thigh.rotation.x=swing*.5-.57*bend;q.knee.rotation.x=Math.max(0,-swing)*.73+1.04*bend;q.shoulder.rotation.x=-swing*.5 + (q.s===1? -1.0*bend- .42*S(5.2,6.2,t):.18*bend);q.shoulder.rotation.z=q.s*(.10+.18*bend);q.elbow.rotation.x=-.17-.6*bend-(q.s===1?.58*S(5.3,6.7,t):0);}
  const blink=1-.88*Math.exp(-Math.pow((t-2.15)/.068,2))-.88*Math.exp(-Math.pow((t-7.25)/.068,2));for(let e of eyes)e.scale.y=Math.max(.004,.036*blink);
  if(t<5.1){scene.attach(book);book.position.set(-.57,.028,-.25);book.rotation.set(0,-.27,0);cover.rotation.z=0;}else{let hand=limbs[1].elbow; hand.add(book);book.position.set(.0,-.29,.12);book.rotation.set(pi*.12,0,-.05);cover.rotation.z=-2.65*S(5.3,6.6,t)+2.35*S(8.5,9.2,t)}
  const approach=S(5.95,7.28,t),land=S(7.2,7.8,t),takeoff=S(8.55,9.25,t),follow=S(9,13.2,t);
  const perchX=.50,perchY=.73+.43*.62,perchZ=-.12;
  const hop=.08*Math.sin(pi*S(7.55,7.91,t))*(1-takeoff);
  bird.position.set(lerp(3.6,perchX,approach)+follow*4.66,lerp(3.8,perchY,approach)+takeoff*.77+follow*.2+hop+Math.sin(t*7)*.12*(1-land+takeoff),lerp(-2.5,perchZ,approach)+follow*4.15);
  bird.rotation.y=lerp(-1.03,-1.30,S(6.15,7.45,t))+2.16*S(8.35,9.1,t); 
  const flight=(1-land)+takeoff;const point=S(7.85,8.05,t)*(1-S(8.24,8.45,t));
  for(let {s,wing} of wings){wing.rotation.z=s*(Math.sin(t*18)*.82*flight-.48*land*(1-takeoff)+ (s===1?.88*point:0));wing.rotation.y=s*(.18*Math.sin(t*8)*flight+.30*land*(1-takeoff));}
  birdBody.rotation.x=-.12*Math.cos(t*5)*flight+.12*S(7.72,8.0,t)*(1-S(8.2,8.5,t));
  bh.rotation.y=.18*Math.sin(t*3)-.26*land*(1-takeoff);bh.rotation.x=.24*S(7.45,7.9,t)*(1-S(8.3,8.65,t));
  jaw.position.y=-.14-.045*Math.abs(Math.sin(film*13))*(S(12.9,13.05,film)*(1-S(13.83,14.0,film))+point*.5);
  points.rotation.y=.025*t; hook.rotation.z=.09*Math.sin(t*2);
  // Six carefully composed cuts. The map insert uses the actual prop, not a flat overlay.
  const portrait=camera.aspect<.85,widen=portrait?1.16:1;
  let p,target;const forest=film>=15.5;
  if(film<4){let k=S(0,4,film);p=[2.35*widen,1.70,lerp(.3,2.7,k)];target=[-.65,1.12,dede.position.z+.16]}
  else if(film<7.4){let k=S(4,7.4,film);p=[1.18*widen,1.16,2.36-.19*k];target=[-.45,.82-.07*k,-.38]}
  else if(film<11.5){
   scene.updateMatrixWorld(true);const pos=page.getWorldPosition(new T.Vector3());
   const normal=new T.Vector3(0,1,0).applyQuaternion(page.getWorldQuaternion(new T.Quaternion())).normalize();
   const back=new T.Vector3(0,0,1).applyQuaternion(page.getWorldQuaternion(new T.Quaternion()));
   const k=S(7.4,11.5,film);const dist=(portrait?.96:.78)-.05*k;
   const cp=pos.clone().addScaledVector(normal,dist).addScaledVector(back,.05);
   p=cp.toArray();target=pos.toArray();camera.up.copy(back.negate());
  }
  else if(film<15.5){let k=S(11.5,15.5,film),landing=S(11.5,13.1,film);const distance=portrait?(camera.aspect<.48?5.5:5.05):3.65;p=[-.04,1.78, distance-.22*k];target=[lerp(.13,-.025,landing),lerp(1.52,1.26,landing),-.24]}
  else if(film<19.1){let k=S(15.5,19.1,film);p=[dede.position.x+2.1*widen,lerp(4.6,3.7,k),dede.position.z+5.4];target=[dede.position.x+.46,1.25,dede.position.z+.50]}
  else if(film<22.9){let k=S(19.1,22.9,film);p=[dede.position.x-1.8*widen,lerp(2.9,3.35,k),dede.position.z+(portrait?5.9:4.9)];target=[dede.position.x+.67,1.40,dede.position.z+.60]}
  else{let k=S(22.9,26,film);p=[lerp(.8,-.75,k),lerp(4.9,6.0,k),lerp(10.7,11.3,k)];target=[lerp(3.8,4.45,k),1.05,lerp(3.8,4.8,k)]}
  if(forest){
   const dx=film<19.1?-2.2:film<22.9?-1.35:0,dz=film<19.1?-8.0:film<22.9?-3.7:0;
   p[0]+=FOREST+dx;target[0]+=FOREST+dx;p[2]+=dz;target[2]+=dz;
   for(const o of [dede,bird,contact]){o.position.x+=FOREST+dx;o.position.z+=dz}
   if(film<22.9){bird.position.x=lerp(bird.position.x,dede.position.x+1.05,.60);bird.position.z=lerp(bird.position.z,dede.position.z+.72,.60)}
  }
  sun.position.set((forest?FOREST:0)-10,8,4);sun.target.position.set(forest?FOREST:0,0,2);
  scene.fog.density=forest?.034:.021;

  if(film<7.4||film>=11.5)camera.up.set(0,1,0);
  camera.position.set(...p);camera.lookAt(...target);sky.position.copy(camera.position);r.render(scene,camera);
 }
 resize();
 return{render:pose,resize,dispose(){r.setAnimationLoop?.(null);scene.traverse(o=>{if(o.isMesh||o.isPoints)o.geometry.dispose()});for(let m of cache.values())m.dispose();mapMat.dispose();tex.dispose();grainTex.dispose();skyMat.dispose();pavingTex.dispose();pavingMat.dispose();trailMat.dispose();shadowMat.dispose();shadowTex.dispose();points.material.dispose();r.dispose?.()},renderer:r};
}

