{
const $=i=>document.getElementById(i), T=THREE, {sin,cos,PI,abs,min,max,hypot,atan2,floor,random,exp}=Math;
if(!window.THREE){$('start').textContent='3D kütüphanesi yüklenemedi, sayfayı yenile';throw new Error('three yok')}
T.ColorManagement.legacyMode=false;
const TOUCH=matchMedia('(pointer:coarse)').matches; if(TOUCH)document.body.classList.add('touch');
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
let seed=7; const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}, rr=(a,b)=>a+R()*(b-a), rnd=(a,b)=>a+random()*(b-a);
const angTo=(a,b)=>{let d=(b-a)%(2*PI);if(d>PI)d-=2*PI;if(d<-PI)d+=2*PI;return d};
const V=(x,y,z)=>new T.Vector3(x,y,z), col=h=>new T.Color(h);

/* ---------- Çizici ---------- */
const canvas=$('c'), ren=new T.WebGLRenderer({canvas,powerPreference:'high-performance'});
ren.shadowMap.enabled=true; ren.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(), cam=new T.PerspectiveCamera(55,1,.1,900);
scene.fog=new T.Fog('#f0b48a',45,260);
const U={uTime:{value:0},uFrost:{value:0}};
// Bütün katı malzemeler aynı kar örtüsünü paylaşır: geceler geçtikçe üst yüzeyler beyazlar
function mat(o={},grass){const m=new T.MeshLambertMaterial({vertexColors:true,flatShading:!grass,...o});
 m.onBeforeCompile=s=>{s.uniforms.uTime=U.uTime;s.uniforms.uFrost=U.uFrost;
  s.fragmentShader='uniform float uFrost;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  vec3 upV=(viewMatrix*vec4(0.,1.,0.,0.)).xyz; ${grass?'normal=upV;':''}
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.86,.95),smoothstep(1.02-uFrost*.75,1.12-uFrost*.6,dot(normal,upV))*min(1.,uFrost*1.6)*${grass?'.75':'.9'});`);
  if(grass)s.vertexShader='uniform float uTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float w=sin(uTime*1.7+instanceMatrix[3].x*.22+instanceMatrix[3].z*.17)+.4*sin(uTime*4.+instanceMatrix[3].x); transformed.x+=w*.16*position.y; transformed.z+=w*.08*position.y;`)};
 m.customProgramCacheKey=()=>'koz'+!!grass; return m}
const M=mat(), glow=(h,k=2.5)=>{const m=new T.MeshBasicMaterial();m.color.set(h).multiplyScalar(k);return m};
const G={box:new T.BoxGeometry(1,1,1),cyl:(a,b,n=8)=>new T.CylinderGeometry(a,b,1,n),cone:(n=7)=>new T.ConeGeometry(1,1,n),oct:new T.OctahedronGeometry(1),ico:new T.IcosahedronGeometry(1,0),ico1:new T.IcosahedronGeometry(1,1),dod:new T.DodecahedronGeometry(1)};
function P(g,c,p=[0,0,0],s=[1,1,1],r=[0,0,0],jit=0){g=g.index?g.toNonIndexed():g.clone();g.deleteAttribute('uv');
 const a=g.attributes.position,n=a.count,C=new Float32Array(n*3),k=col(c);
 for(let i=0;i<n;i+=3){const v=1+(R()-.5)*jit;for(let j=0;j<3;j++)C.set([k.r*v,k.g*v,k.b*v],(i+j)*3)}
 g.setAttribute('color',new T.BufferAttribute(C,3));
 g.applyMatrix4(new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),V(...s)));return g}
const merge=l=>T.BufferGeometryUtils.mergeBufferGeometries(l);
const mesh=(l,m=M,sh=true)=>{const o=new T.Mesh(Array.isArray(l)?merge(l):l,m);o.castShadow=sh;o.receiveShadow=true;return o};

/* ---------- Arazi ---------- */
const hash=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
const noise=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return lerp(lerp(hash(i,j),hash(i+1,j),a),lerp(hash(i,j+1),hash(i+1,j+1),a),b)};
const fbm=(x,y)=>noise(x,y)*.5+noise(x*2.1,y*2.1)*.27+noise(x*4.3,y*4.3)*.15;
const LAKE={x:0,z:-66,r:38}, WY=-1.1, LIM=98;
function rawH(x,z){const r=hypot(x,z), d=hypot(x-LAKE.x,(z-LAKE.z)*1.1)/LAKE.r;
 let h=(fbm(x*.03+9,z*.03+4)-.4)*11*ss(18,60,r); h*=ss(.85,1.5,d); h-=6*(1-ss(.55,1.12,d));
 const gap=1-.82*ss(.72,.97,-z/(r+.01)); h+=ss(104,185,r)*(26+fbm(x*.025,z*.025)*46)*gap; return h}
const N=170,S=420,CS=S/N,HG=new Float32Array((N+1)**2);
for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)HG[j*(N+1)+i]=rawH(i*CS-S/2,j*CS-S/2);
function H(x,z){const a=clamp((x+S/2)/CS,0,N-.001),b=clamp((z+S/2)/CS,0,N-.001),i=floor(a),j=floor(b),u=a-i,v=b-j,q=j*(N+1)+i,h00=HG[q],h10=HG[q+1],h01=HG[q+N+1],h11=HG[q+N+2];
 return u+v<1?h00+(h10-h00)*u+(h01-h00)*v:h11+(h01-h11)*(1-u)+(h10-h11)*(1-v)}
{let g=new T.PlaneGeometry(S,S,N,N).rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,HG[i]);
 g=g.toNonIndexed();const q=g.attributes.position,C=new Float32Array(q.count*3),A=col('#b98a4a'),B=col('#8f7d43'),K=col('#b0705c'),D=col('#d8b088'),c=new T.Color();
 for(let i=0;i<q.count;i+=3){const x=(q.getX(i)+q.getX(i+1)+q.getX(i+2))/3,z=(q.getZ(i)+q.getZ(i+1)+q.getZ(i+2))/3,y=(q.getY(i)+q.getY(i+1)+q.getY(i+2))/3;
  const sl=max(q.getY(i),q.getY(i+1),q.getY(i+2))-min(q.getY(i),q.getY(i+1),q.getY(i+2));
  c.copy(A).lerp(B,ss(.3,.65,fbm(x*.06,z*.06))).lerp(K,ss(1.1,2.4,sl)).lerp(D,1-ss(-.9,.1,y)).lerp(D,(1-ss(5,9,hypot(x,z)))*.7);
  const v=.9+R()*.2;for(let j=0;j<3;j++)C.set([c.r*v,c.g*v,c.b*v],(i+j)*3)}
 g.setAttribute('color',new T.BufferAttribute(C,3));g.computeVertexNormals();const t=new T.Mesh(g,M);t.receiveShadow=true;scene.add(t)}

