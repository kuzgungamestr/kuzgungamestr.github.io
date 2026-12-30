'use strict';
const Saha=(()=>{
const el=document.getElementById('arena'),c=el.getContext('2d'),img=url=>{let a=new Image;a.src=url;return a},bg=img('ankara.webp'),heads=[img('head0.webp'),img('head1.webp')],bird=img('/img/kuzgo.webp'),dark='#13172c',tau=Math.PI*2;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const backdrop=document.createElement("canvas");let cache="";let bits=[],trail=[],shake=0,flash=0,net=[0,0],last=0;
function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
function line(x,y,u,v,w,col){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
function limb(x,y,u,v,w,col){line(x,y,u,v,w+6,dark);line(x,y,u,v,w,col)}
function rect(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function glow(x,y,r,rgb){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgb+'dd');g.addColorStop(1,rgb+'00');oval(x,y,r,r,g)}
function shoe(x,y,r,boot){
 c.save();c.translate(x,y);c.rotate(r);rect(-12,-9,35,19,8,dark);rect(-10,-7,31,12,6,['#ff7727','#ecfbff','#e0f949','#ff4768'][boot||0]);line(-6,5,17,5,3,'#fff5d7');line(2,-5,7,-2,3,'#fff5d7');c.restore()
}
function boy(p,t,win,portrait,kit,team){
 let i=p.i%2,col=i?'#e52c40':'#126cee',shade=i?'#972639':'#164388',skin=i?'#c37544':'#fab574';
 if(kit)col=['#147cf8','#e32d4a','#169980','#8b53dc','#ed761d','#202947'][kit.col]||col;
 let air=p.y>2,k=Math.sin(p.kick/.22*Math.PI),step=Math.sin(p.step)*Math.min(1,Math.abs(p.v)/290),hop=win?Math.abs(Math.sin(t*9))*36:0;
 c.save();c.translate(p.x,-p.y-hop);if(team)c.scale(.76,.76);
 if(win&&!reduce&&kit?.dance===1)c.scale(Math.cos(t*11),1);
 if(win&&!reduce&&kit?.dance===2)c.rotate(Math.sin(t*21)*.27);c.scale(p.d*(portrait?1.22:1),portrait?1.12:1);c.lineCap='round';
 let crouch=p.land*45,dy=crouch+(air?0:Math.abs(step)*-4),lean=(p.v*p.d/322)*7-k*7;
 if(k>.15&&air){c.translate(0,-51);c.rotate(-.64*k);c.translate(0,51)}
 if(p.flip&&!reduce){c.translate(0,-70);c.rotate((.28-p.flip)*tau/.28);c.translate(0,70)}
 if(p.dive&&!reduce){c.translate(0,-49);c.rotate(.76*Math.sin(Math.PI*p.dive/.24));c.translate(0,49)}
 if(p.slide)c.scale(1.15,.7);
 function leg(front){
  let u=front?1:-1,r=front?k:0,footX=10*u+step*u*23+(air?u*11:0)+r*38,footY=-10-(air?(front?18:6):Math.max(0,step*u)*11)-r*40,kn=footX*.54+7+(air?9:0);
  limb(u*6,-40+dy,kn,-26+dy-r*22,13,skin);limb(kn,-25+dy-r*22,footX,footY,12,col);line(kn,-23+dy-r*22,kn-1,-22+dy-r*22,12,'#fff9e2');shoe(footX,footY,-.48*r,kit?.boot);
 }
 leg(false);leg(true);c.translate(0,dy);rect(-21,-53,43,21,8,dark);rect(-18,-51,37,16,6,'#fff4e8');line(-12,-47,-12,-39,3,col);
 for(let side of [1,-1]){
 let sx=lean+side*13,ex=sx+side*14-step*10*side,ey=win?-92:air?-62:-51;
 limb(sx,-66,ex,ey,12,skin);limb(ex,ey,ex+side*5,win?-108:ey-6,11,skin);limb(sx,-67,(sx+ex)/2,(ey-66)/2,16,col)}
 c.save();c.translate(lean*.5,-58);c.rotate(lean/44);rect(-21,-18,42,36,8,dark);rect(-18,-15,36,29,6,col);rect(-17,5,34,9,3,shade);if(kit?.stripe===1){for(let i=-12;i<16;i+=10)line(i,11,i,-12,4,'#ffffffbb')}
 if(kit?.stripe===2)line(-13,11,14,-11,5,'#fff9ce');line(-7,-13,2,-6,4,'white');line(2,-6,8,-13,4,'white');line(8,-1,8,6,5,'#ffd35a');c.restore();
 const nod=Math.sin(Math.PI*(p.nod||0)/.2);
 c.translate(lean-2+nod*7,-100+nod*3);c.rotate(.05*Math.sin(t*4)+.12*k+.24*nod);
 if(kit){
   c.save();c.scale(p.d,1);c.font='bold 17px sans-serif';c.textAlign='center';c.fillStyle='white';c.fillText(kit.no,0,46);c.restore()
 }
 if(heads[kit?.face??i].naturalWidth)c.drawImage(heads[kit?.face??i],-47,-45,87,82);else oval(0,0,35,35,skin);
 if(kit?.hat){c.rotate(.09);rect(-38,-13,70,7,4,['','#fff','#ffdd11','#45ed9b'][kit.hat])}
 c.restore()
}
function goal(i){
 c.save();c.translate(i?960:0,0);c.scale(1,.943);if(i)c.scale(-1,1);
 let m=net[i],back=11-9*m;
 c.beginPath();c.moveTo(66,-158);c.lineTo(38,-151);c.lineTo(back,-65);c.lineTo(6,2);c.lineTo(66,2);c.closePath();c.fillStyle='#1529589e';c.fill();
 c.save();c.clip();for(let n=-16;n<15;n++){line(-5,n*15,80,n*15+62,1.7,'#ffecc1af');line(-5,n*15,80,n*15-63,1.7,'#ffecc1af')}c.restore();
 line(38,-151,back,-65,5,'#e9dcbc');line(back,-65,6,2,5,'#fbf6db');line(6,2,66,2,6,'#e9dcbc');
 limb(37,-153,66,-158,9,'#fffade');line(66,-156,66,1,3,'#ffffff75');
 for(let j=0;j<3;j++)line(38+j*11,-153-j*2,42+j*11,-154-j*2,9,i?'#f45346':'#4098fc');
 oval(66,-158,6,6,'white');c.restore()
}
function ball(b,portrait){
 c.save();c.translate(b.x,-b.y);if(portrait)c.scale(1.29,1.29);c.rotate(b.angle);oval(0,0,22,22,dark);
 const g=c.createRadialGradient(-7,-11,2,2,1,21);g.addColorStop(0,'white');g.addColorStop(.65,'#fff6dc');g.addColorStop(1,'#92aac3');oval(0,0,19.5,19.5,g);
 for(let i=0;i<5;i++){c.rotate(tau/5);line(0,0,0,17,1.6,dark);c.fillStyle=dark;c.beginPath();c.moveTo(-7,18);c.lineTo(0,12);c.lineTo(7,18);c.fill()}
 c.beginPath();for(let i=0;i<5;i++)c.lineTo(-8*Math.sin(i*tau/5),8*Math.cos(i*tau/5));c.fill();oval(-8,-11,4,2,'#ffffffbb');c.restore()
}
function event(e){
 const big=e.type==='goal',hit=['peak','head','kick','volley','post','birdhit','clash','save'].includes(e.type);
 if(big){net[1-e.i]=1;flash=.35}if(!reduce&&(big||hit))shake=big?8:3;
 if(!big&&!hit&&!['jump','land'].includes(e.type))return;
 for(let n=0;n<(reduce?3:big?85:hit?13:6);n++){
 let a=Math.random()*tau,v=60+Math.random()*290;
 bits.push({x:e.x,y:e.y,v:big?(e.x>480?-1:1)*(60+Math.random()*670):Math.sin(a)*v,w:big?Math.random()*850:Math.cos(a)*v,life:big?1.4:.32,r:big?5:3,col:big?['#ffcc32','#eb4751','#fff','#34e1fe'][n%4]:hit?'#ffe977':'#ffeeda',big})
 }
}
function draw(s,now){
 const w=el.clientWidth,h=el.clientHeight,dpr=Math.min(2,devicePixelRatio),dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;
 if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){el.width=Math.round(w*dpr);el.height=Math.round(h*dpr)}
 c.setTransform(dpr,0,0,dpr,0,0);c.lineCap='round';
 const portrait=h>=w,t=now/1000,scale=Math.min(w/960,h/(portrait?720:687)),floor=portrait?h*(s.duo?.674:.704):Math.min(h*.81,(h+scale*435)/2);
 let bw=Math.max(w,floor*2.19),bh=bw/1.777;
 const key=[w,h,dpr,s.street,s.field,s.final,bg.naturalWidth].join(':');
 if(cache!==key){
 cache=key;backdrop.width=el.width;backdrop.height=el.height;
 c.fillStyle='#1c324d';c.fillRect(0,0,w,h);
 if(bg.naturalWidth)c.drawImage(bg,(w-bw)/2,floor-bh*.815,bw,bh);
 let gradient=c.createLinearGradient(0,floor-h*.09,0,h);gradient.addColorStop(0,'#11294700');gradient.addColorStop(.68,'#162947');gradient.addColorStop(1,'#0f1831');c.fillStyle=gradient;c.fillRect(0,0,w,h);
 c.fillStyle=['#110e250d','#10256233','#48172220','#35084921','#19245549'][s.street];c.fillRect(0,0,w,h);
 if(s.party){
  const f=s.field;
  c.save();c.translate(w/2,floor);c.scale(scale,scale);
  if(f===4){
   rect(-1600,-170,3200,124,0,'#325d84');for(let j=0;j<130;j++){
    let x=(j*113%1800)-900,y=-160+j*29%100;line(x,y,x+18,y,2,'#accbe8aa')
   }
   for(let x of [-350,245]){line(x,-201,x,-123,4,'white');c.beginPath();c.moveTo(x,-200);c.lineTo(x+46,-134);c.lineTo(x,-134);c.fillStyle='#fff3cd';c.fill()}
  }
  if(f===1||f===5||s.final){
   rect(-1600,-1800,3200,1900,0,'#09163888');
   for(let x of [-396,396]){line(x,-424,x,-58,9,dark);glow(x,-421,155,'#ffd681');rect(x-54,-439,108,36,6,dark);for(let j=-2;j<=2;j++)rect(x+j*20-8,-434,16,25,2,'#fff5c9')}
   if(f===5)for(let x of [-265,265]){rect(x-80,-285,160,44,5,'#ec248c');c.fillStyle='#fff';c.textAlign='center';c.font='bold 26px sans-serif';c.fillText('KIZILAY',x,-253)}
  }
  if(f===6){rect(-1400,-1200,2800,1400,0,'#acdfff44');rect(-480,-44,960,94,15,'#ddeeff99')}
  if(f===7){rect(-248,-322,496,236,4,'#bf794a');for(let j=0;j<6;j++)for(let k=0;k<2;k++)rect(-228+j*78,-305+k*77,58,55,1,'#376282');rect(-156,-155,312,46,3,'#833334');c.textAlign='center';c.fillStyle='white';c.font='bold 25px sans-serif';c.fillText('MAHALLE İLKOKULU',0,-124)}
  if(f===2){for(let j=-4;j<=4;j++){rect(j*100-47,-235,94,161,4,'#886553');rect(j*100-34,-215,68,54,14,'#3b3542');for(let k=0;k<5;k++)rect(j*100-47+19*k,-155,19,34,3,k%2?'#fff1cb':'#bd3c30')}}
  if(f===3){for(let j=-5;j<6;j++){let y=-243-j*19;rect(j*104-52,y,106,300,2,'#96604d');rect(j*104-55,y,113,9,1,'#552e35');rect(j*104-19,y+22,38,48,2,'#ffd578')}}
  if(f===0){line(-510,-350,510,-350,3,dark);for(let i=0;i<19;i++){let x=i*55-495;c.beginPath();c.moveTo(x,-350);c.lineTo(x+19,-313);c.lineTo(x+38,-350);c.fillStyle=i%2?'#ee3451':'#2aaaff';c.fill()}}
  if(s.final){for(let j=0;j<44;j++){let x=-465+j*21;oval(x,-100,11,20,j%2?'#177aff':'#f14451');oval(x,-121,10,10,'#ffbd86')}}
  c.restore()
 }
 backdrop.getContext('2d').drawImage(el,0,0)
 }else{c.setTransform(1,0,0,1,0,0);c.drawImage(backdrop,0,0);c.setTransform(dpr,0,0,dpr,0,0)}
 let evening=Math.max(0,1-s.time/30);
 if(evening){c.fillStyle='rgba(32,16,85,'+evening*.38+')';c.fillRect(0,0,w,h)}
 c.save();c.translate(w/2,floor);c.scale(scale,scale);c.translate(-480+Math.sin(t*98)*shake,Math.cos(t*73)*shake*.6);shake*=Math.exp(-20*dt);
 if(s.field===6&&!reduce)for(let j=0;j<65;j++)oval(j*131%960,-550+((j*79+t*91)%570),3,3,'#fff');
 if(s.field===4){let u=Math.cos(s.age*.65)*68;line(480,-375,480+u,-375,6,'white');line(480+u,-375,480+u*.7,-386,6,'white')}
 if(s.rule==='narrow')for(let x of [170,790])line(x,-300,x,-149,7,'#ffdd55');
 if(evening){
  c.save();c.globalAlpha=evening;
  for(let x of [66,894]){glow(x,-159,103,'#ffb326');oval(x,-159,7,7,'#fff2c3')}
  c.restore()
 }
 c.strokeStyle='#ffecce99';c.lineWidth=3;c.beginPath();c.ellipse(480,0,116,31,0,0,tau);c.stroke();
 for(const side of [0,1]){
   c.save();if(side){c.translate(960,0);c.scale(-1,1)}
   const ink='#fff1cc99';
   rect(65,-38,113,83,2,side?'#ff52631c':'#368dff26');
   line(65,-38,178,-38,3,ink);line(178,-38,178,45,3,ink);line(178,45,65,45,3,ink);
   oval(210,2,6,4,ink);c.restore()
 }
 line(480,-55,480,66,3,'#fff5d399');line(63,62,897,62,4,'#ffefcfbb');line(65,-54,895,-54,3,'#ffefd57a');
 for(let i of [0,1]){goal(i);net[i]=Math.max(0,net[i]-dt*2)}
 for(let p of s.p){oval(p.x,3,39,9,'#14153168');oval(p.x,4,28,5,p.i?'#ff405579':'#398cf694')}
 let b=s.b;oval(b.x,3,Math.max(8,21-b.y/30),5,'#14163286');
 if(s.phase==='ready'&&!s.kits){
  trail=[];
  for(let p of s.p){let x=p.x,y=-189;
   c.beginPath();c.moveTo(x-15,y);c.lineTo(x+15,y);c.lineTo(x,y+16);c.closePath();c.strokeStyle='white';c.lineWidth=5;c.stroke();c.fillStyle=p.i?'#f6364a':'#057fff';c.fill();
   const mine=p.i===(s.localSeat??0);
   const label=s.shared?(p.i?'2P':'1P'):mine?'SEN':'';
   if(label){
    const zoom=Math.max(1, .46/scale);
    c.save();c.translate(x,y);c.scale(zoom,zoom);
    rect(-47,-39,94,38,9,dark);c.fillStyle='#fff5cb';c.textAlign='center';c.font='bold 25px sans-serif';c.fillText(p.i?'‹ '+label:label+' ›',0,-11);c.restore()
   }
  }
 }
 if(!reduce&&b.hot>0){trail.push([b.x,-b.y]);if(trail.length>8)trail.shift();for(let i=1;i<trail.length;i++)line(...trail[i-1],...trail[i],i*4,b.kind==='Zirve kafası'?'#ffe146d0':b.last?'#ff8348af':'#89eeffac')}else trail=[];
 for(let p of s.p){
   const kit=s.kits?.[p.i];
   boy(p,t,s.phase==='goal'&&s.scorer===p.i%2,portrait&&!s.team,kit,s.team);
   if(kit){
     let y=-p.y-175-(s.team&&p.i>1?35:0);
     rect(p.x-52,y-20,104,32,9,p.i%2?'#95142d':'#074395');
     c.fillStyle=p.i===s.localSeat?'#ffdf49':'white';c.font='bold 23px sans-serif';c.textAlign='center';c.fillText((p.i===s.localSeat?'★ ':'')+kit.name,p.x,y+4,95)
   }
 }
 const inReach=p=>p&&Math.abs(b.x-p.x)<96&&p.lock===0;
 if(b.y<93&&s.phase==='play'&&(s.shared?s.p.some(inReach):inReach(s.p[s.localSeat??0]))){
 c.save();c.strokeStyle='#ffdc4d';c.lineWidth=3.5;c.beginPath();c.arc(b.x,-b.y,31,0,tau);c.stroke();c.restore()
 }
 if(s.bird&&bird.naturalWidth){let k=s.bird;glow(k.x,-k.y,62,'#ffa921');c.drawImage(bird,k.x-45,-k.y-48-(1-Math.min(1,k.t/.7))*200,90,90)}
 if(b.hot>0)glow(b.x,-b.y,44,'#ffb224');ball(b,portrait);
 if(s.second){glow(s.second.x,-s.second.y,48,'#ffc23e');ball(s.second,portrait)}
 if(s.rule==='post')for(let x of [66,894]){glow(x,-149,47,'#ffaf00');oval(x,-149,9,9,'#ffdd52')}
 for(let q of bits){q.x+=q.v*dt;q.w-=1060*dt;q.y+=q.w*dt;q.life-=dt;c.save();c.translate(q.x,-q.y);c.rotate(q.life*11);c.globalAlpha=Math.min(1,Math.max(0,q.life*4));c.fillStyle=q.col;c.fillRect(-q.r,-q.r,2*q.r,3*q.r);c.restore()}bits=bits.filter(q=>q.life>0&&q.y>-80);
 c.restore();if(flash>0&&!reduce){c.fillStyle='rgba(255,235,155,'+flash*.65+')';c.fillRect(0,0,w,h);flash-=dt}
}
return {images:[bg,...heads,bird],draw,event,reset(){trail=[];bits=[];net=[0,0];flash=shake=0}}
})();
