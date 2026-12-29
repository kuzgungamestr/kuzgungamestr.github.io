/* Original WebGL 3D dig diorama. Geometry, camera, perspective depth, lighting; no raster scene. */
(()=>{'use strict';
const M=window.Kazi3Fizik,F=M.FLOOR,H=M.H,D=M.DEPOT,PI=Math.PI,T=2*PI;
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
 lathe(x,y,z,profile,color,n=20,rot=[0,0,0],scale=[1,1,1]){const c=col(color),t=tx([x,y,z],scale,rot);for(let j=0;j<profile.length-1;j++){let [r1,h1]=profile[j],[r2,h2]=profile[j+1];for(let i=0;i<n;i++){let a=i*T/n,b=(i+1)*T/n;const pt=(r,h,t0)=>transform([r*Math.cos(t0),h,r*Math.sin(t0)],t);let shade=1+.035*Math.sin(i*3+j);this.quad(pt(r1,h1,a),pt(r2,h2,a),pt(r2,h2,b),pt(r1,h1,b),mul(c,shade))}}return this}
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
 case'ingot':m.box(0,0,0,1.55,.54,.93,'#b5bdb3',[0,.14,0]);m.box(0,.29,0,1.20,.08,.71,'#d4d7c4',[0,.14,0]);for(let i=0;i<4;i++)m.box(-.44+i*.28,.345,0,.08,.025,.35,metal);break;
 default:m.sphere(0,0,0,.8,gold)
 }return m;
}
function environment(pit=0){const m=new Mesh(),r=M.rng('neighborhood-v4');const earths=[['#a4754c','#916144','#80533b','#694735','#4c4940'],['#aa805a','#9d7049','#855b43','#715344','#584e42'],['#be8f65','#a37c58','#a06c4c','#815849','#684944'],['#a88666','#967555','#826957','#6f6151','#58564a'],['#a17a5b','#8b6853','#76614e','#625649','#484c46']];const earth=earths[pit]||earths[0],floorColors=[['#956a47','#bb9569'],['#946949','#b08a61'],['#9d704e','#ba8c5f'],['#887659','#b19b77'],['#795f4c','#a48768']],fc=floorColors[pit]||floorColors[0];
 // Excavation foundation, cut earth layers and exposed floor, back and side retaining walls.
 m.box(0,-1.83,.7,15.8,1.12,15,'#68533e');
 for(let i=0;i<5;i++){const yy=-1.53+i*.27; m.box(0,yy,-4.80,12.6,.29,.6,earth[i]);m.box(-6.20,yy,-.08,.58,.29,9.8,earth[i]);m.box(6.20,yy,-.08,.58,.29,9.8,earth[i]);m.box(0,yy,4.56,12.4,.29,.46,earth[i])}
 // Variegated floor cells form physical excavation floor; small relief does not block crane.
 for(let j=0;j<12;j++)for(let i=0;i<15;i++){const x=-5.9+i*.84,z=-4.37+j*.80;if(z>4.27)continue;const c=mix(col(fc[0]),col(fc[1]),r()*.48+.16);m.box(x,F-.12,z,.85,.24,.81,c)}
 for(let i=0;i<6;i++){const x=-5.55+i*2.05;for(let j=0;j<3;j++){const yy=-1.06+j*.29;m.box(x+(j%2)*.22,yy,-4.46,.9,.18,.026,mix(col(earth[j]),col('#a98a66'),.32))}}
 for(let i=0;i<72;i++){const x=r()*11.4-5.7,z=r()*8.45-4.2,rr=.045+r()*.065;m.rock(x,F+.024,z,rr,i+18,i%3?'#9c7b53':'#5d5c46')}
 // Working platforms and stone curb; delivery landing with visible slatted wood.
 m.box(0,-.13,5.65,13.1,.5,2.45,'#b8a88a');m.box(0,-.12,-5.30,13.0,.53,1.15,'#b3a18a');
 m.box(-6.6,-.04,0,1.0,.54,9.6,'#bbad90');m.box(6.6,-.04,0,1.0,.54,9.6,'#b4a486');
 for(let i=0;i<12;i++){const x=-6.05+i*1.08;for(let z of [-4.87,4.61])m.box(x,.18,z,.97,.25,.37,'#c1ad8e')}
 for(let j=0;j<9;j++)for(const x of [-6.25,6.25])m.box(x,.18,-4+j*1.05,.38,.25,.95,'#bfae91')
 // Depot with rim and painted striped safety floor.
 m.box(0,.16,5.55,3.22,.16,1.9,'#2f6262');for(let i=0;i<10;i++){m.box(-1.47+i*.326,.255,5.55,.285,.055,1.81,i%2?'#8eac8c':'#739b87')}
 for(const x of [-1.61,1.61])m.box(x,.37,5.55,.12,.28,2.0,'#254c4b');for(const z of [4.57,6.53])m.box(0,.37,z,3.26,.27,.13,'#294a48');
 for(let i=0;i<7;i++)m.box(-1.4+i*.46,.41,4.56,.19,.055,.13,gold,[0,.4,0])
 // Ancient stone steps and shore beams on back wall, support brackets.
 for(let i=0;i<5;i++)m.box(4.55,F+.12+i*.26,-4.12+i*.0,1.4,.25,1.30-i*.19,'#ba9e7c');
 for(const x of [-4.7,-1.5,1.7,4.9]){m.box(x,-.56,-4.49,.19,1.33,.19,'#6a4a32');m.box(x,-.75,-4.40,.21,.12,.23,'#c9a46b')}
 // Gantry columns and lengthwise rails, riveted bases and warning paint.
 for(const x of [-6.28,6.28])for(const z of [-4.85,4.95]){
 m.box(x,.16,z,.75,.25,.72,'#777c6c');m.box(x,2.30,z,.24,4.35,.24,'#40615e');m.box(x,4.42,z,.49,.38,.45,'#dba457');
 m.beam([x,.37,z],[x+(x<0?.60:-.60),1.15,z],.12,'#6e7b67');for(let i=0;i<4;i++)m.box(x,.42+i*.20,z,.27,.10,.26,i%2?dark:gold)
 }
 for(const x of [-6.28,6.28]){m.box(x,H+.37,.08,.23,.24,10.35,'#53726b');m.box(x,H+.51,.08,.40,.07,10.4,'#80978a');for(let z=-4.5;z<4.8;z+=1.1)m.box(x,H+.57,z,.42,.04,.08,'#344f4e')}
 // Workshop sides with crates, fence and lamps; small original Ankara-inspired row houses behind site.
 for(const [x,z] of [[-5.65,5.66],[-4.65,5.72],[4.9,5.71],[5.85,5.77]]){m.box(x,.50,z,.78,.80,.8,'#805d3a');for(let i=0;i<3;i++)m.box(x,.26+i*.24,z+.41,.75,.07,.035,'#c59a61');m.box(x,.91,z,.86,.10,.84,'#a27546')}
 for(let i=0;i<11;i++){const x=-7.25+i*1.45;m.box(x,.85,-6.28,.12,1.6,.12,'#725941');m.box(x,.74,-6.30,1.4,.13,.10,'#97724d')}
 for(const x of [-5.5,5.6]){m.cylinder(x,1.5,-5.9,.07,2.6,'#3e5651');m.box(x,2.83,-5.9,.38,.35,.38,'#263f3c');m.box(x,2.80,-5.9,.31,.26,.39,'#e9bc69');m.sphere(x,3.01,-5.9,.25,'#344e48',[1,.34,1])}
 for(let i=0;i<4;i++){const x=-5.7+i*3.75,z=-7.9,hh=2.9+r()*1.25,cc=['#aa8a68','#c1a57f','#a77d5e','#c9ae87'][i];m.box(x,hh/2-.05,z,3.48,hh,2.7,cc);m.box(x,hh+.05,z,3.7,.17,2.9,'#60473e');m.box(x,hh+.36,z-.60,3.85,.20,1.7,'#985a42',[.37,0,0]);m.box(x,hh+.36,z+.60,3.85,.20,1.7,'#8e503a',[-.37,0,0]);
 for(let k=0;k<10;k++){const xx=x-1.72+k*.38;m.box(xx,hh+.49,z+.60,.036,.045,1.68,'#c28159',[-.37,0,0]);m.box(xx,hh+.49,z-.60,.036,.045,1.68,'#694538',[.37,0,0])}
 m.box(x,hh*.43,z+1.39,3.47,.13,.16,'#725842');for(let wx of [x-1.68,x+1.68])m.box(wx,hh*.50,z+1.38,.11,hh,.13,'#725842');
 for(let k=0;k<5;k++)m.box(x-1.38+k*.69,.15,z+1.38,.61,.20,.11,'#9e896b');
 for(let j=0;j<2;j++){const wx=x+(j? .89:-.89);m.box(wx,hh*.63,z+1.37,.79,1.12,.12,'#674c3c');m.box(wx,hh*.63,z+1.45,.65,.95,.04,'#f0bd76');m.box(wx,hh*.63,z+1.50,.055,.95,.04,'#775a42');m.box(wx,hh*.63,z+1.50,.65,.055,.04,'#775a42')}m.box(x,.63,z+1.39,.76,1.35,.12,'#67503f')}
 for(const x of [-7.4,7.5]){m.cylinder(x,.52,-5.65,.14,1.6,'#715441');for(let j=0;j<3;j++)m.sphere(x,1.21+j*.53,-5.65,.73-j*.10,j%2?'#537766':'#486a55',[.8,1.35,.8])}
 return m
}
function matModel(p,s=[1,1,1],r=[0,0,0]){const a=rotate([s[0],0,0],...r),b=rotate([0,s[1],0],...r),c=rotate([0,0,s[2]],...r);return new Float32Array([...a,0,...b,0,...c,0,...p,1])}
function mult(a,b){const o=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)o[j*4+i]+=a[k*4+i]*b[j*4+k];return o}
function camera(ang,aspect,portrait){const center=[0,.55,-.65],pitch=portrait?1.05:.79,eye=[center[0]+Math.sin(ang)*24*Math.cos(pitch),center[1]+24*Math.sin(pitch),center[2]+Math.cos(ang)*24*Math.cos(pitch)],back=norm(sub(eye,center)),right=norm(cross([0,1,0],back)),up=cross(back,right),view=new Float32Array([right[0],up[0],back[0],0,right[1],up[1],back[1],0,right[2],up[2],back[2],0,-dot(right,eye),-dot(up,eye),-dot(back,eye),1]);const vertical=Math.max(portrait?9.8:10.45,10.5/aspect),horizontal=vertical*aspect;const proj=new Float32Array([1/horizontal,0,0,0,0,1/vertical,0,0,0,0,-2/80,0,0,0,-1,1]);return {vp:mult(proj,view),eye,center,right,up,back,horizontal,vertical}}
function software(canvas){
 const c=canvas.getContext('2d',{alpha:false});if(!c)throw Error('Yazılım 3D çizimi kullanılamıyor');
 let img,z,baseColor,baseDepth,cam,w=0,h=0,baseKey='';
 const l=norm([-.5,.9,.7]);
 function allocate(){w=canvas.width;h=canvas.height;img=c.createImageData(w,h);z=new Float32Array(w*h);baseColor=new Uint8ClampedArray(w*h*4);baseDepth=new Float32Array(w*h);baseKey=''}
 function begin(C){cam=C;if(w!==canvas.width||h!==canvas.height||!img)allocate();const key=[w,h,...C.eye].map(x=>Number(x.toFixed(4))).join(',');if(key!==baseKey){baseKey=key;z.fill(-1e10);const d=img.data;for(let i=0;i<d.length;i+=4){d[i]=15;d[i+1]=34;d[i+2]=39;d[i+3]=255}return true}img.data.set(baseColor);z.set(baseDepth);return false}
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
   const nx=a0*data[i+3]+b0*data[i+4]+c0*data[i+5],ny=a1*data[i+3]+b1*data[i+4]+c1*data[i+5],nz=a2*data[i+3]+b2*data[i+4]+c2*data[i+5],nl=Math.hypot(nx,ny,nz)||1,lit=.48+.23*ny/nl+Math.max(0,(nx*l[0]+ny*l[1]+nz*l[2])/nl)*.67,
    light=lit*(1-glow)+1.16*glow,rr=Math.min(255,Math.round(data[i+6]*light*255)),gg=Math.min(255,Math.round(data[i+7]*light*255)),bb=Math.min(255,Math.round(data[i+8]*light*255));
   let u0=((minX+.5-X0)*e2y-(minY+.5-Y0)*e2x)*inv,v0=(-(minX+.5-X0)*e1y+(minY+.5-Y0)*e1x)*inv;
   for(let y=minY;y<=maxY;y++){let u=u0,vv=v0,k=y*w+minX;for(let x=minX;x<=maxX;x++,k++,u+=du,vv+=dv){if(u<-.0001||vv<-.0001||u+vv>1.0001)continue;const depth=Z0+u*dz1+vv*dz2;if(depth<z[k]-.00004)continue;const j=k*4;if(alpha===1){z[k]=depth;d[j]=rr;d[j+1]=gg;d[j+2]=bb}else{d[j]=rr*alpha+d[j]*(1-alpha);d[j+1]=gg*alpha+d[j+1]*(1-alpha);d[j+2]=bb*alpha+d[j+2]*(1-alpha)}}u0+=duy;v0+=dvy}
  }
 }
 return {begin,cache,raster,invalidate:()=>{baseKey=''},finish:()=>c.putImageData(img,0,0)}
}
function create(canvas){
 const gl=canvas.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
 const sw=gl?null:software(canvas);let program,loc,u;
 if(gl){
 const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,`
 attribute vec3 aP,aN,aC;uniform mat4 uVP,uModel;varying vec3 vN,vP,vC;
 void main(){vec4 p=uModel*vec4(aP,1.);vP=p.xyz;vN=normalize(mat3(uModel)*aN);vC=aC;gl_Position=uVP*p;}`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`
 precision mediump float;varying vec3 vN,vP,vC;uniform vec3 uEye;uniform float uAlpha,uGlow;
 void main(){vec3 n=normalize(vN);vec3 l=normalize(vec3(-.5,.9,.7));float key=max(0.,dot(n,l));float hemi=.48+.23*n.y;
 float spec=pow(max(0.,dot(reflect(-l,n),normalize(uEye-vP))),23.)*.18;
 float noise=(fract(sin(dot(floor(vP*58.),vec3(12.9898,78.233,39.425)))*43758.5453)-.5)*.065;
 vec3 c=vC*(hemi+key*.64+noise)+vec3(.26,.18,.08)*spec; c=mix(c,vC*1.16,uGlow);
 gl_FragColor=vec4(clamp(c,0.,1.),uAlpha);}`));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
 gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.clearColor(.055,.12,.14,1);
 loc=Object.fromEntries(['aP','aN','aC'].map(x=>[x,gl.getAttribLocation(program,x)]));u=Object.fromEntries(['uVP','uModel','uEye','uAlpha','uGlow'].map(x=>[x,gl.getUniformLocation(program,x)]));for(const l of Object.values(loc))gl.enableVertexAttribArray(l);
 }
 function mesh(m){const a=new Float32Array(m.a);if(!gl)return {a,n:a.length/9};const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);return {b,n:a.length/9}}
 let terrain=mesh(environment()),terrainPit=0;const root=matModel([0,0,0]),models=new Map();
 const beam=mesh(new Mesh().box(0,0,0,12.55,.28,.25,'#c48d4b').box(0,.22,0,12.55,.08,.45,'#d9b471').box(0,-.13,.12,12.52,.08,.1,'#675944'));
 const bridge=mesh(new Mesh().box(0,.14,0,.79,.36,.68,'#d3a755').box(0,.35,0,.66,.09,.59,'#f0cb82').box(0,-.04,0,.54,.18,.48,'#294747').cylinder(0,.05,0,.21,.62,'#7d694a',16,[0,0,PI/2]));
 const rope=mesh(new Mesh().cylinder(0,0,0,.024,1,'#e0c7a1',12));
 const hook=mesh(new Mesh().cylinder(0,.09,0,.105,.25,'#b5ccca',12).box(0,-.13,0,.31,.23,.27,'#799491').beam([-.13,-.13,0],[-.29,-.35,0],.10,'#e1bc75').beam([-.29,-.35,0],[-.15,-.49,0],.10,'#d2a663').beam([.13,-.13,0],[.29,-.35,0],.10,'#e1bc75').beam([.29,-.35,0],[.15,-.49,0],.10,'#d2a663'));
 const ring=mesh(new Mesh().torus(0,0,0,1,.022,'#edc575',[0,0,0],36)),tealRing=mesh(new Mesh().torus(0,0,0,1,.022,'#80d3c0',[0,0,0],36)),soil=mesh(new Mesh().rock(0,0,0,1.0,32,'#b48654'));
 const shadow=mesh(new Mesh().cylinder(0,0,0,1,.003,'#222c29',30));
 const particle=mesh(new Mesh().rock(0,0,0,1,52,'#cfab77'));
 let angle=.24,targetAngle=.24,C=null,draws=0,triangles=0,particles=[],lastObjects=null,cpuQuality=1,drawMs=0,drawCount=0;
 function renderMesh(b,model=root,alpha=1,glow=0){if(sw){sw.raster(b,model,alpha,glow);draws++;triangles+=b.n/3;return}gl.bindBuffer(gl.ARRAY_BUFFER,b.b);gl.vertexAttribPointer(loc.aP,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(loc.aN,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(loc.aC,3,gl.FLOAT,false,36,24);gl.uniformMatrix4fv(u.uModel,false,model);gl.uniform1f(u.uAlpha,alpha);gl.uniform1f(u.uGlow,glow);gl.drawArrays(gl.TRIANGLES,0,b.n);draws++;triangles+=b.n/3}
 function resize(){const r=canvas.getBoundingClientRect(),d=sw?cpuQuality*Math.min(1,840/Math.max(1,r.width),630/Math.max(1,r.height)):Math.min(devicePixelRatio||1,1.6),w=Math.max(1,Math.round(r.width*d)),h=Math.max(1,Math.round(r.height*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;if(gl)gl.viewport(0,0,w,h)}}
 function updateModels(s){if(lastObjects===s.objects)return;if(gl)for(const b of models.values())gl.deleteBuffer(b.b);models.clear();for(const o of s.objects)models.set(o.uid,mesh(artifact(o)));lastObjects=s.objects}
 function draw(s,dt=0){const start=performance.now();resize();updateModels(s);if(terrainPit!==s.pit){if(gl)gl.deleteBuffer(terrain.b);terrain=mesh(environment(s.pit));terrainPit=s.pit;sw?.invalidate()}angle=sw?targetAngle:angle+(targetAngle-angle)*Math.min(1,dt*7+.12);C=camera(angle,canvas.width/canvas.height,canvas.width/canvas.height<.95);draws=0;triangles=0;if(sw){if(sw.begin(C)){renderMesh(terrain);sw.cache()}}else{gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniformMatrix4fv(u.uVP,false,C.vp);gl.uniform3fv(u.uEye,C.eye);renderMesh(terrain)}
 const visible=s.objects.filter(o=>o.state!=='delivered'&&o.state!=='broken'),chosen=M.selected(s);
 // contact shadow with depth test and projected floor.
 if(gl){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false)}
 for(const o of visible){const yy=o.p.z>4.3?.294:F+.016,scale=o.r*(1+.08*Math.max(0,o.p.y-yy));renderMesh(shadow,matModel([o.p.x,yy,o.p.z],[scale,.8,scale*.73]),o.state==='held'?.15:.33)}
 if(gl){gl.depthMask(true);gl.disable(gl.BLEND)}
 for(const o of visible){const rr=o.r,py=o.buried?F+rr*.42:o.p.y;renderMesh(models.get(o.uid),matModel([o.p.x,py,o.p.z],[rr,rr,rr],[o.rot.x,o.rot.y,o.rot.z]),1,chosen===o?.14:0);
 if(o.buried){renderMesh(soil,matModel([o.p.x,F+rr*.18,o.p.z],[rr*1.1,rr*.67,rr*1.15],[.18,o.rot.y,.12]));}
 if(s.goals.includes(o.id)&&o.state==='free')renderMesh(ring,matModel([o.p.x,F+.043,o.p.z],[rr+0.2,1,rr+.2]),1,.75)}
 // The actual anchor follows physical X/Z coordinates. Cable direction is hook position to anchor.
 renderMesh(beam,matModel([0,H+.27,s.anchor.z]));renderMesh(bridge,matModel([s.anchor.x,H+.11,s.anchor.z]));
 const h=s.hook.p,a=s.anchor,d=[h.x-a.x,h.y-a.y,h.z-a.z],l=Math.hypot(...d),nn=norm(d),r=[Math.asin(nn[2]),0,Math.atan2(-nn[0],nn[1])];renderMesh(rope,matModel([(a.x+h.x)/2,(a.y+h.y)/2,(a.z+h.z)/2],[1,l,1],r));
 renderMesh(hook,matModel([h.x,h.y,h.z],[1,1,1],[s.hook.vel.z*.035,angle,-s.hook.vel.x*.035]));
 const t=s.target,ty=t.z>4.3?.315:F+.055;renderMesh(tealRing,matModel([t.x,ty,t.z],[.68,1,.68]),1,.94);
 if(M.body(s)){renderMesh(tealRing,matModel([D.x,.32,D.z],[D.r*.94,1,D.r*.55]),1,M.atDepot(s)?1:.25)}
 particles=particles.filter(p=>p.t>0);for(const p of particles){p.t-=dt;p.vy-=7*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<F+.02){p.y=F+.02;p.vy*=-.3}renderMesh(particle,matModel([p.x,p.y,p.z],[p.r,p.r,p.r],[p.t*4,p.t*6,0]))}if(sw)sw.finish();const ms=performance.now()-start;drawMs=drawCount?drawMs*.94+ms*.06:ms;drawCount++;if(sw&&drawCount%60===0&&drawMs>36&&cpuQuality>.66)cpuQuality=Math.max(.65,cpuQuality*.86);
 }
 function project(p){if(!C)return null;const a=[p.x-C.center[0],p.y-C.center[1],p.z-C.center[2]];return {x:(dot(a,C.right)/C.horizontal+1)*.5*canvas.clientWidth,y:(1-dot(a,C.up)/C.vertical)*.5*canvas.clientHeight}}
 function pick(px,py,s){if(!C)return null;let best=null,min=Infinity;for(const o of s.objects){if(o.state!=='free')continue;const p=project({x:o.p.x,y:o.buried?F+.25:o.p.y,z:o.p.z});const distance=Math.hypot(p.x-px,p.y-py),size=Math.max(22,canvas.clientHeight*o.r/C.vertical*.68);if(distance<size&&distance<min){best=o;min=distance}}if(best)return {x:best.p.x,z:best.p.z,object:best};const depot=project(D);if(depot&&Math.hypot(depot.x-px,depot.y-py)<Math.max(30,canvas.clientHeight*.065))return {x:D.x,z:D.z,depot:true};const dx=(px/canvas.clientWidth*2-1)*C.horizontal,dy=(1-py/canvas.clientHeight*2)*C.vertical;const base=C.center.map((x,i)=>x+C.right[i]*dx+C.up[i]*dy),k=(F-base[1])/C.back[1];return {x:base[0]+C.back[0]*k,z:base[2]+C.back[2]*k}}
 return {draw,project,pick,turn:n=>{targetAngle=M.clamp(targetAngle+n,-1.10,1.1)},heading:()=>angle,metrics:()=>({draws,triangles,meanDrawMs:Math.round(drawMs*10)/10,cpuQuality,buffer:[canvas.width,canvas.height],renderer:gl?gl.getParameter(gl.RENDERER):'CPU depth-buffer 3D'}),burst(o,n=14){if(!o)return;for(let i=0;i<n;i++){const a=Math.random()*T,r=.035+Math.random()*.035;particles.push({x:o.p.x,y:o.p.y,z:o.p.z,vx:Math.cos(a)*(1+Math.random()),vy:.6+Math.random()*2,vz:Math.sin(a)*(1+Math.random()),r,t:.45+Math.random()*.4})}if(particles.length>70)particles.splice(0,particles.length-70)}}
}
window.Kazi3Scene={create};
})();