/* ---------- Gökyüzü ve ışık ---------- */
const skyU={top:{value:col('#fff')},hor:{value:col('#fff')},sunC:{value:col('#fff')},sun:{value:V(0,1,0)},moon:{value:V(.55,.5,-.75).normalize()},night:{value:0},uTime:U.uTime};
const sky=new T.Mesh(new T.SphereGeometry(500,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 d;uniform vec3 top,hor,sunC,sun,moon;uniform float night,uTime;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float f(vec2 p){return n(p)*.5+n(p*2.1)*.28+n(p*4.4)*.15;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.62,y),.62));float s=max(dot(v,sun),0.);
c+=sunC*(pow(s,6.)*.28+pow(s,48.)*.55)*(1.-night);c+=sunC*smoothstep(.9991,.9995,s)*7.*(1.-night);
vec2 q=v.xz/(y+.16);float cl=smoothstep(.42,.75,f(q*vec2(.55,1.5)+uTime*.006));c=mix(c,mix(hor*1.08+sunC*.32*pow(s,3.),top*1.7+.01,night),cl*.62*smoothstep(.02,.2,y));
float m=dot(v,moon);c+=night*vec3(.75,.9,1.2)*(smoothstep(.9986,.9989,m)*1.6+pow(max(m,0.),90.)*.22);
vec2 g=vec2(atan(v.x,v.z)*90.,v.y*140.);vec2 id=floor(g);float st=h(id);c+=night*(1.-cl)*step(.986,st)*smoothstep(.45,.0,length(fract(g)-.5))*(.6+.4*sin(uTime*2.+st*900.))*smoothstep(.03,.25,y);
gl_FragColor=vec4(c,1.);}`})); sky.renderOrder=-1; sky.frustumCulled=false; scene.add(sky);
const sun=new T.DirectionalLight('#fff',1.6);sun.castShadow=true;sun.shadow.mapSize.setScalar(TOUCH?1024:2048);
Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:220});sun.shadow.bias=-.0006;sun.shadow.normalBias=.12;scene.add(sun,sun.target);
const hemi=new T.HemisphereLight('#fff','#6b4a55',.6);scene.add(hemi);
const KEYS=[[0,'#3d74a8','#f2c79a','#ffd9a2',1.75,.42,.62],[.6,'#50639c','#ffb074','#ffb46a',1.7,.2,.55],[.88,'#4a4384','#ff8a5c','#ff7a3c',1.35,.075,.5],[1,'#2a2a64','#c8607c','#ff6a4a',.45,.02,.45],[1.12,'#141a44','#5d4a78','#8fa8ff',.05,-.08,.42],[1.5,'#070d26','#1f4164','#9dbcff',.62,-.3,.42]].map(k=>[k[0],col(k[1]),col(k[2]),col(k[3]),k[4],k[5],k[6]]);
const lightDir=V(0,1,0);
function setSky(t){let i=0;while(i<KEYS.length-2&&t>KEYS[i+1][0])i++;const a=KEYS[i],b=KEYS[i+1],k=clamp((t-a[0])/(b[0]-a[0]));
 skyU.top.value.lerpColors(a[1],b[1],k);skyU.hor.value.lerpColors(a[2],b[2],k);skyU.sunC.value.lerpColors(a[3],b[3],k);
 const e=lerp(a[5],b[5],k);skyU.sun.value.set(.2,e,-1).normalize();skyU.night.value=ss(.98,1.35,t);
 lightDir.copy(t<1.12?skyU.sun.value:skyU.moon.value);if(t<1.12)lightDir.y=max(lightDir.y,.12);lightDir.normalize();
 sun.color.copy(skyU.sunC.value);sun.intensity=lerp(a[4],b[4],k);hemi.intensity=lerp(a[6],b[6],k);hemi.color.copy(skyU.top.value).lerp(skyU.hor.value,.45).multiplyScalar(1.5).addScalar(.08);scene.fog.color.copy(skyU.hor.value).lerp(skyU.top.value,.22)}

/* ---------- Göl ---------- */
let water;{const n=128,d=new Uint8Array(n*n*4),h=(x,y)=>{let s=0;for(const [a,b,k,p] of [[1,2,.9,0],[3,-1,.6,2],[-2,5,.45,1],[6,3,.3,4],[-7,4,.25,3],[9,-8,.16,5],[4,11,.14,1]])s+=k*sin((a*x+b*y)*2*PI/n+p);return s};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(h(x+1,y)-h(x-1,y))*1.1,dy=(h(x,y+1)-h(x,y-1))*1.1,l=hypot(dx,dy,1);d.set([(-dx/l*.5+.5)*255,(-dy/l*.5+.5)*255,(1/l*.5+.5)*255,255],(y*n+x)*4)}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 water=new T.Water(new T.PlaneGeometry(130,110),{textureWidth:TOUCH?256:640,textureHeight:TOUCH?256:640,waterNormals:t,sunDirection:V(0,1,0),sunColor:'#fff',waterColor:'#12313a',distortionScale:1.5,fog:true});
 water.material.uniforms.size.value=2.2;water.rotation.x=-PI/2;water.position.set(LAKE.x,WY,LAKE.z);scene.add(water)}

/* ---------- Çevre: peribacaları, ağaçlar, kayalar ---------- */
const cols=[], nodes=[]; // cols: çarpışma daireleri, nodes: toplanabilirler
const inLake=(x,z,m=1.2)=>hypot(x-LAKE.x,(z-LAKE.z)*1.1)<LAKE.r*m;
const dm=new T.Object3D(), putI=(im,i,x,y,z,s,ry=0,rx=0,sy=s)=>{dm.position.set(x,y,z);dm.rotation.set(rx,ry,0);dm.scale.set(s,sy,s);dm.updateMatrix();im.setMatrixAt(i,dm.matrix)};
const inst=(g,n,m=M,sh=true)=>{const o=new T.InstancedMesh(g,m,n);o.castShadow=sh;o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o};
{const lathe=pts=>new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),9);
 const PR=[[[1.7,-1],[1.45,1],[1.1,3],[.85,5],[.7,6.2]],[[2.2,-1],[2,1.2],[1.5,3],[1.25,4.5],[.8,6.6]],[[1.2,-1],[1.1,2],[.75,4.4],[.62,5.6]]],rad=(i,y)=>{const p=PR[i];let k=0;while(k<p.length-2&&y>p[k+1][1])k++;return lerp(p[k][0],p[k+1][0],(y-p[k][1])/(p[k+1][1]-p[k][1]))*.95};
 const chim=PR.map((p,i)=>{const y=p[p.length-1][1];
  const g=[P(lathe(p),'#d8b39c',[0,0,0],[1,1,1],[0,0,0],.12),P(G.cone(8),'#5b4a4e',[.12,y+.55,0],[1.4-i*.12,1.5,1.3-i*.12],[.07,0,.12],.25),P(G.dod,'#66545a',[.05,y-.05,0],[1.05-i*.08,.42,1-i*.08],[0,0,.1],.25)];
  for(let k=0;k<3;k++){const a=k*2.2+i,Y=1.6+k*1.1,q=rad(i,Y)-.06;g.push(P(G.box,'#3a2027',[sin(a)*q,Y,cos(a)*q],[.42,.66,.22],[0,a,0]))}return merge(g)});
 const spots=[[-19,-17,1.5],[-24,-12,2.1],[-27,-20,1.2],[25,-15,1.9],[31,-9,1.3],[29,-21,1.15],[-15,30,1.6],[-20,34,1.1],[36,26,2]];
 while(spots.length<58){const a=rr(0,2*PI),r=rr(34,112),x=sin(a)*r,z=cos(a)*r;if(!inLake(x,z,1.25))for(let k=0;k<3&&spots.length<58;k++){const X=x+rr(-7,7),Z=z+rr(-7,7);if(!inLake(X,Z))spots.push([X,Z,rr(.8,2.3)])}}
 const ims=chim.map(g=>inst(g,spots.length)),cnt=[0,0,0],win=inst(G.box,60,glow('#ffab55',2.2),false);let w=0;
 for(const [x,z,s] of spots){const k=floor(R()*3),ry=rr(0,6);putI(ims[k],cnt[k]++,x,H(x,z)-.3,z,s,ry);cols.push({x,z,r:1.6*s});
  if(w<58&&R()<.75){const a=atan2(-x,-z)+rr(-.5,.5);const q=(rad(k,2.5)-.05)*s;putI(win,w++,x+sin(a)*q,H(x,z)-.3+2.5*s,z+cos(a)*q,.3*s,a,0,.5*s)}}
 ims.forEach((m,i)=>m.count=cnt[i]);win.count=w;
 // Kemerli eski han duvarı
 for(const [x,z,a] of [[-34,6,.5],[14,40,2.6],[44,-4,-1]]){const l=[];for(let i=0;i<3;i++){const X=i*3.4-3.4;l.push(P(G.box,'#c79a80',[X-1.5,1.6,0],[.8,5,1.1],[0,0,0],.2));if(i<2||x>0)for(let k=0;k<7;k++){const t=k/6*PI;l.push(P(G.box,'#d6ab8c',[X+.2+cos(t)*1.55,3.9+sin(t)*1.3,0],[.72,.6,1],[0,0,t],.25))}}l.push(P(G.box,'#c79a80',[5.3,1,0],[.8,3.4,1.1],[0,0,.05],.2));
  const o=mesh(l);o.position.set(x,H(x,z),z);o.rotation.y=a;scene.add(o);for(let i=-1.5;i<=2;i++)cols.push({x:x+cos(a)*(i*3.4),z:z-sin(a)*(i*3.4),r:.9})}}
const tree=merge([P(G.cyl(.13,.24,6),'#5a3b33',[0,1,0],[1,2.4,1]),P(G.cone(7),'#3f6a4e',[0,2.3,0],[1.35,2,1.35],[0,0,0],.2),P(G.cone(7),'#4b7a55',[0,3.4,0],[1.05,1.8,1.05],[0,.5,0],.2),P(G.cone(7),'#5d8b5c',[0,4.4,0],[.7,1.5,.7],[0,1,0],.2)]);
const rock=merge([P(G.dod,'#a08a93',[0,.35,0],[1,.8,.9],[.3,.2,0],.2),P(G.dod,'#8d7883',[.8,.15,.3],[.5,.45,.5],[1,0,0],.2)]);
const kozR=merge([P(G.dod,'#4a2c38',[0,.1,0],[.9,.45,.9],[0,0,0],.2)]),kozG=merge([[0,.8,0,.28,1,0],[.4,.55,.1,.2,.7,-.5],[-.35,.5,.2,.2,.65,.5],[.05,.45,-.4,.18,.6,0]].map(([x,y,z,s,h,r])=>P(G.oct,'#fff',[x,y,z],[s,h,s],[0,0,r])));
let grassI;const NT={odun:{im:[inst(tree,150)],r:.55,hp:3,y:2,c:'#c08a55'},tas:{im:[inst(rock,60)],r:1.1,hp:3,y:2,c:'#d8c8d0'},koz:{im:[inst(kozR,40),inst(kozG,40,glow('#ff4a10',3),false)],r:.8,hp:2,y:2,c:'#ff8a3c'}};
{const far=[];for(const [t,n,a,b] of [['odun',150,17,96],['tas',60,14,90],['koz',40,24,92]])for(let i=0,g=0;i<n&&g<9999;g++){const r=lerp(a,b,R()**1.3),q=rr(0,2*PI),x=sin(q)*r,z=cos(q)*r;
  if(inLake(x,z,1.08)||cols.some(c=>hypot(c.x-x,c.z-z)<c.r+1.1)||(abs(x)<8&&z<30&&z>-30))continue;
  const o={t,i,x,z,s:rr(.8,1.35),ry:rr(0,6),hp:NT[t].hp,shake:0,on:true,vis:1};nodes.push(o);i++}}
function drawNode(o){const s=o.s*max(.0001,o.vis),y=H(o.x,o.z)-.05;for(const m of NT[o.t].im){putI(m,o.i,o.x,y,o.z,s,o.ry,sin(o.shake*30)*o.shake*.25);m.instanceMatrix.needsUpdate=true}}
nodes.forEach(drawNode);
{const b=[];for(let k=0;k<4;k++){const a=k*1.6,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([-.07*cos(a),0,-.07*sin(a),.07*cos(a),0,.07*sin(a),sin(k*3)*.22,.55+.15*sin(k),cos(k*3)*.22]),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array([0,1,0,0,1,0,0,1,0]),3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(6),2));b.push(P(g,'#d2a552',[sin(a*2)*.15,0,cos(a*2)*.15]))}
 const n=TOUCH?3500:9000,im=grassI=inst(merge(b),n,mat({side:T.DoubleSide},true),false);let i=0;while(i<n){const q=rr(0,2*PI),r=6.5+R()**.8*80,x=sin(q)*r,z=cos(q)*r;if(inLake(x,z,1.07)||noise(x*.09,z*.09)<.32)continue;putI(im,i++,x,H(x,z)-.03,z,rr(.7,1.5),rr(0,6))}}

/* ---------- Ocak ---------- */
const flames=[];
function flame(w,h){const m=new T.Mesh(new T.PlaneGeometry(w,h).translate(0,h/2,0),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uTime:U.uTime,k:{value:1},o:{value:random()*9}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 u;uniform float uTime,k,o;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float t=uTime*2.2+o;vec2 p=vec2(u.x*2.-1.,u.y);p.x+=(n(vec2(u.x*3.,u.y*3.-t))-.5)*.75*u.y;float q=n(vec2(u.x*5.,u.y*3.5-t*1.4))*.6+n(vec2(u.x*11.,u.y*7.-t*2.))*.4;
 float s=1.-abs(p.x)/(.72*(1.-u.y*.8)+.02);float a=smoothstep(.0,.55,s*1.1+q*.65-u.y*1.25)*smoothstep(0.,.1,u.y)*smoothstep(1.,.75,u.y);a=smoothstep(.15,.9,a);
 vec3 c=mix(vec3(1.5,.16,.02),vec3(2.1,.62,.07),a);c=mix(c,vec3(2.6,1.35,.32),smoothstep(.75,1.,a)*(1.-u.y));gl_FragColor=vec4(c*a*k,1.);}`}));m.renderOrder=3;flames.push(m);return m}
