const C=document.querySelector('canvas'),g=C.getContext('2d'),tau=Math.PI*2;
const gold='#ffd676',mint='#92f4eb',ink='#10172e',white='#fff0c1';
let c=g,seed=427;
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
const rect=(...a)=>R(c,...a),oval=(...a)=>E(c,...a),stroke=(...a)=>line(c,...a),shape=(...a)=>poly(c,...a);
function grad(y,h,...cols){let d=c.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>d.addColorStop(i/(cols.length-1),v));return d}
function glow(x,y,r,col){let d=c.createRadialGradient(x,y,0,x,y,r);d.addColorStop(0,col);d.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,2*r,2*r,d)}
function archPath(x,y,r,b){c.beginPath();c.moveTo(x-r,b);c.arc(x,y,r,Math.PI,tau);c.lineTo(x+r,b);c.closePath()}
function arch(x,y,r,b,col){archPath(x,y,r,b);c.fillStyle=col;c.fill()}
function voussoirs(x,y,r,w,n,colors){
 for(let j=0;j<n;j++){
  let a=Math.PI+j*Math.PI/n+.005,b=a+Math.PI/n-.01;
  c.beginPath();c.arc(x,y,r+w+(j===n>>1?6:0),a,b);c.arc(x,y,r,b,a,true);c.closePath();c.fillStyle=colors[j%colors.length];c.fill()
 }
}
function diamond(x,y,w,h,col){shape([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],col)}
function ivy(x,y,h,scale=1){
 c.save();c.translate(x,y);c.scale(scale,scale);let u=0;
 for(let i=0;i<h;i+=9){
  const v=Math.sin(i/19)*4;stroke(u,i,v,i+10,'#24605b',2);u=v;
  const dir=rand()>.5?1:-1,w=(7+rand()*11)*(1-i/(h*1.35));
  shape([[u,i],[u+dir*w,i+3],[u+dir*w*.7,i+w],[u,i+w*.65]],['#225852','#347969','#417e68','#2a6961'][Math.floor(4*rand())])
 }
 c.restore()
}
function lamp(x,y,l){
 stroke(x,y-l,x,y-12,'#392937',3);glow(x,y,68,'#ff914a52');glow(x,y,29,'#ffc451aa');
 rect(x-9,y-14,18,27,'#51313a',5);rect(x-6,y-11,12,20,'#ffae48',4);rect(x-3,y-8,6,15,'#fff2ae',3);
 shape([[x-14,y-11],[x,y-22],[x+14,y-11]],'#c88852');diamond(x,y+14,5,6,'#be7950')
}
function column(x,y,w,b){
 rect(x-w/2,y,w,b-y,'#152638');rect(x-w/2+6,y,w*.58,b-y,'#233c4c');
 for(let j=y;j<b;j+=64){rect(x-w/2,j,w,3,'#0d2032');rect(x-w/2+3,j+3,w*.6,2,'#3a5661')}
 for(let [d,h,dy] of [[26,14,0],[14,8,15],[8,7,24],[20,22,b-y-22]]){rect(x-(w+d)/2,y+dy,w+d,h,'#32495a',2);rect(x-(w+d)/2,y+dy,w+d,3,'#496373')}
}
function layer(){
 const bg=document.createElement('canvas');bg.width=1680;bg.height=820;c=bg.getContext('2d');c.translate(240,70);seed=427;
 rect(-240,-70,1680,850,grad(-70,810,'#0c132b','#14223e','#192d46','#102638'));
 // Moonlit spillway behind the vaulted hall
 arch(590,300,247,688,'#0b172b');arch(590,300,224,660,grad(70,560,'#246087','#50a4ae','#24536b','#153446'));
 c.save();archPath(590,300,224,660);c.clip();
 glow(600,169,165,'#7cf7db88');oval(600,169,66,66,'#a5e5d6');oval(600,169,59,59,'#508ca0');
 for(let i=0;i<12;i++){c.save();c.translate(600,169);c.rotate(i*Math.PI/6);diamond(0,34,9,24,'#c6f7d7');c.restore()}
 oval(600,169,15,15,'#fff8cf');glow(600,169,65,'#ffedac77');
 for(let k=0;k<2;k++)for(let i=0;i<22;i++){
  let x=355+i*24,y=255+rand()*72+k*47;rect(x,y,29,400,k?'#22516a':'#39778a');shape([[x,y],[x+12,y-24],[x+29,y]],'#346981')
 }
 for(let i=0;i<5;i++){let x=330+105*i;arch(x,381,47,650,'#13354c');voussoirs(x,381,47,9,11,['#336277','#37687b'])}
 for(let i=0;i<7;i++){let x=383+i*74;rect(x,319,17+rand()*18,310,grad(319,315,'#5ca3ac','#39758f','#29516a'))}
 c.restore();
 voussoirs(590,300,225,36,29,['#304761','#364e65','#2b425b','#293d56']);
 for(let x of [350,830])column(x,298,55,655);
 for(let x of [41,1142]){
  arch(x,306,242,675,'#102034');arch(x,306,211,675,grad(95,564,'#0c1832','#203d50','#17425b'));
  voussoirs(x,306,215,32,27,['#21354b','#263b50','#2c4153']);
  for(let z of [-110,0,110]){arch(x+z,320,45,665,'#12293d');voussoirs(x+z,320,46,8,11,['#2b4559','#304959'])}
  for(let z of [-55,55])column(x+z,320,19,653)
 }
 for(let x of [263,920])column(x,299,47,636);
 for(let x of [-26,1214])column(x,46,111,660);
 for(let i=0;i<5;i++){
  let x=515+rand()*158;shape([[x,110],[x+12+rand()*37,110],[x-54,600],[x-270,600]],'#abfbe60a')
 }
 for(let i=0;i<54;i++){let x=rand()*1250-25;if(x<400||x>782)ivy(x,-70,85+rand()*136,.7+rand()*.6)}
 for(let x of [95,455,752,1091])lamp(x,x<400?216:x>800?231:163,300);
 for(let i=0;i<80;i++)oval(rand()*1200,rand()*600,1,1,'#ffc58565');
 c=g;return bg
}
function pier(x,y,w,h){
 rect(x,y,w,h,'#122036');
 for(let j=0;j<h-20;j+=30)for(let a=0;a<w;){
  const wid=Math.min(w-a,45+((a+j)%29));rect(x+a+1,y+j+1,wid-2,27,j%60?'#26384a':'#2c4153',3);a+=wid
 }
}
function ledge(p,style=0){
 const {x,y,w}=p;
 if(style===1){
  for(let a=x+13;a<x+w;a+=w-26){stroke(a,y,a,y-175,ink,5);for(let k=0;k<165;k+=13)rect(a-2,y-k-6,4,8,'#97674d',2)}
  rect(x+5,y+9,w-10,17,'#442935',4);rect(x,y,w,13,'#bb6940',4);
  for(let a=x+5;a<x+w-8;a+=24){rect(a,y+2,18,7,'#dc985d',2)}
  for(let a of [x+7,x+w-19])rect(a,y,12,23,'#956345',3)
 }else{
  rect(x+6,y+11,w-12,27,'#172338',5);rect(x,y,w,22,'#375567',5);
  for(let i=0,n=Math.ceil(w/51);i<n;i++){
   let a=x+i*w/n,b=w/n-2;
   rect(a,y,b,17,i%3?'#699493':'#7a9996',3);rect(a+2,y,b-4,5,'#c2d5ae',2);
   rect(a+2,y+18,b-2,8,'#30485a',2);
   if(i%3===1)diamond(a+b*.5,y+21,4,4,'#da9955')
  }
  for(let i=0;i<4;i++)ivy(x+15+(w-30)*(i/4),y+22,18+rand()*35,.8)
 }
}
function rune(x,y,r,on=true){
 const col=on?(r?mint:gold):'#8a939d';
 if(r){diamond(x,y,12,15,col);diamond(x,y,6,8,ink)}
 else{oval(x,y,12,12,col);oval(x,y,6,6,ink)}
}
function door(x,y,i,a){
 const color=i?mint:gold;
 arch(x,y-79,60,y,ink);arch(x,y-79,51,y,'#775748');arch(x,y-79,42,y,'#102038');
 voussoirs(x,y-79,44,14,11,['#a67750','#997055','#805348']);
 c.save();archPath(x,y-79,42,y);c.clip();
 if(a){rect(x-43,y-128,86,130,grad(y-120,120,'#302545',color,white));for(let j=0;j<4;j++)rect(x-43,y-j*6-5,86,3,'#ffffff70')}
 for(let sign of [-1,1]){
  let u=x+sign*(21+44*a);
  rect(u-21,y-124,42,126,'#402438');
  for(let j=0;j<3;j++)rect(u-19+j*13,y-124,11,130,j===0?'#773c37':'#854b3b');
  for(let h of [25,81]){rect(u-20,y-h,40,7,'#301f2c');for(let q of [-12,12])oval(u+q,y-h+3,2,2,'#f7b864')}
  oval(u-sign*11,y-49,6,6,'#ce8a4d')
 }
 c.restore();
 for(let d of [-1,1]){rect(x+51*d-8,y-81,16,81,'#644849');rect(x+51*d-10,y-83,20,8,'#c18a59',2)}
 diamond(x,y-135,23,26,ink);rune(x,y-135,i);
 if(a)glow(x,y-33,78,color+'55')
}
function gear(x,y,r,a){
 c.save();c.translate(x,y);c.rotate(a);
 for(let k=0;k<12;k++){c.rotate(tau/12);rect(-r*.12,-r*1.1,r*.24,r*.28,'#9e5940',3)}
 for(const [s,col] of [[1,'#d08b48'],[.88,'#693842'],[.73,'#142238']])oval(0,0,r*s,r*s,col);
 for(let k=0;k<8;k++){c.rotate(tau/8);rect(-4,0,8,r*.83,'#c4834b')}
 oval(0,0,r*.33,r*.33,'#874b39');oval(0,0,r*.18,r*.18,gold);c.restore()
}
const bg=layer();
function focus(s){
 const [f,p]=s.players;
 if(!s.latch)return s.held?[726,535,1]:[245,570,0];
 if(!s.flight)return [370,243,0];
 if(!s.drop)return [1024,356,1];
 if(!s.key)return [868,461,1];
 let i=f.entering?1:p.entering?0:active;
 return [gate[i],528,i]
}
function leaves(x,y,h){
 for(let k=0;k<10;k++){
  let u=(rand()-.5)*h*1.6,v=(.3+rand()*.68)*h;
  shape([[x,y],[x+u*.28-4,y-v*.5],[x+u,y-v],[x+u*.5+5,y-v*.55],[x+4,y]],['#17565b','#246964','#348175','#4a9074'][k%4])
 }
}
function paint(s,t){
 seed=821;c.drawImage(bg,-240,-70);
 for(let i=0;i<28;i++){
  let x=422+rand()*345,y=(t*80+i*21)%380+305;
  stroke(x,y,x,y+rand()*18,'#83ece535',1.8)
 }
 // The gatehouse is built into the cistern's central buttress.
 pier(442,455,284,198);arch(586,482,144,587,'#162437');
 c.save();archPath(586,482,133,587);c.clip();pier(442,332,288,213);c.restore();
 for(let x of [472,700])leaves(x,397,42);
 diamond(586,390,38,36,'#172336');diamond(586,390,31,29,'#9b7250');diamond(586,390,27,25,ink);
 if(s.key){glow(586,390,50,'#ffcd6380');diamond(586,390,9,16,gold)}
 else{oval(586,384,7,7,'#b58551');rect(583,388,6,14,'#b58551',2)}
 voussoirs(586,482,133,18,17,['#324a59','#476071','#394d62']);
 for(let i=0;i<2;i++){
  const x=gate[i],p=s.players[i];
  door(x,585,i,s.open);
  if(p.entry===1&&s.finish===0){oval(x,488,17,17,ink);rune(x,488,i)}
  if(s.open&&!reduce)for(let n=0;n<11;n++){
   let v=(t*.64+n*.183)%1;diamond(x+Math.sin(n*42+t)*34,581-v*94,2.4,3.8,white)
  }
 }
 for(let i=0;i<2;i++)ivy(462+i*244,404,57);
 const q=s.tiles;
 for(let i of [0,1,4,5,7]){
  const a=q[i];if(i<2) pier(a.x+9,a.y+20,a.w-16,100);
  else{
   let left=i===4?0:i===5?0:1;
   let ax=left?a.x+116:a.x+15;
   const base=i===4?129:i===5?277:1119;
   stroke(ax,a.y+9,base,a.y+82,'#192136',24);
   stroke(ax,a.y+9,base,a.y+82,'#704a3e',12);
   stroke(base,a.y+79,base,a.y+85,'#cb9364',14);
   leaves(i===7?1155:a.x+16,a.y,35);
   
   
   if(i===5)column(277,310,40,590);
   if(i===4)column(129,405,43,590);
   if(i===7)column(1119,410,57,646)
  }
  ledge(a)
 }
 leaves(24,585,51);leaves(67,585,24);leaves(455,585,27);leaves(747,585,28);
 if(q[2].live){let w=q[2].w;rect(290,585,w,16,'#5d3a3a',3);for(let i=0;i<w-3;i+=14)rect(290+i,585,Math.min(12,w-i),9,'#e1a460',2)}
 for(let j of [3,6]){
  let a=q[j];if(s.lift){c.save();c.globalAlpha=s.lift;ledge({...a,y:490+(1-s.lift)*180},1);c.restore()}
  gear(a.x+13,318,13,s.lift*5);gear(a.x+a.w-13,318,13,s.lift*5)
 }
 for(let i of [0,1]){
  let x=i?1012:368,y=i?395:300,col=i?mint:gold;
  rect(x-8,y-53,16,53,'#644348');rect(x-18,y-12,36,12,'#c1874a',3);
  const lit=i?s.drop:s.flight;
  glow(x,y-57,lit?66:42,col+(lit?'aa':'45'));
  oval(x,y-57,23,23,'#946045');oval(x,y-57,19,19,ink);rune(x,y-57,i);
  if(lit)oval(x,y-57,5,5,white)
 }
 const press=s.held||s.latch;
 rect(215,press?579:570,60,press?7:16,'#8d5636',4);rect(215,press?579:570,60,5,gold,3);
 if(!press)rune(245,551,0);
 gear(727,548,32,(s.latch?4.5:0)+s.lift*3+s.bridge*1.45);
 if(!s.latch)rune(727,548,1);
 if(s.light){if(s.flight<1)stroke(368,243,503,226,gold,3);glow(368,243,70,'#ffce6580')}
 // Brackets mark both perches, even after the crow has fled.
 for(let [x,y] of [[503,258],[887,344]]){
  for(let dx of [-24,50]){stroke(x+dx,y,x+dx,-55,'#2d2937',4);stroke(x+dx-1,y,x+dx-1,-55,'#936643',1.2)}
  stroke(x-30,y,x+58,y,'#9e623e',12);stroke(x-32,y-4,x+57,y-4,'#e9ad66',4)
 }
 const a=s.flight*s.flight*(3-2*s.flight),u=Math.min(1,s.drop*.66);
 let bx=503+384*a+400*u,by=226+86*a-Math.sin(a*Math.PI)*132-u*205;
 if(!s.flight){
   const theft=reduce?1:clamp(s.time/1.25,0,1);
   bx=586-83*theft;by=375-149*theft-Math.sin(theft*Math.PI)*54;
   if(theft===1){bx+=Math.sin(t*1.8)*3;by-=Math.abs(Math.sin(t*2.3))*5}
 }
 if(u<1)Kuzgo.ciz(c,bx,by,84,(s.flight&&s.flight<1||s.drop||s.time<1.25)?t:t*.085,{yon:s.drop||s.flight<1&&s.flight?1:-1,kanat:8});
 if(!s.key){
  let d=Math.min(1,s.drop/.8),x=s.drop?868:bx+(a>0&&a<1?21:-20),y=s.drop?326+125*d*d-(d===1?Math.sin(Math.min(1,(s.drop-.8)/.29)*Math.PI)*13:0):by+14;
  glow(x,y,32,'#ffce5788');oval(x,y,10,10,gold);oval(x,y,5,5,'#643d3d');rect(x-3,y+5,6,25,gold,2);rect(x,y+23,11,6,gold)
 }
 if(s.wind){let p=s.players[1];for(let i=0;i<4;i++){
  let x=p.x+p.face*(22+i*21+(.4-s.wind)*160),y=p.y-43+i*6;
  curve(c,x,y,x+12*p.face,y-10,x+21*p.face,y+6,x+40*p.face,y,mint,3)
 }}
 for(let p of s.players){
  if(p.entry>=1)continue;
  c.save();c.globalAlpha=1-p.entry*p.entry;
  let x=p.x;if(s.players[0].on===s.players[1].on&&Math.abs(s.players[0].x-s.players[1].x)<42)x+=(p.role?1:-1)*(42-Math.abs(s.players[0].x-s.players[1].x))*.5;
  if(!p.role)glow(x,p.y-37,67,'#ffb74445');
  person(c,{...p,x,y:p.y-p.entry*19,scale:1.08-.62*p.entry},t,mode==='solo'&&active===p.role&&!p.entering,{light:s.light,reduced:reduce});c.restore()
 }
 const [x,y,r]=focus(s);
 if(!s.finish&&!s.players[r].entering&&!(s.held&&!s.latch&&mode==='solo'&&active===0)){
  let h=y-39+Math.sin(t*4)*4;
  shape([[x-9,h-8],[x,h+3],[x+9,h-8]],r?mint:gold)
 }
 // Deep water and broken reflected highlights
 rect(-250,646,1700,210,grad(646,120,'#237283','#133554','#10182f'));
 for(let i=0;i<154;i++){
  let x=rand()*1530-150,y=646+rand()*80;
  rect(x+Math.sin(t*1.7+i)*9,y,rand()*40+3,2,(Math.abs(x-600)<126&&s.key)?'#eace8190':'#62d5c955',1)
 }
 for(let j=0;j<60;j++){let x=j*23-69;stroke(x,646+Math.sin(t*2+j)*2,x+24,646+Math.sin(t*2+j+1)*2,'#6fcebd',3)}
}
