/* Original live 3D objects and rig over a separately authored, static painted background. */
(()=>{'use strict';
const M=window.Kazi6Motor,PI=Math.PI,T=2*PI;const world=(p)=>[(p.x-420)/52,(320-p.y)/52,(p.z||0)/52+.75];
const col=(h)=>typeof h==='string'?[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255]:h;
const mul=(a,b)=>[a[0]*b,a[1]*b,a[2]*b],mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const d=Math.hypot(...a)||1;return a.map(v=>v/d)};
function rotate(p,x=0,y=0,z=0){let [a,b,c]=p;let co=Math.cos(x),si=Math.sin(x);[b,c]=[b*co-c*si,b*si+c*co];co=Math.cos(y);si=Math.sin(y);[a,c]=[a*co+c*si,-a*si+c*co];co=Math.cos(z);si=Math.sin(z);return [a*co-b*si,a*si+b*co,c]}
function transform(p,t){return rotate([p[0]*t.s[0],p[1]*t.s[1],p[2]*t.s[2]],...t.r).map((x,i)=>x+t.p[i])}
const tx=(p=[0,0,0],s=[1,1,1],r=[0,0,0])=>({p,s,r});
class Mesh{
 constructor(){this.a=[]}
 tri(a,b,c,color,ns){const n=norm(cross(sub(b,a),sub(c,a)));[a,b,c].forEach((p,i)=>this.a.push(...p,...(ns?ns[i]:n),...color))}
 quad(a,b,c,d,color){this.tri(a,b,c,color);this.tri(a,c,d,color)}
 box(x,y,z,w,h,d,color,rot=[0,0,0]){const c=col(color),p=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(v=>transform(v,tx([x,y,z],[w/2,h/2,d/2],rot)));for(const [i,j,k,l,f] of [[0,3,2,1,.83],[4,5,6,7,1],[0,4,7,3,.92],[1,2,6,5,.93],[3,7,6,2,1.07],[0,1,5,4,.67]])this.quad(p[i],p[j],p[k],p[l],mul(c,f));return this}
 lathe(x,y,z,profile,color,n=20,rot=[0,0,0],scale=[1,1,1]){const c=col(color),t=tx([x,y,z],scale,rot);for(let j=0;j<profile.length-1;j++){let [r1,h1]=profile[j],[r2,h2]=profile[j+1];for(let i=0;i<n;i++){let a=i*T/n,b=(i+1)*T/n;const pt=(r,h,t0)=>transform([r*Math.cos(t0),h,r*Math.sin(t0)],t);let shade=1+.055*Math.sin(i*3+j);this.quad(pt(r1,h1,a),pt(r2,h2,a),pt(r2,h2,b),pt(r1,h1,b),mul(c,shade))}}return this}
 cylinder(x,y,z,r,h,c,n=20,rot=[0,0,0],scale=[1,1,1]){return this.lathe(x,y,z,[[0,-h/2],[r,-h/2],[r,h/2],[0,h/2]],c,n,rot,scale)}
 sphere(x,y,z,r,c,scale=[1,1,1],rot=[0,0,0],n=18){const p=[];for(let i=0;i<=10;i++){const a=-PI/2+i*PI/10;p.push([r*Math.cos(a),r*Math.sin(a)])}return this.lathe(x,y,z,p,c,n,rot,scale)}
 torus(x,y,z,r,t,c,rot=[0,0,0],n=24){const co=col(c),tr=tx([x,y,z],[1,1,1],rot);const point=(i,j)=>{const a=i*T/n,b=j*T/8;return transform([(r+t*Math.cos(b))*Math.cos(a),t*Math.sin(b),(r+t*Math.cos(b))*Math.sin(a)],tr)};for(let i=0;i<n;i++)for(let j=0;j<8;j++)this.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),co);return this}
 beam(a,b,w,color,depth=w){let d=sub(b,a),p=a.map((v,i)=>(v+b[i])*.5),l=Math.hypot(...d),u=norm(d),ax=Math.asin(u[2]),az=Math.atan2(-u[0],u[1]);return this.box(...p,w,l,depth,color,[ax,0,az])}
 rock(x,y,z,r,seed=1,color='#777a73'){const rand=M.rng(String(seed)),c=col(color),p=[];for(let j=0;j<3;j++){let yy=[-.65,.04,.63][j];for(let i=0;i<7;i++){let a=i*T/7+(j%2)*.21,s=r*(.64+rand()*.33)*(j===1?1:.72);p.push([x+Math.cos(a)*s,y+yy*r+(rand()-.5)*r*.2,z+Math.sin(a)*s])}}for(let j=0;j<2;j++)for(let i=0;i<7;i++){let a=j*7+i,b=j*7+(i+1)%7,k=a+7,l=b+7;this.tri(p[a],p[k],p[b],mul(c,.76+rand()*.35));this.tri(p[b],p[k],p[l],mul(c,.81+rand()*.38))}for(let i=1;i<6;i++){this.tri(p[0],p[i+1],p[i],c);this.tri(p[14],p[14+i],p[15+i],mul(c,1.12))}return this}
}
const cream='#e3d5a9',metal='#4b635f',gold='#d8a350',bronze='#b27645',dark='#253833',ink='#183534',blue='#337ba2',red='#b84b35';
function artifact(o){const m=new Mesh(),k=o.kind,c=o.id?.includes('yesil')?'#559d79':o.id?.includes('gumus')?'#bac5bf':o.id?.includes('roma')?'#b4a581':bronze;
 if(k==='rock')return m.rock(0,0,0,1.12,o.uid,'#777a73');
 switch(k){
 case'marble':m.sphere(0,0,0,.96,'#4089a1');m.torus(0,0,0,.95,.045,'#f1bf67',[.9,.4,.9]);m.torus(0,0,0,.94,.05,red,[.6,0,-.65]);break;
 case'cassette':m.box(0,0,0,1.85,.35,1.12,'#2c3c3a');m.box(0,.19,0,1.55,.055,.87,'#e6a358');m.box(0,.24,-.08,1.13,.045,.43,'#364648');for(let x of [-.39,.39]){m.cylinder(x,.27,-.08,.25,.06,cream,18);m.cylinder(x,.31,-.08,.11,.026,dark,12)}m.box(0,.24,.39,1.2,.04,.18,cream);break;
 case'cap':m.cylinder(0,0,0,.85,.38,o.id==='dugme'?'#599b80':'#ca5340',24);m.cylinder(0,.205,0,.68,.045,cream,24);for(let i=0;i<24;i++){const a=i*T/24;m.box(.86*Math.cos(a),-.01,.86*Math.sin(a),.14,.36,.13,red,[0,-a,0])}if(o.id==='dugme')for(let i of [-1,1])for(let j of [-1,1])m.cylinder(i*.21,.242,j*.21,.10,.04,dark,10);break;
 case'paper':m.box(0,0,0,1.87,.10,1.17,'#dbc293',[0,.12,0]);m.box(0,.06,.23,1.52,.016,.10,red,[0,.12,0]);for(let i=0;i<5;i++)m.box(-.55+i*.26,.065,-.22,.12,.015,.24,bronze,[0,.12,0]);break;
 case'key':m.torus(-.52,0,0,.45,.13,gold);m.box(.37,0,0,1.12,.16,.19,gold);m.box(.79,0,.23,.20,.16,.42,gold);m.box(.51,0,.13,.18,.16,.29,gold);break;
 case'watch':m.box(0,0,0,.57,.12,1.85,'#66422e');m.cylinder(0,.24,0,.57,.28,gold);m.cylinder(0,.40,0,.46,.04,cream);m.box(0,.43,-.13,.046,.025,.26,ink);m.box(.16,.44,0,.32,.026,.05,ink);break;
 case'car':m.box(0,-.02,0,1.9,.50,.98,red);m.box(-.1,.42,0,1.03,.42,.86,'#ba6040');m.box(-.1,.45,.447,.77,.26,.034,'#699b9e');m.box(-.1,.45,-.447,.77,.26,.034,'#699b9e');for(const x of [-.61,.61])for(const z of [-.59,.59]){m.cylinder(x,-.28,z,.32,.21,dark,14,[PI/2,0,0]);m.cylinder(x,-.28,z*1.18,.16,.04,cream,12,[PI/2,0,0])}m.box(.95,-.04,0,.07,.18,.8,cream);break;
 case'ring':m.torus(0,0,0,.68,.23,c,[.18,0,.18]);m.sphere(.0,.15,-.68,.24,'#d7a150',[1,.65,1]);break;
 case'top':m.lathe(0,0,0,[[0,-.95],[.18,-.57],[.73,-.18],[.78,.13],[.49,.49],[.21,.62],[0,.76]],'#aa6945');m.torus(0,.02,0,.77,.08,'#3b7c78');m.torus(0,.22,0,.66,.06,cream);m.cylinder(0,.72,0,.13,.36,cream);break;
 case'radio':m.box(0,0,0,1.75,1.15,.67,'#865539');m.box(0,.02,.35,1.52,.91,.05,cream);m.cylinder(-.36,.04,.4,.37,.035,dark,24,[PI/2,0,0]);for(let i=0;i<6;i++)m.box(-.36,.04+(i-2.5)*.10,.426,.52,.026,.025,metal);for(let y of [-.25,.30])m.cylinder(.49,y,.45,.14,.11,bronze,16,[PI/2,0,0]);m.box(.74,.75,0,.05,.60,.05,cream,[0,0,-.2]);break;
 case'glass':m.lathe(0,0,0,[[0,-.83],[.47,-.83],[.51,-.66],[.36,-.12],[.36,.17],[.66,.73],[.65,.8],[.49,.8],[.51,.7],[.26,.17],[.26,-.12],[.34,-.65],[0,-.70]],'#75aba1');m.torus(0,.80,0,.57,.057,'#c7d9c1');m.lathe(0,0,0,[[0,-.68],[.30,-.68],[.35,-.06],[.50,.39],[0,.39]],'#b46c35');break;
 case'bottle':m.lathe(0,0,0,[[0,-.96],[.46,-.96],[.56,-.78],[.54,.37],[.24,.63],[.23,.92],[.28,.97],[.28,1.02],[.1,1.02],[.1,.91],[0,.91]],o.id?.includes('roma')?'#78a99a':'#528477');m.cylinder(0,-.19,0,.568,.43,'#d9cba0',24);m.torus(0,.98,0,.26,.06,'#a4bca4');break;
 case'cup':m.lathe(0,0,0,[[0,-.63],[.42,-.63],[.61,-.38],[.7,.50],[.67,.6],[.56,.6],[.57,.46],[.49,-.33],[.33,-.48],[0,-.48]],cream);m.torus(.7,.12,0,.39,.13,cream,[PI/2,0,0]);m.torus(0,.57,0,.66,.055,blue);m.torus(0,-.13,0,.66,.045,blue);break;
 case'pen':m.cylinder(0,0,0,.18,1.56,'#2e5d61',18,[0,0,PI/2]);m.lathe(-.88,0,0,[[0,-.18],[.17,.17],[0,.17]],gold,14,[0,0,-PI/2]);m.box(.39,.17,0,.53,.06,.08,gold);break;
 case'pot':case'amphora':m.lathe(0,0,0,[[0,-.88],[.42,-.88],[.70,-.61],[.81,-.05],[.70,.46],[.39,.64],[.34,.82],[.49,.87],[.49,.98],[.32,.98],[.29,.8],[.35,.59],[.65,.41],[.71,-.05],[.61,-.53],[.30,-.79],[0,-.79]],o.id?.includes('iznik')?cream:'#bd8254');for(const y of [-.42,.14,.46])m.torus(0,y,0,y===.46?.69:y===-.42?.73:.78,.041,o.id?.includes('iznik')?blue:'#dfac6d');if(k==='amphora'){for(const x of [-.70,.70])m.torus(x,.35,0,.37,.12,'#b98b61',[PI/2,0,0])}else if(o.id==='kumbara'){m.sphere(0,.80,0,.5,cream,[1,.29,1]);m.box(0,.96,0,.52,.06,.11,dark)}break;
 case'dish':m.lathe(0,0,0,[[0,-.29],[.43,-.29],[.67,-.15],[.97,.11],[.99,.24],[.87,.26],[.77,.15],[.52,-.04],[0,-.07]],cream,28);m.torus(0,.22,0,.9,.049,blue);m.torus(0,.04,0,.62,.042,'#367d79');for(let i=0;i<8;i++){let a=i*T/8+(o.id?.length||0)*.3;m.sphere(.44*Math.cos(a),.03,.44*Math.sin(a),.17,i%2?blue:'#328a81',[.45,.19,1],[0,-a,0],12)}m.cylinder(0,-.025,0,.20,.045,blue,12);break;
 case'tile':m.box(0,0,0,1.60,.26,1.6,cream);m.box(0,.147,0,1.42,.05,1.42,'#245c86');m.box(0,.19,0,.88,.04,.88,cream,[0,PI/4,0]);m.box(0,.22,0,.56,.035,.56,'#478d82',[0,PI/4,0]);for(const x of [-.49,.49])for(const z of [-.49,.49])m.cylinder(x,.203,z,.13,.047,cream,8);m.cylinder(0,.25,0,.19,.045,red,8);break;
 case'coin':m.cylinder(0,0,0,.85,.20,c,28);m.torus(0,.12,0,.72,.054,gold);m.sphere(-.07,.139,0,.42,c,[.8,.15,1],[],14);for(let i=0;i<12;i++){let a=i*T/12;m.cylinder(.63*Math.cos(a),.14,.63*Math.sin(a),.044,.045,gold,8)}break;
 case'lamp':m.sphere(-.15,-.02,0,.73,'#b87b50',[1.05,.5,.78]);m.sphere(.63,.02,0,.37,'#b87b50',[1.05,.31,.55]);m.torus(-.18,.36,0,.25,.10,'#dfaa6d');m.cylinder(-.18,.33,0,.21,.035,dark,16);m.cylinder(.68,.15,0,.11,.03,dark,14);m.torus(-.84,.03,0,.25,.10,bronze,[PI/2,0,0]);break;
 case'seal':m.cylinder(0,-.42,0,.64,.35,c,12);m.cylinder(0,.06,0,.32,.63,c,10);m.sphere(0,.44,0,.47,c,[1,.55,1]);m.torus(0,-.19,0,.59,.05,gold);break;
 case'stag':m.sphere(-.13,-.05,0,.68,'#a4b3aa',[1.1,.65,.70]);m.sphere(.48,.55,0,.37,'#c3c8b6',[.8,1.15,.8]);m.sphere(.77,.43,0,.22,'#a1aaa1',[1.1,.65,1]);for(let z of [-.26,.26]){m.beam([.43,.75,z],[.32,1.06,z*1.5],.10,cream);m.beam([.32,.94,z*1.4],[.08,1.08,z*1.8],.08,cream)}m.torus(-.42,.40,0,.29,.08,cream);break;
 case'cache':m.box(0,-.07,0,1.58,1.07,1.04,'#926044');m.box(0,.52,0,1.66,.25,1.12,'#bf8850');for(const x of [-.49,.49]){m.box(x,-.05,.55,.15,1.04,.07,'#d9b15c');m.box(x,.62,0,.15,.12,1.13,'#d9b15c')}m.box(0,.23,.58,.26,.28,.13,'#e8c67b');m.cylinder(0,.24,.66,.055,.05,'#37332c',10,[PI/2,0,0]);break;
 case'gold':m.rock(0,0,0,1.14,o.uid+71,'#e4aa24');m.rock(-.36,.16,.36,.51,o.uid+73,'#ffcf53');m.rock(.40,-.2,.35,.42,o.uid+74,'#c78c1e');break;
 case'gem':{const c=col('#46cbef'),p=[];for(let i=0;i<6;i++){let a=i*T/6;p.push([Math.cos(a)*.7,.12,Math.sin(a)*.66]);}for(let i=0;i<6;i++){m.tri([0,1.0,0],p[i],p[(i+1)%6],mul(c,.72+i*.07));m.tri([0,-.95,0],p[(i+1)%6],p[i],mul(c,.58+i*.09))}break}
 case'pipe':m.cylinder(0,0,0,.36,1.6,'#567d83',12,[0,0,PI/2]);m.torus(-.65,0,0,.36,.10,'#a6c5bc',[0,0,PI/2],14);m.torus(.65,0,0,.36,.10,'#a6c5bc',[0,0,PI/2],14);m.cylinder(.06,.26,0,.11,.65,'#e3a75e',12);m.box(.06,.63,0,.7,.14,.15,'#c65a41');break;
 case'ingot':m.box(0,0,0,1.55,.54,.93,'#b5bdb3',[0,.14,0]);m.box(0,.29,0,1.20,.08,.71,'#d4d7c4',[0,.14,0]);for(let i=0;i<4;i++)m.box(-.44+i*.28,.345,0,.08,.025,.35,metal);break;
 default:m.sphere(0,0,0,.8,gold)
 }return m;
}
function environment(pit=0){const m=new Mesh();
 // The landscape is a static original artwork; the winch stays modelled and animated in 3D.
 for(const x of [-1.0,1.0]){m.box(x,3.78,.55,.17,.90,.42,'#65432c');m.beam([x,3.33,.7],[0,4.10,.7],.14,'#977044')}
 m.box(0,4.05,.70,2.3,.19,.60,'#c28d4e');m.cylinder(0,3.76,.70,.37,.86,'#876342',18,[0,0,PI/2]);m.torus(0,3.76,1.17,.31,.075,'#e7b875',[PI/2,0,0],16);
 return m}