const hearth=new T.Group();scene.add(hearth);
{const l=[P(G.cyl(3.5,3.9,12),'#a77c74',[0,.18,0],[1,.6,1],[0,0,0],.18),P(G.cyl(2.7,2.9,12),'#c0937f',[0,.6,0],[1,.45,1],[0,.2,0],.18),P(G.cyl(1,.7,10),'#7d5560',[0,1.25,0],[1,1,1],[0,0,0],.15),P(new T.CylinderGeometry(1.9,1,.85,12,1,true),'#8a3f33',[0,2.05,0]),P(new T.CylinderGeometry(1.75,.9,.8,12,1,true).scale(-1,1,1),'#5b2520',[0,2.08,0]),P(new T.TorusGeometry(1.9,.11,5,18),'#e0a04e',[0,2.48,0],[1,1,1],[PI/2,0,0])];
 for(let i=0;i<6;i++)l.push(P(G.cyl(.14,.18,6),'#4a2c2c',[sin(i*1.05)*.6,2.45,cos(i*1.05)*.6],[1,1.9,1],[cos(i*1.05)*.9,0,-sin(i*1.05)*.9]));
 const o=mesh(l);o.material=mat({side:T.DoubleSide});hearth.add(o);
 const c=document.createElement('canvas');c.width=64;c.height=192;const x=c.getContext('2d');x.fillStyle='#9c2136';x.fillRect(0,0,64,192);for(let k=0;k<4;k++){const y=24+k*48;for(const [s,f] of [[26,'#2a1a4a'],[19,'#e9a13c'],[12,'#f5e2c4'],[5,'#9c2136']]){x.fillStyle=f;x.beginPath();x.moveTo(32,y-s*.85);x.lineTo(32+s,y);x.lineTo(32,y+s*.85);x.lineTo(32-s,y);x.fill()}}x.fillStyle='#f5e2c4';for(let y=0;y<192;y+=8){x.fillRect(0,y,3,4);x.fillRect(61,y+4,3,4)}
 const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;
 for(let i=0;i<4;i++){const a=PI/4+i*PI/2,X=sin(a)*5.6,Z=cos(a)*5.6,p=mesh([P(G.cyl(.09,.13,6),'#4a2f30',[0,2.6,0],[1,5.4,1]),P(G.box,'#4a2f30',[0,4.7,.55],[.1,.1,1.3]),P(G.oct,'#e0a04e',[0,5.5,0],[.18,.3,.18])]);p.position.set(X,H(X,Z),Z);p.rotation.y=a+PI/2;scene.add(p);cols.push({x:X,z:Z,r:.3});
  const f=new T.Mesh(new T.PlaneGeometry(1,2.9,4,8).translate(0,-1.45,0),new T.MeshLambertMaterial({map:t,side:T.DoubleSide}));f.position.set(0,4.68,.65);f.rotation.y=PI/2;f.castShadow=true;f.userData.b=f.geometry.attributes.position.array.slice();p.add(f);(hearth.userData.fl??=[]).push(f)}}
const fire=[flame(3.4,5),flame(2.4,3.6)];fire.forEach((f,i)=>{f.position.y=2.2+i*.05;hearth.add(f)});
const fireL=new T.PointLight('#ff8238',2,46,1.5);fireL.position.set(0,4.4,0);scene.add(fireL);cols.push({x:0,z:0,r:3.3});
const towers=[];function addTower(){const i=towers.length,a=[0,PI,PI/2,-PI/2][i],x=sin(a)*10.5,z=cos(a)*10.5,g=new T.Group();
 g.add(mesh([P(G.cyl(.75,1.1,7),'#b58a7c',[0,1.2,0],[1,2.8,1],[0,0,0],.25),P(G.cyl(1.05,.7,7),'#7d5560',[0,2.8,0],[1,.6,1])]));const f=flame(1.5,2.2);f.position.y=2.9;g.add(f);g.position.set(x,H(x,z),z);scene.add(g);const c={x,z,r:1.2};cols.push(c);towers.push({x,z,g,f,c,cd:0})}

/* ---------- Parçacık, kar, halka ---------- */
const PN=700,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),ps=new Float32Array(PN),pv=[];for(let i=0;i<PN;i++)pv.push({l:0,x:0,y:0,z:0,g:0,m:1,s:0});let pi=0;
const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('c',new T.BufferAttribute(pc,3));pg.setAttribute('s',new T.BufferAttribute(ps,1));
const ptU={sc:{value:1}};const pts=new T.Points(pg,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:ptU,vertexShader:'attribute vec3 c;attribute float s;varying vec3 k;uniform float sc;void main(){k=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=s*sc/max(.5,-p.z);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 k;void main(){float a=smoothstep(.5,.1,length(gl_PointCoord-.5));gl_FragColor=vec4(k*a,1.);}'}));pts.frustumCulled=false;scene.add(pts);
const pcache={};function puff(x,y,z,c,n,sp=4,up=2,g=-9,size=.16,life=.7,k=2){const q=pcache[c]??=col(c);for(let i=0;i<n;i++){const j=pi=(pi+1)%PN,o=pv[j],a=random()*2*PI,e=random();o.x=sin(a)*sp*e;o.z=cos(a)*sp*e;o.y=up*random()+sp*.3*(random()-.3);o.g=g;o.l=o.m=life*rnd(.5,1.2);o.s=size*rnd(.6,1.4);pp.set([x,y,z],j*3);pc.set([q.r*k,q.g*k,q.b*k],j*3)}}
const snowU={uTime:U.uTime,ct:{value:V(0,0,0)},a:{value:.2},sc:ptU.sc};{const n=TOUCH?700:2200,b=new Float32Array(n*3);for(let i=0;i<n*3;i++)b[i]=random()*60;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(b,3));
 const s=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:snowU,vertexShader:'uniform float uTime,sc;uniform vec3 ct;varying float f;void main(){vec3 p=position+vec3(uTime*2.6+sin(uTime+position.y)*.6,-uTime*3.2,uTime*1.1);p=mod(p-ct,60.)-30.+ct;vec4 q=viewMatrix*vec4(p,1.);f=smoothstep(30.,18.,length(q.xyz))*smoothstep(1.,3.,-q.z);gl_PointSize=.085*sc/max(1.,-q.z);gl_Position=projectionMatrix*q;}',fragmentShader:'uniform float a;varying float f;void main(){gl_FragColor=vec4(.85,.93,1.,smoothstep(.5,.15,length(gl_PointCoord-.5))*f*a);}'}));s.frustumCulled=false;scene.add(s)}
const rings=[];for(let i=0;i<10;i++){const m=new T.Mesh(new T.RingGeometry(.86,1,48).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,fog:false}));const d=new T.Mesh(new T.CircleGeometry(.86,40).rotateX(-PI/2),m.material.clone());m.add(d);m.visible=false;m.userData={t:0};scene.add(m);rings.push(m)}
function ring(x,z,r,life,c,grow=true){const m=rings.find(q=>!q.visible)||rings[0];m.visible=true;m.position.set(x,H(x,z)+(hypot(x,z)<4.2?1:.18),z);m.material.color.set(c).multiplyScalar(1.8);m.children[0].material.color.set(c);m.userData={t:0,life,r,grow};m.scale.setScalar(grow?.1:r)}
const trail=new T.Mesh(new T.RingGeometry(.9,2.75,26,1,-1.15,2.3).rotateX(-PI/2).rotateY(-PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{p:{value:1},d:{value:1}},vertexShader:'varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 q;uniform float p,d;void main(){float a=atan(q.x,q.z)/1.15*d*.5+.5,r=length(q.xz);float h=p*1.5;float k=smoothstep(h-.75,h,a)*step(a,h)*smoothstep(.9,2.6,r)*(1.-smoothstep(.75,1.,p));gl_FragColor=vec4(vec3(2.6,.95,.25)*k,1.);}'}));trail.visible=false;scene.add(trail);

/* ---------- Bekçi ---------- */
const hero=new T.Group(),hb=new T.Group(),torso=new T.Group();hero.add(hb);scene.add(hero);
const skin='#c98d6c',coat='#28557a',dark='#2c2238',fur='#7a5238';
torso.position.y=.95;hb.add(torso);
torso.add(mesh([P(G.cyl(.29,.36,8),coat,[0,.33,0],[1,.72,.8],[0,0,0],.08),P(G.cyl(.37,.5,8),coat,[0,-.2,0],[1,.45,.85],[0,0,0],.1),P(G.cyl(.375,.375,8),'#e0a04e',[0,.02,0],[1,.11,.83]),P(G.cyl(.52,.53,8),fur,[0,-.42,0],[1,.09,.87]),P(G.ico,fur,[0,.7,0],[.36,.15,.3]),
 P(G.ico1,skin,[0,.95,0],[.21,.24,.21]),P(G.cone(5),'#4a2c2c',[0,.8,.13],[.14,.26,.09],[PI,0,0]),P(G.cyl(.25,.27,8),fur,[0,1.08,0],[1,.14,1]),P(G.cyl(.15,.25,8),dark,[0,1.28,-.02],[1,.34,1],[-.1,0,0]),P(G.box,'#1a0f1c',[.08,.97,.19],[.045,.05,.05]),P(G.box,'#1a0f1c',[-.08,.97,.19],[.045,.05,.05])]));
