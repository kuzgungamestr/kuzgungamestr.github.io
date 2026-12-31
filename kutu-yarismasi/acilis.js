/* Kutu Kapismasi acilisi. Tek tuval, saf zaman islevi: ayni sahne oyunda, videoda ve denemede ayni kareyi verir.
   Yeni resim inmez: /img/kuzgo.webp ve sokak.svg zaten oyunun kendi dosyalari. */
'use strict';
(kok=>{
const AN={ilkSalla:.12,bak:.34,catlak:.98,acil:1.3,saskin:1.5,donus:2.3,vur:2.52,soz:2.78,sonSalla:3.36,gec:3.78,son:4.18};
const {PI,sin,cos,min,max,abs}=Math,TT=PI*2,ara=(a,b,t)=>a+(b-a)*t,sik=t=>t<0?0:t>1?1:t,
 dil=(t,a,b)=>sik((t-a)/(b-a)),yum=t=>t*t*(3-2*t),cik=t=>1-(1-t)**3,gir=t=>t*t*t,yay=t=>t<=0?0:t>=1?1:1+2.2*(t-1)**3+1.2*(t-1)**2;
const rast=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const yol=(c,p)=>{c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
const egri=(c,p)=>{const n=p.length,o=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];c.beginPath();c.moveTo(...o(p[n-1],p[0]));for(let i=0;i<n;i++)c.quadraticCurveTo(...p[i],...o(p[i],p[(i+1)%n]));c.closePath()};
const kose=(c,x,y,w,h,r)=>{const [a,b,d,e]=Array.isArray(r)?r:[r,r,r,r];c.beginPath();c.moveTo(x+a,y);c.arcTo(x+w,y,x+w,y+h,b);c.arcTo(x+w,y+h,x,y+h,d);c.arcTo(x,y+h,x,y,e);c.arcTo(x,y,x+w,y,a);c.closePath()};
const oval=(c,x,y,a,b)=>{c.beginPath();c.ellipse(x,y,max(.01,a),max(.01,b),0,0,TT)};
const dg=(c,x0,y0,x1,y1,...r)=>{const g=c.createLinearGradient(x0,y0,x1,y1);r.forEach(([a,v])=>g.addColorStop(a,v));return g};
const yg=(c,x,y,r0,r1,...r)=>{const g=c.createRadialGradient(x,y,r0,x,y,r1);r.forEach(([a,v])=>g.addColorStop(a,v));return g};
const parla=(c,x,y,r,rgb,a)=>{if(a<=.004)return;c.save();c.globalCompositeOperation='screen';c.fillStyle=yg(c,x,y,0,r,[0,`rgba(${rgb},${a})`],[.35,`rgba(${rgb},${a*.46})`],[1,`rgba(${rgb},0)`]);c.fillRect(x-r,y-r,r*2,r*2);c.restore()};

/* Kuzgo'nun parcalari, resmin kendi olcusunde (432x700) */
const KZ={
 ust:[[205,204],[232,196],[262,166],[276,160],[300,149],[330,145],[354,150],[371,163],[384,186],[390,208],[387,217],[379,213],[366,205],[343,201],[313,203],[283,208],[253,215],[217,220],[204,216]],
 alt:[[188,217],[193,207],[213,204],[217,218],[253,215],[283,208],[313,203],[343,200],[367,203],[362,209],[347,216],[320,234],[293,245],[260,248],[226,243],[199,231]],
 kas:[[141,126],[146,111],[160,101],[180,96],[200,101],[217,106],[230,102],[239,110],[238,122],[227,127],[207,125],[187,117],[167,115],[152,121]],
 unlem:[327,44,80,84]
};
function kur({tuval,kuzgo,sokak,W,H,dpr=1,yaziBas="'Paytone One'",yaziSoz="600 1px Rubik"}){
 const s=min(W/390,H/690),K=s*dpr,X0=W/2,Y0=H/2+min(226*s,H*.28),sol=-X0/s,sag=(W-X0)/s,tepe=-Y0/s,dip=(H-Y0)/s;
 const yeni=(w,h,k=K)=>{const t=tuval(max(1,Math.ceil(w*k)),max(1,Math.ceil(h*k))),c=t.getContext('2d');c.scale(k,k);c.imageSmoothingQuality='high';return [t,c]};
 const EN=sag-sol,BOY=dip-tepe;
 /* ---- arka: gokyuzu ve oyundaki sokak, uzakta kaldigi icin yumusak ---- */
 const ak=min(1,.6/dpr+.2)*K,[arka,a]=yeni(EN,BOY,ak);a.translate(-sol,-tepe);
 a.fillStyle=dg(a,0,tepe,0,0,[0,'#0d1450'],[.45,'#2a2a96'],[.78,'#6a37ab'],[1,'#b84c92']);a.fillRect(sol,tepe,EN,BOY);
 {const r=rast(11);a.fillStyle='#fff';for(let i=0;i<EN*BOY/3200;i++){a.globalAlpha=.2+r()*.6;oval(a,sol+r()*EN,tepe+r()*-tepe*.7,.5+r()*1.1,.5+r()*1.1);a.fill();r()}a.globalAlpha=1}
 {const h=500,w=h*900/240,k=.3,[b,q]=yeni(EN,h,K*k);const pay=858/900,ilk=-w*.475+((sol+195)%(w*pay));for(let x=ilk+(ilk>0?-w*pay:0);x<EN;x+=w*pay)q.drawImage(sokak,0,0,sokak.width*pay,sokak.height,x,0,w*pay+1,h);
  q.globalCompositeOperation='source-atop';q.fillStyle=dg(q,0,60,0,h,[0,'rgba(47,47,156,.05)'],[1,'rgba(150,70,170,.4)']);q.fillRect(0,0,EN,h);
  a.imageSmoothingQuality='high';a.drawImage(b,sol,-h+6,EN,h)}
 /* ampuller: sonuk hali arkada, yanik hali ayri katmanda */
 const RENK=['#ffd23f','#ff8a6e','#7fd0f2','#8ee6a6'],RGB=['255,210,63','255,138,110','127,208,242','142,230,166'],ay=max(tepe+34,-520),am=[],[yanik,y]=yeni(EN,190);y.translate(-sol,-ay+30);
 a.strokeStyle='#0a082a';a.lineWidth=3;for(let i=Math.floor((sol+97)/195);i*195-97<sag;i++){const x=i*195-97;a.beginPath();a.moveTo(x,ay);a.quadraticCurveTo(x+97,ay+74,x+195,ay);a.stroke();for(let k=1;k<6;k++){const p=k/6;am.push([x+195*p,ay+74*2*p*(1-p)+7,(((k+i*2)%4)+4)%4])}}
 for(const [x,v,r] of am){a.fillStyle='#3a3566';oval(a,x,v,6.5,6.5);a.fill();parla(y,x,v,36,RGB[r],.8);y.fillStyle=RENK[r];oval(y,x,v,7,7);y.fill();y.fillStyle='rgba(255,255,255,.8)';oval(y,x-2,v-2,2.4,2.4);y.fill()}
 /* masa */
 const [masa,m]=yeni(EN,dip+4);m.translate(-sol,4);
 m.fillStyle=dg(m,0,0,0,dip,[0,'#b06b3f'],[min(1,46/dip),'#8a4d2b'],[1,'#3a1c17']);m.fillRect(sol,0,EN,dip);m.fillStyle='#dc9860';m.fillRect(sol,0,EN,4);m.fillStyle='#5f311d';m.fillRect(sol,58,EN,5);m.fillStyle='rgba(255,190,130,.28)';m.fillRect(sol,63,EN,2);
 {const r=rast(5);m.strokeStyle='rgba(60,22,10,.2)';m.lineWidth=1.4;for(let i=0;i<EN/9;i++){const x=sol+r()*EN,v=9+r()*44,u=24+r()*70;m.beginPath();m.moveTo(x,v);m.quadraticCurveTo(x+u/2,v+(r()-.5)*4,x+u,v);m.stroke()}for(let i=0;i<EN/12;i++){const x=sol+r()*EN,v=76+r()*max(1,dip-80),u=30+r()*90;m.beginPath();m.moveTo(x,v);m.lineTo(x+u,v);m.stroke()}}
 /* koliler */
 const KN='#7a4818';
 const etiket=(q,x,v,w,h,yz)=>{q.fillStyle='#fff';kose(q,x-w/2,v-h/2,w,h,h*.24);q.fill();q.fillStyle='#231c3d';q.font=`400 ${h*.86}px ${yaziBas}`;q.textAlign='center';q.textBaseline='alphabetic';q.fillText(yz,x,v+h*.31)};
 const govde=(q,x,v,w,h,yz,eh)=>{q.lineJoin='round';q.fillStyle=dg(q,0,v-h,0,v,[0,'#e9ae66'],[1,'#b26d2a']);q.strokeStyle=KN;q.lineWidth=4;kose(q,x-w/2,v-h,w,h,[2,2,9,9]);q.fill();q.fillStyle='rgba(248,232,200,.92)';q.fillRect(x-w*.085,v-h,w*.17,h);q.fillStyle=dg(q,x-w/2,0,x+w/2,0,[0,'rgba(90,40,10,.0)'],[.8,'rgba(90,40,10,0)'],[1,'rgba(90,40,10,.28)']);q.fillRect(x-w/2,v-h,w,h);kose(q,x-w/2,v-h,w,h,[2,2,9,9]);q.stroke();etiket(q,x,v-h*.46,eh*yz.length*.42+eh*.95,eh,yz)};
 const kapakCiz=(q,w,h)=>{q.lineJoin='round';q.fillStyle=dg(q,0,-h,0,0,[0,'#ffcf8d'],[1,'#e3a45c']);q.strokeStyle=KN;q.lineWidth=4;kose(q,0,-h,w,h,[7,7,3,3]);q.fill();q.fillStyle='#fdf1d8';q.fillRect(w/2-w*.083,-h,w*.166,h);q.fillStyle='rgba(255,255,255,.4)';q.fillRect(6,-h+4,w-12,2.5);kose(q,0,-h,w,h,[7,7,3,3]);q.stroke()};
 const koli=(q,x,v,w,h,yz,d=0)=>{q.save();q.translate(x,v);q.rotate(d);const k=h*.24;govde(q,0,0,w,h-k+2,yz,h*.36);q.translate(-w/2-4,-h+k);kapakCiz(q,w+8,k);q.restore()};
 const [yan,u]=yeni(EN,270);u.translate(-sol,226);
 koli(u,-172,16,106,92,'7');koli(u,-164,-74,88,74,'13',-.05);koli(u,154,12,112,138,'20');if(sag>330){koli(u,300,18,112,96,'4',0);koli(u,-300,20,116,100,'11');koli(u,-306,-78,92,78,'16',.04)}if(sag>470){koli(u,424,16,100,88,'9');koli(u,424,-70,86,72,'2',-.04);koli(u,-436,14,108,94,'18')}
 /* kirmizi telefon, oyundaki cizim */
 u.save();u.translate(88,-22);u.scale(1.12,1.12);u.lineJoin='round';u.strokeStyle='#6d1420';u.lineWidth=2.2;u.fillStyle='#c8322f';u.beginPath();u.moveTo(14,26);u.lineTo(56,26);u.lineTo(63,48);u.quadraticCurveTo(63,53,59,53);u.lineTo(11,53);u.quadraticCurveTo(7,53,7,48);u.closePath();u.fill();u.stroke();u.fillStyle='#fff';oval(u,35,39,9,9);u.fill();u.fillStyle='#231c3d';oval(u,35,39,3.6,3.6);u.fill();u.fillStyle='#f0524a';u.beginPath();u.moveTo(6,16);u.bezierCurveTo(6,4,64,4,64,16);u.lineTo(64,22);u.lineTo(50,22);u.lineTo(50,15);u.lineTo(20,15);u.lineTo(20,22);u.lineTo(6,22);u.closePath();u.fill();u.stroke();u.restore();
 const maske=(kay,w,h,ciz)=>{const [t,q]=yeni(w,h);q.save();q.setTransform(1,0,0,1,0,0);q.drawImage(kay,0,0);q.restore();q.globalCompositeOperation='source-in';ciz(q);return t};
 const yanGolge=maske(yan,EN,270,q=>{q.fillStyle='#070420';q.fillRect(0,0,EN,270)}),yanIsik=maske(yan,EN,270,q=>{q.translate(-sol,226);q.fillStyle=yg(q,-10,-130,20,330,[0,'rgba(255,196,96,.85)'],[1,'rgba(255,170,70,0)']);q.fillRect(sol,-226,EN,270)});
 /* buyuk kutu: x=-28 ortali, 206 genis */
 const BX=-28,BW=206,BH=132,BY=34,KH=38,ust=BY-BH,[kutu,b]=yeni(BW+20,BH+16);b.translate(BW/2+10,BH+8);govde(b,0,0,BW,BH,'?',74);
 const kutuGolge=maske(kutu,BW+20,BH+16,q=>{q.fillStyle='#070420';q.fillRect(0,0,BW+20,BH+16)});
 const [kapak,kc]=yeni(BW+28,KH+16);kc.translate(8,KH+8);kapakCiz(kc,BW+12,KH);const kapakGolge=maske(kapak,BW+28,KH+16,q=>{q.fillStyle='#070420';q.fillRect(0,0,BW+28,KH+16)}),kapakIsik=maske(kapak,BW+28,KH+16,q=>{q.fillStyle=dg(q,0,0,0,KH+12,[0,'rgba(255,220,130,0)'],[.55,'rgba(255,214,120,.1)'],[1,'rgba(255,240,180,1)']);q.fillRect(0,0,BW+28,KH+16)});
 /* ---- Kuzgo ---- */
 const KB=404,kk=KB/700,pw=432+40,ph=720,pk=kk*K,pj=()=>{const [t,c]=yeni(pw,ph,pk);c.translate(20,16);return [t,c]};
 const parca=(p,buyut=0)=>{const [t,c]=pj();c.save();egri(c,p);c.clip();c.drawImage(kuzgo,0,0,432,700);c.restore();return t};
 const [tb,cb]=pj();cb.drawImage(kuzgo,0,0,432,700);cb.clearRect(...KZ.unlem);cb.save();cb.translate(188,113);cb.scale(1.06,1.16);cb.translate(-188,-113);egri(cb,KZ.kas);cb.fillStyle='#0c1022';cb.fill();cb.restore();
 const pUst=parca(KZ.ust),pAlt=parca(KZ.alt),pKas=parca(KZ.kas),[pUnlem,cu]=pj();cu.beginPath();cu.rect(...KZ.unlem);cu.clip();cu.drawImage(kuzgo,0,0,432,700);
 const kenar=(t,dx,dy,renk)=>{const [r,q]=yeni(pw,ph,pk);q.save();q.setTransform(1,0,0,1,0,0);q.drawImage(t,0,0);q.globalCompositeOperation='destination-out';q.drawImage(t,dx*pk,dy*pk);q.restore();q.globalCompositeOperation='source-in';q.fillStyle=renk;q.fillRect(0,0,pw,ph);return r};
 const [tum,ct]=pj();ct.drawImage(kuzgo,0,0,432,700);ct.clearRect(...KZ.unlem);
 const kSicak=kenar(tum,5.5,-6,'#ffd98a'),kSoguk=kenar(tum,-5,4,'#8ea6ff');{const q=kSicak.getContext('2d');q.globalCompositeOperation='destination-out';for(const [i,j] of [[0,0],[4,3],[-4,3],[0,5]]){q.drawImage(pAlt,i,j,pw,ph);q.drawImage(pUst,i,j,pw,ph)}q.fillRect(0,585,pw,ph);q.globalCompositeOperation='source-over'}
 const [P,p]=pj(),[G,g]=pj(),[E1,e]=pj(),sil=c=>{c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,c.canvas.width,c.canvas.height);c.restore()};
 const ham=(c,t,x=0,v=0)=>c.drawImage(t,x-20,v-16,pw,ph);
 const [TZ,tz]=yeni(EN,BOY,K*.5);
 function goz(c,x,v,rx,ry,px,pv,pr,pq,bak,h){
  const w=1+h.acik*.2;rx*=w;ry*=w*1.02;v-=h.acik*3;
  c.save();oval(c,x,v,rx+5,ry+5);c.fillStyle='#05060f';c.fill();oval(c,x,v,rx,ry);c.fillStyle='#f6efe0';c.fill();c.clip();
  const kk2=1-h.acik*.34,gx=px+bak[0]*rx*.42,gy=pv+bak[1]*ry*.42;c.fillStyle='#05060f';oval(c,gx,gy,pr*kk2,pq*kk2);c.fill();
  if(h.pirilti>.02){c.save();c.translate(gx,gy+pq*.12*kk2);c.scale(pr*kk2*.92*h.pirilti,pr*kk2*.92*h.pirilti);c.fillStyle='#ffd65a';c.beginPath();for(let i=0;i<8;i++){const r=i%2?.36:1,q=i*PI/4-PI/2;c.lineTo(cos(q)*r,sin(q)*r)}c.closePath();c.fill();c.restore()}
  c.fillStyle='#fff';oval(c,gx+pr*.24,gy-pq*.42*kk2,pr*.3,pr*.3);c.fill();
  if(h.kapak>.01){const a=v-ry-8,yk=(ry*2+8)*h.kapak;c.fillStyle='#161d44';c.beginPath();c.moveTo(x-rx-8,a);c.lineTo(x+rx+8,a);c.lineTo(x+rx+8,a+yk-2);c.quadraticCurveTo(x,a+yk+ry*.3*(h.kapak>.9?1:.35),x-rx-8,a+yk-6);c.closePath();c.fill();c.strokeStyle='#05060f';c.lineWidth=5;c.stroke()}
  if(h.kapak>.9){c.strokeStyle='#4a69d8';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(x-rx*.62,v+ry*.12);c.quadraticCurveTo(x,v+ry*.62,x+rx*.62,v+ry*.12);c.stroke()}
  c.restore()}
 /* h: acik(saskin) kapak(goz kapagi) gaga kas pirilti; karan: govde karanligi, isik: sicak isik */
 function kus(c,x,v,h,karan,isik,ex,ey,don){
  sil(p);ham(p,tb);
  const jaw=h.gaga*.24,cx=203,cv=218;
  if(jaw>.004){p.save();const a=cos(jaw),q=sin(jaw),R=(X,Y)=>[cx+(X-cx)*a-(Y-cv)*q,cv+(X-cx)*q+(Y-cv)*a];p.beginPath();p.moveTo(210,214);p.lineTo(283,206);p.lineTo(343,199);p.lineTo(366,202);p.quadraticCurveTo(...R(372,214),...R(352,208));p.lineTo(...R(283,212));p.lineTo(...R(214,220));p.closePath();p.fillStyle='#4a0f1c';p.fill();p.strokeStyle='#05060f';p.lineWidth=5;p.lineJoin='round';p.stroke();p.clip();p.fillStyle='#e2596b';p.beginPath();const [dx,dv]=R(286,216);p.ellipse(dx,dv,52,13,jaw-.12,0,TT);p.fill();p.restore();
   p.save();p.translate(cx,cv);p.rotate(jaw);p.translate(-cx,-cv);ham(p,pAlt);p.restore()}
  else ham(p,pAlt);
  const gor=(q,mask)=>{goz(q,201,160,42.5,39,202,158,17.5,26,h.bak,h);goz(q,289,133,27,26,283.5,134,14.5,19,h.bak,h)};
  gor(p);p.save();p.translate(0,-h.gaga*2);ham(p,pUst);p.restore();
  p.save();p.translate(188,113);p.rotate(-h.kas*.34);p.translate(-188,-113-h.kas*15);ham(p,pKas);p.restore();
  p.globalCompositeOperation='source-atop';if(karan>.01){p.fillStyle=`rgba(7,5,34,${karan})`;p.fillRect(-20,-16,pw,ph)}
  p.globalCompositeOperation='source-over';
  if(karan>.2){sil(e);gor(e);e.globalCompositeOperation='destination-out';ham(e,pUst);e.save();e.translate(188,113);e.rotate(-h.kas*.34);e.translate(-188,-113-h.kas*15);ham(e,pKas);e.restore();e.globalCompositeOperation='source-over';p.globalAlpha=sik(karan*1.05);ham(p,E1);p.globalAlpha=1}
  if(isik>.01){sil(g);const ox=(ex-x)/kk+216,oy=(ey-v)/kk;g.fillStyle=yg(g,ox,oy,20,620,[0,`rgba(255,190,80,${.8*isik})`],[.28,`rgba(236,120,24,${.5*isik})`],[.6,`rgba(190,60,20,${.2*isik})`],[1,'rgba(120,30,30,0)']);g.fillRect(-20,-16,pw,ph);g.globalCompositeOperation='destination-in';ham(g,P);g.globalCompositeOperation='source-over'}
  c.save();c.translate(x,v+KB*.6);c.rotate(don);c.scale(h.en,h.boy);c.scale(kk,kk);c.translate(-216,-KB*.6/kk);ham(c,P);
  if(isik>.01){c.globalCompositeOperation='screen';c.globalAlpha=.52;ham(c,G);c.globalAlpha=isik*.95;ham(c,kSicak)}
  c.globalCompositeOperation='screen';c.globalAlpha=.5*(1-isik)+.12;ham(c,kSoguk);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  if(h.unlem>.01){c.globalAlpha=sik(h.unlem*2);c.translate(318,128);c.scale(h.unlem,h.unlem);c.translate(-318,-128);ham(c,pUnlem)}
  c.restore()}
 /* toz ve isiltilar */
 const zr=rast(23),toz=Array.from({length:64},()=>[zr(),zr(),zr(),zr(),zr()]),bulut=Array.from({length:18},(_,i)=>[i<9?-1:1,zr(),zr(),zr()]),TR=['#ffe27a','#ffffff','#ffd23f','#ff9a6e'];
 function ciz(c,t){
  const A=AN,titre=(a,g,u=.5)=>{const p=dil(t,a,a+u);return p>0&&p<1?sin(p*u*62)*g*(1-p):0};
  /* kapak acisi (derece) ve isik */
  const cat=dil(t,A.catlak,A.catlak+.2),ac=dil(t,A.acil,A.acil+.62),kap=dil(t,A.vur-.13,A.vur);
  let aci=ara(0,5,yay(cat))+ara(0,29,yay(ac))+(ac>=1?sin((t-A.acil)*17)*.7:0);aci*=1-gir(kap);if(t>=A.vur)aci=max(0,sin(dil(t,A.vur,A.vur+.13)*PI)*2.6);
  aci+=abs(titre(A.ilkSalla,1.5,.62));
  const acik=sik(aci/34),I=t<A.vur?max(cat*.2,yum(ac))*(1-gir(kap)*.75)*(.95+.05*sin(t*31)):.42*(1-cik(dil(t,A.vur,A.vur+.22))),siz=t<A.vur?.5+.5*sin(t*9):.0;
  const lamba=t<A.vur?.1:[.1,1,.35,1][min(3,Math.floor((t-A.vur)/.055))],kara=t<A.vur?ara(.84,.3,yum(ac)):ara(.62,.0,cik(dil(t,A.vur+.02,A.vur+.3)));
  /* kamera */
  const yakin=1-yum(dil(t,.1,A.acil+.35)),kamera=1+.3*yakin+.07*yum(dil(t,A.acil+.3,A.vur))-(t>A.vur?.07*cik(dil(t,A.vur,A.vur+.35)):0),sr=1-dil(t,A.vur,A.vur+.42),sx=t>A.vur?sin(t*95)*7*sr*sr:0,sv=t>A.vur?cos(t*83)*9*sr*sr:0,ody=ara(-190,-150,yakin),odx=ara(0,14,yakin);
  c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.fillStyle='#07051f';c.fillRect(0,0,W*dpr,H*dpr);c.restore();
  c.save();c.scale(s,s);c.translate(X0/s,Y0/s);c.translate(sx,sv+ody);c.scale(kamera,kamera);c.translate(-odx,-ody);
  c.save();c.scale(1.045,1.03);c.drawImage(arka,sol,tepe,EN,BOY);c.globalAlpha=1;c.globalCompositeOperation='screen';c.globalAlpha=lamba;c.drawImage(yanik,sol,ay-30,EN,190);c.restore();
  if(kara>0){c.fillStyle=`rgba(6,4,30,${kara})`;c.fillRect(sol-30,tepe-30,EN+60,BOY+60)}
  /* huzmeler: kapagin acik tarafindan yukari */
  const OX=BX+26,OY=ust;
  if(I>.01){const ar=ara(120,520,I);c.fillStyle=yg(c,OX,OY-20,10,ar,[0,`rgba(255,176,52,${.88*I})`],[.4,`rgba(246,122,44,${.5*I})`],[1,'rgba(190,60,90,0)']);c.fillRect(OX-ar,OY-20-ar,ar*2,ar*2);c.save();c.translate(OX,OY+16);const uz=ara(160,760,I);for(let i=0;i<13;i++){const q=-PI/2+(i-5)*.17+sin(t*.9+i*1.7)*.035,gn=.052+.02*sin(t*2.1+i*2.3),k=(i%2?.3:.52)*I*(.8+.2*sin(t*5+i*3));if(q<-PI/2-.62&&acik<.8)continue;c.fillStyle=yg(c,0,0,26,uz,[0,`rgba(255,226,120,${min(1,k*1.7)})`],[.45,`rgba(255,196,84,${k*.8})`],[1,'rgba(255,170,70,0)']);c.beginPath();c.moveTo(-6+i*2,0);c.lineTo(cos(q-gn)*uz,sin(q-gn)*uz);c.lineTo(cos(q+gn)*uz,sin(q+gn)*uz);c.fill()}c.restore()}
  /* Kuzgo */
  const bk=yay(dil(t,A.bak,A.bak+.42)),kalk=yay(dil(t,A.saskin-.06,A.saskin+.3)),dus=dil(t,A.vur-.2,A.vur),don=t>A.vur?cik(dil(t,A.vur,A.vur+.3)):0;
  let kv=ara(300,96,bk);kv=ara(kv,20,kalk);kv+=-22*sin(sik(dus*1.25)*PI)*(dus<1?1:0);if(dus>0)kv=ara(kv,46,gir(dus));if(t>A.vur)kv=46-22*yay(dil(t,A.vur+.12,A.vur+.42));
  const nefes=sin(t*3.4)*1.2,ez=t>A.vur?sin(dil(t,A.vur,A.vur+.3)*PI)*.07:0,ger=sin(dil(t,A.saskin-.05,A.saskin+.24)*PI)*.05;
  const sas=t<A.vur?cik(dil(t,A.saskin,A.saskin+.16)):1-cik(dil(t,A.vur+.02,A.vur+.16)),kn=dil(t,A.donus,A.donus+.1),kurnaz=cik(dil(t,A.soz-.06,A.soz+.12));
  let bak=[-.62,.72];if(t<A.catlak)bak=[ara(.3,-.62,yum(dil(t,.62,.74))),ara(-.1,.72,yum(dil(t,.62,.74)))];
  if(kn>0)bak=[ara(-.62,.14,yum(kn)),ara(.72,-.06,yum(kn))];if(t>A.vur+.1)bak=[ara(.14,-.05,kurnaz)+(t>A.sonSalla?-.55*sin(dil(t,A.sonSalla+.02,A.sonSalla+.36)*PI):0),(t>A.sonSalla?.75*sin(dil(t,A.sonSalla+.02,A.sonSalla+.36)*PI):0)];
  const kirp=(a,u=.15)=>sin(dil(t,a,a+u)*PI),konus=t>A.soz?abs(sin((t-A.soz)*15))*(1-dil(t,A.soz+.42,A.soz+.6)):0;
  kus(c,72,-KB+36+kv+nefes,{acik:sas,kapak:max(kirp(.78),.36*kurnaz*(1-.6*sin(dil(t,A.sonSalla,A.sonSalla+.4)*PI)),t>A.vur?kirp(A.vur-.02,.16):0),gaga:max(sas*.95,konus*.55),kas:sas*1-kurnaz*.12,pirilti:t<A.vur?yay(dil(t,A.saskin+.12,A.saskin+.34))*(1-dil(t,A.vur-.1,A.vur)):0,unlem:t<A.vur?yay(dil(t,A.saskin+.04,A.saskin+.26))*(1-dil(t,A.vur-.12,A.vur)):0,bak,en:1+ez-ger,boy:1-ez+ger},
   t<A.vur?ara(.9,.3,yum(I)):ara(.6,.06,cik(dil(t,A.vur,A.vur+.3))),t<A.vur?I:I*.6,OX,OY-6,(sas*-.045+kurnaz*.035)*(1)+sin(t*2)*.006);
  /* masa, yan koliler */
  c.drawImage(masa,sol*1.05,-4,EN*1.05,(dip+4)*1.08);if(kara>0){c.fillStyle=`rgba(6,4,30,${kara*.86})`;c.fillRect(sol-30,-4,EN+60,dip+60)}
  if(I>.01){c.save();c.globalCompositeOperation='screen';c.translate(OX,18);c.scale(1,.26);c.fillStyle=yg(c,0,0,10,290,[0,`rgba(255,190,90,${.75*I})`],[1,'rgba(255,170,70,0)']);c.fillRect(-300,-60,600,360);c.restore()}
  const golge=(x,w,v,al)=>{c.save();c.translate(x,v);c.scale(1,.13);c.fillStyle=yg(c,0,0,w*.3,w*.66,[0,`rgba(20,5,20,${al})`],[1,'rgba(20,5,20,0)']);c.fillRect(-w,-w,w*2,w*2);c.restore()};
  golge(-172,110,17,.6);golge(156,108,14,.6);golge(127,82,38,.5);if(sag>330){golge(300,112,19,.6);golge(-300,116,21,.6)}if(sag>470){golge(424,100,17,.6);golge(-436,108,16,.6)}
  c.drawImage(yan,sol,-226,EN,270);if(kara>0){c.globalAlpha=kara*.92;c.drawImage(yanGolge,sol,-226,EN,270);c.globalAlpha=1}
  if(I>.01){c.save();c.globalCompositeOperation='screen';c.globalAlpha=I*.85;c.drawImage(yanIsik,sol,-226,EN,270);c.restore()}
  /* kutu */
  const kt=titre(A.ilkSalla,1,.62)+titre(A.sonSalla,.8,.4),hop=-abs(kt)*3.4+(t<A.vur&&ac>0?sin(t*60)*.6*I:0),be=t>A.vur?sin(dil(t,A.vur,A.vur+.2)*PI)*.075:0;
  golge(BX,BW+26,BY+1,.7);
  c.save();c.translate(BX,BY+hop);c.rotate(kt*.022);c.scale(1+be,1-be);
  const karB=t<A.vur?ara(.72,.12,I):ara(.5,0,cik(dil(t,A.vur+.02,A.vur+.3)));
  /* ic isik: govde ile kapak arasindaki aralik */
  const hx=-BW/2-6,hv=-BH+2,L=BW+12,ra=aci*PI/180;
  if(aci>.15){const ux=hx+cos(ra)*L,uv=hv-sin(ra)*L;c.save();yol(c,[[hx,hv],[hx+(ux-hx)*1.02,hv+(uv-hv)*1.02],[ux+ara(8,90,acik),uv-ara(0,30,acik)],[BW/2+ara(6,120,acik),hv+3],[hx,hv+3]]);c.clip();c.translate(-8,hv+4);c.scale(1,ara(.5,1.02,acik));c.fillStyle=yg(c,0,0,ara(60,40,acik),ara(112,118,acik),[0,'rgba(255,253,236,1)'],[.45,'rgba(255,240,170,.96)'],[.75,'rgba(255,206,96,.6)'],[1,'rgba(255,170,60,0)']);c.fillRect(-300,-300,600,304);c.restore()}
  c.drawImage(kutu,-BW/2-10,-BH-8,BW+20,BH+16);c.globalAlpha=karB;c.drawImage(kutuGolge,-BW/2-10,-BH-8,BW+20,BH+16);c.globalAlpha=1;
  /* etiketi hep okunur tut */
  if(karB>.1){c.save();c.globalAlpha=.5*karB;etiket(c,0,-BH*.46,101,74,'?');c.restore()}
  if(I>.01||aci>.15){c.save();c.globalCompositeOperation='screen';c.fillStyle=dg(c,0,-BH,0,-BH+54,[0,`rgba(255,226,140,${.8*max(I,.25)})`],[1,'rgba(255,190,90,0)']);c.fillRect(-BW/2,-BH,BW,54);c.restore()}
  c.save();c.translate(hx,hv);c.rotate(-ra);c.drawImage(kapak,-8,-KH-8,BW+28,KH+16);c.globalAlpha=sik(karB*ara(1,1.5,acik));c.drawImage(kapakGolge,-8,-KH-8,BW+28,KH+16);c.globalAlpha=sik(max(I,aci>.15?.5:0));c.globalCompositeOperation='screen';c.drawImage(kapakIsik,-8,-KH-8,BW+28,KH+16);c.restore();
  /* kapali kapaktan sizan ince isik */
  const sz=t<A.catlak?.35+.4*siz+abs(kt)*.5:t>A.vur+.1?(.3+.25*sin(t*8)+abs(kt)*.8)*.8:0;if(sz>0){c.save();c.globalCompositeOperation='screen';c.fillStyle=dg(c,-BW/2,0,BW/2,0,[0,'rgba(255,214,110,0)'],[.2,`rgba(255,224,130,${sz})`],[.8,`rgba(255,240,180,${sz})`],[1,'rgba(255,214,110,0)']);c.fillRect(-BW/2,hv-1.5,BW,4);c.restore();parla(c,8,hv,120,'255,190,80',sz*.32)}
  c.restore();
  if(I>.01){parla(c,OX+4,OY-6,ara(50,132,I),'255,232,160',.85*I);parla(c,OX+20,OY-40,ara(90,260,I),'255,150,40',.26*I)}
  /* yukselen isiltilar */
  if(t>A.acil&&t<A.vur+.5){for(const [a1,b1,d1,f1,h1] of toz){const dg0=A.acil+a1*1.0,yas=t-dg0;if(yas<0)continue;const om=.75+b1*.6,q=yas/om;if(q>=1)continue;const an=-PI/2+(d1-.38)*1.7,ms=cik(q)*(110+f1*330),x=OX+cos(an)*ms+sin(yas*6+f1*9)*6,v=OY-6+sin(an)*ms;c.save();c.globalAlpha=(1-q)*min(1,q*8)*(t>A.vur?1-dil(t,A.vur,A.vur+.35):1);c.translate(x,v);c.rotate(f1*6+yas*(b1-.5)*9);const bo=5+h1*8;if(a1*7%1<.34){c.rotate(-f1*6-yas*(b1-.5)*9);const yb=bo*(.9+.5*sin(yas*13+f1*9));c.fillStyle='#fff3b8';c.beginPath();for(let i=0;i<8;i++){const r=(i%2?.22:1)*yb,q=i*PI/4;c.lineTo(cos(q)*r,sin(q)*r)}c.closePath();c.fill();c.restore();continue}c.fillStyle=TR[Math.floor(h1*4)];c.scale(1,abs(cos(yas*7+a1*6))*.8+.2);c.fillRect(-bo/2,-bo/3,bo,bo*.66);c.restore()}}
  /* carpma tozu */
  const cp=dil(t,A.vur,A.vur+.55);if(cp>0&&cp<1)for(const [yn,r1,r2,r3] of bulut){const m2=cik(cp)*(16+r1*78),x=BX+yn*(BW/2+m2),v=ust+8-r2*30*cik(cp)-r3*6,r=(13+r2*20)*(.45+cp*.9);c.fillStyle=yg(c,x,v,0,r,[0,`rgba(255,236,208,${.42*(1-cp)*sik(cp*5)})`],[.55,`rgba(255,226,190,${.26*(1-cp)*sik(cp*5)})`],[1,'rgba(255,220,180,0)']);c.fillRect(x-r,v-r,r*2,r*2)}
  /* carpma cizgileri */
  const cz=dil(t,A.vur,A.vur+.2);if(cz>0&&cz<1){c.save();c.strokeStyle='#fff';c.lineCap='round';c.lineWidth=6*(1-cz)+1;for(const [yn,q] of [[-1,-.2],[-1,-.62],[-1,-1.04],[1,-.2],[1,-.62],[1,-1.04]]){const x=BX+yn*(BW/2+8),v=ust-10,k1=16+cik(cz)*34,k2=k1+22*(1-cz)+4;c.beginPath();c.moveTo(x+yn*cos(q)*k1,v+sin(q)*k1);c.lineTo(x+yn*cos(q)*k2,v+sin(q)*k2);c.stroke()}c.restore()}
  c.restore();
  /* karartma */
  c.save();c.scale(s,s);c.translate(X0/s,Y0/s);const vi=t<A.vur?.86:ara(.86,.42,dil(t,A.vur,A.vur+.3));c.fillStyle=yg(c,20,-170,170,max(420,BOY*.62,EN*.6),[0,'rgba(5,3,28,0)'],[1,`rgba(5,3,28,${vi})`]);c.fillRect(sol,tepe,EN,BOY);
  /* balon */
  const bl=dil(t,A.soz,A.soz+.24);if(bl>0){c.font=`400 25px ${yaziBas}`;const bw=c.measureText('Gördüm. Ama söylemem!').width+40,bv=max(tepe+16,-KB-44),bx=min(24,sag-bw/2-10),bh=60,py2=bv+bh;c.save();c.translate(bx+60,py2+16);const o=ara(.5,1,yay(bl));c.scale(o,o);c.globalAlpha=sik(bl*4);c.rotate((1-yay(bl))*-.08);c.translate(-bx-60,-py2-16);
   const bici=()=>{c.beginPath();const x=bx-bw/2,r=22;c.moveTo(x+r,bv);c.arcTo(x+bw,bv,x+bw,bv+bh,r);c.arcTo(x+bw,bv+bh,x,bv+bh,r);c.lineTo(bx+66,py2);c.lineTo(bx+58,py2+20);c.lineTo(bx+36,py2);c.arcTo(x,bv+bh,x,bv,r);c.arcTo(x,bv,x+bw,bv,r);c.closePath()};
   c.fillStyle='rgba(8,4,36,.4)';c.translate(0,5);bici();c.fill();c.translate(0,-5);c.fillStyle='#fff';bici();c.fill();c.fillStyle='#231c3d';c.font=`400 25px ${yaziBas}`;c.textAlign='center';c.textBaseline='middle';c.fillText('Gördüm. Ama söylemem!',bx,bv+bh/2+1);c.restore()}
  c.restore();
  /* basta karanliktan gelis */
  const ka=1-dil(t,0,.22);if(ka>0){c.fillStyle=`rgba(7,5,31,${ka})`;c.fillRect(0,0,W,H)}
  /* sonda soru isaretinden oyuna gecis */
  const ge=dil(t,A.gec,A.son);if(ge>0){const x=X0+(BX)*s,v=Y0+(BY-BH*.46)*s,R=gir(ge)*Math.hypot(max(x,W-x),max(v,H-v))*1.06+ge*30*s;c.save();c.globalCompositeOperation='destination-out';oval(c,x,v,R,R);c.fill();c.restore();c.strokeStyle='#ffd23f';c.lineWidth=ara(5,16,ge)*s;oval(c,x,v,R,R);c.stroke()}
 }
 return {ciz,s}
}
kok.KutuAcilis={AN,kur,ILK:0.1212};
})(typeof window==='undefined'?globalThis:window);

