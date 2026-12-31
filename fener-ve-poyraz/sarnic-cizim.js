(function(root){'use strict';
const W=390,H=650,bird=new Image();bird.src='/img/kuzgo.webp';
function draw(canvas,state={}){
 const c=canvas.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2),cw=canvas.clientWidth||W,ch=canvas.clientHeight||H;
 if(canvas.width!==Math.round(cw*dpr)||canvas.height!==Math.round(ch*dpr)){canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr)}
 const viewH=state.viewH||H,cam=state.cameraY||0;c.setTransform(canvas.width/W,0,0,canvas.height/viewH,0,-cam*canvas.height/viewH);
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},poly=(v,f,s,l=1)=>{c.beginPath();v.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}},line=(v,s,l=1)=>{c.beginPath();v.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=s;c.lineWidth=l;c.lineCap='round';c.stroke()},ell=(x,y,rx,ry,f,s,l=1)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}},round=(x,y,w,h,r,f,s,l=1)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}};
 let seed=state.seed??7;function rand(i){return ((Math.imul((i+1)*(seed+17),2654435761)>>>0)%1000)/1000}
 let g=c.createLinearGradient(0,0,0,H);const palettes=[['#173543','#173947','#0e2d3b'],['#233b4e','#22435a','#182c45'],['#31413f','#284c4a','#173638'],['#3a344b','#343951','#202c44']];const pal=palettes[(seed-1)%palettes.length]||palettes[0];g.addColorStop(0,pal[0]);g.addColorStop(.45,pal[1]);g.addColorStop(1,pal[2]);rect(0,0,W,H,g);
 function stone(x,y,w,h,lit=false){poly([[x,y+3],[x+4,y],[x+w-3,y],[x+w,y+4],[x+w,y+h],[x,y+h]],lit?'#a08155':'#48636a','#183641',1.5);rect(x+2,y+2,w-4,4,lit?'#eac783':'#678385');line([[x+3,y+h-3],[x+w-4,y+h-3]],lit?'#795a3c':'#2d5159',2);for(let i=0;i<Math.floor(w/28);i++)line([[x+7+i*28,y+9],[x+10+i*28,y+14]],lit?'#c3a06c':'#577477',1)}
 function arch(x,y,w,h){c.save();c.translate(x,y);c.beginPath();c.moveTo(0,h);c.lineTo(0,w*.46);c.quadraticCurveTo(w*.5,-w*.45,w,w*.46);c.lineTo(w,h);c.closePath();c.fillStyle='#122f3e';c.fill();c.strokeStyle='#52666a';c.lineWidth=12;c.stroke();c.strokeStyle='#253f49';c.lineWidth=3;c.stroke();c.restore()}
 // Tall chamber walls, arches, uneven masonry.
 for(let y=16,row=0;y<H;y+=36,row++){for(let x=-28+(row%2)*35,i=0;x<W;x+=69,i++){let z=rand(row*23+i);rect(x+2,y+1,65,32,z>.48?'#294c58':'#234552');line([[x+4,y+2],[x+62,y+2]],'#315560',1);if(z>.73)line([[x+44,y+6],[x+40,y+13],[x+47,y+20]],'#183c49',1)}}
 arch(35,70,93,534);arch(148,47,95,555);arch(263,69,93,532);
 // Water-sculpted columns stand in front of the arches.
 for(let [x,wide] of [[7,37],[127,19],[243,20],[346,37]]){rect(x,70,wide,548,'#426066');rect(x+5,73,5,542,'#607779');rect(x+wide-6,72,6,550,'#203e49');for(let y=91;y<610;y+=52){line([[x,y],[x+wide,y+2]],'#203e49',2);line([[x+2,y+3],[x+wide-2,y+4]],'#6f8585',1)}stone(x-2,74,wide+4,13);stone(x-3,592,wide+6,19)}
 // Carved panels; reveal in lamp light later.
 function mural(x,y){round(x,y,82,82,6,'#213f48','#55777b',2);line([[x+9,y+58],[x+31,y+28],[x+43,y+40],[x+58,y+16],[x+73,y+57]],'#698a86',2);ell(x+25,y+18,6,6,null,'#6b8883',1.5);line([[x+8,y+68],[x+72,y+68]],'#668780',2)}
 mural(42,132);mural(269,250);mural(41,413);
 // Sarnıç mouth: pale daylight, stone door and shallow beams.
 let sun=c.createRadialGradient(195,19,2,195,46,84);sun.addColorStop(0,'#ffe8a8');sun.addColorStop(1,'#d8b77b00');rect(105,0,180,133,sun);
 poly([[171,0],[218,0],[279,197],[118,197]],'#f5dba327');
 c.beginPath();c.moveTo(151,120);c.lineTo(151,56);c.quadraticCurveTo(195,5,239,56);c.lineTo(239,120);c.closePath();c.fillStyle='#132b39';c.fill();c.strokeStyle='#bd9d66';c.lineWidth=11;c.stroke();c.strokeStyle='#e5b77a';c.lineWidth=2;c.stroke();
 if(state.doorOpen){round(169,59,52,60,6,'#f1dba9','#fff1cb',2);poly([[170,60],[173,106],[217,118],[218,60]],'#fff3c6');poly([[225,59],[240,70],[240,119],[225,119]],'#667b7a','#a4b5ac',2)}else{round(169,59,52,60,6,'#264756','#8da599',2);for(let i=0;i<6;i++)rect(170,67+i*8,50,2,'#142f3b');ell(211,91,3,3,'#d4b575');}
 // Moss grows along recesses, not generic particles.
 for(let i=0;i<37;i++){let x=(i%2===0?18:357)+rand(i)*12,y=98+rand(i+44)*480;ell(x,y,4+rand(i+22)*9,2.5+rand(i+6)*4,'#355d57');if(i%5===0)line([[x,y],[x-6,y+13],[x-3,y+24]],'#527665',2)}
 const p1=state.players?.[0]||{x:81,y:470,w:53,h:57,face:1},p2=state.players?.[1]||{x:208,y:345,w:52,h:56,face:-1};
 const px=p1.x+p1.w/2,py=p1.y+p1.h*.35, radius=state.radius??185;
 // Fener's illumination is part of the world, not a glow slapped on UI.
 rect(0,0,W,H,'#06172560');let glow=c.createRadialGradient(px,py,8,px,py,radius);glow.addColorStop(0,'#ffd17e81');glow.addColorStop(.45,'#ffd08751');glow.addColorStop(.80,'#d9b27625');glow.addColorStop(1,'#ffe8a800');rect(0,0,W,H,glow);let skylight=c.createRadialGradient(195,25,4,195,64,85);skylight.addColorStop(0,'#ffe8a853');skylight.addColorStop(1,'#ffe8a800');rect(105,0,180,160,skylight);
 const platforms=state.platforms||[{x:0,y:591,w:390,h:59},{x:32,y:530,w:135,h:24},{x:175,y:414,w:124,h:19,hidden:true},{x:265,y:310,w:107,h:22},{x:68,y:217,w:152,h:22},{x:130,y:129,w:130,h:21}];
 for(let p of platforms){const on=!p.hidden||p.visible===true||state.revealed||Math.hypot(p.x+p.w/2-px,p.y-py)<radius; if(!on){c.save();c.globalAlpha=.12;line([[p.x,p.y],[p.x+p.w,p.y]],'#b6e2d8',1);c.restore();continue}
 stone(p.x,p.y,p.w,p.h||19,!!p.hidden);for(let x=p.x+15;x<p.x+p.w-10;x+=29){poly([[x,p.y+(p.h||19)-1],[x+15,p.y+(p.h||19)-1],[x+9,p.y+(p.h||19)+8]],p.hidden?'#715940':'#2c4e54')}
 if(p.hidden){line([[p.x+5,p.y-3],[p.x+p.w-5,p.y-3]],'#ffd88b',2);for(let j=0;j<3;j++)ell(p.x+20+j*(p.w-40)/2,p.y-8,2,2,'#ffe4ad');line([[p.x+7,p.y+11],[p.x+p.w/2,p.y+8],[p.x+p.w-7,p.y+12]],'#d5b377',1.2)}
 }
 // Physical yelken platform, wheel and gates for later rooms.
 const sails=state.platforms?(state.sails||[]):[state.sail||{x:266,y:310,w:106}];for(let sail of sails){line([[sail.x+sail.w*.5,sail.y],[sail.x+sail.w*.5,sail.y-44]],'#bea579',3);poly([[sail.x+sail.w*.5,sail.y-44],[sail.x+12,sail.y-8],[sail.x+sail.w*.5,sail.y-8]],'#ddd4a7','#9b936e',1.2);line([[sail.x+17,sail.y-8],[sail.x+sail.w*.5,sail.y-8]],'#8f775b',2)}
 for(let p of state.plates||[]){let col=p.role===0?'#efbc68':p.role===1?'#a5d9c7':'#bfc4a0';round(p.x,p.y,p.w,7,3,p.on?col:'#4f6a6e',col,1.4);if(p.on)ell(p.x+p.w/2,p.y-5,3,3,col)}for(let t of state.spikes||[])for(let j=0;j<t.w;j+=7)poly([[t.x+j,t.y+t.h],[t.x+j+3.5,t.y],[t.x+j+7,t.y+t.h]],'#c99779','#644d50',.8);if(state.clock){let v=state.clock;ell(v.x,v.y,15,15,'#3d6570','#d6b873',2);for(let j=0;j<6;j++){let a=j*Math.PI/3+(v.active?state.time*3:0);line([[v.x,v.y],[v.x+Math.sin(a)*12,v.y+Math.cos(a)*12]],'#c9b487',2)}ell(v.x,v.y,4,4,v.active?'#ffd58a':'#8c9e93')}
 if(state.raven&&bird.complete&&bird.naturalWidth){const r=state.raven;c.drawImage(bird,r.x,r.y,42,68)}
 let waterY=state.waterY??610;let water=c.createLinearGradient(0,waterY,0,H);water.addColorStop(0,'#4e9d9a');water.addColorStop(.2,'#285f6b');water.addColorStop(1,'#1c4c60');
 c.beginPath();c.moveTo(0,H);c.lineTo(0,waterY);for(let x=0;x<=W;x+=12)c.lineTo(x,waterY+Math.sin(x*.06+(state.time||0)*2)*2);c.lineTo(W,H);c.closePath();c.fillStyle=water;c.fill();for(let i=0;i<25;i++){let x=rand(i+16)*390,y=waterY+5+rand(i+67)*(H-waterY-5);line([[x,y],[x+7+rand(i)*28,y]],i%4?'#76b5ad70':'#e0e0aa88',1.5)}
 function crystal(x,y,role){const a=role?'#9bdcd2':'#ffd58a',b=role?'#659da4':'#bc8a55';poly([[x,y-11],[x+10,y],[x,y+12],[x-9,y]],a,'#e8e8c5',1);poly([[x,y-11],[x+10,y],[x,y+12]],b)}
 for(const m of state.crystals||[{x:118,y:514,role:0},{x:335,y:289,role:1}])if(!m.got)crystal(m.x,m.y,m.role);
 function actor(p,i){c.save();let x=p.x+p.w/2,y=p.y+p.h*.50;c.translate(x,y);let visualScale=cw<350?1.16:1;c.scale((p.face||1)*visualScale,visualScale);let bob=p.ground===false?-3:0;c.translate(0,bob);
 ell(0,29,25,5,'#0b2334aa');
 if(!i){round(-23,-25,46,47,10,'#af7f48','#473b38',2);round(-19,-21,38,36,7,'#e1ab58','#f5cb7a',2);round(-12,-16,24,23,6,'#fff0c5');line([[-15,-23],[-15,-30],[15,-30],[15,-23]],'#e2b675',4);line([[-16,-17],[-16,9]],'#fff2b1',2.5);round(-15,12,30,8,2,'#76523f');ell(6,-5,3.4,4.5,'#513e30');ell(7,-6,1.5,1.7,'#fff4cd');line([[1,6],[5,8],[9,6]],'#865f3c',1.6);round(-13,20,10,9,3,'#70513c');round(4,20,10,9,3,'#70513c');}
 else{poly([[-28,4],[-25,-13],[-14,-23],[-9,-32],[2,-22],[19,-21],[28,-11],[25,10],[17,23],[-9,26]],'#5b9c9e','#244f5a',2.4);poly([[-25,0],[-22,-11],[-13,-17],[-8,-27],[2,-18],[17,-18],[24,-7],[21,9],[13,20],[-8,23]],'#a5d9c7');poly([[-22,4],[-26,16],[-8,13],[-1,7]],'#6db9b4');round(-1,-12,22,11,5,'#305768');ell(11,-7,4.3,4.7,'#f3f3d2');ell(12,-7,2.1,2.8,'#294754');line([[0,5],[5,8],[10,5]],'#407d83',2);round(-10,20,10,8,3,'#47777c');round(7,20,10,8,3,'#47777c');}
 c.restore()}
 const close=Math.abs(p1.x-p2.x)<24&&Math.abs(p1.y-p2.y)<20;actor(close?{...p1,x:p1.x-11}:p1,0);actor(close?{...p2,x:p2.x+11}:p2,1);
 if(state.wind!==false){let x=p2.x+p2.w/2,y=p2.y+p2.h*.6;for(let i=0;i<3;i++){c.beginPath();c.moveTo(x-43-i*9,y+11+i*6);c.bezierCurveTo(x-29,y-15+i*6,x+22,y-15+i*6,x+38+i*5,y+1+i*6);c.strokeStyle='#b9e6d7aa';c.lineWidth=1.7;c.stroke()}}
}
root.SarnicCizim={draw,ready:()=>bird.decode().catch(()=>{}),W,H};
})(window);