const lamp=new T.Mesh(G.oct,glow('#ff9a3c',3));lamp.scale.set(.08,.13,.08);lamp.position.set(-.42,-.05,.1);torso.add(lamp);
const cape=new T.Mesh(new T.PlaneGeometry(.75,1.15,4,6).translate(0,-.575,0),new T.MeshLambertMaterial({color:'#a5283a',side:T.DoubleSide}));cape.position.set(0,.66,-.27);cape.castShadow=true;torso.add(cape);const capeB=cape.geometry.attributes.position.array.slice();
const limb=(l,x,y,par)=>{const g=new T.Group();g.position.set(x,y,0);g.add(mesh(l));par.add(g);return g};
const armG=()=>[P(G.cyl(.12,.1,6),coat,[0,-.22,0],[1,.5,1]),P(G.cyl(.12,.12,6),fur,[0,-.44,0],[1,.07,1]),P(G.ico,dark,[0,-.55,0],[.09,.1,.09])],legG=()=>[P(G.cyl(.14,.11,6),dark,[0,-.28,0],[1,.6,1]),P(G.cyl(.13,.13,6),'#6b4336',[0,-.66,0],[1,.34,1]),P(G.box,'#6b4336',[0,-.8,.07],[.2,.13,.34])];
const aL=limb(armG(),.4,.58,torso),aR=limb(armG(),-.4,.58,torso),lL=limb(legG(),.17,.88,hb),lR=limb(legG(),-.17,.88,hb);
const sword=new T.Group();sword.position.y=-.55;aR.add(sword);sword.add(mesh([P(G.cyl(.035,.035,6),'#4a2c2c',[0,0,-.05],[1,.3,1],[PI/2,0,0]),P(G.box,'#e0a04e',[0,0,.13],[.34,.08,.07])]));
const blade=new T.Mesh(merge([P(G.box,'#fff',[0,0,.72],[.1,.035,1.15]),P(G.cone(4),'#fff',[0,0,1.41],[.07,.26,.025],[PI/2,0,0])]),glow('#ff5a18',3));sword.add(blade);
const heroL=new T.PointLight('#ff9a50',.9,11,1.6);scene.add(heroL);

/* ---------- Düşmanlar ---------- */
const ICE='#b4dbe6',ICD='#5b8fae';
const ET={
 kiragi:{hp:28,sp:5.4,dmg:7,r:.55,reach:1.5,wind:.38,cd:1.1,sc:.85,koz:1},
 ayaz:{hp:75,sp:3.1,dmg:14,r:.75,reach:2.1,wind:.6,cd:1.6,sc:1.15,koz:1},
 tipi:{hp:46,sp:3.3,dmg:11,r:.6,reach:14,wind:.8,cd:2.3,sc:1.05,koz:2},
 zemheri:{hp:2600,sp:2.7,dmg:28,r:2.3,reach:5.4,wind:1.05,cd:1.5,sc:3.1,koz:0}};
const iceM=mat({emissive:'#0b3242'});
const EG={
 kiragi:{b:merge([P(G.oct,ICE,[0,.62,0],[.36,.3,.72],[0,0,0],.3),P(G.oct,ICD,[0,.72,.62],[.22,.2,.36],[.3,0,0],.2),...[0,1,2,3].map(i=>P(G.cone(4),ICE,[0,1-.04*i,.3-i*.27],[.1,.62-.07*i,.13],[-.6,0,0],.2))]),l:merge([P(G.cone(4),ICD,[0,-.28,0],[.09,.62,.09],[PI,0,0])]),e:[[.1,.78,.84,.05],[-.1,.78,.84,.05]],ly:.58,lx:.3,four:true},
 ayaz:{b:merge([P(G.oct,ICE,[0,1.5,0],[.55,.75,.42],[.15,0,0],.3),P(G.oct,ICD,[0,.95,0],[.36,.4,.3],[0,0,0],.2),P(G.dod,ICE,[0,2.2,.18],[.25,.3,.26],[0,0,0],.25),P(G.cone(4),ICE,[.24,2.6,.05],[.08,.7,.08],[0,0,-.5]),P(G.cone(4),ICE,[-.24,2.6,.05],[.08,.7,.08],[0,0,.5]),P(G.cone(5),ICD,[.62,1.95,0],[.24,.6,.24],[0,0,-.6]),P(G.cone(5),ICD,[-.62,1.95,0],[.24,.6,.24],[0,0,.6])]),l:merge([P(G.cone(5),ICD,[0,-.42,0],[.2,.95,.2],[PI,0,0],.2)]),a:merge([P(G.oct,ICD,[0,-.35,0],[.14,.42,.14]),P(G.cone(4),ICE,[0,-1,.1],[.16,.85,.16],[PI,0,0],.2)]),e:[[.1,2.24,.42,.055],[-.1,2.24,.42,.055],[0,1.55,.4,.12]],ly:.86,lx:.24},
 tipi:{b:merge([P(G.cone(6),ICD,[0,1.05,0],[.62,1.7,.62],[PI,0,0],.3),P(G.oct,ICE,[0,1.95,0],[.42,.5,.36],[0,0,0],.3),P(G.dod,'#e4f3f6',[0,2.5,.08],[.22,.3,.22]),...[0,1,2,3,4].map(i=>P(G.oct,ICE,[sin(i*1.257)*1.05,1.75+.15*sin(i*2),cos(i*1.257)*1.05],[.1,.34,.1],[0,0,sin(i)],.3))]),e:[[.09,2.52,.27,.05],[-.09,2.52,.27,.05],[0,1.95,.33,.13]],ly:0}};
EG.zemheri={...EG.ayaz,b:merge([EG.ayaz.b,...[0,1,2,3,4,5,6].map(i=>P(G.cone(4),i%2?'#e4f3f6':ICE,[sin(i*.9-2.7)*.42,2.62+.08*cos(i),cos(i*.9-2.7)*.12],[.06,.6+.25*sin(i*.52),.06],[0,0,-sin(i*.9-2.7)*.7])),P(G.cone(5),'#e4f3f6',[.8,2.15,-.1],[.2,.95,.2],[-.2,0,-.9]),P(G.cone(5),'#e4f3f6',[-.8,2.15,-.1],[.2,.95,.2],[-.2,0,.9])])};
const eyeM=glow('#4fe9ff',2.6),eyeB=glow('#9fb6ff',3.2);let foes=[],shots=[];
function spawn(t,x,z,k=1){const d=ET[t],g=new T.Group(),e=EG[t],m=iceM.clone();m.onBeforeCompile=iceM.onBeforeCompile;m.customProgramCacheKey=iceM.customProgramCacheKey;
 const body=new T.Group();g.add(body);body.add(mesh(e.b,m));for(const [X,Y,Z,s] of e.e){const o=new T.Mesh(G.oct,t=='zemheri'?eyeB:eyeM);o.position.set(X,Y,Z);o.scale.setScalar(s);body.add(o)}
 const legs=[],arms=[];if(e.l)for(const s of [1,-1])for(const q of e.four?[.35,-.35]:[0]){const o=mesh(e.l,m);o.position.set(s*e.lx,e.ly,q);g.add(o);legs.push([o,s*(q<0?-1:1)])}
 if(e.a)for(const s of [1,-1]){const o=mesh(e.a,m);o.position.set(s*.68,1.85,0);body.add(o);arms.push(o)}
 g.scale.setScalar(d.sc);g.position.set(x,H(x,z),z);scene.add(g);puff(x,H(x,z)+1,z,'#8fe6f2',18,4,4,-3,.3,1);
 const f={t,d,g,m,body,legs,arms,x,z,hp:d.hp*k,mh:d.hp*k,ry:atan2(-x,-z),cd:rnd(.4,1.2),w:0,st:'go',ph:random()*9,kx:0,kz:0,fl:0,n:0};foes.push(f);return f}
const shG=merge([P(G.oct,'#fff',[0,0,0],[.12,.12,.45])]),shM=glow('#6fe8ff',2.2),emM=glow('#ff8a30',3);
function shoot(x,y,z,dx,dy,dz,sp,dmg,own){const m=new T.Mesh(own?G.ico:shG,own?emM:shM);if(own)m.scale.setScalar(.2);m.position.set(x,y,z);const l=hypot(dx,dy,dz)||1;m.lookAt(x+dx,y+dy,z+dz);scene.add(m);shots.push({m,vx:dx/l*sp,vy:dy/l*sp,vz:dz/l*sp,dmg,own,l:3})}

/* ---------- Ses: gerçek CC0 kayıtlar ve özgün enstrüman düzenlemeleri ---------- */
let mute=false,audioT=0;
function updateAudioButton(){const b=$('audioToggle');b.textContent=mute?'Ses kapalı':'Ses açık';b.setAttribute('aria-pressed',String(!mute));}
function toggleAudio(){mute=!mute;window.KozAudio.setMuted(mute);if(!mute)window.KozAudio.unlock();updateAudioButton();}
function audio(){window.KozAudio.unlock();updateAudioButton();}
const sfx=Object.fromEntries(['swing','hit','chop','stone','koz','hurt','boom','ice','die','buy','horn','roll'].map(k=>[k,()=>window.KozAudio.play(k)]));
function music(dt){audioT-=dt;if(audioT>0)return;audioT=.25;syncAudio();}
function syncAudio(){const d=hypot(pl.x,pl.z);window.KozAudio.scene(G_.phase,!!G_.boss,state==='play',clamp(1-d/24,.1,1),G_.phase==='night'?.95:.38);}
$('audioToggle').addEventListener('click',toggleAudio);updateAudioButton();

