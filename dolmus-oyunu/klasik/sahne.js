/* Ankara yokuşu. Mevcut çizimin göğü ve aracı ayrı katmanlarda kullanılır. */
function mahalle(canvas,M){
 const c=canvas.getContext('2d',{alpha:false}),navy='#17233c',cream='#fff1cf',gold='#ffc444',teal='#246476';
 const image=src=>{let im=new Image();im.src=src;return im};
 const bird=image('/img/kuzgo.webp');
 let town,van;
 (async()=>{
  const svg=window.cizim||await (await fetch('sahne-ilk.svg')).text();
  const layer=(s,w,h,x=0)=>image('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace(/<svg[^>]*>/,'<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+x+' 0 '+w+' '+h+'">')+'</svg>'));
  town=layer(svg.split('<g id="stop-scene">')[0],2090,760,-850);
  van=layer(svg.split('</defs>')[0]+'</defs>'+svg.slice(svg.indexOf('<g id="van"'),svg.lastIndexOf('</g>')+4).replace('166 540','85 92').replace(/<g fill="#d6a47b".*$/m,''),170,220);
 })();
 const box=(x,y,w,h,k,r=0)=>{c.fillStyle=k;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}};
 function oval(x,y,w,h,k){c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 function line(k,w,...a){c.lineWidth=w;c.strokeStyle=k;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.stroke()}
 function text(t,x,y,n,k){c.fillStyle=k;c.font='800 '+n+'px Rubik,sans-serif';c.textAlign='center';c.fillText(t,x,y)}
 function at(x,y,q,f){c.save();c.translate(x,y);c.scale(q,q);f();c.restore()}
 function glow(x,y,r,k){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,'transparent');box(x-r,y-r,r*2,r*2,g)}
 const fit=x=>Math.min(1,Math.max(0,x)),mix=(a,b,f)=>a+(b-a)*fit(f);
 const colors=['#ed7650','#4599a8','#ffbd45','#8070bb','#d95068','#58ac89'];
 function person(x,y,q,p,walk=0,face=1,reach=0){
  at(x,y,q,()=>{
   c.scale(face,1);
   const i=p.id%6,k=p.guest?gold:colors[i],skin=['#f7b78b','#bb795a','#efaa73'][i%3],hair=['#4c3040','#282538','#874832'][i%3],bob=2*Math.abs(walk);
   oval(0,0,14,3,'#15192b44');
   for(let side of [-1,1]){
    let a=side*walk,foot=11*a+side*4,h=-3-Math.max(0,a)*6;
    line(side>0?navy:'#32405b',7,side*3,-32-bob,a*7+3,-17-bob,foot,h);
    line('#16182b',6,foot,h,foot+5,h);line(cream,1.7,foot-2,h+2,foot+7,h+2);
   }
   c.translate(0,-bob);
   box(-10,-55,21,27,k,6);box(-10,-34,21,4,'#0002');box(-6,-60,11,9,skin,3);
   oval(0,-66,12,13,hair);oval(2,-65,10,11,skin);
   oval(-1,-73,12,6,hair);oval(-8,-67,4,8,hair);oval(8,-66,1.5,1.8,navy);
   if(i%2)oval(-10,-76,6,6,hair);else if(i===2)box(-12,-74,28,5,k,2);
   line(cream,2,6,-60,9,-61);
   if(p.guest){box(-12,-56,23,6,'#bc3547',3);box(-12,-55,5,17,'#bc3547')}
   const hand=walk*-10+reach*20;
   if(i%2===0){box(-15,-51,10,19,teal,3);line(navy,3,-13,-47,-5,-52,2,-38)}
   line(k,7,-5,-49,hand*.4-5,-40-reach*7,hand,-31-reach*14);
   if(i%2){line(navy,2,hand-4,-25,hand,-32,hand+5,-25);box(hand-7,-26,15,14,'#b25b35',3);box(hand-6,-23,13,2,gold)}
   oval(hand,-31-reach*14,4,4,skin);
  });
 }
 function shelter(x,y,q,name){
  at(x,y,q,()=>{
   box(-12,-133,102,127,'#26536aaa',5);box(-9,-127,96,54,'#aad4d84d');box(-12,-130,5,130,navy);box(86,-130,5,130,navy);
   box(-22,-142,121,15,teal,5);box(-19,-142,115,4,'#6fbcb4');
   box(-5,-39,90,9,'#d58b49',3);box(68,-31,6,31,navy);
   box(-18,-176,115,33,navy,6);text(name,39,-154,15,cream);
  })
 }
 function boarding(s,a,t,w){
  box(-w/2,0,w,760,'#14234445');box(-w/2,490,w,270,'#cf9c7c');
  for(let i=-12;i<=12;i++)line('#b07a65',2,i*65,490,i*110,760);
  for(let i of [528,594,696])box(-w/2,i,w,3,'#b07a65');
  shelter(106,511,1.25,'D');
  oval(-80,517,213,25,'#28213d70');
  for(let x of [-235,60]){
   oval(x,486,37,40,'#171b2b');oval(x,486,23,25,'#445068');oval(x,486,14,16,'#abb6bb');oval(x,486,6,8,navy)
  }
  box(-306,240,420,234,'#8e5138',33);box(-306,235,418,229,'#efa739',32);
  box(-301,235,407,31,cream,20);box(-304,253,414,160,gold,15);
  box(-303,269,410,101,navy,14);box(-305,390,416,31,teal);
  box(-305,423,416,4,cream);box(-299,452,412,9,navy,4);
  for(let i=0;i<4;i++){
   let x=-290+65*i;box(x,278,59,84,'#507386',5);let p=s.people[i]||s.people[i+4];
   c.save();c.beginPath();c.rect(x,278,59,84);c.clip();
   if(p)person(x+30,395,1.25,p);line('#ffffff28',10,x,320,x+60,287);c.restore();
  }
  box(51,278,47,84,'#507386',5);
  c.save();c.beginPath();c.rect(51,278,47,84);c.clip();
  person(72,401,1.32,{id:2},0,1,1);line(navy,6,92,351,97,367);c.restore();
  box(-149,244,142,22,navy,4);text(a.name,-78,260,14,cream);box(87,382,33,10,navy,4);
  text('06 D 062',-146,411,13,cream);
  box(-34,265,83,197,navy,5);box(-28,272,70,166,'#423a48');
  box(-28,273,70,7,cream);glow(6,290,90,'#ffdb8b96');
  for(let i=0;i<3;i++){box(-30,430+i*16,76,15,'#485871');box(-30,430+i*16,76,4,gold)}
  for(let x of [-23,36])box(x,307,4,109,gold);
  const dx=-32-80*s.door;
  box(dx,268,80,194,'#faba45',6);box(dx+5,274,70,107,navy,5);box(dx+10,279,60,97,'#42637b',4);
  box(dx,390,80,31,teal);box(dx+61,386,7,35,navy,3);
  let entered=0;
  for(let i=0;i<s.queue.length;i++){
   const p=s.queue[i],u=M.timing(s,i);
   if(p.out||u>=0)entered++;
  }
  for(let i=s.queue.length-1;i>=0;i--){
   let p=s.queue[i],u=M.timing(s,i);if(p.done||p.out&&u<0)continue;
   if(u<0){
    const offset=(i-entered)*31+31*(1-fit((u+.635)*2.8))*(entered>s.queue.filter(z=>z.out).length?1:0);
    person(97+offset,548+Math.min(20,offset*.28),1.34,p,offset%31?Math.sin(t*13):0,-1);continue
   }
   let f=p.out?1-u:u;
   const x=mix(p.out?254:97,12,f/.62)-26*fit((f-.78)/.22);
   let feet=548-63*fit(f/.62);
   for(let step=0;step<3;step++)feet-=18*fit((f-.6-.09*step)/.066);
   c.save();if(f>.85){c.beginPath();c.rect(-25,275,83,194);c.clip();c.globalAlpha=fit((1-f)/.12)}
   person(x,feet,1.35-.16*f,p,Math.sin(f*24),p.out?1:-1,fit(1-Math.abs(f-.72)*6));c.restore();
  }
 }
 function car(x,y,q,k){
  at(x,y,q,()=>{
   oval(0,-3,62,10,'#171b3677');for(let x of [-45,25])box(x,-29,20,30,navy,5);
   box(-44,-88,88,68,k,18);box(-36,-80,72,31,navy,8);box(-29,-75,59,17,'#73919d',5);
   box(-54,-50,108,40,k,9);box(-54,-22,108,10,navy,3);box(-13,-31,26,10,cream);
   for(let x of [-48,27])box(x,-43,21,10,'#ff5948',4);
  })
 }
 let W,H,w,scale,cache;
 function size(){
  W=canvas.clientWidth;H=canvas.clientHeight;
  const d=Math.min(devicePixelRatio||1,1.6,2100/W);
  canvas.width=W*d;canvas.height=H*d;scale=Math.min(canvas.height/760,canvas.width/365);w=canvas.width/scale;cache=null;
 }
 size();window.addEventListener('resize',size);
 function draw(s,t,mode,brake,shake){
  const a=M.current(s)||M.lines[s.id].stops.at(-1),r=M.road(s);
  const height=canvas.height/scale,top=(height-760)*.48;
  c.setTransform(scale,0,0,scale,canvas.width/2,top*scale);c.lineCap='round';c.lineJoin='round';
  if(!cache||cache.level!==s.id){
   box(-w/2,-top,w,height,'#222b47');box(-w/2,600,w,160+top,'#303952');
   if(town?.naturalWidth){
    c.drawImage(town,-1045,0);box(-w/2,0,w,760,['#ffbc7012','#ffda6822','#c4456622','#08154594','#ea724f24'][s.id]);
    if(s.id===1){
     for(let i=-2;i<3;i++){oval(i*172,125,47,9,'#ffecc98c');oval(i*172+6,118,24,12,'#ffecc98c')}
    }
    if(s.id===2||s.id===4){
     line('#33364a',2,-245,137,0,184,245,137);
     for(let i=-11;i<=11;i++){
      let y=184-3.84*Math.abs(i);
      line(i%2?gold:'#dc5950',5,20*i,y,20*i+2,y+10);
     }
    }
    if(s.id===3)for(let j=0;j<63;j++)oval((j*241%1100)-550,j*71%161,1.2,1.2,cream);
    cache=document.createElement('canvas');cache.width=canvas.width;cache.height=canvas.height;cache.level=s.id;cache.getContext('2d').drawImage(canvas,0,0);
   }
  }else c.drawImage(cache,-w/2,-top,w,height);
  if(w>730){
   for(const dir of [-1,1]){
    for(let j=0;j<3;j++){
     const x=dir*(335+187*j),y=423+9*j;
     box(x-67,y,134,29,[teal,'#8f4246','#483d67'][j],4);
     text(['FIRIN','MANAV','TERZİ','KİTAPÇI','ÇİÇEK','BÜFE'][j+(dir>0?3:0)],x,y+20,15,cream);
     for(let f=0;f<10;f++)box(x-70+14*f,y+29,14,17,f%2?cream:'#d77353',3);
     box(x-67,y+46,134,66,'#855958');box(x-61,y+48,122,61,'#27465c');
     for(let f=0;f<3;f++){box(x-58+40*f,y+50,36,48,'#527587');line('#fff2',7,x-54+40*f,y+80,x-34+40*f,y+56)}
     if(j===0||dir>0&&j===2)person(x+20+18*Math.sin(t*.65),y+158,1.09,{id:j+1+(dir>0?1:0)},Math.sin(t*6)*.28,dir);
     if(j===1){box(x-40,y+115,80,12,'#874531',3);for(let z of [-30,30])box(x+z,y+126,6,19,navy)}
     if(j===0){
      box(x-61,550,56,31,'#844a36',4);
      for(let z=0;z<7;z++)oval(x-56+z*7,549,5,5,z%2?gold:'#ef6044')
     }
    }
   }
  }
  if(s.phase==='boarding'||s.phase==='closing'){boarding(s,a,t,w);return}
  const P=d=>14/(14+Math.max(-4,d)),Y=d=>256+374*P(d);
  function strip(d,l,h,len,k){
   const q=P(d),z=P(d+len);
   c.fillStyle=k;c.beginPath();c.moveTo(l*q,Y(d));c.lineTo(h*q,Y(d));c.lineTo(h*z,Y(d+len));c.lineTo(l*z,Y(d+len));c.fill()
  }
  strip(-4,-177,177,220,'#363d54');
  for(let i=-1;i<=1;i+=2)strip(-4,i*176,i*182,210,cream);
  for(let d=64-s.position%8;d>=-4;d-=8)strip(d,-3,3,3,'#fff0ba');
  let objects=[];
  for(let i=Math.floor(s.position/16);i<s.position/16+5;i++){
   const d=i*16-s.position;if(d< -4)continue;
   const side=i%2?1:-1;
   objects.push([d,()=>at(side*245*P(d),Y(d),P(d),()=>{
    box(-6,-195,13,195,'#764938');oval(0,-202,64,74,'#1b4b4c');oval(-22,-227,48,54,'#346b5a');oval(17,-252,45,41,'#548768');
    line(navy,6,0,0,0,-240,-side*44,-255);box(-side*45-16,-257,32,9,gold,3);glow(-side*45,-246,59,'#ffe1a587')
   })])
  }
  if(mode==='play'&&r.delta>=-5){
   const d=r.delta;
   strip(d-3,10,170,7,r.can?'#63dcad88':'#ffc24655');
   for(let n of [-3,3])strip(d+n,10,170,.42,r.can?'#85ffcf':gold);
   objects.push([d,()=>{
    let q=P(d),x=Math.min(w/2-76*q,192*q),y=Y(d);
    shelter(x,y,q,'');
    for(let j=0;j<a.board+Number(s.optional);j++)person(x+q*(j%3*32-18),y+q*(15+Math.floor(j/3)*25),q,{id:j,guest:s.optional&&!j},0,-1);
    const post=Math.min(w/2-22,x+34*q),py=y-180*q-18;
    oval(post,py,19,19,navy);oval(post,py,16,16,gold);text('D',post,py+6,18,navy);
    if(r.offer||s.optional)window.Kuzgo?.ciz(c,post-42,py-15+Math.sin(t*4)*6,52,t,{yon:-1});
   }])
  }
  const d=a.mark-s.position;
  if(mode==='play'&&r.bump&&d> -3){
   let x=((a.kind==='B'?1-a.lane:a.lane)-.5)*272;
   for(let j=-3;j<=3;j++)strip(d,x+j*18-9,x+j*18+9,1.45,j%2?gold:navy)
  }
  if(mode==='play'&&r.signal&&d> -3)objects.push([d,()=>{
   strip(d-3,-175,175,.4,cream);
   at(-155*P(d),Y(d),Math.max(.55,P(d)),()=>{
    box(-5,-180,10,180,navy);box(-21,-223,42,89,navy,10);
    oval(0,-200,14,14,r.red?'#ff574e':'#543943');oval(0,-155,14,14,r.red||r.amber?'#356160':'#5dfdb4');oval(0,-177,8,8,r.amber?'#ffcd45':'#745a38')
   });
   if(r.red)car((r.t/3.8-.5)*610*P(d),Y(d),P(d),teal)
  }]);
  if(mode==='play'&&r.car!=null&&r.car>s.position-3)objects.push([r.car-s.position,()=>car((a.lane-.5)*272*P(r.car-s.position),Y(r.car-s.position+4),P(r.car-s.position),'#da6846')]);
  objects.sort((a,b)=>b[0]-a[0]).forEach(o=>o[1]());
  if(mode==='play'&&r.delta>=0&&r.delta<42&&s.lane<.65){
   const y=387;
   at(75,y,.84,()=>{
    const ok=s.lane>=.65;
    for(let i=0;i<2;i++)line(ok?'#67e7b3':gold,6,-16-i*18,-9,-6-i*18,0,-16-i*18,9);
   });
  }
  const x=mode==='play'?(s.lane-.5)*245:0;
  const stopped=mode==='end'||mode==='home';
  if(!stopped&&r.car!=null&&r.car-s.position>0&&r.car-s.position<17){
   const gap=r.car-s.position,xx=(a.lane-.5)*225;
   box(xx-38,332,76,26,'#9d3a2e',9);text('Araç '+Math.round(gap)+' m',xx,350,13,cream)
  }
  if(mode==='end'){
   for(let i=0;i<Math.min(s.delivered,5);i++){
    const k=i%2?1:-1;
    person(k*(104+Math.floor(i/2)*31),525+10*i,1.07,{id:i,guest:s.bonus&&i===0},0,-k,1)
   }
  }
  at(x,(mode==='end'?434:mode==='home'?466:543)+shake+Math.sin(s.position*1.4)*s.speed*.08,mode==='home'?1.03:mode==='end'?.88:.9,()=>{
   if(van?.naturalWidth)c.drawImage(van,-85,-92);
   box(-37,-81,74,17,navy,4);text('0'+(s.id+1)+'  •  DOLMUŞ',0,-69,10,cream);
   for(let i=0;i<Math.min(4,s.people.length);i++)person(-31+i*20+s.accel,-1,.45,s.people[i]);
   box(-24,45,48,15,cream,3);text('06 D 062',0,56,10,navy);
   text('MAHALLE',0,35,12,cream);
   if(brake)for(let i of [-44,44]){glow(i,55,29,'#ff281c');box(i-6,49,12,10,'#ffedd3',3)}
   if(stopped&&bird.naturalWidth)c.drawImage(bird,-38,-189+Math.sin(t*3)*2,110,110)
  });
 }
 return draw;
}
