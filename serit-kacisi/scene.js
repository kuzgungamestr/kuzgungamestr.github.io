(function(root,f){const api=f(typeof module==='object'?require('./engine.js'):root.Rally);if(typeof module==='object')module.exports=api;else root.RallyScene=api})(typeof globalThis!=='undefined'?globalThis:this,R=>{
'use strict';
const W=420,H=420,horizon=116,roadBottom=420,view=515;
const palettes={
 plain:{sky:'#a9c5cc',sun:'#f4d795',far:'#9baba0',hill:'#8b956d',land:'#bcad7d',stripe:'#e2ce9c',road:'#525963',shoulder:'#b07853',tree:'#688360'},
 coast:{sky:'#a6d3d6',sun:'#fff0b8',far:'#84a7a4',hill:'#6e9783',land:'#c4c4a1',stripe:'#e0d4a5',road:'#4e6070',shoulder:'#e1b46b',tree:'#547c73'},
 mountain:{sky:'#b6c7ca',sun:'#f9d7a2',far:'#879b9f',hill:'#647f73',land:'#8a9c7a',stripe:'#bcc09b',road:'#565b68',shoulder:'#c1aca0',tree:'#3d6a63'},
 night:{sky:'#17283d',sun:'#f5e7bb',far:'#27394c',hill:'#34485a',land:'#33434d',stripe:'#46535d',road:'#303947',shoulder:'#8f6555',tree:'#273b44'}
};
function rect(ctx,x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}function poly(ctx,pts,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(...pts[0]);for(const p of pts.slice(1))ctx.lineTo(...p);ctx.closePath();ctx.fill()}
function ellipse(ctx,x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}
function project(s,z){const t=Math.max(0,1-z/view),p=t*t,y=horizon+(roadBottom-horizon)*p,half=15+181*p,curve=(Math.sin((s.d+z)/165+(s.level*.7))-Math.sin(s.d/165+s.level*.7))*76*(1-p);return{x:W/2+curve,y,p,half}}
function laneX(p,l){return p.x+(l-1)*p.half*2/3}
function car(ctx,x,y,scale,color,player=false,feel={}){ctx.save();ctx.translate(x,y);ctx.rotate(feel.lean||0);ctx.scale(scale,scale);ellipse(ctx,0,0,37,12,'#19293655');poly(ctx,[[-34,-9],[-27,-38],[-17,-50],[17,-50],[27,-38],[34,-9],[30,4],[-30,4]],'#152731');poly(ctx,[[-30,-8],[-24,-38],[-15,-47],[15,-47],[24,-38],[30,-8],[28,0],[-28,0]],color);poly(ctx,[[-16,-41],[16,-41],[21,-26],[-21,-26]],'#253e4e');poly(ctx,[[-13,-39],[13,-39],[16,-32],[-16,-32]],'#8faab0');rect(ctx,-24,-22,48,15,color);rect(ctx,-27,-8,54,7,'#263946');rect(ctx,-27,-14,12,6,'#dd5a4b');rect(ctx,15,-14,12,6,'#dd5a4b');rect(ctx,-10,-11,20,5,'#e8dbc0');rect(ctx,-5,-9,10,1.8,'#36434a');rect(ctx,-30,-4,8,6,'#15232c');rect(ctx,22,-4,8,6,'#15232c');if(player){if(feel.brake){rect(ctx,-28,-16,13,8,'#ff6e52');rect(ctx,15,-16,13,8,'#ff6e52');rect(ctx,-8,-23,16,3,'#ffb186')}rect(ctx,-3,-25,6,13,'#faf1c2');rect(ctx,-3,-47,6,6,'#faf1c2');rect(ctx,-13,-20,26,2,'#f0dcb0')}ctx.restore()}
function cone(ctx,x,y,p){ctx.save();ctx.translate(x,y);ctx.scale(p,p);ellipse(ctx,0,0,19,6,'#18283866');poly(ctx,[[-18,-3],[18,-3],[14,1],[-14,1]],'#674e36');poly(ctx,[[-10,-5],[-3,-31],[3,-31],[11,-5]],'#e48039');poly(ctx,[[-8,-10],[-6,-17],[6,-17],[8,-10]],'#f6ecd9');ctx.restore()}
function draw(ctx,s,feel={}){const c=R.stages[s.level],pal=palettes[c.theme],night=c.theme==='night';rect(ctx,0,0,W,H,pal.sky);ellipse(ctx,323,46,23,23,pal.sun);if(night)for(let i=0;i<26;i++){rect(ctx,(i*73+27)%W,(i*17+13)%100,i%4===0?2:1,1.5,'#e1d6a5')}
 else {for(let i=0;i<5;i++){const x=(i*91+32)%W,y=21+(i%3)*19;ellipse(ctx,x,y,19,4,'#e1e5d8');ellipse(ctx,x+16,y-3,13,4,'#dfe4dc')}}
 const off=(s.d*.07)%72;let pts=[[0,horizon+5]];for(let i=-1;i<9;i++)pts.push([i*72-off,horizon-19-((i+12)%3)*22]);pts.push([W,horizon+8]);poly(ctx,pts,pal.far);pts=[[0,horizon+12]];for(let i=-1;i<9;i++)pts.push([i*64-off*.6,horizon-5-((i+8)%4)*12]);pts.push([W,horizon+12]);poly(ctx,pts,pal.hill);rect(ctx,0,horizon,W,H-horizon,pal.land);
 if(c.theme==='coast')poly(ctx,[[0,horizon],[82,horizon],[141,H],[0,H]],'#699ba3');
 if(night){for(let i=0;i<16;i++){let x=(i*29+7)%W,h=9+(i%4)*9;rect(ctx,x,horizon-h,18,h,'#243645');rect(ctx,x+4,horizon-h+5,3,3,'#b9b47e');rect(ctx,x+11,horizon-h+11,3,3,'#b9b47e')}}
 let prev=null;for(let z=view;z>=0;z-=5){const p=project(s,z);if(prev){const band=Math.floor((s.d+z)/18)%2;const edge=(a,k)=>a.x+a.half*k;
 poly(ctx,[[0,prev.y-.7],[W,prev.y-.7],[W,p.y+.7],[0,p.y+.7]],band?pal.land:pal.stripe);
 if(c.theme==='coast'){poly(ctx,[[0,prev.y-.7],[Math.max(0,edge(prev,-1.2)-14),prev.y-.7],[Math.max(0,edge(p,-1.2)-14),p.y+.7],[0,p.y+.7]],band?'#729ea5':'#81b3b7')}
 poly(ctx,[[edge(prev,-1.08),prev.y-.65],[edge(prev,1.08),prev.y-.65],[edge(p,1.08),p.y+.65],[edge(p,-1.08),p.y+.65]],band?pal.shoulder:'#e7d9b3');
 poly(ctx,[[edge(prev,-1),prev.y-.65],[edge(prev,1),prev.y-.65],[edge(p,1),p.y+.65],[edge(p,-1),p.y+.65]],pal.road);
 for(const k of [-1/3,1/3])if(Math.floor((s.d+z)/13)%2===0){poly(ctx,[[edge(prev,k)-.7*prev.p,prev.y],[edge(prev,k)+.7*prev.p,prev.y],[edge(p,k)+1.8*p.p,p.y],[edge(p,k)-1.8*p.p,p.y]],'#e6dfc7')}
 for(const k of [-.94,.94])poly(ctx,[[edge(prev,k)-.5*prev.p,prev.y],[edge(prev,k)+.5*prev.p,prev.y],[edge(p,k)+1.4*p.p,p.y],[edge(p,k)-1.4*p.p,p.y]],'#d4d1b8');
 }prev=p}
 // Decorative roadside trees and markers; they never affect physics.
 for(let j=13;j>=0;j--){let z=j*40-(s.d%40);if(z<0||z>view)continue;const p=project(s,z),sc=.12+p.p*.87;for(const side of [-1,1]){const x=p.x+side*(p.half+18+19*p.p),y=p.y;rect(ctx,x-2*sc,y-18*sc,4*sc,18*sc,'#6e5d4c');if(c.theme==='mountain')poly(ctx,[[x,y-57*sc],[x-14*sc,y-11*sc],[x+14*sc,y-11*sc]],pal.tree);else{ellipse(ctx,x,y-22*sc,12*sc,15*sc,pal.tree);ellipse(ctx,x-5*sc,y-26*sc,7*sc,8*sc,night?'#40555d':'#91a686')}if(j%3===0){const a=x-side*(9*sc);rect(ctx,a-1.5*sc,y-18*sc,3*sc,19*sc,'#eae0bc');rect(ctx,a-1.5*sc,y-17*sc,3*sc,5*sc,'#c76d4c')}}}
 const finish=c.length-s.d;if(finish>=0&&finish<view){const p=project(s,finish);for(let row=0;row<2;row++)for(let col=0;col<12;col++){rect(ctx,p.x-p.half+col*p.half/6,p.y+row*(2+3*p.p),p.half/6,2+3*p.p,(row+col)%2?'#f1e8d1':'#24353f')}}
 for(const o of s.obstacles.slice().reverse()){let z=o.z-s.d;if(z<0||z>view)continue;let p=project(s,z),scale=.13+.87*p.p,x=laneX(p,o.lane),y=p.y;if(o.type==='car')car(ctx,x,y,scale,'#8cabb4');else{cone(ctx,x-11*scale,y,scale);cone(ctx,x+11*scale,y,scale)}}
 const pp=project(s,20),x=laneX(pp,s.x);const p=feel.pedals||{},lean=feel.reduced?0:R.clamp((s.lane-s.x)*.14,-.105,.105);
 if(!feel.reduced&&p.boost&&!p.brake&&s.phase==='running'&&s.speed>c.base*.9){ctx.save();ctx.globalAlpha=.45;for(const side of [-1,1])for(let i=0;i<3;i++){const y=H-9-i*12;poly(ctx,[[x+side*(29+i*3),y],[x+side*(32+i*3),y],[x+side*(35+i*3),y+13]],'#e9d8a4')}ctx.restore()}
 car(ctx,x,H-17,1.0,'#e7a84a',true,{lean,brake:p.brake});
 const fb=feel.feedback;if(fb){const alpha=feel.reduced?1:Math.min(1,(fb.until-s.time)*4);ctx.save();ctx.globalAlpha=alpha;const label=fb.kind==='hit'?'DARBE':s.combo+' TEMİZ GEÇİŞ';ctx.font='bold 13px system-ui';const width=ctx.measureText(label).width+22;rect(ctx,(W-width)/2,12,width,25,fb.kind==='hit'?'#773a28':'#263936');ctx.fillStyle=fb.kind==='hit'?'#ffd2a8':'#f4e4b5';ctx.textAlign='center';ctx.fillText(label,W/2,29);ctx.restore()}
 if(s.flash>0){ctx.strokeStyle='rgba(207,74,52,'+(feel.reduced?.65:s.flash*1.5)+')';ctx.lineWidth=10;ctx.strokeRect(4,4,W-8,H-8)}
 if(s.phase==='ready'){rect(ctx,0,0,W,H,'rgba(20,31,40,.21)')}
}
return {draw,W,H,project,laneX};
});