/* ---------- Oyun durumu ---------- */
const SAVE='kozbekci-kayit-1',DAY=80;let state='title',G_,tod=.72,yaw=0,pit=.26,shake=0,stop=0,cine=false,camD=7.2,time=0;
const fresh=()=>({day:1,phase:'day',t:DAY,odun:0,tas:0,koz:0,lv:{kilic:0,hirka:0,ocak:0,kule:0},hp:100,ohp:500,kills:0,q:[],qt:0,boss:null,time:0,falls:0});
const pl={x:0,z:12,ry:PI,vx:0,vz:0,at:-1,combo:0,ct:0,hitDone:false,roll:-1,rx:0,rz:0,inv:0,qcd:0,dead:0,walk:0,buf:0};
const mhp=()=>100+G_.lv.hirka*35,mohp=()=>500+G_.lv.ocak*250,dmgP=()=>17+G_.lv.kilic*9;
G_=fresh();
const load=()=>{try{return JSON.parse(localStorage.getItem(SAVE))}catch(e){return null}},store=()=>{try{localStorage.setItem(SAVE,JSON.stringify({day:G_.day,odun:G_.odun,tas:G_.tas,koz:G_.koz,lv:G_.lv,kills:G_.kills,time:G_.time,falls:G_.falls}))}catch(e){}};
function reset(s){foes.forEach(f=>scene.remove(f.g));foes=[];shots.forEach(q=>scene.remove(q.m));shots=[];G_=fresh();if(s)Object.assign(G_,s,{lv:{...G_.lv,...s.lv}});G_.hp=mhp();G_.ohp=mohp();
 for(const t of towers.splice(0)){scene.remove(t.g);cols.splice(cols.indexOf(t.c),1)}for(let i=0;i<G_.lv.kule;i++)addTower();
 nodes.forEach(o=>{o.on=true;o.hp=NT[o.t].hp;o.vis=1;drawNode(o)});Object.assign(pl,{x:0,z:12,ry:PI,at:-1,roll:-1,dead:0,qcd:0,inv:0});yaw=.12;pit=.2;tod=0;hero.visible=true;
 show(null);say(`${G_.day}. gün`);$('boss').style.display='none';frostT=(G_.day-1)*.38}
let frostT=0,msgT=0;function say(t,d=2.6){$('msg').textContent=t;$('msg').style.opacity=1;msgT=d}
function show(id){for(const s of ['title','shop','pause','end'])$(s).classList.toggle('on',s==id);const p=!id;state=p?'play':id;$('hud').classList.toggle('on',id!='title');$('touch').classList.toggle('on',p);if(p)lock();else if(document.pointerLockElement)document.exitPointerLock();mouse.l=false;keys.clear();syncAudio()}
function night(){G_.phase='night';G_.t=0;const n=G_.day,q=[];const add=(t,c)=>{for(let i=0;i<c;i++)q.push(t)};
 if(n==1){add('kiragi',7);add('ayaz',4)}else if(n==2){add('kiragi',9);add('ayaz',7);add('tipi',4)}else{add('kiragi',8);add('ayaz',6);add('tipi',4)}
 for(let i=q.length-1;i>0;i--){const j=floor(random()*(i+1));[q[i],q[j]]=[q[j],q[i]]}if(n>=3)q.push('zemheri');G_.q=q;G_.tot=q.length;G_.qt=3;say(n>=3?'Son gece. Zemheri geliyor':`${n}. gece. Ocağı koru`,3.4);sfx.horn()}
function dawn(){if(G_.day>=3)return finish(true);G_.day++;G_.phase='day';G_.t=DAY;G_.boss=null;nodes.forEach(o=>{if(!o.on){o.on=true;o.hp=NT[o.t].hp}});G_.ohp=min(mohp(),G_.ohp+120);frostT=(G_.day-1)*.38;say(`${G_.day}. gün. Ocak hâlâ yanıyor`);store();sfx.buy()}
function finish(w){if(state=='end')return;const m=floor(G_.time/60),s=floor(G_.time%60);$('eT').textContent=w?'Bahar geldi':'Ocak söndü';$('eP').textContent=`${w?'Zemheri dağıldı, köz sende kaldı.':`${G_.day}. gecede ateş dayanamadı.`} Süre ${m} dk ${s} sn, ${G_.kills} yaratık, ${G_.falls} düşüş.`;const c=load();$('retry').style.display=!w&&c&&c.day>1?'':'none';if(w)try{localStorage.removeItem(SAVE)}catch(e){}show('end');w?sfx.buy():sfx.boom()}
const UPS=[['kilic','Kor kılıcı','Vuruş +9',4,l=>({odun:4+l*3,tas:3+l*3,koz:3+l*2})],['hirka','Keçe hırka','Can +35',3,l=>({odun:6+l*4,koz:2+l*2})],['ocak','Ocak taşı','Ocak dayanıklılığı +250',3,l=>({tas:8+l*4,odun:4})],['kule','Mangal kulesi','Yaklaşana köz atar',4,l=>({odun:7+l*2,tas:7+l*2,koz:3+l})],['onar','Ateşi besle','Ocak +150',0,()=>({odun:5})]],NM={odun:'odun',tas:'taş',koz:'köz'};
function shop(){$('have').textContent=`Elinde ${G_.odun} odun, ${G_.tas} taş, ${G_.koz} köz var.`;$('skip').style.display=G_.phase=='day'?'':'none';
 $('ups').innerHTML=UPS.map(([k,n,d,mx,c])=>{const l=G_.lv[k]||0,co=c(l),full=mx?l>=mx:G_.ohp>=mohp(),ok=Object.keys(co).every(r=>G_[r]>=co[r]);return `<div class="up"><b>${n}${mx?` ${l}/${mx}`:''}</b><span>${d}</span><button data-k="${k}" ${full||!ok?'disabled':''}>${full?'Tamam':Object.keys(co).map(r=>co[r]+' '+NM[r]).join(', ')}</button></div>`}).join('')}
function buy(k){const u=UPS.find(u=>u[0]==k),c=u[4](G_.lv[k]||0);if(u[3]?G_.lv[k]>=u[3]:G_.ohp>=mohp())return;if(!Object.keys(c).every(r=>G_[r]>=c[r]))return;for(const r in c)G_[r]-=c[r];if(k=='onar')G_.ohp=min(mohp(),G_.ohp+150);else{G_.lv[k]++;if(k=='hirka')G_.hp=mhp();if(k=='ocak')G_.ohp+=250;if(k=='kule')addTower()}sfx.buy();shop()}
$('ups').onclick=e=>{const k=e.target.dataset?.k;if(k)buy(k)};$('close').onclick=()=>show(null);$('skip').onclick=()=>{G_.t=0;show(null)};$('resume').onclick=()=>{audio();show(null)};
$('start').onclick=$('again').onclick=$('quit').onclick=()=>{audio();reset()};$('cont').onclick=$('retry').onclick=()=>{audio();reset(load())};

/* ---------- Girdi ---------- */
const keys=new Set(),mouse={l:false},joy={x:0,y:0,id:null};let noLock=false;
function lock(){if(TOUCH)return;canvas.focus();try{const p=canvas.requestPointerLock();p?.catch?.(()=>noLock=true)}catch(e){noLock=true}}
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement)noLock=false;else if(state=='play'&&!noLock)show('pause')});document.addEventListener('pointerlockerror',()=>noLock=true);
const nearH=()=>hypot(pl.x,pl.z)<6.5;
function act(k){if(state!='play')return;if(k=='a')pl.buf=.25;if(k=='q')blast();if(k=='r')roll();if(k=='e'&&nearH()&&!pl.dead){shop();show('shop')}}
addEventListener('keydown',e=>{const k=e.code;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)&&state=='play')e.preventDefault();if(e.repeat)return;
 if(state=='shop'&&(k=='KeyE'||k=='Escape'))return show(null);if(state=='pause'&&k=='KeyP')return show(null);if(k=='KeyM'){if(!e.repeat)toggleAudio()}if(k=='KeyH')document.body.classList.toggle('clean');
 if(state!='play')return;keys.add(k);if(k=='KeyC'){cine=!cine;document.body.classList.toggle('clean',cine)}if(k=='KeyP'||k=='Escape')show('pause');if(k=='Space')act('r');if(k=='KeyQ')act('q');if(k=='KeyE')act('e')});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();mouse.l=false});
canvas.addEventListener('mousedown',e=>{if(TOUCH||state!='play')return;if(e.button==0){mouse.l=true;act('a')}if(e.button==2)act('q')});addEventListener('mouseup',()=>mouse.l=false);addEventListener('contextmenu',e=>e.preventDefault());
const look=(dx,dy,k)=>{yaw-=clamp(dx,-150,150)*k;pit=clamp(pit+dy*k*.8,-.12,1.15)};
addEventListener('mousemove',e=>{if(!TOUCH&&state=='play'&&(document.pointerLockElement||noLock))look(e.movementX,e.movementY,.0026)});
addEventListener('wheel',e=>{camD=clamp(camD+e.deltaY*.005,4,13)},{passive:true});
const drag={id:null};canvas.addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'||state!='play')return;document.body.classList.add('touch');if(e.clientX<innerWidth*.48&&joy.id==null){Object.assign(joy,{id:e.pointerId,ox:e.clientX,oy:e.clientY,x:0,y:0});const s=$('stick');s.style.display='block';s.style.left=e.clientX-55+'px';s.style.top=e.clientY-55+'px';s.firstChild.style.transform=''}else Object.assign(drag,{id:e.pointerId,x:e.clientX,y:e.clientY})});
addEventListener('pointermove',e=>{if(e.pointerId===joy.id){let x=(e.clientX-joy.ox)/48,y=(e.clientY-joy.oy)/48,l=hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;$('stick').firstChild.style.transform=`translate(${x*40}px,${y*40}px)`}else if(e.pointerId===drag.id){look(e.clientX-drag.x,e.clientY-drag.y,.006);drag.x=e.clientX;drag.y=e.clientY}});
const up=e=>{if(e.pointerId===joy.id){Object.assign(joy,{id:null,x:0,y:0});$('stick').style.display='none'}if(e.pointerId===drag.id)drag.id=null};addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('tA').onpointerdown=()=>{mouse.l=true;act('a')};$('tA').onpointerup=$('tA').onpointercancel=$('tA').onpointerleave=()=>mouse.l=false;$('tQ').onpointerdown=()=>act('q');$('tR').onpointerdown=()=>act('r');$('tE').onclick=()=>act('e');$('tP').onclick=()=>show('pause');

