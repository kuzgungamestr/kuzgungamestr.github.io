/* Mahalle Maçı original scene: sidewalk perspective, stone goals, lit apartment scoreboard. Reads state only. */
(function(root){
'use strict';
const W=340,H=570,tau=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const C={sky1:'#50366e',sky2:'#e69c78',night:'#30264b',asphalt:'#625667',roadEdge:'#302d46',pavement:'#c0a088',red:'#d65b49',blue:'#44a6bb',gold:'#ffdd73',ink:'#292039'};
const poly=(c,p,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(...p[0]);for(let v of p.slice(1))c.lineTo(...v);c.closePath();c.fill()};
const box=(c,x,y,w,h,r,fill)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,Math.max(0,w),Math.max(0,h),Math.max(0,Math.min(w/2,h/2,r)));c.fill()};
const circle=(c,x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
const line=(c,a,b,d,e,w,color)=>{c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()};
const txt=(c,s,x,y,sz,color,align='center')=>{c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';c.font='700 '+sz+'px Rubik, sans-serif';c.fillText(s,x,y)};
function geometry(w,h){return {w,h,cx:w/2,top:h*.225,bottom:h*.885,far:w*.47,near:w*.80}}
function project(g,x,y,z=0){const t=clamp(y/H,0,1),span=g.far+(g.near-g.far)*t,pers=.66+t*.57;return {x:g.cx+(x/W-.5)*span,y:g.top+(g.bottom-g.top)*t-z*pers,s:pers}}
function unproject(g,x,y){let t=clamp((y-g.top)/(g.bottom-g.top),0,1),span=g.far+(g.near-g.far)*t;return{x:clamp(W*((x-g.cx)/span+.5),0,W),y:t*H}}
function ellipse(c,x,y,rx,ry,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),0,0,tau);c.fill()}
function roadLine(c,g,x,y,x2,y2,col,w=1.7){let p=project(g,x,y),q=project(g,x2,y2);line(c,p.x,p.y,q.x,q.y,w,col)}
function windowBox(c,x,y,w,h,lit,team,flutter=0){
 box(c,x-2,y-2,w+4,h+5,2,'#442e49');box(c,x,y,w,h,2,lit?'#ffe08a':'#343047');
 if(lit){box(c,x+2,y+2,w-4,h-4,1,'#ffd06c');line(c,x+w*.55,y,x+w*.55,y+h,2,'#97704e');}
 else{line(c,x+w*.55,y,x+w*.55,y+h,1.5,'#766176');box(c,x+1,y+1,w*.22,h*.95,1,'#6a5366')}
 if(team!==null)box(c,x-2,y+h+2,w+4,4,1,team===0?C.red:C.blue)
 if(flutter>0&&lit)poly(c,[[x+w*.15,y+h],[x+w*.85,y+h],[x+w*.93,y+h+7*flutter],[x+w*.1,y+h+3*flutter]],team===0?'#da694e':'#62bac4')
}
function apartments(c,g,state){
 const {w,h}=g,s=state.score||[0,0],celebrate=state.goalAge!=null?Math.max(0,1-state.goalAge):0,night=state.night||0;
 // Distant shop, row houses, flat rooftops and dark Turkey city skyline.
 for(let i=0;i<12;i++){const x=i*w/12,b=h*.20,ht=h*(.036+((i*7)%5)*.011);box(c,x,b-ht,w/12+1,ht,0,['#715166','#76556a','#866378'][i%3]);}
 box(c,w*.34,h*.141,w*.32,h*.095,0,'#a2746f');poly(c,[[w*.32,h*.145],[w*.50,h*.092],[w*.68,h*.145]],'#73455b');
 box(c,w*.39,h*.165,w*.12,h*.049,2,'#4c4058');box(c,w*.55,h*.168,w*.068,h*.041,2,'#efbc73');
 // The bakery at the far end, warm display and striped awning.
 box(c,w*.365,h*.179,w*.27,h*.036,2,'#50384d');box(c,w*.380,h*.184,w*.10,h*.029,2,'#f3c77c');box(c,w*.50,h*.184,w*.10,h*.029,2,'#f4c078');for(let j=0;j<4;j++){circle(c,w*(.39+j*.026),h*.205,3.2,'#b67a48');circle(c,w*(.51+j*.026),h*.205,3.2,'#9d694a')}
 for(let j=0;j<8;j++){const xx=w*(.36+j*.035);poly(c,[[xx,h*.170],[xx+w*.035,h*.170],[xx+w*.038,h*.181],[xx-w*.003,h*.181]],j%2?'#e9bd91':'#b95b50')}
 // Side facades converge toward the lane. Window rows are the actual score.
 poly(c,[[0,h*.09],[w*.23,h*.145],[w*.285,h*.49],[w*.12,h*.82],[0,h*.92]],'#a46761');
 poly(c,[[0,h*.09],[w*.075,h*.078],[w*.25,h*.14],[w*.23,h*.145]],'#54344e');
 poly(c,[[w,h*.055],[w*.77,h*.13],[w*.715,h*.49],[w*.88,h*.82],[w,h*.92]],'#775f80');
 poly(c,[[w,h*.055],[w*.93,h*.052],[w*.75,h*.13],[w*.77,h*.13]],'#4b3957');
 // Apartment balconies, rails, walls, and a few small flower pots.
 for(const side of [0,1])for(let i=0;i<3;i++){const yy=h*(.235+i*.17),x=side?w*.91:w*.01,bw=w*.08;box(c,x,yy,bw,6,2,'#d7ad8a');for(let j=0;j<4;j++)line(c,x+4+j*bw/4,yy-12,x+4+j*bw/4,yy,1.4,'#473a53');line(c,x,yy-12,x+bw,yy-12,2,'#473a53');box(c,x+bw*.62,yy-10,10,10,1,'#b9694e');circle(c,x+bw*.62+5,yy-15,6,'#596f70')}
 // Recessed outer walls and lines.
 for(let i=0;i<4;i++){
  const y=h*(.17+i*.125);line(c,0,y,w*(.235-i*.027),y+h*.038,2,'#6a4556');line(c,w,y,w*(.765+i*.027),y+h*.038,2,'#54465f')
 }
 const windows=[{x:.043,y:.18,w:.104,h:.057},{x:.075,y:.289,w:.091,h:.051},{x:.043,y:.401,w:.102,h:.055},{x:.021,y:.526,w:.105,h:.065},{x:.012,y:.66,w:.088,h:.06}];
 for(let team=0;team<2;team++)for(let i=0;i<5;i++){let v=windows[i],x=(team===0?v.x:1-v.x-v.w)*w;windowBox(c,x,v.y*h,v.w*w,v.h*h,i<(s[team]||0),team,celebrate)}
 // Tiny awnings and door steps.
 box(c,6,h*.765,w*.078,h*.105,3,'#4b364a');box(c,w*.916,h*.755,w*.075,h*.118,3,'#48374e');
 for(const side of [0,1]){const x=side?w*.932:w*.034;box(c,x,h*.744,w*.06,5,1,side?'#75b0b0':'#d17858')}
 // Clothesline with real cloth shapes and festive flutter.
 const y=h*.105; c.strokeStyle='#3c2c47';c.lineWidth=2.3;c.beginPath();c.moveTo(w*.08,y-12);c.quadraticCurveTo(w*.47,y+18,w*.91,y-10);c.stroke();
 for(let i=0;i<5;i++){let x=w*(.19+i*.137),yy=y+Math.sin((i+1)/6*Math.PI)*8,d=Math.sin((state.t||0)*4+i)*(2+celebrate*9);let col=['#f1bb79','#d36b5c','#79a9ba','#e6d6b8','#b17a98'][i];poly(c,[[x-12,yy],[x+11,yy],[x+14+d,yy+30],[x-13+d,yy+26]],col);line(c,x-9,yy-2,x-9,yy+3,2,'#513e4d')}
}
function curb(c,g){
 const a=project(g,0,0),b=project(g,W,0),d=project(g,0,H),e=project(g,W,H);
 poly(c,[[0,a.y],[a.x-7,a.y],[d.x-12,d.y],[0,d.y+hypot(g.h*.075)]],'#987d80');
 poly(c,[[b.x+7,b.y],[g.w,b.y],[g.w,e.y+g.h*.075],[e.x+12,e.y]],'#ac8d88');
 poly(c,[[a.x,a.y],[b.x,b.y],[e.x,e.y],[d.x,d.y]],C.asphalt);
 roadLine(c,g,0,0,0,H,'#d3aa88',3);roadLine(c,g,W,0,W,H,'#d3aa88',3);
 // Road irregularities: small chalk scratches, no full formal pitch.
 for(let i=0;i<22;i++){let y=20+(i*97%530),x=15+(i*67%310);const p=project(g,x,y);line(c,p.x,p.y,p.x+3*p.s,p.y+1*p.s,1,'#777083')}
 roadLine(c,g,50,H*.5,290,H*.5,'#a89ba28c',1.5);
 // Chalk semi-circle and patchwork repairs, a believable improvised playing lane.
 const p=project(g,170,H*.5);c.strokeStyle='#cfbda27b';c.lineWidth=1.5;c.beginPath();c.ellipse(p.x,p.y,31,18,0,0,tau);c.stroke();
 for(let i=0;i<6;i++){let v=project(g,38+(i*91%260),70+i*75);poly(c,[[v.x-10,v.y-3],[v.x+8,v.y-7],[v.x+19,v.y+5],[v.x-4,v.y+9]],'#4c435747')}
 for(let i=0;i<16;i++){let y=i*36;const p=project(g,0,y),q=project(g,W,y);line(c,p.x-7,p.y,p.x-14,p.y+3,2,i%2?'#e3c3a2':'#a47070');line(c,q.x+7,q.y,q.x+14,q.y+3,2,i%2?'#e3c3a2':'#a47070')}
}
function hypot(v){return v}
function stone(c,p,scale=1){const s=scale*p.s;ellipse(c,p.x+2*s,p.y+4*s,12*s,5*s,'#39304455');poly(c,[[p.x-12*s,p.y],[p.x-9*s,p.y-9*s],[p.x+2*s,p.y-12*s],[p.x+12*s,p.y-5*s],[p.x+11*s,p.y+2*s]],'#baada0');poly(c,[[p.x-9*s,p.y-9*s],[p.x+2*s,p.y-12*s],[p.x+12*s,p.y-5*s],[p.x-3*s,p.y-5*s]],'#e1cdb2')}
function goal(c,g,y){
 const p=project(g,100,y),q=project(g,240,y);roadLine(c,g,100,y,240,y,'#e8c8a188',2.2);stone(c,p,1.05);stone(c,q,1.05)
}
function car(c,x,y,s,flash){
 c.save();c.translate(x,y);c.scale(s,s);ellipse(c,0,4,35,13,'#3027408a');box(c,-35,-23,70,28,9,'#873f48');box(c,-26,-41,49,22,8,'#c45d50');poly(c,[[-19,-37],[14,-37],[23,-23],[-25,-23]],'#9099b0');line(c,-3,-37,-3,-24,2,'#5d596e');box(c,-35,-16,70,13,6,'#bc5b4e');for(let i of [-24,24])circle(c,i,3,8,'#2d263c');for(let i of [-25,25])box(c,i-5,-12,10,7,2,flash?'#fff29b':'#d0ae7d');
 if(flash){poly(c,[[-32,-8],[-18,-8],[-60,43],[-102,40]],'#ffeaa842');poly(c,[[20,-8],[34,-8],[89,40],[48,43]],'#ffeaa842')}
 c.restore()
}
function lamp(c,g,lit){let x=g.w*.87,y=g.h*.22;line(c,x,y+g.h*.44,x,y-22,5,'#3b3048');line(c,x,y-22,x-25,y-22,5,'#3b3048');box(c,x-38,y-27,25,10,3,lit?'#ffe3a0':'#87718b');if(lit){poly(c,[[x-34,y-18],[x-16,y-18],[x+11,y+g.h*.31],[x-95,y+g.h*.31]],'#ffdf762a');circle(c,x-25,y-20,7,'#fff0ac');ellipse(c,g.w*.7,g.h*.56,g.w*.22,g.h*.037,'#ffd67816')}}
function kid(c,g,p,team,phase=0,goalie=false){
 const v=project(g,p.x,p.y),s=v.s*(goalie?.98:1.22)*Math.max(.65,Math.min(1,g.h/610)),col=team===0?C.red:C.blue,shade=team===0?'#a84248':'#286b90',facing=p.face|| (team===0?1:-1),kick=p.kick||0,run=Math.sin(phase*8+(team?2:0))*(p.moving?1:.14);
 c.save();c.translate(v.x,v.y);c.scale(s,s);ellipse(c,0,2,17,7,'#2b263b75');if(p.cheer)c.translate(0,-Math.sin(p.cheer*Math.PI)*9);if(p.seated){box(c,-13,-10,26,7,2,'#b99585');line(c,-5,-15,-13,0,7,'#dfab85');line(c,5,-15,13,0,7,'#dfab85');line(c,-13,0,-19,0,6,'#3b3049');line(c,13,0,19,0,6,'#f1d9aa');box(c,-10,-30,20,18,4,col);line(c,-9,-27,-15,-13,6,'#d7a17b');line(c,9,-27,15,-13,6,'#d7a17b');circle(c,0,-40,10,'#e8b18a');poly(c,[[-10,-43],[-7,-50],[4,-50],[10,-43],[6,-39],[-5,-41]],'#4b3341');circle(c,-3,-39,1.3,'#392d40');circle(c,4,-39,1.3,'#392d40');c.restore();return}
 // Limbs: clear silhouette at mobile scale, planted foot and extended kick.
 line(c,-5,-19,-8-run*7,-3,6,'#d49b74');line(c,5,-19,8+run*7+kick*13,-3-kick*3,6,'#e5ab83');
 line(c,-8-run*7,-3,-12-run*7,-2,7,'#343047');line(c,8+run*7+kick*13,-3-kick*3,14+run*7+kick*13,-3-kick*3,7,'#f1d9aa');
 box(c,-10,-27,20,11,3,'#343651');poly(c,[[-14,-39],[-7,-44],[7,-44],[14,-38],[10,-25],[-10,-25]],col);
 line(c,-11,-37,-16+run*3,p.cheer?-54:-26,6,'#dda57d');line(c,11,-37,17-run*3,p.cheer?-54:-27,6,'#e9b58b');
 if(goalie){circle(c,-16+run*3,-26,4,'#e5ddc0');circle(c,17-run*3,-27,4,'#e5ddc0')}
 box(c,-7,-47,14,7,3,'#d09a76');circle(c,-1,-52,11,'#e8b18a');circle(c,-10,-51,3,'#d18e72');poly(c,[[-11,-55],[-9,-63],[2,-64],[10,-58],[8,-50],[4,-55],[-6,-54]],team===0?'#48323d':'#664033');
 if(facing>0){circle(c,5,-51,1.5,'#3b2b37');line(c,1,-46,5,-46,1,'#9d665b')}else{circle(c,-5,-51,1.5,'#3b2b37');line(c,-5,-46,-1,-46,1,'#9d665b')}
 line(c,-8,-25,8,-25,1.3,shade);if(goalie)box(c,-6,-37,12,3,1,'#f1c978');c.restore()
}
function ball(c,g,b){let p=project(g,b.x,b.y,b.z||0),r=8*p.s*Math.max(.82,Math.min(1,g.h/610));ellipse(c,p.x,p.y+(b.z||0)*p.s+2,8*p.s,3*p.s,'#2d293a66');circle(c,p.x,p.y,r,'#fff0d3');circle(c,p.x,p.y,r*.39,'#3a3549');for(let i=0;i<5;i++){let a=i*tau/5+(b.spin||0);circle(c,p.x+Math.cos(a)*r*.8,p.y+Math.sin(a)*r*.8,r*.22,'#3a3549')}}
function trail(c,g,points){for(let i=1;i<points.length;i++){const a=project(g,points[i-1].x,points[i-1].y,points[i-1].z||0),b=project(g,points[i].x,points[i].y,points[i].z||0);line(c,a.x,a.y,b.x,b.y,2+i/points.length*3,'#ffe29a'+Math.round((.2+.65*i/points.length)*255).toString(16).padStart(2,'0'))}}
function sahne(c,state){
 const w=state.W,h=state.H,g=geometry(w,h),night=clamp(state.night||0,0,1),win=state.goalAge!=null&&state.goalAge<.9;
 const sky=c.createLinearGradient(0,0,0,h*.27);sky.addColorStop(0,night>.5?'#352747':C.sky1);sky.addColorStop(1,night>.5?'#776079':C.sky2);c.fillStyle=sky;c.fillRect(0,0,w,h);circle(c,w*.53,h*.073,h*.035,night>.5?'#f6deb2':'#ffbc7a');
 curb(c,g);apartments(c,g,state);
 // Keep the street in front of walls and the foreground line.
 const a=project(g,0,0),b=project(g,W,0),d=project(g,0,H),e=project(g,W,H);
 // Buildings flank the actual pitch, no crop of players.
 poly(c,[[0,d.y],[d.x,d.y],[e.x,e.y],[w,e.y],[w,h],[0,h]],'#504052');
 roadLine(c,g,0,H,W,H,'#a99ba3',2);
 goal(c,g,14);goal(c,g,H-14);
 lamp(c,g,night>.35||state.lastBall);
 car(c,w*.92,h*.67,Math.min(.86,w/410),win);
 if(state.birdImg?.complete&&state.birdImg.naturalWidth){let activeBird=state.rescueBird||state.bird,p=activeBird?project(g,activeBird.x,activeBird.y,state.rescueBird?22:10):state.menuBird?{x:w*.88,y:h*.65}:{x:w*.76,y:h*.104};const hh=state.menuBird?Math.min(98,h*.24):activeBird?54:51,ww=hh*state.birdImg.naturalWidth/state.birdImg.naturalHeight;c.drawImage(state.birdImg,p.x-ww*.5,p.y-hh,ww,hh)}
 if(state.trail?.length)trail(c,g,state.trail);
 if(state.ball?.owner!==null&&state.ball?.owner!==undefined){let p=project(g,state.players[state.ball.owner].x,state.players[state.ball.owner].y);c.strokeStyle='#ffd76e';c.lineWidth=2.4;c.beginPath();c.ellipse(p.x,p.y+1,22*p.s,8*p.s,0,0,tau*clamp(state.ball.hold/.6,0,1));c.stroke()}
 const things=[...(state.players||[]).map((p,i)=>({type:'kid',p:{...p,cheer:win&&state.scorer===i?Math.min(.95,(state.goalAge||.02)*1.3):0},team:i})),...(state.keepers||[]).map((p,i)=>({type:'kid',p,team:i,goalie:true})),...(state.ball?[{type:'ball',p:state.ball}]:[])].sort((a,b)=>a.p.y-b.p.y);
 for(const t of things)if(t.type==='ball')ball(c,g,t.p);else kid(c,g,t.p,t.team,state.t||0,t.goalie);
 if(win){let p=project(g,state.ball?.x||170,state.scorer===1?14:H-14);for(let i=0;i<11;i++){let a=i*tau/11;line(c,p.x+Math.cos(a)*10,p.y+Math.sin(a)*5,p.x+Math.cos(a)*33,p.y+Math.sin(a)*21,2.8,'#ffe2a2')}}
 // Chalk markings on the nearby wall; text not needed to read score.
 if(!state.hideText){txt(c,state.streetName||'FIRIN SOKAĞI',w*.50,h*.945,12,'#e8cfb3');if(state.score){c.save();c.translate(w*.17,h*.73);c.rotate(-.08);txt(c,String(state.score[0]),0,0,23,'#f1dfc3');c.restore();c.save();c.translate(w*.83,h*.73);c.rotate(.08);txt(c,String(state.score[1]),0,0,23,'#f1dfc3');c.restore()}}
 return g
}
root.SokakCizim={sahne,geometry,project,unproject,W,H};
})(window);
