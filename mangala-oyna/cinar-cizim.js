// Original ground-pit walnut world. Scene remains independent of rules and UI.
(function(root){
'use strict';
const TAU=Math.PI*2, W=390,H=760,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const P={sky:'#d2e6bd',skyLate:'#f0c68d',earth:'#e2b87f',earthShade:'#c6945e',earthDeep:'#855635',pit:'#54392c',pitDeep:'#392a25',cream:'#ffedc2',leaf:'#72934e',leaf2:'#527849',leaf3:'#375c3e',branch:'#76513e',bark:'#956745',basket:'#ce9253',rim:'#efbd78',gold:'#f9cc63',dark:'#2c3e31',nut:'#bd8150'};
const ellipse=(c,x,y,rx,ry,col,rot=0)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,0,TAU);c.fill()};
const path=(c,pts,col)=>{c.fillStyle=col;c.beginPath();c.moveTo(...pts[0]);for(const p of pts.slice(1))c.lineTo(...p);c.closePath();c.fill()};
const line=(c,x,y,a,b,w,col)=>{c.lineWidth=w;c.lineCap='round';c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()};
const rnd=(n)=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
function shape(c,points,col){c.fillStyle=col;c.beginPath();c.moveTo(...points[0]);for(let i=1;i<points.length;i++){let p=points[i];if(p.length===4)c.quadraticCurveTo(...p);else if(p.length===6)c.bezierCurveTo(...p);else c.lineTo(...p)}c.closePath();c.fill()}
function leaf(c,x,y,size,rot,col){c.save();c.translate(x,y);c.rotate(rot);shape(c,[[0,-size*.85],[size*.8,-size*.36,size*.45,size*.5,0,size],[-size*.45,size*.45,-size*.8,-size*.35,0,-size*.85]],col);line(c,0,-size*.5,0,size*.75,Math.max(.7,size*.045),'#d1d99b55');c.restore()}
function nut(c,x,y,size=11,rot=0,shade=0){
 c.save();c.translate(x,y);c.rotate(rot);ellipse(c,0,size*.67,size*.83,size*.26,'#38261955');
 shape(c,[[0,-size*.94],[size*.64,-size*1.02,size*.93,-size*.43,size*.9,size*.13],[size*.8,size*.72,size*.25,size*.94,-size*.12,size*.92],[-size*.75,size*.8,-size*.99,size*.23,-size*.77,-size*.37],[-size*.59,-size*.75,-size*.26,-size*.94,0,-size*.94]],shade?'#aa703f':'#bd8250');
 shape(c,[[-.12*size,-.88*size],[.19*size,-.42*size,.15*size,-.05*size,-.1*size,.18*size],[-.31*size,.43*size,-.05*size,.88*size,.17*size,.89*size],[.54*size,.8*size,.81*size,.48*size,.89*size,.13*size],[.9*size,-.48*size,.57*size,-.95*size,0,-.94*size]],'#9b613d');
 line(c,-size*.1,-size*.78,size*.05,-size*.4,1.1,'#5d3b29');line(c,size*.05,-size*.4,-size*.17,size*.08,1.1,'#64422d');line(c,-size*.17,size*.08,size*.07,size*.72,1.1,'#64422d');
 c.strokeStyle='#e5b071';c.lineWidth=Math.max(.65,size*.09);c.beginPath();c.moveTo(-size*.44,-size*.57);c.quadraticCurveTo(-size*.73,-size*.1,-size*.42,size*.3);c.stroke();
 c.strokeStyle='#774a34';c.beginPath();c.moveTo(size*.34,-size*.6);c.quadraticCurveTo(size*.63,-size*.18,size*.35,size*.31);c.stroke();
 c.restore()
}
const pitPos=i=>i===6?[287,596]:i===13?[302,230]:i<6?[33+i*64.8,440]:[33+(12-i)*64.8,316];
function background(c,t,round){
 let late=clamp((round-1)/4,0,1);
 let sky=c.createLinearGradient(0,0,0,275);sky.addColorStop(0,late>.6?'#eaa772':'#c9e0b7');sky.addColorStop(1,late>.6?'#f1ce87':'#f1dfab');c.fillStyle=sky;c.fillRect(0,0,W,H);
 ellipse(c,329-87*late,122+57*late,31,31,'#fff0b8');
 // Distant Anatolian orchard and dry hillside, no frame or table.
 shape(c,[[0,198],[58,154,115,182],[185,126,239,177],[320,132,390,182],[390,349],[0,349]],'#b1b483');
 shape(c,[[0,218],[69,180,131,213],[240,169,277,203],[338,159,390,217],[390,325],[0,325]],'#a1a670');
 for(let j=0;j<9;j++){let x=j*51-9,y=219+Math.sin(j*2)*12;line(c,x,y-9,x-2,y+16,3,'#8d7252');ellipse(c,x,y-18,20,17,'#82915d');ellipse(c,x-6,y-23,12,11,'#9aac72')}
 let g=c.createLinearGradient(0,245,0,760);g.addColorStop(0,'#dfb17a');g.addColorStop(.5,'#e2b780');g.addColorStop(1,late>.6?'#c98d63':'#dfae73');c.fillStyle=g;c.fillRect(0,246,W,H-246);
 shape(c,[[0,246],[69,237,139,244],[263,237,390,251],[390,268],[0,262]],'#c6a36d');
 // Root lines and uneven soil texture.
 for(let i=0;i<155;i++){let x=rnd(i*3+13)*W,y=255+rnd(i*3+21)*505,rx=1+rnd(i*3+7)*2.4;ellipse(c,x,y,rx,.6+rnd(i+149)*1.2,i%4?'#b7865650':'#f3d39e90',rnd(i+99)*TAU)}
 for(let i=0;i<16;i++){let x=rnd(i+621)*W,y=262+rnd(i+231)*472;line(c,x,y,x+8+rnd(i)*12,y+2,1.1,'#ad785052')}
 // Great old plane tree: irregular trunk and branching canopy.
 shape(c,[[0,0],[88,0],[110,39,99,96,83,159],[72,217,80,231,121,251],[165,269,186,271,214,282],[165,289,120,286,74,269],[54,260,77,292,101,306],[53,305,19,292,0,295]],'#795542');
 shape(c,[[12,0],[64,0],[81,82,58,170,68,224],[73,249,100,261,136,268],[90,267,61,260,44,243],[24,160,43,86,30,18]],'#a97854');
 shape(c,[[0,105],[31,64,89,27,174,0],[236,0],[151,37,102,91,75,158],[49,184,25,190,0,172]],'#805a42');
 line(c,40,14,45,97,4,'#bc9262');line(c,43,130,38,213,5,'#bc9262');line(c,16,178,19,244,4,'#4d4237');shape(c,[[60,65],[79,110,57,142],[50,111,60,65]],'#4d4237');ellipse(c,62,105,5,16,'#b68154',.2);
 // Canopy cloud shapes plus individually drifting plane leaves.
 for(let i=0;i<20;i++){let x=-40+(i%6)*90+rnd(i+10)*36,y=32+Math.floor(i/6)*28+rnd(i+3)*25;ellipse(c,x,y,64+rnd(i+4)*30,34+rnd(i+14)*25,[P.leaf3,P.leaf2,P.leaf][i%3])}
 for(let i=0;i<36;i++){let x=rnd(i+303)*W,y=rnd(i+51)*120,sw=Math.sin(t*.6+i)*2;leaf(c,x+sw,y,11+rnd(i+31)*11,rnd(i+12)*TAU,i%3===0?'#a4ad63':'#789350')}
 // Cast leaves on earth, clustered and gently moving.
 for(let i=0;i<58;i++){let x=rnd(i+190)*W,y=270+rnd(i+402)*470;let overPit=(y>280&&y<485);if(overPit&&i%2)continue;let sw=Math.sin(t*.7+i)*2.5;ellipse(c,x+sw,y,9+rnd(i+13)*9,4+rnd(i+70)*6,'#58714716',rnd(i)*TAU)}
 // A few actual fallen leaves and pebbles.
 for(let i=0;i<9;i++){let x=rnd(i+821)*W,y=265+rnd(i+913)*460;if(y>276&&y<478)continue;leaf(c,x,y,6+rnd(i+3)*4,rnd(i+15)*TAU,['#9a9e5e','#bd9153','#ba824b'][i%3])}
}
function pit(c,i,count,highlight=0,preview=false){
 const [x,y]=pitPos(i),rx=28,ry=25,j=i%3;
 ellipse(c,x+1,y+4,rx+3,ry+5,'#b0804f5c',-.035);
 ellipse(c,x,y,rx+1,ry+1,'#d7a469',-.06);
 ellipse(c,x,y+1,rx-3,ry-2,'#9a683f',-.035);
 ellipse(c,x,y-1,rx-5,ry-5,P.pit,.03);
 const shade=c.createRadialGradient(x-7,y-10,2,x,y+3,rx-4);shade.addColorStop(0,'#6c4932');shade.addColorStop(1,'#382922');ellipse(c,x,y+1,rx-7,ry-7,shade);
 c.save();c.strokeStyle=highlight?'#fff2b1':preview?'#fff0a3':'#f4ce91';c.lineWidth=highlight?4:preview?3.8:1.8;c.beginPath();c.ellipse(x,y,rx-.5,ry-.8,0,highlight||preview?0:.35,highlight||preview?TAU:2.85);c.stroke();c.restore();
 if(highlight){ellipse(c,x,y,rx+4,ry+4,'#ffdb631c');c.save();c.strokeStyle='#ffe19c';c.lineWidth=2;c.beginPath();c.ellipse(x,y,rx+4,ry+4,0,0,TAU);c.stroke();c.restore()}
 const n=Math.min(count,12),r=n<=4?7.4:n<=8?6.2:5.5,cols=n<=4?2:3,rows=Math.ceil(n/cols);
 for(let k=0;k<n;k++){let col=k%cols,row=Math.floor(k/cols),inRow=Math.min(cols,n-row*cols),nx=(col-(inRow-1)/2)*(n<=4?15:12.5),ny=(row-(rows-1)/2)*(n<=4?13:10.5);nut(c,x+nx,y+ny,r,(i*13+k*79)*.024,(k+i)%3===0)}
 if(count>12){c.fillStyle='#ffdc9e';c.font='700 10px Rubik, sans-serif';c.textAlign='center';c.fillText('+'+(count-12),x,y+16)}
}
function basket(c,x,y,n,bounce=0){
 c.save();c.translate(x,y+bounce);ellipse(c,0,27,64,12,'#815d4360');
 shape(c,[[-62,-10],[-57,36,-40,42,0,43],[40,42,57,36,62,-10],[40,-22,-40,-22,-62,-10]],'#af7445');
 // Wicker strips, lower brown and upper golden.
 c.save();c.beginPath();c.moveTo(-62,-10);c.quadraticCurveTo(-58,43,0,43);c.quadraticCurveTo(58,43,62,-10);c.closePath();c.clip();
 for(let k=-6;k<7;k++)line(c,k*9,-20,k*7,46,5,k%2?'#bc8750':'#e4b36b');
 for(let j=0;j<6;j++){let yy=-4+j*8;c.strokeStyle=j%2?'#9e6a3e':'#ddaa61';c.lineWidth=3.3;c.beginPath();c.moveTo(-65,yy);c.quadraticCurveTo(0,yy+10,65,yy);c.stroke()}
 c.restore();ellipse(c,0,-9,62,23,'#dfae68');ellipse(c,0,-9,55,16,'#78533b');
 for(let j=0;j<Math.min(n,32);j++){let nx=(j%7-3)*13+(Math.floor(j/7)%2)*4,ny=-6+(Math.floor(j/7)-2)*6;nut(c,nx,ny,8.2,j*.73,j%3===0)}
 c.strokeStyle='#f0c787';c.lineWidth=4.6;c.beginPath();c.ellipse(0,-9,61,22,0,0,TAU);c.stroke();line(c,-57,-3,-43,28,2.5,'#e9b875');line(c,57,-3,43,28,2.5,'#e9b875');
 c.restore()
}
function nest(c,x,y,n,bounce=0){
 c.save();c.translate(x,y+bounce);ellipse(c,0,18,54,9,'#56402e44');ellipse(c,0,0,55,23,'#835939');ellipse(c,0,-3,47,17,'#523a2b');
 for(let i=0;i<39;i++){let a=i*TAU/39;let r=43+rnd(i)*11,x1=Math.cos(a)*r,y1=Math.sin(a)*17;line(c,x1-8,y1+4,x1+10,y1-2,2.4,i%3===0?'#b67e4d':'#9b663e')}
 for(let i=0;i<Math.min(n,27);i++){let nx=(i%6-2.5)*13+(Math.floor(i/6)%2)*4,ny=-7+(Math.floor(i/6)-1.5)*6;nut(c,nx,ny,7.8,i*.8,i%3===0)}
 c.restore()
}
function animation(c,a){if(!a)return;const p=clamp(a.progress||0,0,1),from=pitPos(a.from),to=pitPos(a.to),n=a.count||1;
 for(let k=0;k<Math.min(n,12);k++){let f=clamp(a.kind==='capture'?p*1.45-k*.09:p-k*.035,0,1),x=from[0]+(to[0]-from[0])*f,y=from[1]+(to[1]-from[1])*f-Math.sin(Math.PI*f)*((a.kind==='capture'?35:20)+k*1.6);if(f>0&&f<1){ellipse(c,x,y+10,9,3,'#60432d33');nut(c,x,y,10,k*.63+f*6,k%2)}}
 if(a.kind==='capture'){for(let i=0;i<12;i++){let f=clamp(p*1.45-i*.045,0,1),x=from[0]+(to[0]-from[0])*f,y=from[1]+(to[1]-from[1])*f+10;ellipse(c,x+(rnd(i)-.5)*15,y,2.5,1.5,'#e8c08288')}}
}
function draw(c,state={}){
 let w=state.W||W,h=state.H||H,sz=state.compact?Math.min(w/W,h/490):Math.min(w/W,h/H),offX=(w-W*sz)/2,offY=state.compact?h/2-420*sz:(h-H*sz)/2;
 if(state.compact){const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,'#7d9361');bg.addColorStop(.25,'#dfb17a');bg.addColorStop(1,'#dfae73');c.fillStyle=bg;}else c.fillStyle='#354c39';c.fillRect(0,0,w,h);c.save();c.translate(offX,offY);c.scale(sz,sz);
 const t=state.t||0,round=state.round||1,b=state.b||[4,4,4,4,4,4,0,4,4,4,4,4,4,0];
 background(c,t,round);
 const bird=state.birdImg,duck=state.birdTilt||0;
 if(bird?.complete&&bird.naturalWidth){let hh=state.compact?80:130,ww=hh*bird.naturalWidth/bird.naturalHeight;c.save();c.translate(state.compact?112:245,(state.compact?225:154)+Math.sin(t*1.7)*1.2);c.rotate(duck);c.drawImage(bird,-ww*.5,-hh*.5,ww,hh);c.restore()}
 // Five walnuts hung from a branch show the set results, not an abstract score.
 line(c,112,111,201,135,5,'#6b4b35');for(let j=0;j<5;j++){let x=116+j*20,y=117+j*4;line(c,x,y,x,y+15,1.3,'#7b6242');let k=state.results?.[j];if(k!==undefined){nut(c,x,y+22,6,.12,k===1);if(k===1)ellipse(c,x+4,y+17,2.8,2.8,'#d2a15a');else if(k===0)ellipse(c,x+4,y+17,2.8,2.8,'#cce493');else ellipse(c,x+4,y+17,2.8,2.8,'#f5e7c4')}else{c.strokeStyle='#b69a6b';c.lineWidth=1;c.beginPath();c.arc(x,y+20,3,0,TAU);c.stroke()}}
 nest(c,...pitPos(13),b[13],state.bounce===13?-5:0);
 for(let i=7;i<=12;i++)pit(c,i,b[i],state.highlight===i,state.preview?.includes(i));
 // Sunlit dusty aisle separating the two sides rather than a wood frame.
 for(let i=0;i<6;i++){let x=23+i*67;ellipse(c,x,378+Math.sin(i)*3,12,1.7,'#a7774a38')}
 for(let i=0;i<6;i++)pit(c,i,b[i],state.highlight===i,state.preview?.includes(i));
 const basketPos=state.compact?pitPos(6):state.menu||state.tacticResult?[104,378]:state.result?[287,505]:state.tactic?[287,550]:pitPos(6);
 basket(c,...basketPos,b[6],state.bounce===6?-6:0);
 for(const i of [6,13]){if(state.highlight===i||state.preview?.includes(i)){const [x,y]=i===6?basketPos:pitPos(i);c.save();c.strokeStyle='#fff1a7';c.lineWidth=state.highlight===i?4.5:3;c.beginPath();c.ellipse(x,y-7,i===6?65:58,i===6?25:25,0,0,TAU);c.stroke();if(state.highlight===i){c.strokeStyle='#ffd361';c.lineWidth=2;c.beginPath();c.ellipse(x,y-7,i===6?70:63,30,0,0,TAU);c.stroke()}c.restore()}}
 
 if(state.gaze!==undefined&&state.gaze!==null){const [x,y]=pitPos(state.gaze);c.save();c.setLineDash([3,5]);c.strokeStyle='#f1dfad88';c.lineWidth=1.5;c.beginPath();c.moveTo(state.compact?112:242,state.compact?240:191);c.quadraticCurveTo(((state.compact?112:242)+x)/2,235,x,y-25);c.stroke();c.restore();ellipse(c,x,y-28,4,2,'#ffdc7c')}
 animation(c,state.anim);
 c.restore();return {scale:sz,x:offX,y:offY}
}
root.CinarCizim={draw,pitPos,nut,leaf,basket,nest,W,H};
})(window);