/* ---------- Dövüş ---------- */
const nums=[];function num(x,y,z,t,c){if(nums.length>24)return;const e=document.createElement('div');e.className='dmg';e.textContent=t;e.style.color=c;$('nums').append(e);nums.push({e,p:V(x+rnd(-.4,.4),y,z),l:.8})}
function hurtFoe(f,d,kx,kz){if(f.hp<=0)return;f.hp-=d;f.fl=1;const b=f.t=='zemheri',k=b?.8:7;f.kx+=kx*k;f.kz+=kz*k;if(!b&&f.st=='wind'&&f.t!='ayaz'){f.st='go';f.cd=.6}const y=f.g.position.y+1.3*f.d.sc;num(f.x,y+.8,f.z,Math.round(d),'#ffd9a8');puff(f.x,y,f.z,'#8fe6f2',9,5,3,-9,.17,.5);
 if(f.hp<=0){G_.kills++;G_.koz+=f.d.koz;sfx.die();puff(f.x,y,f.z,'#8fe6f2',b?160:26,b?14:6,b?9:4,-6,b?.4:.24,b?1.8:.9);scene.remove(f.g);f.m.dispose();foes=foes.filter(q=>q!=f);if(b){shake=1.2;stop=.3;sfx.boom();G_.boss=null;$('boss').style.display='none';for(const o of [...foes])hurtFoe(o,9999,0,0)}}}
function hurtMe(d){if(pl.inv>0||pl.dead||state!='play')return;G_.hp-=d;pl.inv=.45;shake=max(shake,.35);$('hurt').style.opacity=.9;sfx.hurt();if(G_.hp<=0){G_.hp=0;pl.dead=3.5;G_.falls++;G_.ohp-=mohp()*.15;say('Düştün. Ocak seni geri çağırıyor',3);puff(pl.x,H(pl.x,pl.z)+1,pl.z,'#ff8a3c',50,5,5,-3,.25,1.2)}}
const hurtO=d=>{G_.ohp-=d;puff(0,3,0,'#ff8a3c',6,3,3,-6,.2,.6);shake=max(shake,.08)};
function blast(){if(pl.qcd>0||pl.dead)return;pl.qcd=7;ring(pl.x,pl.z,7.5,.55,'#ff7a2c');puff(pl.x,H(pl.x,pl.z)+.6,pl.z,'#ff8a3c',90,13,5,-7,.3,.8,2.5);shake=.5;sfx.boom();for(const f of [...foes]){const d=hypot(f.x-pl.x,f.z-pl.z);if(d<7.5+f.d.r)hurtFoe(f,30+dmgP()*1.4,(f.x-pl.x)/(d+.1)*1.8,(f.z-pl.z)/(d+.1)*1.8)}}
function wish(){let x=joy.x,y=-joy.y;if(keys.has('KeyD')||keys.has('ArrowRight'))x++;if(keys.has('KeyA')||keys.has('ArrowLeft'))x--;if(keys.has('KeyW')||keys.has('ArrowUp'))y++;if(keys.has('KeyS')||keys.has('ArrowDown'))y--;const l=hypot(x,y);if(l>1){x/=l;y/=l}return [cos(yaw)*x-sin(yaw)*y,-sin(yaw)*x-cos(yaw)*y,min(l,1)]}
function roll(){if(pl.roll>=0||pl.dead||pl.rcd>0)return;const [x,z,l]=wish();pl.rx=l>.1?x/l:sin(pl.ry);pl.rz=l>.1?z/l:cos(pl.ry);pl.roll=0;pl.at=-1;pl.inv=max(pl.inv,.42);pl.rcd=.75;sfx.roll()}
function strike(){const R_=2.75;let hit=false,fx=sin(pl.ry),fz=cos(pl.ry);const m=pl.combo==2?1.7:1;for(const f of [...foes]){const dx=f.x-pl.x,dz=f.z-pl.z,d=hypot(dx,dz);if(d<R_+f.d.r&&(d<1.3+f.d.r||(dx*fx+dz*fz)/d>.2)){hurtFoe(f,dmgP()*m*rnd(.9,1.1),dx/(d+.1)*m,dz/(d+.1)*m);hit=true}}
 if(hit){sfx.hit();stop=pl.combo==2?.09:.045;shake=max(shake,pl.combo==2?.3:.14);return}
 let b=null,bd=9;for(const o of nodes)if(o.on){const dx=o.x-pl.x,dz=o.z-pl.z,d=hypot(dx,dz)-NT[o.t].r*o.s;if(d<2.1&&d<bd&&(dx*fx+dz*fz)/(hypot(dx,dz)+.01)>.1){b=o;bd=d}}
 if(b){const n=NT[b.t],y=H(b.x,b.z)+1.2;b.hp--;b.shake=.5;G_[b.t]+=n.y;num(b.x,y+1,b.z,'+'+n.y+' '+NM[b.t],n.c);puff(b.x,y,b.z,n.c,10,4,3,-9,.14,.6,1.2);b.t=='odun'?sfx.chop():b.t=='tas'?sfx.stone():(sfx.stone(),sfx.koz());shake=max(shake,.1);if(b.hp<=0){b.on=false;puff(b.x,y+.6,b.z,n.c,22,5,4,-7,.18,.9,1.2)}}}
function push(o,r){for(const c of cols){const dx=o.x-c.x,dz=o.z-c.z,d=hypot(dx,dz),m=c.r+r;if(d<m&&d>.001){o.x=c.x+dx/d*m;o.z=c.z+dz/d*m}}const dx=o.x-LAKE.x,dz=(o.z-LAKE.z)*1.1,d=hypot(dx,dz),m=LAKE.r*.99;if(d<m){o.x=LAKE.x+dx/d*m;o.z=LAKE.z+dz/d*m/1.1}const q=hypot(o.x,o.z);if(q>LIM){o.x*=LIM/q;o.z*=LIM/q}}

/* ---------- Güncelleme ---------- */
function updHero(dt){for(const k of ['inv','qcd','rcd','buf','ct'])pl[k]=max(0,(pl[k]||0)-dt);
 if(pl.dead){pl.dead-=dt;hero.visible=false;if(pl.dead<=0){pl.dead=0;hero.visible=true;pl.x=0;pl.z=5.5;G_.hp=mhp();pl.inv=2;puff(0,1,5.5,'#ff8a3c',50,4,6,-2,.25,1.2)}return}
 let [wx,wz,l]=wish(),run=keys.has('ShiftLeft')||keys.has('ShiftRight')||(joy.id!=null&&l>.95),sp=l*(run?8.4:5.4);
 if(mouse.l&&pl.at<0)pl.buf=.1;
 if(pl.buf>0&&pl.at<0&&pl.roll<0){pl.at=0;pl.hitDone=false;pl.combo=pl.ct>0?(pl.combo+1)%3:0;pl.buf=0;let a=TOUCH||cine?(l>.1?atan2(wx,wz):pl.ry):yaw+PI,b=5;for(const f of foes){const d=hypot(f.x-pl.x,f.z-pl.z)-f.d.r;const fa=atan2(f.x-pl.x,f.z-pl.z);if(d<b&&(TOUCH||abs(angTo(a,fa))<1.3)){b=d;pl.aim=fa}}
  if(b==5){pl.aim=a;let nb=3.2;for(const o of nodes)if(o.on){const d=hypot(o.x-pl.x,o.z-pl.z)-NT[o.t].r;const fa=atan2(o.x-pl.x,o.z-pl.z);if(d<nb&&(TOUCH||abs(angTo(a,fa))<1.2)){nb=d;pl.aim=fa}}}sfx.swing();trail.material.uniforms.d.value=pl.combo==1?-1:1}
 if(pl.roll>=0){pl.roll+=dt/.42;const k=13*(1-pl.roll*.6);pl.vx=pl.rx*k;pl.vz=pl.rz*k;pl.ry=atan2(pl.rx,pl.rz);if(pl.roll>=1)pl.roll=-1}
 else{const k=pl.at>=0?.32:1,a=1-exp(-dt*13);pl.vx=lerp(pl.vx,wx*(l?sp/l:0)*k,a);pl.vz=lerp(pl.vz,wz*(l?sp/l:0)*k,a);if(pl.at>=0)pl.ry+=angTo(pl.ry,pl.aim)*(1-exp(-dt*28));else if(l>.05)pl.ry+=angTo(pl.ry,atan2(wx,wz))*(1-exp(-dt*13))}
 if(pl.at>=0){const du=pl.combo==2?.5:.36;pl.at+=dt/du;if(pl.at<.4){pl.vx+=sin(pl.ry)*dt*26;pl.vz+=cos(pl.ry)*dt*26}if(!pl.hitDone&&pl.at>.36){pl.hitDone=true;strike()}if(pl.at>=1){pl.at=-1;pl.ct=.45}}
 pl.x+=pl.vx*dt;pl.z+=pl.vz*dt;push(pl,.45);for(const o of nodes)if(o.on){const dx=o.x-pl.x,dz=o.z-pl.z,d=hypot(dx,dz),m=NT[o.t].r*o.s*.8+.4;if(d<m&&d>.01){pl.x=o.x-dx/d*m;pl.z=o.z-dz/d*m}}
 if(nearH()&&G_.phase=='day')G_.hp=min(mhp(),G_.hp+dt*9);else if(nearH())G_.hp=min(mhp(),G_.hp+dt*2.5)}
function poseHero(dt){const y=H(pl.x,pl.z),r2=hypot(pl.x,pl.z),v=hypot(pl.vx,pl.vz);hero.position.set(pl.x,y+(r2<3.9?.45:0),pl.z);hero.rotation.y=pl.ry;pl.walk+=v*dt*1.75;const k=clamp(v/5),w=sin(pl.walk),br=sin(time*2.2)*.03;
 lL.rotation.x=w*.75*k;lR.rotation.x=-w*.75*k;hb.position.y=abs(cos(pl.walk))*.07*k;hb.rotation.x=0;torso.rotation.set(.06+k*.13+br*.4,w*.1*k,0);aL.rotation.set(-w*.6*k,0,.13+br);let ax=w*.5*k-.1,az=-.16-br,sx=.5;
 if(pl.at>=0){const p=pl.at,e=ss(.12,.55,p),o=1-ss(.72,1,p);if(pl.combo<2){const s=pl.combo?-1:1;torso.rotation.y=lerp(-1.15,1.05,e)*s*o;ax=lerp(ax,-1.5,o);az=lerp(az,-.25*s,o);sx=lerp(.5,1.35,o)}else{ax=lerp(ax,lerp(-3,-.75,e),o);sx=lerp(.5,lerp(.6,1.4,e),o);torso.rotation.x=lerp(-.25,.5,e)*o}
  trail.visible=true;trail.material.uniforms.p.value=clamp((p-.16)/.62);trail.position.set(pl.x,hero.position.y+1.25,pl.z);trail.rotation.set(0,pl.ry,pl.combo==2?1.35:pl.combo?-.22:.22,'YXZ')}else trail.visible=false;
 aR.rotation.set(ax,0,az);sword.rotation.x=sx;if(pl.roll>=0){hb.rotation.x=pl.roll*2*PI;hb.position.y=-.1+sin(pl.roll*PI)*.35;hb.children.forEach(()=>0);lL.rotation.x=lR.rotation.x=-1.3}
 hero.visible=!pl.dead&&(pl.inv<=0||pl.roll>=0||floor(time*18)%2==0||pl.inv>1.95);const c=cape.geometry.attributes.position;for(let i=0;i<c.count;i++){const q=-capeB[i*3+1];c.setZ(i,-q*(.1+k*.55)-sin(time*6-q*4+capeB[i*3]*2)*.05*q*(1+k*1.6))}c.needsUpdate=true;
 heroL.position.set(pl.x,y+2.2,pl.z);heroL.intensity=.25+.75*skyU.night.value}