function matModel(p,s=[1,1,1],r=[0,0,0]){const a=rotate([s[0],0,0],...r),b=rotate([0,s[1],0],...r),c=rotate([0,0,s[2]],...r);return new Float32Array([...a,0,...b,0,...c,0,...p,1])}
function mult(a,b){const o=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k];return o}
function camera(ang,aspect){const center=[0,0,.60],pitch=.025,eye=[Math.sin(.035)*24,24*Math.sin(pitch),24*Math.cos(.035)+.60],back=norm(sub(eye,center)),right=norm(cross([0,1,0],back)),up=cross(back,right),view=new Float32Array([right[0],up[0],back[0],0,right[1],up[1],back[1],0,right[2],up[2],back[2],0,-dot(right,eye),-dot(up,eye),-dot(back,eye),1]);const vertical=Math.max(6.32,8.75/aspect),horizontal=vertical*aspect;const proj=new Float32Array([1/horizontal,0,0,0,0,1/vertical,0,0,0,0,-2/80,0,0,0,-1,1]);return {vp:mult(proj,view),eye,center,right,up,back,horizontal,vertical}}
function software(canvas){
 const c=canvas.getContext('2d',{alpha:true});if(!c)throw Error('Yazılım 3D çizimi kullanılamıyor');
 let img,z,baseColor,baseDepth,cam,w=0,h=0,baseKey='';
 const l=norm([-.5,.9,.7]);
 function allocate(){w=canvas.width;h=canvas.height;img=c.createImageData(w,h);z=new Float32Array(w*h);baseColor=new Uint8ClampedArray(w*h*4);baseDepth=new Float32Array(w*h);baseKey=''}
 function begin(C){cam=C;if(w!==canvas.width||h!==canvas.height||!img)allocate();const key=[w,h,...C.eye].map(x=>Number(x.toFixed(4))).join(',');if(key!==baseKey){baseKey=key;z.fill(-1e10);const d=img.data;for(let i=0;i<d.length;i+=4){d[i]=0;d[i+1]=0;d[i+2]=0;d[i+3]=0}return true}img.data.set(baseColor);z.set(baseDepth);return false}
 function cache(){baseColor.set(img.data);baseDepth.set(z)}
 function raster(mesh,model,alpha=1,glow=0){
  const data=mesh.a,d=img.data,rx=cam.right,up=cam.up,back=cam.back,hx=w/(2*cam.horizontal),hy=h/(2*cam.vertical);
  // World units -> orthographic projected coordinates, including depth for each triangle.
  const a0=model[0],a1=model[1],a2=model[2],b0=model[4],b1=model[5],b2=model[6],c0=model[8],c1=model[9],c2=model[10],dx=model[12]-cam.center[0],dy=model[13]-cam.center[1],dz=model[14]-cam.center[2];
  const xx=[(rx[0]*a0+rx[1]*a1+rx[2]*a2)*hx,(rx[0]*b0+rx[1]*b1+rx[2]*b2)*hx,(rx[0]*c0+rx[1]*c1+rx[2]*c2)*hx,(rx[0]*dx+rx[1]*dy+rx[2]*dz)*hx+w*.5],
  yy=[-(up[0]*a0+up[1]*a1+up[2]*a2)*hy,-(up[0]*b0+up[1]*b1+up[2]*b2)*hy,-(up[0]*c0+up[1]*c1+up[2]*c2)*hy,h*.5-(up[0]*dx+up[1]*dy+up[2]*dz)*hy],
  zz=[back[0]*a0+back[1]*a1+back[2]*a2,back[0]*b0+back[1]*b1+back[2]*b2,back[0]*c0+back[1]*c1+back[2]*c2,back[0]*dx+back[1]*dy+back[2]*dz];
  let X0,Y0,Z0,X1,Y1,Z1,X2,Y2,Z2;
  for(let i=0;i<data.length;i+=27){
   X0=xx[0]*data[i]+xx[1]*data[i+1]+xx[2]*data[i+2]+xx[3];Y0=yy[0]*data[i]+yy[1]*data[i+1]+yy[2]*data[i+2]+yy[3];Z0=zz[0]*data[i]+zz[1]*data[i+1]+zz[2]*data[i+2]+zz[3];
   X1=xx[0]*data[i+9]+xx[1]*data[i+10]+xx[2]*data[i+11]+xx[3];Y1=yy[0]*data[i+9]+yy[1]*data[i+10]+yy[2]*data[i+11]+yy[3];Z1=zz[0]*data[i+9]+zz[1]*data[i+10]+zz[2]*data[i+11]+zz[3];
   X2=xx[0]*data[i+18]+xx[1]*data[i+19]+xx[2]*data[i+20]+xx[3];Y2=yy[0]*data[i+18]+yy[1]*data[i+19]+yy[2]*data[i+20]+yy[3];Z2=zz[0]*data[i+18]+zz[1]*data[i+19]+zz[2]*data[i+20]+zz[3];
   const minX=Math.max(0,Math.ceil(Math.min(X0,X1,X2)-.5)),maxX=Math.min(w-1,Math.floor(Math.max(X0,X1,X2)-.5)),minY=Math.max(0,Math.ceil(Math.min(Y0,Y1,Y2)-.5)),maxY=Math.min(h-1,Math.floor(Math.max(Y0,Y1,Y2)-.5));
   if(minX>maxX||minY>maxY)continue;
   const e1x=X1-X0,e1y=Y1-Y0,e2x=X2-X0,e2y=Y2-Y0,area=e1x*e2y-e1y*e2x;if(Math.abs(area)<.03)continue;
   const inv=1/area,du=e2y*inv,dv=-e1y*inv,duy=-e2x*inv,dvy=e1x*inv,dz1=Z1-Z0,dz2=Z2-Z0;
   const nx=a0*data[i+3]+b0*data[i+4]+c0*data[i+5],ny=a1*data[i+3]+b1*data[i+4]+c1*data[i+5],nz=a2*data[i+3]+b2*data[i+4]+c2*data[i+5],nl=Math.hypot(nx,ny,nz)||1,lit=.73+.16*ny/nl+Math.max(0,(nx*l[0]+ny*l[1]+nz*l[2])/nl )*.52,
    light=lit*(1-glow)+1.16*glow,rr=Math.min(255,Math.round(data[i+6]*light*255)),gg=Math.min(255,Math.round(data[i+7]*light*255)),bb=Math.min(255,Math.round(data[i+8]*light*255));
   let u0=((minX+.5-X0)*e2y-(minY+.5-Y0)*e2x)*inv,v0=(-(minX+.5-X0)*e1y+(minY+.5-Y0)*e1x)*inv;
   for(let y=minY;y<=maxY;y++){let u=u0,vv=v0,k=y*w+minX;for(let x=minX;x<=maxX;x++,k++,u+=du,vv+=dv){if(u<-.0001||vv<-.0001||u+vv>1.0001)continue;const depth=Z0+u*dz1+vv*dz2;if(depth<z[k]-.00004)continue;const j=k*4;if(alpha===1){z[k]=depth;d[j]=rr;d[j+1]=gg;d[j+2]=bb;d[j+3]=255}else{const old=d[j+3]/255,ao=alpha+old*(1-alpha);d[j]=(rr*alpha+d[j]*old*(1-alpha))/ao;d[j+1]=(gg*alpha+d[j+1]*old*(1-alpha))/ao;d[j+2]=(bb*alpha+d[j+2]*old*(1-alpha))/ao;d[j+3]=ao*255}}u0+=duy;v0+=dvy}
  }
 }
 return {begin,cache,raster,invalidate:()=>{baseKey=''},finish:()=>c.putImageData(img,0,0)}
}
function create(canvas){
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,depth:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
 const sw=gl?null:software(canvas);let program,loc,u;
 if(gl){
 const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,`
 attribute vec3 aP,aN,aC;uniform mat4 uVP,uModel;varying vec3 vN,vP,vC;
 void main(){vec4 p=uModel*vec4(aP,1.);vP=p.xyz;vN=normalize(mat3(uModel)*aN);vC=aC;gl_Position=uVP*p;}`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
 precision mediump float;varying vec3 vN,vP,vC;uniform vec3 uEye;uniform float uAlpha,uGlow;
 void main(){vec3 n=normalize(vN);vec3 l=normalize(vec3(-.5,.9,.7));float key=max(0.,dot(n,l));float hemi=.73+.16*n.y;
 float spec=pow(max(0.,dot(reflect(-l,n),normalize(uEye-vP))),23.)*.18;
 float noise=(fract(sin(dot(floor(vP*58.),vec3(12.9898,78.233,39.425)))*43758.5453)-.5)*.065;
 vec3 c=vC*(hemi+key*.52+noise)+vec3(.26,.18,.08)*spec; c=mix(c,vC*1.16,uGlow);
 gl_FragColor=vec4(clamp(c,0.,1.),uAlpha);}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.clearColor(0,0,0,0);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 loc=Object.fromEntries(['aP','aN','aC'].map(x=>[x,gl.getAttribLocation(program,x)]));u=Object.fromEntries(['uVP','uModel','uEye','uAlpha','uGlow'].map(x=>[x,gl.getUniformLocation(program,x)]));for(const l of Object.values(loc))gl.enableVertexAttribArray(l);
 }
 function mesh(m){const a=new Float32Array(m.a);if(!gl)return {a,n:a.length/9};const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return {b,n:a.length/9}}
 let terrain=mesh(environment()),terrainPit=0;const root=matModel([0,0,0]),models=new Map();
 const rope=mesh(new Mesh().cylinder(0,0,0,.028,1,'#f1d5a2',8));
 const hook=mesh(new Mesh().cylinder(0,.12,0,.09,.19,'#dbe8db',10).box(0,-.025,0,.28,.15,.22,'#9eaa92').beam([-.11,-.07,0],[-.29,-.25,0],.095,'#e6bb76').beam([-.29,-.25,0],[-.15,-.42,0],.095,'#e6bb76').beam([.11,-.07,0],[.29,-.25,0],.095,'#e6bb76').beam([.29,-.25,0],[.15,-.42,0],.095,'#e6bb76'));
 const ring=mesh(new Mesh().torus(0,0,0,1,.023,'#ffe0a0',[PI/2,0,0],24)),guide=mesh(new Mesh().cylinder(0,0,0,.038,.12,'#ffdf9a',8,[PI/2,0,0])),shadow=mesh(new Mesh().cylinder(0,0,0,1,.01,'#4c382a',20,[PI/2,0,0]));
 const particle=mesh(new Mesh().rock(0,0,0,1,52,'#d1aa77'));
 const coinSpark=mesh(new Mesh().cylinder(0,0,0,1,.28,'#ffd35a',10,[PI/2,0,0]));
 const crystalSpark=mesh(new Mesh().rock(0,0,0,1,75,'#7de5ff'));
 const rockSpark=mesh(new Mesh().rock(0,0,0,1,54,'#898078'));
 const rotor=mesh(new Mesh().torus(0,0,0,.30,.046,'#f3c269',[PI/2,0,0],18).box(0,0,0,.062,.61,.10,'#73523d').box(0,0,0,.61,.062,.10,'#73523d').cylinder(0,0,0,.095,.14,'#ebc487',10,[PI/2,0,0]));
 const wing=mesh(new Mesh().sphere(0,0,0,.27,'#34515e',[1.65,.27,.68],[],9).box(-.23,0,0,.21,.045,.17,'#243d48',[0,0,.2]));
 const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
 let reelAngle=0,lastLen=M.MIN,lastSeed='',lastLevel=-1;
 const bird=mesh(new Mesh().sphere(0,0,0,.30,'#19363d',[1.3,.74,.72],[],10).sphere(.25,.21,.02,.19,'#243d4b',[1,1,1],[],10).box(.47,.18,.02,.22,.09,.10,'#c59548').box(-.30,.03,0,.38,.08,.18,'#234b59',[0,0,.23]).sphere(.28,.26,.17,.044,'#e9d29e',[1,1,1],[],8));
 let C=null,draws=0,triangles=0,particles=[],lastObjects=null,cpuQuality=1,drawMs=0,drawCount=0,staticKey='';
 function renderMesh(b,model=root,alpha=1,glow=0){if(sw){sw.raster(b,model,alpha,glow);draws++;triangles+=b.n/3;return}gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.vertexAttribPointer(loc.aP,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(loc.aN,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(loc.aC,3,gl.FLOAT,false,36,24);gl.uniformMatrix4fv(u.uModel,false,model);gl.uniform1f(u.uAlpha,alpha);gl.uniform1f(u.uGlow,glow);gl.drawArrays(gl.TRIANGLES,0,b.n);draws++;triangles+=b.n/3}
 function resize(){const r=canvas.getBoundingClientRect(),d=sw?cpuQuality*Math.min(1,660/Math.max(1,r.width),500/Math.max(1,r.height)):Math.min(devicePixelRatio||1,1.6),w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;if(gl)gl.viewport(0,0,w,h)}}
 function updateModels(s){if(lastObjects===s.objects)return;if(gl)for(const b of models.values())gl.deleteBuffer(b.b);models.clear();for(const o of s.objects)models.set(o.uid,mesh(artifact(o)));lastObjects=s.objects}
 function draw(s,dt=0){const start=performance.now();resize();updateModels(s);if(terrainPit!==s.pit){if(gl)gl.deleteBuffer(terrain.b);terrain=mesh(environment(s.pit));terrainPit=s.pit;sw?.invalidate()}C=camera(0,canvas.width/canvas.height);draws=0;triangles=0;
 const snap=M.snapshot(s),visible=snap.objects.filter(o=>!o.removed),key=s.seed+'|'+s.level+'|'+s.gear+'|'+visible.map(o=>o.uid+':'+o.x+':'+o.y).join(',')+'|'+s.found.join(',');if(key!==staticKey){staticKey=key;sw?.invalidate()}
 function object(o,p,held=false){const rad=o.r/52,flat=['cap','coin','ring','dish','tile','paper','key','cassette','watch','ingot'].includes(o.kind),rot=[flat?1.30:.11,.14+(o.uid%3)*.15,held?s.pendulum*.2:(o.uid%5-2)*.10];const model=models.get(o.uid);if(model)renderMesh(model,matModel(p,[rad,rad,rad],rot));}
 function board(){renderMesh(terrain);for(const o of visible){const p=world(o),r=o.r/52;renderMesh(shadow,matModel([p[0]+.08,p[1]-.08,-.38],[r*1.03,r*.81,1]),.36);if(o.target||s.gear==='lamp'&&(o.revealed||['gold','gem','cache'].includes(o.kind)))renderMesh(ring,matModel([p[0],p[1],p[2]-.32],[r+ .15,r+.15,r+.15]),1,.84);object(o,p)}}
 if(sw){if(sw.begin(C)){board();sw.cache()}}else{gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(u.uVP,false,C.vp);gl.uniform3fv(u.uEye,C.eye);board()}
 // The wheel turns with the actual paid-out or retracted rope length, not the frame count.
 if(s.seed!==lastSeed||s.level!==lastLevel){reelAngle=0;lastLen=s.len;lastSeed=s.seed;lastLevel=s.level}
 reelAngle+=(lastLen-s.len)/18;lastLen=s.len;
 renderMesh(rotor,matModel([0,3.76,1.25],[1,1,1],[0,0,reduce?0:reelAngle]));
 if(s.phase==='swing'){for(let i=0;i<6;i++){const p=M.pos(s.angle,M.MIN+18+i*13,s.az);renderMesh(guide,matModel(world({...p,z:(p.z||0)+17})),.75,.91)}}
 const h=world(snap.hook),a=world({x:M.AX,y:M.AY,z:0}),d=sub(h,a),l=Math.hypot(...d),nn=norm(d),rot=[Math.asin(nn[2]),0,Math.atan2(-nn[0],nn[1])];renderMesh(rope,matModel(a.map((n,i)=>(n+h[i])*.5),[1,l,1],rot));
 renderMesh(hook,matModel(h,[1,1,1],[.025,0,s.angle]));
 if(s.held){const o=s.held,r=o.r/52,p=[h[0]+Math.sin(s.angle+s.pendulum*.18)*(r*.68+.12),h[1]-Math.cos(s.angle+s.pendulum*.18)*(r*.68+.12),h[2]+.13];let model=models.get(o.uid);if(o.kind!==s.objects[o.uid]?.kind){const k='payload-'+o.id;if(!models.has(k))models.set(k,mesh(artifact(o)));model=models.get(k)}const flat=['cap','coin','ring','dish','tile','paper','key','cassette','watch','ingot'].includes(o.kind);renderMesh(model,matModel(p,[r,r,r],[flat?1.30:.10,.2,s.angle*.25+s.pendulum*.23]))}
 if(snap.bird){const b=snap.bird,p=world(b);renderMesh(bird,matModel([p[0],p[1],p[2]+.3],[1,1,1],[0,0,b.air?.15*Math.sin(s.elapsed*22):0]));
 const flap=b.air&&!reduce?Math.sin(s.elapsed*23):0;for(const k of [-1,1])renderMesh(wing,matModel([p[0]-.09,p[1]+.06,p[2]+.3+k*.18],[1,1,1],[k*(.35+flap*.80),0,-.15+k*flap*.62]));if(b.carrying){const o=b.carrying;object(o,[p[0],p[1]-.43,p[2]+.3],true)}}
 particles=particles.filter(p=>p.t>0);for(const p of particles){p.t-=dt;p.vy-=(p.kind==='gold'||p.kind==='gem'?2.7:5)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;renderMesh(p.kind==='gold'?coinSpark:p.kind==='gem'||p.kind==='water'?crystalSpark:p.kind==='rock'?rockSpark:particle,matModel([p.x,p.y,p.z],[p.r,p.r,p.r],[p.t*4,p.t*6,0]),Math.min(1,p.t*4),p.kind==='gold'||p.kind==='gem'?.85:0)}if(sw)sw.finish();const ms=performance.now()-start;drawMs=drawCount?drawMs*.94+ms*.06:ms;drawCount++;if(sw&&drawCount%30===0&&drawMs>28&&cpuQuality>.66)cpuQuality=Math.max(.65,cpuQuality*.88);
 }
 function project(p){if(!C)return null;const a=sub(world(p),C.center);return {x:(dot(a,C.right)/C.horizontal+1)*.5*canvas.clientWidth,y:(1-dot(a,C.up)/C.vertical)*.5*canvas.clientHeight}}
 return {draw,project,metrics:()=>({draws,triangles,meanDrawMs:Math.round(drawMs*10)/10,cpuQuality,buffer:[canvas.width,canvas.height],renderer:gl?gl.getParameter(gl.RENDERER):'CPU depth-buffer 3D',particles:particles.length,winch:Math.round(reelAngle*100)/100}),burst(o,n=12,kind='dust'){if(!o||reduce)return;const p=world(o);for(let i=0;i<n;i++){const a=Math.random()*T,r=.03+Math.random()*.055;particles.push({x:p[0],y:p[1],z:p[2]+.22,vx:Math.cos(a)*(1+Math.random()),vy:.3+Math.random()*2,vz:Math.sin(a)*(1+Math.random()),r,t:.4+Math.random()*.35,kind})}if(particles.length>50)particles.splice(0,particles.length-50)}}
}
window.Kazi6Scene={create};
})();