/* Oynatici: ilk Oyna basisinda bir kez. Dokunma o basista geldigi icin ses de acilir. */
(()=>{
if(typeof document==='undefined')return;
const A=window.KutuAcilis,AN=A.AN,KAYIT='kuzgun-acilis-kutu',Ctx=window.AudioContext||window.webkitAudioContext;
const az=matchMedia('(prefers-reduced-motion:reduce)');
let varlik=null,ham=null,ctx=null;
const resim=u=>new Promise((ol,ha)=>{const i=new Image();i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ol(i));i.onerror=ha;i.src=u});
/* sokagin yalniz binalari: ampulleri sahne kendi ciziyor */
const sokakAl=u=>fetch(u).then(r=>{if(!r.ok)throw 0;return r.text()}).then(s=>resim('data:image/svg+xml;utf8,'+encodeURIComponent(s.replace(/<metadata[\s\S]*?<\/metadata>/,'').replace(/<path d="M0 34q[\s\S]*?(?=<\/svg>)/,'').replace('width="900" height="240"','width="1800" height="480"')))).catch(()=>resim(u));
/* sayfa sakinken cagrilir; oyunun yuklenmesini bekletmez */
A.hazirla=y=>{if(varlik)return;const t=()=>window.document.fonts?.load?document.fonts.load("400 25px 'Paytone One'",'Gördüm?').catch(()=>{}):0;
 Promise.all([resim(y.kuzgo),sokakAl(y.sokak),t()]).then(([kuzgo,sokak])=>{varlik={kuzgo,sokak}}).catch(()=>{});
 if(Ctx)fetch(y.ses).then(r=>r.ok?r.arrayBuffer():null).then(b=>{ham=b}).catch(()=>{})};
let oynadi=false;A.goruldu=()=>{if(oynadi)return true;try{return localStorage.getItem(KAYIT)==='1'}catch{return false}};
/* o: {sesli, arka(): oyunu altta acar, bitti(), herZaman (yalniz deneme sayfasi)} ; oynamazsa false doner */
A.oyna=o=>{
 if(!varlik||az.matches||document.hidden||!o.herZaman&&A.goruldu())return false;
 oynadi=true;try{localStorage.setItem(KAYIT,'1')}catch{}
 const t=document.createElement('canvas');t.className='kutu-acilis';t.setAttribute('role','button');t.setAttribute('aria-label','Açılışı geç');t.tabIndex=0;t.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:70;touch-action:manipulation;cursor:pointer;outline:none';
 document.body.append(t);
 let W,H,dpr,sahne,c,tavan=2,kaynak=null,kis=null,bas=0,bitmis=false,altta=false,yavas=0,kare=0,onceki=0,emniyet=0;
 const kur=()=>{W=innerWidth;H=innerHeight;dpr=Math.min(tavan,window.devicePixelRatio||1,Math.sqrt(2.6e6/(W*H)));t.width=Math.round(W*dpr);t.height=Math.round(H*dpr);c=t.getContext('2d');sahne=A.kur({tuval:(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return k},...varlik,W,H,dpr})};
 const alt=()=>{if(!altta){altta=true;o.arka?.()}};
 const bit=()=>{if(bitmis)return;bitmis=true;clearTimeout(emniyet);alt();t.remove();removeEventListener('resize',kur);removeEventListener('keydown',tus,true);document.removeEventListener('visibilitychange',gizli);try{kis?.gain.setTargetAtTime(0,ctx.currentTime,.03);kaynak?.stop(ctx.currentTime+.15)}catch{}setTimeout(()=>{try{ctx?.close()}catch{}ctx=null},400);o.bitti?.()};
 const gec=()=>{if(bitmis||t.dataset.gec)return;t.dataset.gec=1;alt();try{kis?.gain.setTargetAtTime(0,ctx.currentTime,.04)}catch{}t.style.transition='opacity .16s';t.style.opacity=0;setTimeout(bit,170)};
 const tus=e=>{if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();e.stopPropagation();if(!e.repeat)gec()}},gizli=()=>{if(document.hidden)bit()};
 try{kur()}catch{t.remove();return false}
 t.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();gec()});t.addEventListener('click',e=>{e.stopPropagation();gec()});addEventListener('resize',kur);addEventListener('keydown',tus,true);document.addEventListener('visibilitychange',gizli);t.focus({preventScroll:true});
 if(o.sesli!==false&&Ctx&&ham)try{ctx=new Ctx();const v=ctx;v.resume?.();const b=ham.slice(0);new Promise((ol,ha)=>{const s=v.decodeAudioData(b,ol,ha);s?.then?.(ol,ha)}).then(k=>{if(bitmis||t.dataset.gec||v.state!=='running')return;
  /* mp3 cozucusunun basa ekledigi bosluk olculur, ses kareyle ayni anda baslar */
  const d=k.getChannelData(0),n=Math.min(d.length,Math.round(k.sampleRate*.4));let i=0;while(i<n&&Math.abs(d[i])<.03)i++;const pay=i<n?Math.max(0,i/k.sampleRate-A.ILK):0,gecen=Math.max(0,(performance.now()-bas)/1000);
  kaynak=v.createBufferSource();kaynak.buffer=k;kis=v.createGain();kaynak.connect(kis);kis.connect(v.destination);kaynak.start(0,pay+gecen)}).catch(()=>{})}catch{}
 bas=performance.now();
 const adim=an=>{if(bitmis)return;const s=Math.max(0,(an-bas)/1000);if(s>=AN.son){bit();return}
  if(s>=AN.gec-.06)alt();
  /* zor zorlanan telefonda cozunurluk duser, sure degismez */
  if(onceki&&++kare>2){if(an-onceki>42)yavas++;if(yavas>5&&tavan>1){tavan=1;yavas=0;kur()}}onceki=an;
  c.setTransform(dpr,0,0,dpr,0,0);try{sahne.ciz(c,s)}catch{bit();return}requestAnimationFrame(adim)};
 /* kare akisi durursa bile oyun bekletilmez */
 emniyet=setTimeout(bit,(AN.son+.8)*1000);requestAnimationFrame(adim);return true;
};
})();