function updFoes(dt){for(const f of [...foes]){if(f.hp<=0)continue;const d=f.d,boss=f.t=='zemheri';f.cd-=dt;f.fl=max(0,f.fl-dt*7);f.m.emissive.setRGB(.004+f.fl*.9,.03+f.fl*.9,.055+f.fl);
  const pd=pl.dead?1e9:hypot(pl.x-f.x,pl.z-f.z),hd=hypot(f.x,f.z),onP=pd<(boss?20:f.t=='tipi'?15:9)||(pd<14&&hd<8),tx=onP?pl.x:0,tz=onP?pl.z:0,td=onP?pd:hd,rad=onP?.4:3.3,want=atan2(tx-f.x,tz-f.z);let mv=0;
  if(f.st=='go'){f.ry+=angTo(f.ry,want)*(1-exp(-dt*7));const reach=d.reach+rad+(boss?-.6:0);if(td>reach)mv=1;else if(f.t=='tipi'&&onP&&td<7)mv=-.7;if(boss&&f.cd<=0&&td<22&&td>reach+2){f.st='wind';f.w=0;f.k='fan';f.cd=d.cd}else if(td<=reach+.1&&f.cd<=0){f.st='wind';f.w=0;f.k='hit';f.onP=onP;if(boss){f.k=++f.n%3==0?'fan':'slam';if(f.k=='slam')ring(f.x,f.z,6.4,d.wind,'#5fdcff',false)}}}
  else if(f.st=='wind'){f.w+=dt/d.wind;if(f.w<.6)f.ry+=angTo(f.ry,want)*(1-exp(-dt*6));if(f.w>=1){f.st='rec';f.w=0;f.cd=d.cd*rnd(.8,1.3);
    const fx=sin(f.ry),fz=cos(f.ry);if(f.k=='slam'){ring(f.x,f.z,7,.4,'#9fe9ff');puff(f.x,f.g.position.y+.3,f.z,'#8fe6f2',70,13,5,-10,.3,.8);shake=max(shake,.7);sfx.boom();if(pd<6.6)hurtMe(d.dmg);if(hd<9.5)hurtO(45)}
    else if(f.k=='fan'){sfx.ice();const y=f.g.position.y+3.4;for(let i=-3;i<=3;i++){const a=want+i*.2;shoot(f.x+sin(a)*2,y,f.z+cos(a)*2,sin(a)*td,-2.4,cos(a)*td,15,12,false)}}
    else if(f.t=='tipi'){sfx.ice();const y=f.g.position.y+2;shoot(f.x,y,f.z,tx-f.x,(onP?H(tx,tz)+1:2.4)-y,tz-f.z,13,d.dmg,false)}
    else{f.kx+=fx*5;f.kz+=fz*5;if(pd<d.reach+.95&&(pl.x-f.x)*fx+(pl.z-f.z)*fz>0)hurtMe(d.dmg);else if(!f.onP&&hd<d.reach+4.2){hurtO(d.dmg);sfx.stone()}}}}
  else{f.w+=dt/.35;if(f.w>=1)f.st='go'}
  let vx=sin(f.ry)*d.sp*mv+f.kx,vz=cos(f.ry)*d.sp*mv+f.kz;f.kx*=exp(-dt*8);f.kz*=exp(-dt*8);for(const o of foes)if(o!=f){const dx=f.x-o.x,dz=f.z-o.z,q=hypot(dx,dz)+.01,m=d.r+o.d.r+.15;if(q<m){vx+=dx/q*(m-q)*7;vz+=dz/q*(m-q)*7}}
  const ox=f.x,oz=f.z;f.x+=vx*dt;f.z+=vz*dt;push(f,d.r*.8);if(mv>0&&hypot(f.x-ox,f.z-oz)<d.sp*dt*.35){f.x+=cos(f.ry)*d.sp*dt*.9*(f.ph>4.5?1:-1);f.z-=sin(f.ry)*d.sp*dt*.9*(f.ph>4.5?1:-1)}
  f.ph2=(f.ph2||f.ph)+abs(mv)*d.sp*dt*2.1/d.sc;const s=sin(f.ph2);f.g.position.set(f.x,H(f.x,f.z)+(f.t=='tipi'?.35+sin(time*2+f.ph)*.18:0),f.z);f.g.rotation.y=f.ry;for(const [o,q] of f.legs)o.rotation.x=s*q*.7*abs(mv);
  const W=f.st=='wind'?ss(0,.8,f.w):f.st=='rec'?-1+f.w:0;f.body.rotation.x=.08-W*.35+abs(s*mv)*.05;f.body.rotation.z=s*.06*mv;f.arms.forEach((o,i)=>{o.rotation.x=-.25-s*(i?1:-1)*.5*abs(mv)-(W>0?W*2.4:W*-1.1);o.rotation.z=(i?-1:1)*.15});
  if(boss){$('bhp').style.transform=`scaleX(${max(0,f.hp/f.mh)})`;if(!f.half&&f.hp<f.mh*.5){f.half=1;say('Zemheri kudurdu');sfx.horn();f.d={...d,sp:3.7,cd:.95,wind:.8};for(let i=0;i<5;i++){const a=i*1.257;spawn('kiragi',f.x+sin(a)*4,f.z+cos(a)*4)}}if(random()<.4)puff(f.x+rnd(-2,2),f.g.position.y+rnd(2,8),f.z+rnd(-2,2),'#8fe6f2',1,1,.5,-1,.25,1.4)}}}
function updShots(dt){for(const s of shots){const p=s.m.position;p.x+=s.vx*dt;p.y+=s.vy*dt;p.z+=s.vz*dt;s.l-=dt;if(random()<.5)puff(p.x,p.y,p.z,s.own?'#ff8a3c':'#8fe6f2',1,.4,.3,0,.14,.35);
  if(s.own){for(const f of foes)if(hypot(f.x-p.x,f.z-p.z)<f.d.r+.5&&abs(p.y-f.g.position.y-1)<2.2*f.d.sc){hurtFoe(f,s.dmg,s.vx*.02,s.vz*.02);s.l=0;break}}
  else{if(!pl.dead&&hypot(pl.x-p.x,pl.z-p.z)<.7&&abs(p.y-hero.position.y-1)<1.3){if(pl.roll<0){hurtMe(s.dmg);s.l=0}}else if(hypot(p.x,p.z)<2.6&&p.y<3.4){hurtO(s.dmg);s.l=0}}
  if(p.y<H(p.x,p.z))s.l=0;if(s.l<=0){puff(p.x,p.y,p.z,s.own?'#ff8a3c':'#8fe6f2',7,3,2,-6,.16,.4);scene.remove(s.m)}}shots=shots.filter(s=>s.l>0);
 for(const t of towers){t.cd-=dt;if(t.cd<=0){let b=null,bd=17;for(const f of foes){const d=hypot(f.x-t.x,f.z-t.z);if(d<bd){bd=d;b=f}}if(b){const y=t.g.position.y+3.5;t.cd=1.15;shoot(t.x,y,t.z,b.x-t.x,b.g.position.y+1.1*b.d.sc-y,b.z-t.z,24,15,true);nz(700,.12,.12)}}}}
function updGame(dt){G_.time+=dt;
 if(G_.phase=='day'){G_.t-=dt;tod+=((1-max(0,G_.t)/DAY)*.98-tod)*min(1,dt*1.5);if(G_.t<=0)night()}
 else{tod=min(1.5,tod+dt*.09);G_.qt-=dt;if(G_.q.length&&G_.qt<=0&&foes.length<(TOUCH?9:12)){const t=G_.q.shift();if(t=='zemheri'&&foes.length>2){G_.q.unshift(t);G_.qt=1}else{let a;do a=rnd(0,2*PI);while(cos(a)<-.35);const r=t=='zemheri'?38:rnd(34,46),f=spawn(t,sin(a)*r,cos(a)*r);G_.qt=G_.day==1?rnd(1.6,3.2):rnd(1.1,2.5);if(t=='zemheri'){G_.boss=f;say('Zemheri',3.5);sfx.horn();shake=.8;$('boss').style.display='block'}}}
  if(!G_.q.length&&!foes.length)dawn()}
 updHero(dt);updFoes(dt);updShots(dt);if(G_.ohp<=0){G_.ohp=0;finish(false)}}
