(function(root){
'use strict';
const D=root.KediDunya, PI=Math.PI;
function rr(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.8;c.stroke()}}
function el(c,x,y,a,b,fill,stroke){c.beginPath();c.ellipse(x,y,a,b,0,0,PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.5;c.stroke()}}
function poly(c,p,fill,stroke){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=1.7;c.stroke()}}
function line(c,p,col,w){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
const palette=[['#d48b43','#f5cc8c','#73432d'],['#6e7476','#b9c3bb','#444c52'],['#a6a49a','#e1ddd2','#6b6e69'],['#c9a078','#f5dec4','#826a57'],['#303d47','#7d8b8a','#1d2733']];
function cat(c,x,y,angle,kind,t,id=0,rest=false){
const a=palette[((kind||0)%palette.length+palette.length)%palette.length],s=kind===3?.84:1,step=rest?0:Math.sin(t*12+id*2)*2;
c.save();c.translate(x,y);c.rotate(angle||0);c.scale(s*1.25,s*1.25);
el(c,-1,5,16,10,'rgba(18,41,44,.26)');line(c,[[-10,1],[-18,1+step],[-21,-3+step],[-20,-8+step]],a[2],5);
line(c,[[-10,0],[-18,0+step],[-20,-3+step]],a[0],3);
for(const q of [-1,1]) {el(c,-6+step*q,q*6,5,3,a[2]);el(c,6-step*q,q*6,5,3,a[1])}
el(c,-2,0,12,8,a[0],a[2]);for(let j=-7;j<5;j+=5)line(c,[[j,-6],[j+2,-1],[j,4]],a[2],1.8);
el(c,9,0,8.3,7.8,a[1],a[2]);poly(c,[[5,-5],[5,-13],[12,-6]],a[0],a[2]);poly(c,[[5,5],[5,13],[12,6]],a[0],a[2]);
el(c,12,-3,1.3,1.4,'#243236');el(c,12,3,1.3,1.4,'#243236');el(c,16,0,1.6,1.3,'#8c5654');c.restore()
}
function fish(c,x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);el(c,0,0,11,5,'#5aacae','#224b58');poly(c,[[-8,0],[-17,-7],[-15,0],[-17,7]],'#8fcbc2','#366b70');el(c,6,-1,1.7,1.7,'#153f47');line(c,[[-4,-4],[-6,0],[-4,4]],'#3f888d',1);c.restore()}
function person(c,x,y,a,t,hasFish=true){c.save();c.translate(x,y);c.rotate(a);el(c,-4,8,18,11,'#173e4570');let z=Math.sin(t*14)*4;rr(c,-10,-10,12,7,3,'#4e3833');rr(c,-10,3,12,7,3,'#4e3833');rr(c,-14+z,-10,10,7,2,'#d6ba8c');rr(c,-14-z,3,10,7,2,'#d6ba8c');rr(c,-8,-10,20,20,7,'#c89b50','#784f38');rr(c,-7,-8,14,16,5,'#e1ba67');el(c,11,0,10,10,'#d8ab76','#7d5338');el(c,7,0,8,10,'#4c3b39');el(c,12,-2,8,7,'#694d36');el(c,14,-5,2,1,'#543c29');if(hasFish)fish(c,13,15,.9);c.restore()}
function dog(c,d,t,awake=false){c.save();c.translate(d.x,d.y);c.rotate(-.3);el(c,0,12,34,18,'#16464c44');el(c,-4,0,28,19,'#b78b58','#644e3d');el(c,-11,2,16,13,'#e0bb88');el(c,20,2,14,13,'#d7af76','#644e3d');el(c,18,-10,8,11,'#816448');el(c,18,13,8,10,'#816448');el(c,29,3,4,3,'#4b413b');line(c,[[18,0],[22,2],[18,4]],'#614632',1.4);if(awake){el(c,23,-4,2,2,'#292e34');el(c,23,8,2,2,'#292e34')}else line(c,[[22,-4],[20,-2]],'#543f38',2);c.restore()}
const r=D.rng(37731),stones=[];for(let y=0;y<D.H;y+=28)for(let x=0;x<D.W;x+=39)stones.push([x+(Math.floor(y/28)%2)*20,y,34+r()*4,23+r()*3,r()]);
const puddles=Array.from({length:68},()=>({x:r()*D.W,y:r()*D.H,r:15+r()*23,k:r()}));
const roofDetails=D.BLOCKS.map(b=>({b,tiles:Array.from({length:Math.floor(b.w/15)*Math.floor(b.h/14)},(_,i)=>[b.x+5+(i%Math.floor(b.w/15))*15,b.y+5+Math.floor(i/Math.floor(b.w/15))*14,r()])}));
function block(c,detail){const {b,tiles}=detail;rr(c,b.x+10,b.y+13,b.w+10,b.h+11,14,'#24484b80');rr(c,b.x-12,b.y-10,b.w+24,b.h+26,11,'#c5c5a5','#78948a');rr(c,b.x-6,b.y-5,b.w+12,b.h+10,9,'#d1bca1','#697f76');
rr(c,b.x,b.y,b.w,b.h,8,b.kind==='market'?'#904f3e':b.color,'#614e45');
if(b.kind==='roof'){for(const [x,y,k] of tiles){rr(c,x,y,13,12,3,k>.5?'#eee0c019':'#442e292b');line(c,[[x+2,y+10],[x+11,y+10]],'#57403b40',1)}
line(c,[[b.x+b.w*.5,b.y+2],[b.x+b.w*.5,b.y+b.h-2]],'#705245',5);poly(c,[[b.x+1,b.y+1],[b.x+b.w*.5,b.y+1],[b.x+b.w*.5,b.y+b.h],[b.x+1,b.y+b.h]],'#f7c68e20');poly(c,[[b.x+b.w*.5,b.y+1],[b.x+b.w-1,b.y+1],[b.x+b.w-1,b.y+b.h],[b.x+b.w*.5,b.y+b.h]],'#2c424a29');
rr(c,b.x+b.w-45,b.y+18,25,28,3,'#d1a57a','#7e6752');rr(c,b.x+b.w-48,b.y+14,31,9,2,'#85644f');for(let n=0;n<3;n++){rr(c,b.x+13,b.y+25+n*53,16,28,4,'#365c65','#d8bd88');line(c,[[b.x+21,b.y+28+n*53],[b.x+21,b.y+49+n*53]],'#bdcdbc',1)};rr(c,b.x+b.w-32,b.y+b.h-37,22,30,6,'#58776e','#d2c7ab');el(c,b.x+b.w-21,b.y+b.h-28,9,7,'#90a26d');
} else {for(let i=0;i<4;i++){let x=b.x+9+i*37;rr(c,x,b.y+10,31,b.h-23,5,i%2?'#f3ce91':'#508f8b');}rr(c,b.x+3,b.y+8,b.w-6,45,8,'#395c69','#284f59');for(let n=0;n<7;n++)rr(c,b.x+7+n*21,b.y+7,19,53,5,n%2?'#fff0b7':'#ba6341');rr(c,b.x+3,b.y+55,b.w-6,7,3,'#8b503e');
rr(c,b.x+8,b.y+76,b.w-16,62,4,'#704d39');for(let i=0;i<4;i++){rr(c,b.x+14+i*39,b.y+81,33,51,4,'#c19e75','#805f44');for(let j=0;j<3;j++)fish(c,b.x+31+i*39,b.y+89+j*15,.57)}
}
}
function park(c,x,y,color,angle){c.save();c.translate(x,y);c.rotate(angle);rr(c,-21,-40,48,87,14,'#17414348');rr(c,-20,-39,40,78,12,color,'#405357');rr(c,-16,-23,32,23,7,'#254d5c');rr(c,-14,12,28,15,5,'#abc8c5','#315861');rr(c,-16,-36,32,9,4,'#dbe2cf');for(let q of [-1,1])rr(c,q*12-4,31,8,6,2,'#d0956c');c.restore()}
const cars=[{x:351,y:74,col:'#dfb268',a:0},{x:742,y:245,col:'#aa695e',a:0},{x:213,y:603,col:'#82ac9e',a:PI/2},{x:691,y:770,col:'#d2c6a6',a:0}];
function courtyard(c,center,t,amount=0,album=null,arrived=99){c.save();c.translate(center.x,center.y);el(c,0,0,74,66,'#739982','#567e74');el(c,0,0,61,52,'#cabca1','#e2d7b9');for(let n=0;n<12;n++){let a=n*PI/6;el(c,Math.cos(a)*57,Math.sin(a)*48,3.5,3.5,n%2?'#a16d48':'#527f73')} el(c,0,4,42,23,'#477c76','#31565c');rr(c,-20,-54,40,14,4,'#305d5b','#e2d6aa');c.font='bold 8px Rubik,sans-serif';c.textAlign='center';c.fillStyle='#f9ebc7';c.fillText('AVLU',0,-44);el(c,0,0,35,17,'#b5c9b4');for(let i=0;i<3;i++)fish(c,-18+i*18,-1,.65);for(let n=0;n<Math.min(amount,20);n++){let a=n*2.399,nr=46+(n%3)*5+(arrived<.8?Math.max(0,.8-arrived)*40:0);cat(c,Math.cos(a)*nr,Math.sin(a)*nr,a+PI,album?album[n]%5:n%5,t,n,true);if(album){el(c,Math.cos(a)*nr+9,Math.sin(a)*nr-11,3,3,'#f6cb55','#755732')}}c.restore()}
function draw(c,s,w,h,cam,mascot){
 const scale=cam.scale||1,ox=cam.x,oy=cam.y,t=s.t||0;
 c.clearRect(0,0,w,h);c.fillStyle='#557e7e';c.fillRect(0,0,w,h);c.save();c.scale(scale,scale);c.translate(-ox,-oy);
 rr(c,-220,-220,D.W+440,D.H+440,0,'#537b7b');rr(c,-14,-14,D.W+28,D.H+28,9,'#b6c6ac','#426963');rr(c,0,0,D.W,D.H,0,'#78a4a1');for(const [x,y,a,b,k] of stones){if(x<ox-40||y<oy-30||x>ox+w/scale+40||y>oy+h/scale+30)continue;rr(c,x,y,a,b,4,k>.78?'#9ab9a9':k>.49?'#91b3a4':'#82a7a1');line(c,[[x+2,y+21],[x+a-3,y+21]],'#577b78',.8)}
 for(const p of puddles){if(D.walk(p.x,p.y,2)){el(c,p.x,p.y,p.r,p.r*.31,'#467b8370');line(c,[[p.x-p.r*.6,p.y],[p.x+p.r*.42,p.y-2]],'#bdd5ce80',1.7)}}
 for(let i=0;i<roofDetails.length;i++)block(c,roofDetails[i]);
 for(const q of cars)park(c,q.x,q.y,q.col,q.a);for(const [x,y] of [[330,240],[446,326],[323,630],[655,595],[752,630],[445,145]]){rr(c,x-9,y-6,18,18,4,'#333e3d62');rr(c,x-10,y-10,17,17,5,'#a96346','#77523d');el(c,x-1,y-3,7,8,'#457e56');for(let n=0;n<3;n++)el(c,x-5+n*4,y-6+(n%2)*4,3,3,n%2?'#f0cf75':'#d88767')};
 for(const [x,y] of [[365,240],[411,573],[740,306],[119,654]]){line(c,[[x-11,y+2],[x-7,y-4],[x-5,y+4],[x+2,y-5]],'#507d62',1.2)};for(const y of [230,580,880])for(const x of [40,318,650,950]){el(c,x,y,22,15,'#2e625b70');el(c,x,y-7,20,18,'#49785d','#3e6655');el(c,x-5,y-13,9,9,'#6b946b')}
 for(let i=0;i<5;i++)for(const x of [75,721])rr(c,x-10,283+i*9,20,5,1,'#d8d0b099');
 rr(c,D.ROOF.x-26,D.ROOF.y-19,52,43,7,'#32665b80');rr(c,D.ROOF.x-23,D.ROOF.y-24,46,45,8,'#f2c486','#916b4e');for(let j=0;j<4;j++)rr(c,D.ROOF.x-21+j*11,D.ROOF.y-23,10,42,4,j%2?'#fff0c0':'#b66d48');courtyard(c,D.COURT,t,s.savedCats||0,s.album||null,s.lastDeposit===undefined?99:t-s.lastDeposit);dog(c,D.DOG,t,s.dogAwake);
 if(s.bird==='stolen'||s.preview||s.mascotAt){let b=s.mascotAt||D.ROOF;el(c,b.x,b.y+16,25,9,'#1c3f436b');if(mascot&&mascot.complete&&mascot.naturalWidth){const z=s.menuHero?86:62;c.drawImage(mascot,b.x-z/2,b.y-z*.6,z,z);}fish(c,b.x+19,b.y+10,.75)}
 for(const k of s.cats||[]){if(k.follow||k.saved)continue;cat(c,k.x,k.y,k.a||0,k.kind,t,k.id,true);if(k.special!==null&&k.special!==undefined){el(c,k.x-14,k.y-15,5,5,'#ffda6f','#725a35');}}
 const tail=s.tail||[];for(let i=tail.length-1;i>=0;i--){const k=tail[i];cat(c,k.x,k.y,k.a||0,k.kind,t,k.id)}
 if(s.player){
   const p=s.player; c.save(); c.translate(p.x,p.y); c.strokeStyle='#fff1c8';c.lineWidth=3;c.setLineDash([10,7]);c.beginPath();c.arc(0,0,25,0,PI*2);c.stroke();c.restore();
   person(c,p.x,p.y,p.a||0,t,s.bird!=='stolen');
 }
 const depositAge=t-(s.lastDeposit??-9);
 if(depositAge>=0&&depositAge<.7){const q=depositAge/.7;c.save();c.globalAlpha=1-q;for(let i=0;i<10;i++){let a=i*PI/5;el(c,D.COURT.x+Math.cos(a)*(74+q*35),D.COURT.y+Math.sin(a)*(64+q*35),4,4,i%2?'#ffe194':'#fff5db')}c.restore()}
 c.restore();
 if(s.notice){c.save();c.font='600 16px Rubik,sans-serif';c.textAlign='center';const width=Math.min(w-18,Math.max(128,c.measureText(s.notice).width+28));rr(c,w/2-width/2,74,width,34,17,'#163d41');c.fillStyle='#ffe2a0';c.fillText(s.notice,w/2,96,width-18);c.restore()}
}
root.KediCizim={draw,cat,fish,person,courtyard};
})(globalThis);
