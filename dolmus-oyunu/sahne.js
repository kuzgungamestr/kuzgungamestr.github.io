// Ankara • metre tabanlı perspektif ve iki araç görünüşü
window.mahalle=function(canvas,M){
 const c=canvas.getContext('2d',{alpha:false}),ink='#14263c',ivory='#fff3ce',glass='#224661',gold='#ffbe39';
 const bird=new Image();bird.src='/img/kuzgo.webp';
 const {sin,cos,PI,floor,abs,min,max}=Math,cl=u=>Math.min(1,max(0,u)),mix=(a,b,t)=>a+(b-a)*cl(t);
 let blue,W,s,time,night,line,wide,r;
 function fill(k,l){c.fillStyle=k;c.fill();if(l){c.lineWidth=l;c.strokeStyle=ink;c.stroke()}}
 function box(k,x,y,w,h,r=0,l=0){
  if(!r&&!l){c.fillStyle=k;c.fillRect(x,y,w,h);return}
  c.beginPath();c.roundRect(x,y,w,h,r);fill(k,l)
 }
 function oval(k,x,y,w,h=w,l=0){c.beginPath();c.ellipse(x,y,w,h,0,0,2*PI);fill(k,l)}
 function poly(k,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();fill(k)}
 function pen(k,z,...p){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.lineWidth=z;c.strokeStyle=k;c.stroke()}
 function text(t,k,x,y,n,w=500){c.fillStyle=k;c.font='800 '+n+'px Rubik, sans-serif';c.textAlign='center';c.fillText(t,x,y,w)}
 function shade(y,h,k,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,k);g.addColorStop(1,b);return g}
 function at(x,y,z=1){c.save();c.translate(x,y);c.scale(z,z)}
 function end(){c.restore()}
 function kuzgo(x,y,w){if(bird.naturalWidth)c.drawImage(bird,x-w/2,y-w,w,w)}
 const sky=[['#4ba8d6','#ffdb9d'],['#43b9e6','#e4f7fd'],['#647b95','#cbd8da'],['#091e34','#4e8390'],['#a76e9c','#ffb471'],['#6569a2','#ffd9a3'],['#45587f','#ffb884'],['#4e91b1','#ffd396']];
 function panorama(){
  box(shade(0,270,...sky[s.id]),-W/2,0,W,320);
  let offset=-sin(s.position/70)*34-M.locate(s,s.position).h*52-(s.lane-.5)*32;
  at(offset,0);
  if(s.id!==2)oval(night?'#f8edd1':'#fff2bd',(s.id>=4||s.id===1?-1:1)*W*.29,116,41);
  for(let j=-5;j<=5;j++){
   let y=80+sin(j*45)*52;
   for(let i=-2;i<=2;i++)oval(s.id===2?'#475975aa':'#fff8dc70',j*270+i*26,y+abs(i)*5,33,21-abs(i)*5)
  }
  for(let n=0;n<2;n++){
   for(let j=-60;j<60;j++){
    const x=j*30;if(abs(x+offset)>W/2+40)continue;const y=210+17*n+18*sin(j*.43+n)+6*cos(j*1.2);
    box(n?'#667e92':'#97abb4',x,y,31,95);
    for(let i=0;i<3;i++){let h=5+cos(x+i)*5;box(i%2?'#cdb6a1':'#f3d4af',x+i*10,y-h,9,h+9)}
   }
  }
  // Hat siluetleri
  const district=M.current(s)?.name;
  if(s.id===7&&!busy()){
   // Staggered hillsides, courtyards, apartment blocks and tiled roofs.
   for(let row=0;row<3;row++){
    const step=20+row*9;
    for(let i=-Math.ceil((W/2+140)/step);i<=Math.ceil((W/2+140)/step);i++){
     const seed=i*73+row*19, x=i*step+row*9;
     const y=189+row*29-39*sin(x/130)-13*cos(x/55)+6*sin(seed);
     box(['#9c8670','#817864','#596952'][row],x,y,step+1,116);
     if(abs(seed)%7===1){oval('#496854',x+9,y-7,10,20);continue}
     const w=step-3-3*cos(seed),floors=abs(seed)%5===2?3:1+abs(seed)%2,top=y-floors*11-3;
     box(['#d99470','#e1c596','#ca8068','#99aaa0','#edd9b6'][abs(seed)%5],x,top,w,y-top+3);
     box('#583d4038',x+w*.74,top,w*.26,y-top+3);
     if(floors<3)poly(row===0?'#9b6656':'#a34932',x-2,top,x+w*.46,top-w*.23,x+w+2,top);
     else box('#e9cfaf',x-1,top-3,w+2,4);
     if(i%4===0)box('#795047',x+3,top-8,3,8);
     for(let k=0;k<floors;k++)for(let j=0;j<3;j++)box('#465668',x+w*(.1+j*.3),top+4+k*11,w*.14,6)
    }
   }
   if(district==='Abidinpaşa'){
    at(-97,232,.72);
    oval('#54674d',0,43,115,37);
    for(let k of [-62,54]){box('#e6d3ae',k,-82,8,116);poly(ink,k,-82,k+4,-104,k+8,-82);box('#c39161',k-3,-52,14,5)}
    oval('#457174',0,-14,44,34);pen(gold,2,0,-48,0,-57);
    box('#f2dcb2',-47,-15,94,54);box('#ac7254',-49,-16,98,5);
    for(let j=-3;j<=3;j++){oval(ink,j*12,3,3,5);box(ink,j*12-3,3,6,12)}
    for(let j=-6;j<=6;j++)oval(j%2?'#4b6950':'#3a604f',j*12,37,13,15);
    end()
   }
  }
  if(night)for(let i=0;i<87;i++)oval('#fff6cf95',((i*73)%1300)-650,18+(i*47)%120,1.1);
  if(s.id===2){
   for(let j of [-1,1])for(let i=0;i<6;i++){
    let x=j*(112+46*i),h=66+24*sin(i*14);
    box('#607387',x,239-h,42,h);for(let y=249-h;y<226;y+=12)box('#bccbc9',x+5,y,31,4)
   }
   for(let j=-8;j<9;j++)oval('#58746b',j*25,240-abs(j)*2,25,13)
  }
  if(s.id===0&&district!=='Ulus'){
   pen(ink,2,-330,94,0,139,330,88);
   for(let i=-2;i<=2;i++){
    let x=i*118+(time*12)%118,y=139-abs(x)*.145;
    pen(ink,2,x,y,x,y+15);box('#bc4637',x-14,y+13,28,22,6,2);box(glass,x-11,y+15,22,11,3)
   }
  }else if(s.id===1){
   for(let k of [-1,1]){
    box('#dbd0bd',k*94-3,129,6,95);poly(ink,k*94-5,129,k*94,93,k*94+5,129)
   }
   oval('#59677b',0,202,52,45);box('#dfd5c6',-56,200,112,41);
  }else if(s.id===5&&district!=='Ulus'){
   oval('#476453',0,258,181,47);
   for(let k=-8;k<9;k++)oval(k%2?'#284b41':'#386046',k*16,234+abs(k)*1.2,15,15);
   for(let k=0;k<4;k++)box(k%2?'#d4ae79':'#bd9464',-86-k*4,217+k*4,172+8*k,4);
   box('#b88859',-84,149,168,72);box('#ebd0a0',-91,143,182,13);
   for(let x=-76;x<=76;x+=15)box('#715347',x,157,8,54);
   pen(ink,2,64,145,64,92);box('#c83940',64,94,32,19);oval(ivory,75,103,6);oval('#c83940',77,102,5);text('★',ivory,84,106,8)
  }
  if(s.id===2||s.id===4){
  // Atakule and the crenellated silhouette of the citadel
  at(82,222,.81);box('#c6b8a9',-6,-116,12,122);box(ink,-1,-162,2,64);
  oval('#efddbc',0,-121,20,12);box(ink,-25,-118,50,10,5);box('#fbd89e',-20,-107,40,5,2);end();
  }
  if(s.id===3||s.id===4||district==="Ulus"){
  for(let i=0;i<6;i++)box('#946452',-165+12*i,176+abs(i-3)*4,13,66);
  for(let i=0;i<12;i++)box('#946452',-165+6*i,172+abs(floor(i/2)-3)*4,4,9);
  }
  if(district==='Ulus'){
   at(5,236);box('#665048',-29,-58,58,60);box('#bea37d',-37,-60,74,9);
   oval('#374542',0,-82,32,13);pen('#374542',11,21,-83,30,-105,41,-100);
   for(let x of [-22,18])pen('#374542',6,x,-80,x+3,-59);
   oval('#374542',-4,-115,7);pen('#374542',12,-4,-109,-2,-86);end()
  }
  if(district==='AŞTİ'||s.id===6&&!s.index){
   box('#465865',-138,232,276,36);box('#41617b',-132,162,264,75);for(let i=-4;i<=4;i++)box('#95bbbe',i*29-12,184,24,50);
   box('#ead4af',-139,153,278,9);text('A Ş T İ',ivory,0,179,18)
  }
  end()
 }
 let origin,points,width;
 function point(d,x=0){
  let a=points.get(d);
  if(!a){
   const z=13/(13+max(-8,d)),p=M.locate(s,s.position+d);
   const bend=(p.x-origin.x)*cos(origin.h)+(p.y-origin.y)*sin(origin.h);
   const slope=M.grade(s.position+d*.53,s.id)*cl((149-d)/74);
   a=[(bend*(s.v9?27:19)-(s.lane-.5)*225)*z-55*s.steer*(1-z),239+377*z-slope*d*z*(s.v9?41:30),z];points.set(d,a)
  }
  const scale=width+(1-width)*cl(1-d/12);
  return [a[0]+x*a[2]*scale,a[1],a[2]]
 }
 function strip(k,d,e,x,y){
  const a=point(d,x),b=point(e,x),f=point(e,y),g=point(d,y);
  poly(k,a[0],a[1],b[0],b[1],f[0],f[1],g[0],g[1])
 }
 const shops=['SİMİT','BERBER','TİFTİK','ÇİÇEKÇİ','TURŞUCU','ECZANE','BAKKAL','KİTAP','DÖNER','TERZİ'];
 const colors=['#d5825d','#fff0c4','#f4b854','#a6cfc7','#c68a84','#f3dab4'];
 function historic(){return /Ulus|Kale|Samanpazarı|Hamamönü|Opera/.test(M.current(s)?.name)}
 function busy(){return /Kızılay|Kolej|Kurtuluş|Sıhhiye/.test(M.current(s)?.name)}
 function building(d,n,side){
  const hill=s.id===7&&s.index<4,terminal=M.current(s)?.name==='AŞTİ';

  const j=abs(n+side*33+s.id*13),store=j%10,col=historic()?"#fff2d8":hill?["#d28d6b","#edc08e","#f7e5c7","#91b7aa"][j%4]:busy()?"#82a5b7":colors[(j*5)%6],trim=['#b7453d','#117b7e','#314979'][j%3];
  let [x,y,z]=point(d,side<0?-486:284),[X,Y,Z]=point(d+11.8,side<0?-486:284),h=hill?124+j%4*57:historic()?162+j%2*54:busy()?352+j%3*55:206+(j%4)*71;
  if(x*side>W/2+800)return;
  // Facade faces the street, end wall faces the camera.
  at(x,y,z);c.scale(side,1);
  if(terminal&&side===1){
   box('#196580',0,-178,310,178);box(ivory,-10,-180,325,12);text('PERON 0'+(1+j%8),ivory,153,-129,32);
   box(ivory,18,-109,249,98,14,2);box(glass,22,-104,237,64,12);box('#229189',18,-41,245,15);
   for(let k of [55,205])oval(ink,k,-13,16);end();return
  }
  if(hill){box('#936052',224,-h-35,22,34);pen(ink,3,94,-h,94,-h-59,119,-h-67);oval(ivory,106,-h-57,18,8,2)}
  if(hill||historic()||j%5===2)poly('#943f30',-8,-h,155,-h-72,318,-h);
  box(col,0,-h,310,h);box('#47354636',0,-h,310,h);
  box('#7b3e39',-4,-h-9,322,11);
  for(let a=0;a<5;a++)for(let b=98;b<h-35;b+=66){
   box('#fff3cf',12+a*59,-b-40,34,47);box(night&&a%2?'#ffd591':glass,15+a*59,-b-37,28,39);
   box('#a6c8ce',28+a*59,-b-37,2,39);
  }
  if(historic()){for(let i=0;i<6;i++)box('#683c30',i*60,-h,9,h-62);box('#653931',0,-h+57,309,10)}else if(j%4===0){
   for(let y=95;y<h-35;y+=66){
    box(trim,3,-y,300,10);for(let x=5;x<304;x+=14)box(ink,x,-y-17,2,19);
    box(ink,3,-y-18,300,3);box('#be7649',64,-y-8,38,11);oval('#4c984e',83,-y-12,19,8)
   }
  }else if(j%4===1){
   box('#3b6175',112,-h,76,h-76);for(let b=99;b<h;b+=55)box('#93c1d0',115,-b,70,5)
  }else if(j%4===3){pen(ink,3,157,-h,157,-h-47,174,-h-62);oval(ivory,171,-h-43,24,12,2)}
  box(trim,0,-75,310,69);for(let a=0;a<5;a++)box(glass,8+60*a,-60,52,60);end();
  function face(k,a,b,lo,hi){
   function vertex(i,v){c.lineTo(mix(x,X,i),mix(y,Y,i)-v*mix(z,Z,i))}
   c.beginPath();vertex(a,lo);vertex(b,lo);vertex(b,hi);vertex(a,hi);fill(k)
  }
  face(col,0,1,0,h);face('#93422f',0,1,h,h+9);face('#693f4340',0,1,h-10,h);
  for(let b=96;b<h-35;b+=66){
   for(let i=0;i<4;i++){
    let a=i*.24+.05;
    face('#fff2d6',a-.014,a+.18,b-5,b+44);face(night&&(j+i)%3?'#ffda84':glass,a,a+.16,b,b+40);
    face('#9ec2cb',a+.072,a+.085,b,b+40);
    if(i===1&&j%2){face('#5b4141',0,.52,b-7,b);face('#ffefd8',0,.52,b+12,b+16);for(let m=0;m<6;m++)face(ink,m*.09,m*.09+.009,b,b+12)}
   }
  }
  if(hill&&n%3===0){
   const [px,py]=point(d,side*268),[qx,qy]=point(d+25,side*268);
   pen('#4c4139',5*z,px,py,px,py-z*253);
   for(let k of [230,248])pen('#313545',max(.8,1.8*z),px,py-z*k,(px+qx)/2,(py+qy)/2-k*(z+Z)*.33,qx,qy-k*13/(38+d))
  }
  if(busy()&&z>.16){at(x,y-h*z*.76,z);box('#15364f',-23,-21,54,100,4);for(let i=0;i<3;i++)text(['E','G','O'][i],ivory,4,6+i*28,24);end()}
  if(historic())for(let i=0;i<=4;i++)face('#613d33',i*.24,i*.24+.035,88,h);
  if(busy())for(let y=98;y<h;y+=66)face('#335466',0,1,y-9,y);
  face(glass,.02,.98,0,60);face(trim,0,1,60,88);
  for(let a=0;a<10;a++)face(a%2?ivory:trim,a/10,(a+1)/10,46,59);
  for(let i=0;i<4;i++)face('#ffd49e',.22*i+.05,.22*i+.07,0,46);
  if(abs(x-X)>25){at((x+X)/2,(y+Y)/2-73*(z+Z)/2);c.rotate(Math.atan((y-Y-73*(z-Z))/(x-X)));text(shops[store],ivory,0,5*z,15*z,abs(x-X)*.9);end()}
 }
 function street(){
  points=new Map();origin=M.locate(s,s.position);
  width=historic()?.82:busy()?1.16:s.id===7?.9:s.id===2?1.08:1;
  panorama();box(night?'#2b3947':'#707778',-W/2,268,W,520);
  for(const side of [-1,1]){
   for(let i=0;i<14;i++){
    const x=side*(142+110*i),y=270+9*cos(i*7);
    box(night?'#23384d':'#556e61',x-58,y-24,116,77);
    for(let b=0;b<4;b++)oval(night?'#1d3843':'#54755c',x-46+30*b,y-21+6*sin(i+b),22,17)
   }
  }
  const st=M.current(s),turn=st.junction-s.position;
  if(s.v9)width*=s.via?1.09:[.94,1,1,.92,.96,1.08,1.12,.97][s.id];
  for(let i=180;i>=-6;i-=2){
   strip(night?'#344154':historic()?'#8b7e75':s.id===2?'#475969':'#515d6b',i,i+2,-440,245);
   if(i>=90)strip('rgba(151,167,172,'+(.75*cl((i-90)/75))+')',i,i+2,-440,245);
   if(i>0&&i<62&&historic())for(let k=-4;k<3;k++)strip('#e1bda529',i,i+1.8,k*70+i%4*8,k*70+66+i%4*8)
  }
  if(s.id===2||s.id===0){
   for(let i=0;i<42;i+=3)strip(s.id===2?'#cee6f222':'#fffff411',i-s.position%3,i+1-s.position%3,34,108)
  }
  if(s.id===7&&!busy()||s.id===2){
   for(const side of [-1,1])for(let j=7;j>=0;j--){
    const d=j*5+6-s.position%5;
    at(...point(d,side*636));box('#6c665b',-172,-66,344,67);
    for(let l=0;l<4;l++)for(let i=0;i<7;i++)box((i+l)%3?'#bfae94':'#ad9678',-171+i*49+l%2*15,-64+l*16,47,14);
    box('#d8c5a6',-172,-72,344,8);end()
   }
  }
  if(st.angle&&turn>-5&&turn<95){
   const dir=Math.sign(st.angle);
   strip(night?'#344154':'#515d6b',turn-3,turn+4,-dir*2000,0);
   for(let k=0;k<6;k++)strip('#f3daa4',turn,turn+.13,-dir*(510+150*k),-dir*(573+150*k));
   for(let k=0;k<8;k++)strip('#fcf2ce',turn-2+k*.75,turn-1.65+k*.75,-dir*458,-dir*491)
  }

  for(let i=130;i>=-5;i-=i>40?5:1){
   let h=i>40?5:1;

   for(let j of [-1,1]){
    const shift=j<0?-202:0;
    if(j<0){strip('#394859',i,i+h,-438,-237);strip(gold,i,i+h,-238,-234)}
    strip('#ebd6b3',i,i+h,248*j+shift,320*j+shift);
    strip((floor(s.position+i)%4+4)%4<2?'#efebe1':'#384359',i,i+h,239*j+shift,250*j+shift);
    strip('#e6e4de',i,i+h,228*j+shift,231*j+shift)
   }
  }
  for(let i=0;i<105;i+=7)strip('#ffefd0',i-s.position%7,i+3.6-s.position%7,-3,3);
  const a=M.current(s),cross=a?a.mark-s.position:-10;
  if(cross>-4&&cross<102&&r.signal){
   strip('#535e72',cross,cross+8,-900,900);
   if(r.red){
    at(...point(cross+4,(r.t/3.8-.5)*880));
    box('#e6a636',-83,-52,166,42,12,3);box(ink,-48,-79,92,33,10);
    for(const k of [-1,1]){box('#7cb4c7',k*21-18,-74,36,22,4);oval(ink,k*50,-13,14);oval(ivory,k*50,-13,6)}
    end()
   }
   for(let x=-210;x<220;x+=42)strip(ivory,cross-1,cross+1,x,x+22)
  }
  if(r.red&&cross>-2&&cross<62){
   for(let j=0;j<2;j++){
    let u=cl((r.t-j*.18)/3.4);
    at(...point(cross-.3,246-u*487));person({id:j+3},0,0,1.2,sin(time*12));end()
   }
  }
  if(cross>-4&&cross<100&&r.bump){
   const mid=((a.kind==='B'?1-a.lane:a.lane)-.5)*450;
   for(let x=-88;x<88;x+=16)strip(x%32===-8||x%32===24?ink:gold,cross,cross+.9,mid+x,mid+x+16);
  }
  if((s.id===3||s.id===4)&&historic()){
   for(let i=1;i<38;i+=2)strip('#25263429',i-s.position%2,i-s.position%2+.06,-225,225)
  }
  if(a&&r.delta<92){
   strip('#ffc03985',r.delta-5,r.delta+5,27,227);
   for(let i of [-5,0,5])strip(gold,r.delta+i,r.delta+i+.24,27,227);
  }
  for(let n=floor(s.position/12)+8;n>=floor(s.position/12)-1;n--){
   let d=n*12-s.position;
   for(let side of [-1,1]){
    if(d>-16&&(!st.angle||side===Math.sign(st.angle)||d+12<turn-3||d>turn+4)&&(!r.signal||d+12<cross||d>cross+8))building(d,n,side);
    let e=d+9;if(e<-4)continue;
    if((busy()||n%2===0)&&(!r.signal||e<cross||e>cross+8)){
     for(let k=0;k<(busy()?3:1);k++){
      let dWalk=e-2-k*1.3+sin(time*.8+n)*.6;
      if(dWalk<-3)continue;
      at(...point(dWalk,side*(262+k*5+(side<0?202:0))));person({id:abs(n*13+5*k+side*2+s.id*19)},0,0,1.1,sin(time*6+k));end()
     }
    }
    if(e<55&&side===1&&(!r.signal||abs(e-cross)>12)&&abs(e-r.delta)>7&&n%4===0){
     at(...point(e,214));box(ink,-25,-25,53,27,4);box('#ad644c',-26,-57,54,48,8);box(glass,-21,-52,44,19,4);
     box('#ffd388',-21,-23,12,6);box('#ffd388',10,-23,12,6);end()
    }
    if(e<48&&side===1&&n%3===0){
     at(...point(e,260));
     const name=a?.name;
     if(busy()){
      box(ink,-3,-174,6,174);box('#bc3436',-32,-194,64,53,12);text('M',ivory,0,-155,42);
      box(ink,-42,-138,84,22,3);text(name,ivory,0,-121,14,79)
     }else if(s.id===5||name==='Bahçelievler'){
      box('#674134',-25,-36,50,7);box(ink,-2,-36,4,36);pen(ink,3,0,-34,0,-99);poly('#cf5341',-49,-81,0,-105,49,-81);text('KAFE',ivory,0,-84,12)
     }else if(name==='AŞTİ'){
      box('#c87235',-19,-40,37,38,5,2);pen(ink,3,-7,-39,-7,-58,7,-58,7,-39)
     }
     end()
    }
    at(...point(e,side<0?-455:253));
    if((n+side)%3){
     box('#704439',-5,-95,10,97);oval('#17614e',0,-115,39,58);oval(s.id===4?'#db7633':'#52984f',-7,-131,33,44);oval(s.id===4?'#f8bb49':'#96bd52',-15,-148,20,23)
    }else{if(night){const x=-side*54;poly('rgba(255,217,137,.075)',x-14,-187,x+14,-187,x+72,0,x-72,0);oval('rgba(255,214,127,.14)',x,0,72,10);oval('rgba(255,231,157,.20)',x,-188,27,18)}pen(ink,5,0,0,0,-170,-side*23,-193,-side*54,-193);box(night?'#ffef9d':ink,-side*54-17,-195,34,10,4)}
    end()
   }
  }
  // Route features are projected with the road in both cameras.
  if(s.v9){
   if((s.id===7&&s.index===2||s.id===6&&s.index===1||s.id===2&&s.index===3)&&turn>1&&turn<92){
    at(...point(turn+5,-72));
    for(const side of [-1,1]){
     box('#475364',side*437-28,-367,56,370,3,4);
     box('#bbaf99',side*437-24,-362,20,360);
     for(let k=0;k<4;k++)box(k%2?ink:gold,side*437-26,-90+k*20,52,19)
    }
    box('#474d59',-1250,-440,2500,94,3,4);box('#b9b5a8',-1250,-437,2500,54);
    for(let n=-12;n<13;n++)pen(ink,5,n*90,-439,n*90,-480);
    pen(ink,6,-1200,-480,1200,-480);box('#185482',-170,-448,340,80,6,4);text(st.street+'  ↑',ivory,0,-397,32,320);end()
   }
   if((s.id===6||s.id===5)&&s.index===2&&turn>5&&turn<90){
    at(...point(turn,-226));oval('#ded0aa',0,0,86,18,3);oval('#488763',0,-6,78,14);
    pen(ink,5,0,-6,0,-95);oval('#1768a9',0,-111,34,34,4);text('↻',ivory,0,-96,44);end()
   }
   if(st.angle&&turn>1&&turn<55){
    const sign=Math.sign(st.angle);
    for(let n=2;n>=0;n--){
     const d=turn-4-5*n;if(d<2)continue;
     at(...point(d,12));c.scale(sign,1);
     const k=s.aligned?'#64eed0':'#fff1c3';
     poly(k,-44,-4,1,-4,1,-12,47,0,1,12,1,4,-44,4);end()
    }
   }
  }
  if(st.angle&&turn>2&&turn<80){
   const side=Math.sign(st.angle);
   at(...point(turn+1,side*(side<0?475:262)));
   pen(ink,6,0,0,0,-168);
   box('#125572',-96,-206,192,56,5,3);box('#f7e9bb',-90,-162,180,4);
   text((side>0?'↱ ':'↰ ')+st.street,ivory,0,-173,22,176);end()
  }
  if(st.angle&&turn>-2&&turn<72){
   const side=Math.sign(st.angle);
   for(let i=0;i<3;i++){
    at(...point(turn+4*i,-side*(side>0?456:252)));
    pen(ink,6,0,0,0,-84);box(gold,-25,-104,50,37,4,2);pen(ink,7,-side*8,-98,side*7,-86,-side*8,-73);end()
   }
  }
  if((s.event===2||s.event===3)&&r.delta<76){
   at(...point(max(1,r.delta+1),317));
   if(s.event===2){box('#6b4532',-81,-57,152,57);for(let j=-4;j<=4;j++){box(j%2?ivory:'#ba4439',j*18,-125,18,33,3);oval(j%2?'#d45a35':'#93b453',j*17,-56,10,9)}}
   else {box(gold,-42,-131,84,46,6,2);text('OKUL',ink,0,-101,23);person({id:2},0,0,.85,sin(time*4))}
   end()
  }
  if(r.rival&&r.rivalLeft>0){
   const d=r.delta-r.rivalLeft*4.5;
   if(d>2&&d<84){
    at(...point(d,-122));box(ink,-61,-45,122,44,9);box('#f7cf79',-65,-151,130,130,11,3);box(glass,-57,-138,114,56,7);text('06 • RAKİP',ivory,0,-104,16);
    box('#c45b3b',-65,-70,130,34);for(const j of [-1,1])box('#fff2a9',j*48-9,-57,18,10);end()
   }
  }
  // Opposing lane, separate from playable traffic.
  const spacing=busy()||s.id===6||s.id===7?17:s.id===3?42:s.id===0?25:32,flow=s.position+s.time*8+2*sin(time*.85);
  for(let i=3;i>=0;i--){
   const d=spacing*(i+1)-flow%spacing-6;
   if(d>99||d< -4||r.signal&&r.red&&d>=cross-2&&d<cross+10)continue;
   const type=(floor(flow/spacing)+i+s.id)%7;
   const paint=['#e3e7de','#f0af33','#b75248','#51a2a4','#fcf1dd','#1580b3','#f8e8c5'][type],top=type>=3?-121:-90;
   at(...point(d,-335+12*sin(time+i)));oval('#121c3266',0,0,83,10);
   if(type===4){
    box(ink,-8,-50,16,52,8);oval('#bc5037',0,-47,21,23,2);oval(ink,0,-91,18);box('#6a9ca8',-15,-95,30,9,3);
    pen(ink,10,-23,-56,0,-73,23,-56);oval(ivory,0,-45,9);end();continue
   }
   for(const x of [-55,55])box(ink,x-11,-28,22,30,4);
   box(paint,-63,top,126,-top-23,15,3);box(glass,-55,top+7,110,-top-54,8);
   if(type>=3){box(ink,-53,top+4,106,22,4);text(type===3?'EGO  •  413':type===5?'DOLMUŞ':'SERVİS',gold,0,top+20,14)}
   if(type===1){box(gold,-22,top-14,44,15,3,2);text('TAKSİ',ink,0,top-2,11)}
   box(paint,-74,-53,148,39,8,3);box(ink,-32,-36,64,17,6);
   for(const x of [-55,55]){box(ivory,x-12,-43,24,13,4);if(night)oval('#ffef9870',x,-34,23,16)}
   box(ivory,-17,-24,34,9,2);end();
  }
  if(night||s.id===2)box(night?'#12233530':'#25456c25',-W/2,0,W,760);
  if(night||s.id===2){
   for(let side of [-1,1]){
    const shift=(s.lane-.5)*450;
    let [x,y]=point(1,shift+side*65),[a,b]=point(s.gear.lamp?45:26,shift+side*74+s.steer*65);
    poly(shade(b,y-b,'#fff4ae02',night?'#ffec9290':'#def2ff41'),x-36,y,a-66,b,a+66,b,x+36,y);
    if(s.id===2)for(let k=0;k<17;k++){
     let [X,Y,z]=point((k*3+51-s.position%51)%51,side*170);
     oval('#d2eafa55',X,Y,39*z,3*z)
    }
   }
  }
  if(r.signal&&cross>-4&&cross<110){
   at(...point(cross,167));pen(ink,7,65,0,65,-202,0,-202);box(ink,-21,-210,42,103,10);
   for(let i=0;i<3;i++)oval((r.red?0:r.amber?1:2)===i?['#ff3b38',gold,'#52ff99'][i]:'#454755',0,-191+32*i,13);end()
  }
  if(r.car!=null&&r.car>s.position-3){
   at(...point(r.car-s.position,(a.lane-.5)*450));
   box(ink,-66,-38,132,38,8);box('#a13640',-58,-85,116,68,18,3);box(glass,-49,-78,98,33,9);
   box('#e6594b',-72,-49,144,36,9,3);for(let i of [-1,1])box(r.slowing?'#ff332a':'#ffca82',i*54-12,-42,24,13,5);
   box(ivory,-20,-35,40,13,2);end();
   let gap=r.car-s.position;
   if(gap>0&&gap<27){
    const [x,y,z]=point(gap,(a.lane-.5)*450);
    at(max(43-W/2,min(W/2-43,x)),min(337,y-104*z));
    box(gap<12?'#ae2b34':ink,-41,-24,82,27,9);text('▲ '+Math.ceil(gap)+' m',ivory,0,-5,16);end()
   }
  }
  if(a&&r.delta<40&&r.delta>-5){
   const q=point(r.delta,119);
   at(q[0],q[1]-52*q[2],q[2]);pen('#fff4b5',8,-33,-26,0,-5,33,-26);end()
  }
  if(a&&r.delta>-5&&r.delta<100){
   at(...point(r.delta,219));box(ink,-4,-220,8,220);
   box('#0876ae',-63,-236,126,47,9,3);text(a.name,ivory,0,-206,20,118);
   for(let j=0;j<a.board+Number(s.optional)+Number(r.rival&&r.rivalLeft>0);j++)person({id:s.index*10+j,guest:s.optional&&j===0},47+j%4*30,0-floor(j/4)*62,.8,0);
   end()
  }
 }
 function person(p,x,y,z,gait,seated=false){
  const j=p.driver?0:p.role===1?6:p.role===0?2:(p.id*3+s.id)%7,skin=['#ffbf86','#d68b5d','#ffcf99'][j%3],coat=['#ca5241','#249782','#f8b732','#526db9','#985988','#287495','#ef7445'][j];
  at(x,y-abs(gait)*2,z);c.scale(1,j===2?.86:1);
  if(seated&&!p.driver){
   c.translate(-2,8);box('#17273e',-9,-50,25,34,7);box('#5e8798',-9,-46,23,26,6);
   pen(ink,8,2,-24,-13,-23,-15,-10);pen('#304660',6,5,-23,-9,-21,-11,-9)
  }else{
  oval('#10193138',0,0,14,3);
  for(let k of [-1,1]){
   const foot=k*(4+gait*7);
   pen(ink,6,k*4,-27,k*4+gait*k*6,-15,foot,-4);box('#30283a',foot-5,-6,9,6,2);
  }
  }
  if(!seated&&(j===2||j===5))box('#913339',4,-44,14,23,6,2);
  box(p.driver?ink:coat,-11,-48,22,26,6,2);pen('#fff9d9',1,0,-41,0,-25);
  for(let k of [-1,1]){
   let u=p.driver?-16+k*4:seated?-6+4*k:k*11-k*6*gait;
   pen(coat,6,k*9,-43,u,-28);oval(skin,u,-27,3.5);
   if(k===1&&j===3&&!seated)box('#b04e36',u-5,-26,14,13,3,1)
  }
  if(seated&&!p.driver)pen('#e1c79f',3,9,-46,-8,-24);
  oval(skin,0,-57,13,14,1.6);
  if(!p.driver&&j===5){oval('#633c28',0,-67,14,8);oval('#633c28',10,-73,6)}
  if(j===1)pen('#64332b',2,-6,-53,-2,-54,3,-53);
  if(j===3||j===4){pen(j===3?'#ffdc94':'#973353',6,-11,-47,-14,-62,-7,-71,7,-70,14,-61,12,-43)}
  else {oval(j===6?'#aeaba0':ink,1,-67,13,6);oval(ink,11,-61,3,7)}
  if(!j&&!p.driver){oval('#674137',0,-70,16,6);box('#402e34',-18,-68,28,4,2)}
  for(let k of [-1,1]){oval(ink,4*k-2,-58,1.6,(time+j*.4)%4<.13?.45:2.2);if(j===1||j===6)oval('#85d2ff22',k*5-2,-58,5,4,1)}
  pen(ink,1.4,-5,-51,-2,s.comfort<80?-53:-49,1,-51);
  if(!j||j===5)oval(ink,-2,-52,6,2.5);
  if(!seated&&p.role===2)for(let side of [-1,1])box(side===1?'#8caf54':'#d18a61',side*13-6,-27,13,19,4,1);
  if(p.role===6){box('#ffdb47',-12,-46,24,6);box('#304378',-4,-46,8,6)}
  if(p.role===7)box(ink,-6,-38,12,8,2);
  if(p.guest){box('#ec263c',-14,-46,28,7,3);box('#ec263c',4,-43,7,18,1);box(ivory,4,-30,7,2)}
  end()
 }
 function wheel(x,y){
  oval('#121c2b',x,y,26,26,2);oval('#3a4252',x,y,22);oval('#d8ded9',x,y,17);oval('#7a8792',x,y,13);
  for(let i=0;i<8;i++)oval(ink,x+10*cos(i*PI/4),y+10*sin(i*PI/4),2);
  oval(s.gear.rim?gold:'#eee4cd',x,y,6);if(s.gear.rim)for(let j=0;j<6;j++)pen(ivory,2,x,y,x+15*cos(j*PI/3),y+15*sin(j*PI/3))
 }
 function plate(x,y,z=1){
  at(x,y,z);box('#fffdf0',-38,-10,76,20,3,1.5);box('#1451a9',-37,-9,8,18);text('TR','white',-33,6,5);text(s.plate||'06 M 1967',ink,4,5,14,60);end()
 }
 function destination(x,y,w){
  box(ink,x-w/2,y-11,w,22,4);text(line.stops.at(-1).name.toLocaleUpperCase('tr'),ivory,x,y+6,16,w-7)
 }
 function rear(brake){
  // Center of the rear axle stays within the projected edge, even at full lock.
  const bodyScale=min(1,W/447),edge=228-.4*225;
  const travel=min(208,W*.52,(edge-93*bodyScale-3)/.4);
  let x=(s.lane-.5)*travel;
  at(x,614,min(1,W/447));oval('#0b173a60',0,1,124,21);
  for(let i of [-1,1]){
   box('#0c1526',i*65-15,-46,30,48,7);
   for(let y=0;y<3;y++)box('#516070',i*65-13,-30+y*10+s.position*15%10,26,2);
   if(s.id===2)for(let j=0;j<12;j++){
    const q=(time*3+j*.15)%1;oval('#c8eeff70',i*(65+q*36),q*27-10-10*sin(q*PI),1+q*2,2)
   }
  }
  if(s.speed<6&&s.model!==2)for(let j=0;j<4;j++){
   const q=(time+j*.25)%1;oval('rgba(192,201,205,'+(.2*(1-q))+')',-58-26*q,q*19-11,2+12*q,2+7*q)
  }
  c.scale(1,1+min(.035,max(-.025,-s.accel*.008)));
  c.translate(0,s.lift);c.rotate(-s.roll);
  box(ivory,-87,-226,174,207,21,4);
  box(blue,-89,-131,178,103,8,3);box(blue==='#0879ce'?'#004ba0':'#132841',-88,-58,176,32,7);
  box('#dfeddf',-89,-66,178,6);box(ink,-91,-36,182,18,5);box('#98a6b2',-85,-33,170,4,2);
  for(let i of [-1,1]){
   pen(ink,4,i*84,-161,i*103,-171,i*103,-151);box(ink,i*103-7,-166,14,27,5);box(glass,i*103-5,-164,10,22,4);box(ivory,i*103+s.steer*4,-161,2,12);
   box(ink,i*72-11,-92,22,52,6);
   box(brake?'#ff3730':'#ae353c',i*72-8,-88,16,23,4);
   box(s.signal===i&&time%.55<.32?'#fff29b':'#ed8a28',i*72-8,-62,16,10,3);
   box(ivory,i*72-8,-49,16,6,2);
   oval('#e76d26',i*65,-216,7,3)
  }
  if(s.model===1){box(ivory,-81,-242,162,23,9,3);text('UZUN HAT',ink,0,-225,11)}
  if(s.model===2){box('#13654d',-81,-234,162,19,7);text('EKO',ivory,0,-220,12)}
  box(shade(-205,85,'#183448','#52869b'),-79,-205,158,84,10,5);
  for(let i=-2;i<=2;i++)box('#172c43',i*29-12,-151,25,28,6);
  // Two staggered rows inside the rear window.
  s.people.forEach(p=>{
   const x=(p.seat%4-1.5)*33+(p.seat>3?4:0),y=p.seat>3?-139:-160;
   at(x-s.roll*56,y);c.rotate(-s.roll*1.5);
   box(p.guest?'#d74040':['#b6734f','#649994','#5466ae','#d59c48'][p.id%4],-10,3,20,13,6);
   oval(['#412d2a','#152131','#c59755','#b4b5b7'][p.id%4],0,0,9,10);
   if(p.role===6)box('#cd3b27',-10,-8,20,4,2);
   box(s.gear.seat?'#934d3a':ink,-11,9,22,7,3);end()
  });
  poly('#caf6ff33',-72,-200,-27,-200,-67,-127,-75,-127);
  box('#0d5aab',-80,-122,160,26);box(ivory,-87,-117,174,4);destination(0,-189,105);
  pen(ink,3,27,-124,-19,-141,-45,-141);text(s.motto||'ANKARA',ivory,0,-94,14,121);
  plate(0,-74);box(brake?'#ff4d3d':ink,-22,-214,44,5,2);end()
 }
 function square(board){
  panorama();
  const base=board?424:wide?540:469;
  box('#646b7c',-W/2,base-100,W,550);
  box('#d8ba99',-W/2,base-144,W,83);
  for(let i=-10;i<=10;i++){
   let x=i*179+28;
   box(i%2?ivory:'#8d5845',x-90,base-75,179,14);
   box('#ffe4a8',x-45,base+69,96,6);
   if(!board)continue;
   let j=abs(i*3+s.id+s.index+11),sign=['#a53536','#126d75','#253454'][j%3];
   at(x,base-106);
   box(historic()?'#fff1d6':busy()?'#6895b5':colors[j%6],-90,-332,180,332);box('#a24236',-90,-341,180,13);
   for(let m=0;m<3;m++)for(let b=0;b<2;b++){
    box(ivory,-76+m*55,-308+b*78,43,65);
    box(night?'#f6b956':glass,-72+m*55,-304+b*78,35,56);
    box('#d7e6d6',-55+m*55,-304+b*78,2,56)
   }
   if(historic())for(let x=-88;x<90;x+=55)box('#774235',x,-332,6,190);
   if(busy()){box('#182540',-90,-180,180,32);text(i%2?'METRO':'KARANFİL',ivory,0,-157,17)}
   if(s.id===7&&s.index<4){pen(ink,5,-85,-196,85,-196);for(let k=-4;k<5;k++)box(ink,k*18,-196,3,38);box('#ad6550',-90,-160,180,12)}
   box(sign,-86,-145,172,145);box(glass,-76,-99,152,99);
   text(shops[j%10],ivory,0,-119,24);
   for(let k=-5;k<5;k++)box(k%2?sign:ivory,k*17,-111,17,26,5);
   end()
  }
  if(!board){
   for(let i=-16;i<=16;i++){
    let x=i*98,y=base-146;
    box('#61747c',x-49,y-81,98,83);
    for(let j=0;j<4;j++)box(night?gold:'#e1b885',x-44+j*24,y-69,16,36);
    if(i%3!==0){
     let h=75+17*sin(i*81);
     pen('#744e42',9,x,y+2,x,y-h,x-24,y-h-19);
     pen('#744e42',5,x,y-h+31,x+26,y-h);
     oval('#195449',x,y-h,47,38);oval('#408659',x+18,y-h-16,29,36);
     oval('#669949',x-24,y-h-15,31,26);oval('#89ae57',x-10,y-h-34,23,18)
    }else{
     pen(ink,5,x,y,x,y-114);oval(ink,x,y-112,13);oval(ivory,x,y-113,10)
    }
   }
  }
  if(board){
   for(let i=-5;i<=5;i++){
    const j=abs(i*3+s.id+s.index+11),kind=j%10;
    at(i*179+28,base-106);
    if(kind===0){
     person({id:j},0,5,.94,0);box('#794837',-65,-25,130,25);
     for(let t=-4;t<=4;t++){oval('#d3823d',13*t,-27,8,5);oval('#965632',13*t,-27,3,2)}
    }else if(kind===5){
     box('#fffaf1',-24,-71,48,48,6);text('E','#c5343b',0,-33,40)
    }else if(kind===1){
     box(ivory,-54,-74,16,67,7);for(let t=0;t<4;t++)pen(t%2?'#417ab4':'#bf4647',6,-51,-65+t*15,-41,-59+t*15);
     oval('#7aafbd',20,-45,25,32,4)
    }else if(kind===3){
     for(let t=-2;t<=2;t++){box('#a45437',t*26-10,-19,20,19,4);pen('#72a854',5,t*26,-21,t*26,-42);oval(t%2?gold:'#e67e99',t*26,-46,10)}
    }else if(kind===8){
     pen(ivory,4,0,-79,0,-4);poly('#b35e3b',-23,-72,23,-72,11,-13,-11,-13);box(ivory,-26,-10,52,5)
    }else if(kind===9||kind===2){
     for(let t=-1;t<=1;t++){at(t*43,-62);poly(t?ivory:gold,-10,0,-22,13,-15,20,-10,16,-11,41,11,41,10,16,15,20,22,13,10,0);end()}
    }else{
     for(let row=0;row<2;row++){
      for(let k=0;k<10;k++){
       const h=kind===7?19+k%4*3:17;
       box(colors[(k+row)%6],-64+13*k,-12-row*33-h,11,h,kind===7?1:4)
      }
      box('#b16a42',-69,-12-row*33,138,6)
     }
    }
    end()
   }
  }
  if(night)box('#120e4650',-W/2,0,W,760);
  if(board){
   box('#dfc4a3',-W/2,base+16,W,371);box('#fef5ce',-W/2,base+16,W,8);
   for(let y=base+24;y<760;y+=38){
    pen('#caad90',2,-W/2,y,W/2,y);
    for(let x=-W/2+(y%76);x<W/2;x+=88)pen('#caad90',2,x,y,x,y+38)
   }
  }
 }
 function sideView(board,preview=false){
  const z=min(W/391,wide?1.83:1.31);
  if(preview)at(0,318,1.72);else at(board?0:wide?W*.195:0,board?424:wide?540:469,board?min(z,1.48):min(z,wide?W/749:1.17));
  oval('#14172a57',0,0,191,17);
  box(ivory,-174,-179,344,156,17,4);
  poly(ink,-173,-158,-188,-72,-189,-26,-163,-25,-148,-159);
  poly(ivory,-170,-158,-185,-72,-185,-28,-163,-30,-148,-159);
  box(blue,-186,-96,358,72,6,3);
  box(blue==='#0879ce'?'#05509e':'#132841',-185,-56,355,28,4);
  box(ivory,-185,-54,356,6);box(ink,-190,-31,366,11,3);
  box('#293e52',-168,-152,329,66,7,4);
  poly(glass,-165,-150,-175,-96,-158,-96,-154,-150);
  box('#387289',-150,-148,305,55,3);
  person({id:0,driver:true},-136,-78,.91,0,true);
  box(ink,-152,-146,31,9,5);box(gold,-153,-139,27,3);oval(gold,-139,-142,2);
  oval('#121d32',-155,-100,8,12);pen(ivory,2,-155,-110,-155,-91);
  box(blue,-176,-95,67,31);box(ivory,-177,-88,68,5);
  pen(ink,4,-168,-104,-146,-94);
  pen('#ebb457',3,-113,-141,154,-141);
  for(let i=0;i<8;i++){
   let x=144-i*25;
   box(s.gear.seat?'#934d3a':'#192d46',x-10,-115,20,27,6);
   pen('#e0ba84',1.5,x,-142,x,-132);oval(ivory,x,-130,3,3,1)
  }
  const door=-85;
  box(ink,door-23,-148,46,124,4);
  for(let i=0;i<3;i++)box('#788d98',door-20,-64+i*15,40,6);
  const seat=p=>[144-25*p.seat,-80];
  for(let p of s.people){
   let i=s.queue.findIndex(q=>q.id===p.id&&q.out);
   if(i<0||M.timing(s,i)<0)person(p,...seat(p),.79,0,true)
  }
  let active=null;
  if(board)for(let [i,p] of s.queue.entries()){
   if(p.done)continue;
   const t=M.timing(s,i);
   if(t<0){
    if(!p.out){
     let first=s.queue.findIndex(q=>!q.out),advance=cl(-t*2);
     let w=0;for(let k=first;k<i;k++)w+=1-cl(M.timing(s,k));

     // Draw waiting passengers after the panels.
     waiters.push([p,door+51+w*32,47,.97,w>0&&advance?sin(s.elapsed*11)*.35:0])
    }
   }else{
    const u=p.out?1-t:t,[x,y]=seat(p);
    let ax=mix(p.out?-221:door+51,door,u/.34),ay=mix(47,-26,u/.34);
    for(let k=0;k<3;k++)ay-=12*cl((u-.34-k*.07)/.045);

    const aisle=cl((u-.55)/.36);
    ax=mix(ax,x,aisle*aisle*(3-2*aisle));ay=mix(ay,-88,(u-.55)/.09);ay=mix(ay,y,(u-.9)/.1);
    active=[p,ax,ay,mix(.98,.79,u),sin(27*t)];
    if(u>.55){person(...active,u>.96);active=null}
   }
  }
  for(let i=0;i<4;i++){
   const x=-60+i*55;
   poly('#ddffff29',x,-147,x+18,-147,x-5,-91,x-22,-91);box(ink,x,-150,4,62)
  }
  box(blue,-61,-89,230,32);box(ivory,-61,-88,231,5);text(s.model===1?'UZUN HAT':s.model===2?'EKO 06':'A N K A R A',ivory,32,-64,15);
  for(let i of [-1,1]){
   let w=21*(1-s.door);
   if(w>.5){let x=door+(i<0?-22:22-w);box(blue,x,-148,w,124,2,2);box(glass,x+1,-144,max(0,w-2),77,2)}
   pen('#ffb92d',3,door+i*21,-135,door+i*21,-56)
  }
  for(let x of [-131,113])wheel(x,-23);
  destination(-109,-165,116);plate(39,-41,.73);
  box('#ffec9b',-185,-76,14,18,3,2);box('#da4343',158,-75,12,32,3,2);
  pen(ink,3,-161,-130,-183,-128);box(ink,-189,-133,12,25,4);
  pen('#fff6de',2,-157,-155,155,-155);
  pen('#004883',1.6,-62,-82,-62,-33,81,-33);pen('#004883',1.6,144,-33,157,-33,157,-81);
  for(let x of [-15,36,87,138])box('#233d57',x,-149,10,3,1);
  box('#182d42',-60,-77,13,4,2);box(ivory,-59,-77,11,2,1);
  for(let x of [-165,-158,-151])box(ink,x,-69,3,10,1);
  if(!board&&!preview)kuzgo(85,-174+sin(time*3)*2,73);
  if(active)person(...active);
  for(let args of waiters)person(...args);
  waiters.length=0;end()
 }
 function cabin(){
  const steer=s.steer*1.15+1.9*(M.locate(s,s.position+6).h-M.locate(s,s.position-6).h);
  at(0,202);box(ink,-68,-23,136,42,9);box('#90b7c4',-62,-18,124,31,6);
  poly('#445264',-56,12,-13+steer*7,-10,14+steer*7,-10,56,12);
  let back=1-(s.position/60)%1;at(18*steer+12,7-11*back,1-.67*back);box('#c8523e',-11,-11,22,13,3);box(glass,-8,-10,16,5);end();end()
  for(const j of [-1,1]){
   const edge=W*.5*j;pen(ink,22,edge,130,edge-j*15,575);
   at(edge-j*38,395);box(ink,-26,-45,52,90,12);box('#80aaba',-21,-40,42,80,9);
   poly('#4c556b',-20,35,-6+steer*9,-6,7+steer*9,-6,21,35);end()
  }
  if(s.id===2){
   let ang=-.96+sin(time*4)*.78;for(const dx of [-70,65]){
    at(dx,554);c.rotate(ang);pen(ink,3,0,0,0,-185);box(ink,-3,-245,6,132);end()
   }
  }
  box('#16283c',-W/2,548,W,240);box('#99704b',-W/2,560,W,7);
  for(let side of [-1,1]){
   at(side*154,594);oval(ink,0,0,26);oval('#355068',0,0,21);
   let q=side===1?s.speed/14:cl(1-s.fuel/28);
   pen(gold,3,0,0,17*sin(q*4-2),-17*cos(q*4-2));text(side===1?'RPM':'F',ivory,0,15,10);end()
  }
  at(0,578);box('#0a1624',-125,-12,250,67,15);text(Math.round(s.speed*3.6)+' km/sa',ivory,0,22,21);
  text(M.current(s).name+' · '+Math.round(r.delta)+' m',gold,0,44,13);
  for(let j of [-1,1])text(j<0?'◀':'▶',s.signal===j&&time%.55<.32?'#69e587':'#394b60',j*100,23,19);
  end();at(0,654);c.rotate(steer);oval('#10213522',0,0,81,81,12);pen(ink,15,-78,-14,0,5,78,-14);pen(ink,15,0,0,0,80);oval('#394d65',0,3,29);text('06',gold,0,10,18);
  for(let j of [-1,1]){pen('#35526b',24,j*105,110,j*81,10);oval('#d89967',j*79,-6,13,24,2)}
  end()
 }
 const waiters=[];
 const render=(state,t,mode,brake,shake)=>{
  s=state;blue=s.paint||"#0879ce";time=t;line=M.lines[s.id];night=s.id===3;r=M.road(s);
  if(mode==='wash'||mode==='tank'){
   W=760;wide=true;c.setTransform(1,0,0,1,380,0);
   box('#344957',-380,0,760,360);box('#1b2b42',-380,270,760,96);
   box(mode==='wash'?'#207e94':'#cc5a3e',-380,0,760,57);
   text(mode==='wash'?'06   •   KÖPÜKLÜ YIKAMA':'06   •   MOTORİN',ivory,0,38,24);
   for(let x of [-338,317])box(ivory,x,57,21,217);
   at(-42,57,.82);sideView(false,true);end();
   const progress=cl(t/2.6);
   if(mode==='wash'){
    for(let i=0;i<118;i++){
     const x=-326+(i*83)%574,y=66+(i*19+t*150)%244;
     if(x>progress*610-367)oval(i%2?'#a9e4ffcc':'#efffffcf',x,y,4+i%11)
    }
    const u=-330+progress*614;box('#43acbe',u,62,34,236,14);
    for(let i=0;i<15;i++)box(i%2?ivory:'#4adbd7',u-8+sin(i+t*14)*5,73+14*i,50,7,4)
   }else{
    box('#df6540',243,113,112,190,10,3);box(ink,250,125,98,77,7);
    text(Math.round(50*progress)+' ₺','#9aefd1',299,173,24);
    pen(ink,10,248,145,217,152,224,277,197,278,165,239);box(gold,149,222,37,24,5);
   }
   box('#415267',-335,335,670,9,4);box('#79eacd',-335,335,670*progress,9,4);return
  }
  if(mode==='preview'){
   W=760;wide=true;c.setTransform(1,0,0,1,380,0);c.clearRect(-380,0,760,360);
   box('#395269',-380,0,760,360);box('#192c40',-380,284,760,76);
   for(let x of [-330,330])box('#7cdbda',x,22,7,245,3);
   sideView(false,true);return
  }
  const h=innerHeight,w=innerWidth,scale=h/760,pixel=min(2,devicePixelRatio,1900/w);
  W=w/scale;wide=w/h>=1.2;
  if(canvas.width!==floor(w*pixel)||canvas.height!==floor(h*pixel)){canvas.width=floor(w*pixel);canvas.height=floor(h*pixel)}
  c.setTransform(scale*pixel,0,0,scale*pixel,canvas.width/2,shake);
  c.lineCap=c.lineJoin='round';
  if((mode==='play'||mode==='settings'&&!document.getElementById('reset').hidden)&&s.phase==='drive'){
   street();if(!s.cabin)rear(brake||s.blocked||s.accel< -3);if(r.offer)kuzgo(wide?W*.39:W*.31,wide?451:399+sin(t*4)*4,80);
  }else {square(mode==='play');sideView(mode==='play')}
  if(s.id===2&&time)for(let i=0;i<92;i++){
   let x=((i*73.61+t*16)%W)-W/2,y=(i*119+t*413)%760;
   pen('#ecf7ff66',1.5,x,y,x-3,y+11)
  }
  if(s.cabin&&s.phase==='drive'&&(mode==='play'||mode==='settings'&&!document.getElementById('reset').hidden))cabin();
 }
 let bayRender;
 render.service=(target,state,kind,t)=>{bayRender??=window.mahalle(target,M);bayRender(state,t,kind,false,0)};
 render.preview=(target,state,paint)=>window.mahalle(target,M)({...state,paint},0,'preview',false,0);
 return render
}