const mctx=$('map').getContext('2d');let mapT=0;
function hud(){$('rO').textContent=G_.odun;$('rT').textContent=G_.tas;$('rK').textContent=G_.koz;$('hp').style.transform=`scaleX(${G_.hp/mhp()})`;$('ohp').style.transform=`scaleX(${max(0,G_.ohp/mohp())})`;const n=G_.phase=='night',left=G_.q.length+foes.length;
 $('phase').textContent=n?`${G_.day}. gece, kalan ${left}`:`${G_.day}. gün, geceye ${Math.ceil(max(0,G_.t))} sn`;$('time').style.transform=`scaleX(${n?clamp(left/G_.tot):clamp(G_.t/DAY)})`;$('time').style.background=n?'#8fe6f2':'#ff8a3c';$('cd').textContent=pl.qcd>0?`Köz patlaması ${Math.ceil(pl.qcd)} sn`:'Köz patlaması hazır (Q)';$('tQ').style.opacity=pl.qcd>0?.4:1;$('tE').style.display=nearH()?'':'none';
 $('hint').textContent=nearH()&&!pl.dead?(TOUCH?'':'E: ocak başına otur, güçlen'):G_.day==1&&!n&&G_.time<30?'Ağaca, taşa ve parlayan köze vurarak malzeme topla':'';
 const c=mctx,k=112/42;c.clearRect(0,0,224,224);c.fillStyle='#2a1330aa';c.beginPath();c.arc(112,112,111,0,7);c.fill();c.save();c.clip();const dot=(x,z,r,f,edge)=>{let dx=x-pl.x,dz=z-pl.z,X=cos(yaw)*dx-sin(yaw)*dz,Y=sin(yaw)*dx+cos(yaw)*dz,l=hypot(X,Y);if(l>38){if(!edge)return;X*=38/l;Y*=38/l}c.fillStyle=f;c.beginPath();c.arc(112+X*k,112+Y*k,r,0,7);c.fill()};
 for(const o of nodes)if(o.on)dot(o.x,o.z,o.t=='koz'?5:3,o.t=='koz'?'#ff7a2c':o.t=='odun'?'#8fae6a':'#c9bcc4');dot(0,0,10,'#ffb45c',1);for(const f of foes)dot(f.x,f.z,f.t=='zemheri'?11:6,'#7fe9ff',1);c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(112,102);c.lineTo(119,120);c.lineTo(105,120);c.fill()}
let camK=7;const cp=V(0,0,0),ct=V(0,2,0);
function updCam(dt){let fov=innerWidth<innerHeight?68:56;if(state=='title'){const a=sin(time*.07)*.22,p=innerWidth<innerHeight;cam.position.set(sin(a)*23+(p?0:-3),6.4+sin(time*.11)*.4,cos(a)*23);cam.lookAt(p?0:-4.5,p?1.2:2.2,-12);cam.fov=p?66:50}
 else{const y=H(pl.x,pl.z)+1.5;cp.x=lerp(cp.x,pl.x,1-exp(-dt*14));cp.y=lerp(cp.y,y,1-exp(-dt*9));cp.z=lerp(cp.z,pl.z,1-exp(-dt*14));let ya=yaw,pi_=pit,D=camD*(G_.boss?1.3:1);if(cine){yaw+=dt*.16;ya=yaw;pi_=.12+sin(time*.2)*.08;D=8.5}
  const free=q=>{const X=cp.x+sin(ya)*cos(pi_)*q,Z=cp.z+cos(ya)*cos(pi_)*q;return !cols.some(c=>c.r>1&&hypot(c.x-X,c.z-Z)<c.r+.5&&cp.y+sin(pi_)*q<H(c.x,c.z)+c.r*4)};let q=3.4;while(q<D&&free(q+.4))q+=.4;D=camK=lerp(camK,min(D,q),1-exp(-dt*(q<camK?22:4)));
  const x=cp.x+sin(ya)*cos(pi_)*D,z=cp.z+cos(ya)*cos(pi_)*D;let Y=cp.y+.7+sin(pi_)*D;Y=max(Y,H(x,z)+.5,WY+.6);const s=shake*shake*.55;cam.position.set(x+rnd(-s,s),Y+rnd(-s,s),z+rnd(-s,s));cam.lookAt(cp.x,cp.y+.55,cp.z);cam.fov=fov+clamp(hypot(pl.vx,pl.vz)/8)*4}
 cam.updateProjectionMatrix()}
function updFx(dt){for(let i=0;i<PN;i++){const o=pv[i];if(o.l<=0){ps[i]=0;continue}o.l-=dt;o.y+=o.g*dt;pp[i*3]+=o.x*dt;pp[i*3+1]+=o.y*dt;pp[i*3+2]+=o.z*dt;ps[i]=o.s*clamp(o.l/o.m*1.6)}for(const k of ['position','c','s'])pg.attributes[k].needsUpdate=true;
 for(const m of rings)if(m.visible){const u=m.userData;u.t+=dt/u.life;if(u.t>=1)m.visible=false;if(u.grow)m.scale.setScalar(max(.1,u.r*(1-(1-u.t)**3)));m.material.opacity=u.grow?1-u.t:.5+.5*u.t;m.children[0].material.opacity=u.grow?.12*(1-u.t):.32*u.t}
 for(const o of nodes){let g=o.on?1:0;if(g&&o.t=='odun'&&state=='play'){const ax=cam.position.x-pl.x,az=cam.position.z-pl.z,L=ax*ax+az*az+.01,u=((o.x-pl.x)*ax+(o.z-pl.z)*az)/L;if(u>.12&&u<1.5&&hypot(o.x-pl.x-ax*u,o.z-pl.z-az*u)<1.5*o.s)g=.22}if(o.shake>0||abs(o.vis-g)>.002){o.shake=max(0,o.shake-dt*1.3);o.vis=abs(o.vis-g)<.01?g:lerp(o.vis,g,1-exp(-dt*7));drawNode(o)}}
 for(let i=nums.length-1;i>=0;i--){const n=nums[i];n.l-=dt;n.p.y+=dt*1.5;const v=n.p.clone().project(cam);n.e.style.transform=`translate(${(v.x*.5+.5)*innerWidth}px,${(-v.y*.5+.5)*innerHeight}px)`;n.e.style.opacity=v.z>1?0:clamp(n.l*2.5);if(n.l<=0){n.e.remove();nums.splice(i,1)}}
 const o=clamp(G_.ohp/mohp()),fk=.45+.55*o;if(random()<.35*fk*60*dt)puff(rnd(-1,1),3,rnd(-1,1),'#ff8a3c',1,.9,3.4,.5,.12,2.4,2.4);fire.forEach(f=>{f.scale.setScalar(fk);f.material.uniforms.k.value=lerp(.75,.95,skyU.night.value)});fireL.intensity=(.7+1.7*skyU.night.value)*fk*(1+.12*sin(time*11)+.08*sin(time*17.3));
 for(const f of flames){f.parent?.getWorldPosition(vv);const pr=f.parent?.parent;if(pr)f.rotation.y=atan2(cam.position.x-vv.x,cam.position.z-vv.z)}
 for(const f of hearth.userData.fl){const p=f.geometry.attributes.position,b=f.userData.b;for(let i=0;i<p.count;i++){const q=-b[i*3+1];p.setZ(i,sin(time*2.4-q*1.6+b[i*3])*.13*q)}p.needsUpdate=true}
 $('hurt').style.opacity=max(0,$('hurt').style.opacity-dt*2.2);shake=max(0,shake-dt*1.7);if(msgT>0&&(msgT-=dt)<=0)$('msg').style.opacity=0;
 U.uFrost.value+=(clamp(state=='title'?.2:frostT+(G_.phase=='night'?.25*skyU.night.value:0),0,1)-U.uFrost.value)*min(1,dt*.6);snowU.ct.value.copy(cam.position);snowU.a.value=lerp(.22,.85,max(skyU.night.value,U.uFrost.value*.8));}
const vv=V(0,0,0);

/* ---------- Kare döngüsü ---------- */
let comp,bloom,pr=min(devicePixelRatio||1,TOUCH?1.3:1.5);
{const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});comp=new T.EffectComposer(ren,rt);comp.addPass(new T.RenderPass(scene,cam));bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.55,.6,.95);comp.addPass(bloom);
 comp.addPass(new T.ShaderPass({uniforms:{tDiffuse:{value:null}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;void main(){vec3 c=texture2D(tDiffuse,u).rgb*.7;c=max(c,0.);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=clamp(c,0.,1.);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.12);c+=vec3(.012,.0,.022)*(1.-l);c=pow(c,vec3(1./2.2));vec2 q=u-.5;c*=1.-dot(q,q)*.5;c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)-.5)/200.;gl_FragColor=vec4(c,1.);}`}))}
function size(){ren.setPixelRatio(pr);ren.setSize(innerWidth,innerHeight,false);comp.setPixelRatio(pr);comp.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();ptU.sc.value=innerHeight*pr*1.1}addEventListener('resize',size);size();
function step(dt){time+=dt;U.uTime.value=time;if(state=='title')tod=.84;if(state=='play'){if(stop>0)stop-=dt;else updGame(dt);music(dt)}
 setSky(tod);const px=state=='title'?0:pl.x,pz=state=='title'?0:pl.z;sun.target.position.set(px,H(px,pz),pz);sun.position.copy(sun.target.position).addScaledVector(lightDir,100);poseHero(state=='play'?dt:0);if(state!='pause'&&state!='shop'){updCam(dt);updFx(dt)}
 sky.position.copy(cam.position);const w=water.material.uniforms;w.time.value=time*.45;w.sunDirection.value.copy(skyU.night.value>.5?skyU.moon.value:skyU.sun.value);w.sunColor.value.copy(skyU.sunC.value).multiplyScalar(lerp(1,.35,skyU.night.value))}
let last=0,slow=0,low=0,ht=0;function loop(t){requestAnimationFrame(loop);const raw=(t-last)/1000;last=t;const dt=min(.05,raw||.016);step(dt);if(state!='title'&&(ht+=dt)>.08){ht=0;hud()}comp.render();
 if(raw<.5){slow=lerp(slow,raw,.03);if(slow>.03&&time>4&&low<5){slow=.016;if(pr>.75){pr=max(.75,pr*.85);size()}else if(++low==1)grassI.count=floor(grassI.count/3);else if(low==2){sun.castShadow=false;low=5}}}}
{const s=load();if(s&&s.day>1){$('cont').style.display='';$('cont').textContent=`${s.day}. günden devam et`}}
$('start').disabled=false;$('start').textContent='Ocağı yak';requestAnimationFrame(loop);
window.KOZ={step,pl,get g(){return G_},get foes(){return foes},get state(){return state},nodes,act,keys,mouse,buy,ren,setYaw:v=>yaw=v,setTod:v=>tod=v,show,hud,spawn,render:()=>comp.render()};
}
