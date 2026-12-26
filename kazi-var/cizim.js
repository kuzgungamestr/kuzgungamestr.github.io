/* Kazı Var: original neighborhood, earth layers, winch and artifacts. Render only. */
(function(root){
'use strict';
const W=390,H=760,C={sky:'#e9b884',far:'#b8785a',wall:'#d69a6a',roof:'#884c41',street:'#66677a',soil:'#9b6344',clay:'#aa623d',deep:'#714c46',stone:'#bc8860',shadow:'#49353d',ivory:'#fff0c4',gold:'#ffd23f',teal:'#507c79'};
const PI=Math.PI;
const fill=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
function poly(c,color,a){c.fillStyle=color;c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
function line(c,color,w,a){c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();a.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
function rr(c,color,x,y,w,h,r=5){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function el(c,col,x,y,rx,ry=rx,angle=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),angle,0,PI*2);c.fill()}
function arc(c,col,w,x,y,r,a,b){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.arc(x,y,r,a,b);c.stroke()}
function path(c,col,fn){c.fillStyle=col;c.beginPath();fn(c);c.closePath();c.fill()}
function seed(n){let v=(n*2654435761)>>>0;return ()=>((v=(1664525*v+1013904223)>>>0)/4294967296)}
function stone(c,x,y,r,kind=0){c.save();c.translate(x,y);poly(c,kind?'#8a7772':'#77554b',[[-r,-r*.15],[-r*.6,-r*.75],[r*.35,-r*.84],[r,-r*.18],[r*.63,r*.62],[-r*.4,r*.7]]);poly(c,kind?'#b49f8d':'#a77a5c',[[-r,-r*.15],[-r*.6,-r*.75],[r*.35,-r*.84],[r,-r*.18],[0,r*.02]]);c.restore()}
function soil(c,depth=0,t=0){
 const layers=[
  [172,202,'#6d5356'],[202,310,'#ae855f'],[310,470,'#a86643'],[470,610,'#865043'],[610,H,'#674750']
 ];
 for(let n=0;n<layers.length;n++){const [a,b,k]=layers[n];poly(c,k,[[0,a],[75,a+7],[145,a-5],[220,a+8],[302,a-3],[390,a+5],[390,b+7],[0,b+7]]);}
 // Road cut and supporting edges. Broad, deliberate surface textures.
 fill(c,'#454554',0,166,W,12);fill(c,'#9a8271',0,178,W,7);
 const rnd=seed(124+depth*13);for(let i=0;i<94;i++){const y=202+rnd()*540,x=rnd()*W,r=2+rnd()*6;const dark=y>610?'#513b48':y>470?'#73483d':y>310?'#8e553a':'#907053';el(c,i%4===0?'#d29d6f':dark,x,y,r,r*.47,rnd()*PI)}
 for(let i=0;i<12;i++){const x=(i*95+33)%W,y=244+(i*83)%444;stone(c,x,y,7+(i%3)*3,i%3===0)}
 // Buried old wall, offset bricks, no rectangular UI.
 c.save();c.globalAlpha=.84;for(let row=0;row<3;row++)for(let j=0;j<5;j++){let x=-40+j*27+(row%2)*14,y=612+row*14;rr(c,'#493d45',x,y,25,13,2);rr(c,'#84635a',x+1,y+2,23,7,2);}c.restore();
 // roots and worm
 line(c,'#694738',5,[[44,181],[44,209],[34,227],[39,257],[27,280]]);line(c,'#76503d',3,[[38,225],[62,243],[74,264]]);line(c,'#76503d',3,[[39,255],[57,278],[50,301]]);
 c.strokeStyle='#e8b4a0';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(27,350);c.bezierCurveTo(45,334,49,366,66,348+Math.sin(t*3)*2);c.stroke();el(c,'#5d4841',66,347+Math.sin(t*3)*2,1.4);
 // Water pipe is drawn from the actual hazard object, not as a fake target.
}
function barrier(c,x,y,w=65){c.save();c.translate(x,y);line(c,'#5e4850',5,[[5,8],[1,31]]);line(c,'#5e4850',5,[[w-7,8],[w-3,31]]);rr(c,'#e6a14b',0,0,w,12,3);c.save();c.beginPath();c.rect(0,1,w,10);c.clip();for(let i=-8;i<w;i+=21)poly(c,'#ffefd5',[[i,1],[i+8,1],[i+17,11],[i+9,11]]);c.restore();c.restore()}
function house(c,x,y,w,h,col,roof){fill(c,'#a76d57',x+4,y+4,w,h);fill(c,col,x,y,w,h);poly(c,roof,[[x-5,y+2],[x+w*.53,y-16],[x+w+5,y+1]]);for(let ix=x+9;ix<x+w-12;ix+=23){rr(c,'#785777',ix,y+9,15,20,2);rr(c,'#ffd48a',ix+3,y+12,9,14,1);line(c,'#b88068',1.5,[[ix+7,y+12],[ix+7,y+26]]);}rr(c,'#6a5259',x+w*.44,y+h-25,15,25,2)}
function cone(c,x,y){el(c,'#474854',x,y+9,13,4);poly(c,'#e26c39',[[x-8,y+8],[x-3,y-13],[x+3,y-13],[x+8,y+8]]);poly(c,'#fff0c5',[[x-5,y-2],[x+5,y-2],[x+7,y+4],[x-7,y+4]]);}
function spectator(c,x,y,coat,headscarf,phase){c.save();c.translate(x,y);el(c,'#4a4347',0,3,18,5);line(c,'#49414e',5,[[-5,-13],[-6,0]]);line(c,'#49414e',5,[[6,-13],[8,0]]);rr(c,coat,-11,-38,22,25,8);el(c,headscarf,0,-43,13,15);el(c,'#e9b08a',2,-44,8,10);el(c,'#403441',5,-47,1.2);path(c,headscarf,p=>{p.moveTo(-11,-44);p.quadraticCurveTo(-18,-30,-10,-25);p.lineTo(13,-26);p.quadraticCurveTo(9,-35,10,-44);p.quadraticCurveTo(-4,-35,-11,-44)});line(c,coat,6,[[-9,-32],[-15,-24+Math.sin(phase)*3]]);line(c,coat,5,[[9,-32],[13,-23]]);c.restore()}
function grandpa(c,x,y,strain=0,t=0){c.save();c.translate(x,y);const lean=Math.min(1,strain);el(c,'#4c4754',1,4,37,7);
 line(c,'#5b5062',14,[[-14,-27],[-22,-1],[-37,0]]);line(c,'#625670',14,[[9,-28],[12,-3],[28,-2]]);rr(c,'#3b374a',-44,-5,17,9,4);rr(c,'#3b374a',22,-6,18,9,4);
 c.translate(-lean*8,0);c.rotate(-lean*.13);rr(c,'#397a73',-27,-83,51,57,16);poly(c,'#285a5a',[[-27,-75],[-14,-82],[-12,-26],[-25,-26]]);poly(c,'#f4d6a0',[[-7,-83],[5,-83],[0,-63]]);line(c,'#235c5c',2,[[0,-62],[0,-27]]);rr(c,'#cf8260',-14,-90,19,12,5);
 // face, gray hair, moustache and cap
 el(c,'#e7ac7e',-2,-105,22,24);el(c,'#d38f66',-23,-104,6,9);el(c,'#eebd90',16,-99,6,9);path(c,'#c5bed0',p=>{p.moveTo(-23,-111);p.quadraticCurveTo(-26,-133,2,-133);p.quadraticCurveTo(22,-132,21,-111);p.lineTo(18,-104);p.lineTo(14,-120);p.lineTo(-15,-119);p.lineTo(-18,-101);p.closePath()});rr(c,'#4a5065',-26,-133,48,13,7);rr(c,'#3c4054',6,-125,24,6,3);el(c,'#f4c997',-1,-103,6,7);el(c,'#3e3542',10,-110,2.1);el(c,'#3e3542',-11,-110,2.1);line(c,'#8e7b82',3,[[-16,-115],[-7,-116]]);line(c,'#8e7b82',3,[[5,-116],[14,-115]]);el(c,'#ece2d2',-6,-96,10,5,-.2);el(c,'#ece2d2',7,-96,10,5,.2);arc(c,'#a65f4e',2,1,-89,6,.3,PI-.3);
 // hand cranking; shoulders and arms have tangible leverage.
 const grip=[42+lean*5,-68+Math.sin(t*4)*2];line(c,'#306864',15,[[17,-71],[27,-53],grip]);el(c,'#eebd90',grip[0],grip[1],8,7);line(c,'#4a8f84',11,[[-19,-69],[-9,-50],[29,-51]]);el(c,'#efb88b',29,-51,7,6);c.restore()}
function rig(c,x,y,t,strain=0){c.save();c.translate(x,y);
 el(c,'#42414a',0,33,51,6);line(c,'#54404a',9,[[-38,31],[0,-61],[37,31]]);line(c,'#ba7851',5,[[-38,28],[0,-61],[37,28]]);line(c,'#4e3c45',6,[[0,-61],[5,33]]);
 const crank=t*4;rr(c,'#483b47',-30,-36,60,23,8);rr(c,'#c58554',-23,-34,48,18,5);for(let i=-17;i<24;i+=8)line(c,'#89593d',2,[[i,-33],[i+1,-17]]);
 el(c,'#42434e',-27,-24,20,20);el(c,'#b8a08a',-27,-24,15,15);el(c,'#745d55',-27,-24,10,10);line(c,'#422f38',5,[[-27,-24],[-27+Math.cos(crank)*25,-24+Math.sin(crank)*25]]);el(c,'#bc8a57',-27+Math.cos(crank)*25,-24+Math.sin(crank)*25,5);
 el(c,'#373b4a',0,-58,12);el(c,'#af9581',0,-58,8);el(c,'#5e5358',0,-58,3);
 c.restore()}
function street(c,t,phase,strain,crank){fill(c,C.sky,0,0,W,166);el(c,'#ffe1a3',325,41,25);for(let i=0;i<6;i++)house(c,12+i*66,45+(i%3)*9,58,73,['#bd8062','#cc946d','#b97962','#d6a27a'][i%4],['#825668','#93594e'][i%2]);fill(c,'#626273',0,117,W,52);fill(c,'#9c8582',0,117,W,9);fill(c,'#a4a3a0',0,153,W,7);for(let i=0;i<5;i++)rr(c,'#ddd2b6',i*91+12,140,35,4,2);
 // Sidewalk crowd, barriers and work lights frame the opening.
 spectator(c,28,155,'#91749c','#d3a169',t);spectator(c,62,151,'#8d595e','#c67e65',t+1);spectator(c,359,154,'#637c8b','#d3b5a1',t+2);spectator(c,333,152,'#9a7455','#e1b18b',t+3);barrier(c,4,139,62);barrier(c,326,140,60);cone(c,83,155);cone(c,302,157);
 grandpa(c,130,164,strain,crank===undefined?t:crank);rig(c,195,139,crank===undefined?t:crank,strain);
 // cut line defines street level; central opening, not a flat rectangular panel.
 poly(c,'#373340',[[79,164],[311,164],[303,180],[88,180]]);line(c,'#d2a57a',4,[[81,166],[306,166]]);
}
function coin(c,x,y,r=15){el(c,'#633e42',x+2,y+3,r+1,r);el(c,'#b87829',x,y,r,r);el(c,'#efbd53',x-1,y-2,r-2,r-2);el(c,'#f7db88',x-2,y-3,r-6,r-6);arc(c,'#b87829',2,x-1,y-2,r-7,-.6,PI*1.34);poly(c,'#b87829',[[x-4,y-6],[x+2,y-6],[x+4,y+6],[x-3,y+6]])}
function pot(c,x,y,r=25,cracked=false){c.save();c.translate(x,y);c.scale(r/25,r/25);el(c,'#563b3e',2,4,31,22);path(c,'#c96c48',p=>{p.moveTo(-13,-24);p.bezierCurveTo(-9,-18,-20,-17,-24,-7);p.bezierCurveTo(-36,19,-17,30,0,31);p.bezierCurveTo(23,31,32,15,24,-5);p.bezierCurveTo(20,-16,13,-18,13,-24);p.closePath()});path(c,'#a64a3c',p=>{p.moveTo(8,-20);p.bezierCurveTo(18,-6,16,12,8,23);p.lineTo(0,31);p.quadraticCurveTo(32,30,25,0);p.quadraticCurveTo(20,-18,13,-22)});rr(c,'#e19b63',-16,-28,32,8,3);el(c,'#653d42',0,-26,11,3);arc(c,'#c96c48',7,-23,-5,11,1.45,PI*1.55);arc(c,'#a64a3c',7,23,-5,11,-PI*.55,PI*.55);line(c,'#f4c68d',4,[[-23,1],[-16,4],[-8,1],[0,4],[8,1],[16,4],[23,1]]);line(c,'#f4c68d',3,[[-21,10],[21,10]]);if(cracked)line(c,'#693d39',2,[[7,-12],[1,-1],[9,4],[3,17],[-4,23]]);c.restore()}
function cassette(c,x,y,r=20){c.save();c.translate(x,y);c.rotate(-.17);rr(c,'#403b4c',-r,-r*.62,r*2,r*1.24,4);rr(c,'#d0ab70',-r+4,-r*.45,r*2-8,r*.65,2);el(c,'#4c4852',-r*.48,-1,r*.22);el(c,'#4c4852',r*.48,-1,r*.22);rr(c,'#d5bd9a',-r*.45,r*.27,r*.9,r*.2,2);c.restore()}
function marble(c,x,y,r=14){el(c,'#493745',x+2,y+3,r+1);el(c,'#367e83',x,y,r);el(c,'#72bbad',x-2,y-3,r-4);path(c,'#e8d597',p=>{p.moveTo(x-r+3,y);p.bezierCurveTo(x-2,y-r,x+2,y+r,x+r-2,y);p.bezierCurveTo(x+3,y+r+1,x-7,y-r+4,x-r+3,y)});el(c,'#c7efe0',x-4,y-5,3,2)}
function bottle(c,x,y,r=15){c.save();c.translate(x,y);c.rotate(.18);rr(c,'#275f5d',-r*.42,-r,r*.84,r*1.94,5);rr(c,'#7caca0',-r*.31,-r*.56,r*.33,r*1.15,3);rr(c,'#47817a',-r*.22,-r*1.45,r*.44,r*.58,3);rr(c,'#bbb080',-r*.29,-r*1.5,r*.58,r*.18,2);rr(c,'#ded3b2',-r*.42,-r*.09,r*.84,r*.52,2);c.restore()}
function tile(c,x,y,r=21){c.save();c.translate(x,y);c.rotate(.32);rr(c,'#4a4f5c',-r,-r,r*2,r*2,3);rr(c,'#d9d0b6',-r+3,-r+3,r*2-6,r*2-6,2);for(let i=0;i<4;i++){c.save();c.rotate(i*PI/2);poly(c,'#3c8292',[[0,0],[-r*.55,-r*.32],[0,-r*.8],[r*.55,-r*.32]]);poly(c,'#b75d57',[[0,0],[-r*.2,-r*.23],[0,-r*.47],[r*.2,-r*.23]]);c.restore()}el(c,'#d9b66e',0,0,r*.2);c.restore()}
function smallItem(c,o){const {x,y,r,kind}=o;c.save();c.translate(x,y);c.scale(r/20,r/20);const gold='#e4b767',dark='#67454a',metal='#aa8f72',ivory='#ebd0a1';
 if(kind==='cap'){el(c,dark,1,2,20,18);for(let k=0;k<12;k++){c.save();c.rotate(k*PI/6);rr(c,'#b78656',-3,-21,6,8,2);c.restore()}el(c,'#d89161',0,0,18,17);el(c,'#f3c17a',0,-1,13,12);el(c,'#9b5b55',0,-1,6,5)}
 else if(kind==='paper'){c.rotate(-.22);rr(c,'#62494b',-21,-13,42,28,3);rr(c,ivory,-21,-15,42,26,3);for(let j=0;j<3;j++)line(c,'#977960',2,[[-14,-7+j*6],[9,-7+j*6]]);line(c,'#bc8d62',2,[[13,-12],[13,10]])}
 else if(kind==='key'){c.rotate(-.52);arc(c,gold,8,-13,0,9,0,PI*2);line(c,gold,8,[[-5,0],[20,0]]);line(c,gold,5,[[9,0],[9,7],[15,7],[15,0]])}
 else if(kind==='watch'){rr(c,'#6b4c51',-7,-22,14,44,3);el(c,metal,0,0,14);el(c,ivory,0,0,10);line(c,dark,2,[[0,-6],[0,0],[5,3]])}
 else if(kind==='car'){rr(c,'#395a68',-24,-5,48,15,5);poly(c,'#d06045',[[-15,-5],[-8,-14],[12,-14],[20,-5],[21,8],[-23,8]]);poly(c,'#95b8b9',[[-5,-11],[10,-11],[16,-6],[-9,-6]]);el(c,'#423942',-14,8,6);el(c,'#423942',14,8,6);el(c,'#b2a195',14,8,2);el(c,'#b2a195',-14,8,2)}
 else if(kind==='ring'){el(c,dark,0,2,21,18);el(c,gold,0,0,21,18);el(c,'#674c49',0,0,13,11);el(c,'#ffe3a0',-8,-9,6,3)}
 else if(kind==='top'){poly(c,'#ae7651',[[-17,-9],[17,-9],[14,8],[0,23],[-14,8]]);el(c,'#e2ac68',0,-9,17,8);rr(c,'#6a4d49',-4,-24,8,13,3);line(c,'#725348',3,[[-14,6],[14,6]])}
 else if(kind==='radio'){rr(c,'#463a48',-23,-15,46,33,5);rr(c,'#b18664',-21,-14,42,29,3);rr(c,'#745b5a',-17,-9,21,19,2);for(let j=0;j<4;j++)line(c,'#be9a70',1.4,[[-15,-6+j*4],[1,-6+j*4]]);el(c,'#433d43',13,-4,6);rr(c,ivory,7,5,13,5,1);line(c,metal,2,[[8,-15],[24,-28]])}
 else if(kind==='glass'||kind==='cup'){const col=kind==='glass'?'#ba8b65':'#ccb983';path(c,col,p=>{p.moveTo(-16,-20);p.quadraticCurveTo(-6,-2,-9,4);p.lineTo(-15,19);p.quadraticCurveTo(0,25,15,19);p.lineTo(8,4);p.quadraticCurveTo(6,-2,16,-20);p.closePath()});el(c,'#5f4a4d',0,-19,14,3);line(c,'#ebd7ab',3,[[-12,-14],[-7,-3],[-9,9]]);if(kind==='cup')arc(c,col,5,15,-6,9,-PI*.5,PI*.6)}
 else if(kind==='pen'){c.rotate(.52);rr(c,'#375e65',-5,-23,10,42,4);poly(c,metal,[[-5,17],[5,17],[0,27]]);line(c,'#e9d099',2,[[1,-20],[1,-8]])}
 else if(kind==='dish'){el(c,'#63464b',2,4,22,20);el(c,'#fff0cf',0,0,22,20);el(c,'#406e86',0,0,19,17);el(c,'#e9d9ae',0,0,15,13);for(let k=0;k<6;k++){c.save();c.rotate(k*PI/3);el(c,'#a6544a',0,-8,3.5,5);line(c,'#4e806f',1.8,[[0,-1],[0,-10]]);c.restore()}el(c,'#d2b45f',0,0,3)}
 else if(kind==='lamp'){el(c,'#82553f',-3,5,21,13);el(c,'#cb8658',-3,0,21,11);poly(c,'#a66a4b',[[9,-5],[25,-7],[29,0],[21,7],[10,6]]);el(c,'#553d3a',23,0,4,3);el(c,'#633f3d',-7,-1,5,4);arc(c,'#db9b67',3,-3,1,16,.1,PI*1.4)}
 else if(kind==='amphora'){path(c,'#b97c55',p=>{p.moveTo(-8,-24);p.lineTo(8,-24);p.lineTo(8,-16);p.quadraticCurveTo(22,-12,15,7);p.lineTo(0,25);p.lineTo(-15,7);p.quadraticCurveTo(-22,-12,-8,-16);p.closePath()});rr(c,'#d89b67',-10,-25,20,5,2);arc(c,'#ba7952',5,-10,-10,11,PI*.5,PI*1.6);arc(c,'#985a47',5,10,-10,11,-PI*.6,PI*.5);line(c,'#e7b37b',3,[[-15,-3],[15,-3]])}
 else if(kind==='seal'){rr(c,'#456761',-17,-3,34,22,5);rr(c,'#8aa294',-10,-20,20,19,4);el(c,'#324d50',0,-11,5);line(c,'#c1d0a3',2,[[-11,4],[-7,9],[-2,3],[4,9],[10,4]])}
 else if(kind==='stag'){path(c,'#aba6a0',p=>{p.moveTo(-17,-5);p.lineTo(-20,12);p.quadraticCurveTo(0,24,19,5);p.lineTo(21,-4);p.lineTo(10,-19);p.lineTo(1,-18);p.lineTo(-5,-5);p.closePath()});el(c,'#d6d1c8',11,-11,9,7);line(c,'#a2988c',3,[[5,-14],[1,-25],[-5,-30]]);line(c,'#a2988c',3,[[14,-15],[18,-27],[24,-29]]);el(c,'#51464a',14,-12,2);line(c,'#77787d',3,[[-10,1],[10,6],[16,1]])}
 else if(kind==='ingot'){poly(c,'#a1a3a5',[[-22,-8],[-14,-16],[18,-12],[23,9],[12,16],[-21,10]]);poly(c,'#d8d0b9',[[-22,-8],[-14,-16],[18,-12],[15,1],[-21,10]]);line(c,'#7e7978',2,[[-11,-5],[-4,0],[-10,4],[2,6],[8,-4]])}
 c.restore()}
function object(c,o,t=0){const {x,y,r=18,kind='rock'}=o;c.save();c.translate(0,Math.sin(t+o.x)*0);if(o.target){arc(c,'#f1d6a0',2,x,y,r+6,-.4,1.9);arc(c,'#f1d6a0',2,x,y,r+6,2.7,4.9)}if(kind==='coin')coin(c,x,y,r);else if(kind==='pot')pot(c,x,y,r,o.cracked);else if(kind==='cassette')cassette(c,x,y,r);else if(kind==='marble')marble(c,x,y,r);else if(kind==='bottle')bottle(c,x,y,r);else if(kind==='tile')tile(c,x,y,r);else if(['cap','paper','key','watch','car','ring','top','radio','glass','cup','pen','dish','lamp','amphora','seal','stag','ingot'].includes(kind))smallItem(c,o);else if(kind==='pipe'){rr(c,'#725b50',x-r+2,y-1,2*r,15,4);rr(c,'#335e65',x-r,y-7,2*r,14,4);rr(c,'#86afa2',x-r+3,y-5,2*r-6,4,2);rr(c,'#32525b',x-5,y-10,10,20,3);rr(c,'#416970',x+r-7,y-7,11,27,4)}else stone(c,x,y,r,true);if(o.revealed){el(c,'#ffdb75',x+r*.42,y-r*.55,5);line(c,'#fff0c4',2,[[x+r*.42-7,y-r*.55],[x+r*.42+7,y-r*.55]]);line(c,'#fff0c4',2,[[x+r*.42,y-r*.55-7],[x+r*.42,y-r*.55+7]])}if(o.buried){c.globalAlpha=.50;poly(c,o.y>470?'#865043':'#a86643',[[x-r-3,y+r*.26],[x+r+3,y+r*.12],[x+r+3,y+r+2],[x-r-3,y+r+2]]);}c.restore()}
function hook(c,x,y,a,grip=false){c.save();c.translate(x,y);c.rotate(a);line(c,'#2e2d38',7,[[0,-24],[0,-6]]);line(c,'#b3a697',3,[[0,-23],[0,-7]]);el(c,'#453f4a',0,0,9,8);el(c,'#d0bca0',0,-1,5,5);const outer=grip?13:22;line(c,'#353642',7,[[-4,3],[-outer,12],[-outer+4,20],[-8,21]]);line(c,'#353642',7,[[4,3],[outer,12],[outer-4,20],[8,21]]);line(c,'#c6b9a6',2,[[-4,3],[-outer,12],[-outer+4,20],[-8,21]]);line(c,'#c6b9a6',2,[[4,3],[outer,12],[outer-4,20],[8,21]]);c.restore()}
let bird=null;function kuzgo(c,x,y,t,air=false){if(air&&root.Kuzgo?.ciz){root.Kuzgo.ciz(c,x,y,66,t,{yon:-1});return}if(!bird&&typeof Image!=='undefined'){bird=new Image();bird.src='/img/kuzgo.webp'}if(!bird?.naturalWidth)return;el(c,'#54373e',x,y+28,25,6);let h=77,w=h*bird.naturalWidth/bird.naturalHeight;c.drawImage(bird,x-w/2,y-h+29+Math.sin(t*2)*1.5,w,h)}
function cavity(c,o){const r=o.r||25,x=o.x,y=o.y;el(c,'#67443e',x,y+3,r*1.13,r*.75);el(c,'#513a39',x,y+6,r*.87,r*.53);arc(c,'#c08a60',4,x,y,r,-PI*.95,-PI*.1);for(let k=0;k<5;k++)el(c,'#bd865d',x-r*.85+k*r*.42,y+r*.62+Math.sin(k)*3,4,2)}
function dust(c,p){for(const d of p||[])el(c,d.color||'#d7ad79',d.x,d.y,d.r||3,d.r||3)}
const stateShake=s=>s.shake?8:0;
function scene(c,s={}){const t=s.t||0,depth=s.depth||0,angle=s.angle||0;fill(c,'#201b2b',0,0,W,H);soil(c,depth,t);
 for(const h of s.holes||[])cavity(c,h);
 for(const o of s.objects||[])if(!o.removed)object(c,o,t);
 if(s.bird){if(s.bird.coin){if(s.bird.item)object(c,{...s.bird.item,x:s.bird.x,y:s.bird.y+23,r:Math.min(17,s.bird.item.r),buried:false},t);else coin(c,s.bird.x,s.bird.y+23,15)}kuzgo(c,s.bird.x,s.bird.y,t,s.bird.air)}
 const p=s.hook||{x:195+Math.sin(angle)*83,y:182+Math.cos(angle)*20};const held=s.held;
 // full length shadows, spun rope glints, central hook.
 line(c,'#62413a',8,[[196,80],[p.x+3,p.y+1]]);line(c,'#382f39',5,[[195,81],[p.x,p.y-7]]);line(c,'#d8a96b',2.4,[[195,81],[p.x,p.y-7]]);
 hook(c,p.x,p.y,-Math.atan2(p.x-195,Math.max(1,p.y-166)),!!held);
 if(held){if(s.strain>.6){for(let i=0;i<3;i++)line(c,'#e4c08c',1.5,[[p.x-26-i*3,p.y+31+i*7],[p.x-33-i*5,p.y+29+i*7]])}object(c,{...held,x:p.x+Math.sin(t*9)*Math.min(3,stateShake(s)),y:p.y+31+(held.r||20)*.36,buried:false},t);if(s.strain>.6){for(let i=0;i<4;i++)el(c,'#d5ae86',p.x-18+i*13,p.y+63+i%2*8,2+(i%2))}}
 dust(c,s.particles);
 street(c,t,s.phase,s.strain||0,s.crank);
 if(s.phase==='settle'&&s.washed){const f=Math.max(0,1-(s.settle||0)/.50);object(c,{...s.washed,x:260,y:135,r:Math.min(20,s.washed.r),buried:false},t);c.save();c.translate(291,117);c.rotate(-.65-f*.3);rr(c,'#586e77',-11,-14,22,22,4);el(c,'#9bb7b6',0,-14,11,3);arc(c,'#7c6a60',3,0,-13,11,PI,PI*2);c.restore();for(let k=0;k<6;k++)el(c,'#b9dbe0',281-k*4,115+k*5+Math.sin(f*7+k)*2,2,4,.5);for(let j=0;j<4;j++)line(c,'#f6d4a5',2,[[250+j*9,104-Math.sin(f*PI)*6],[248+j*9,99-Math.sin(f*PI)*6]])}
 if(s.water){c.save();c.globalAlpha=.75;for(let i=0;i<9;i++){const v=((i*.14+t*.8)%1);el(c,'#61b9cd',s.water.x+Math.sin(i*8)*22*v,s.water.y-v*72+30*v*v,3,7-3*v,-.2)}c.restore()}
}
function menu(c,t=0){fill(c,'#e9b884',0,0,W,H);c.save();c.translate(0,104);const x=216+Math.sin(t*1.2)*8,y=202-17*Math.sin(t*.9);scene(c,{t,strain:.78,angle:.16,hook:{x,y},held:{kind:'pot',r:30},holes:[{x:241,y:360,r:30}],bird:{x:318,y:272,coin:true},objects:[{x:75,y:256,kind:'marble',r:13,buried:true},{x:298,y:248,kind:'cassette',r:20,buried:true},{x:113,y:328,kind:'rock',r:23},{x:50,y:409,kind:'coin',r:14,buried:true}]});c.restore()}
function shop(c,t=0){fill(c,'#503746',0,0,W,H);fill(c,'#d1a16d',0,0,W,35);fill(c,'#603e45',0,37,W,104);for(let x=8;x<390;x+=38)line(c,'#75515a',2,[[x,39],[x,141]]);for(let i=0;i<3;i++){rr(c,'#47333f',18,139+i*65,354,60,5);rr(c,'#c58e5a',15,194+i*65,360,8,3)}
 const tool=(x,y,id)=>{c.save();c.translate(x,y);if(id==='oil'){rr(c,'#859a86',-21,-19,38,36,6);rr(c,'#596b66',-7,-28,11,12,2);poly(c,'#596b66',[[14,-13],[38,-25],[40,-19],[19,-6]]);rr(c,'#d9b779',-14,-8,24,13,2)}else if(id==='magnet'){c.strokeStyle='#b85245';c.lineWidth=13;c.beginPath();c.arc(0,0,16,0,PI);c.stroke();rr(c,'#b85245',-23,-23,13,26,3);rr(c,'#b85245',10,-23,13,26,3);fill(c,'#d8c6ae',-23,-24,13,10);fill(c,'#d8c6ae',10,-24,13,10)}else if(id==='lamp'){rr(c,'#724c45',-18,-4,36,34,6);rr(c,'#e7c274',-13,1,26,24,5);rr(c,'#57434a',-22,25,44,8,3);arc(c,'#ab8c6b',4,0,-3,16,PI,PI*2)}else{poly(c,'#c49b67',[[-15,22],[-24,-1],[-18,-5],[-9,2],[-11,-25],[-5,-28],[-1,-10],[2,-31],[9,-29],[11,-10],[15,-24],[21,-20],[17,1],[23,-10],[28,-7],[24,14],[12,23]]);rr(c,'#8c6653',-13,17,27,12,3)}c.restore()};
 tool(62,167,'oil');tool(154,166,'magnet');tool(246,164,'lamp');tool(327,168,'glove');
 for(let i=0;i<6;i++){const x=40+i*62;rr(c,i%2?'#9c6c58':'#728378',x-18,220,36,25,3);rr(c,'#bda37c',x-14,224,28,6,2)}
 fill(c,'#a16b4c',0,321,W,33);fill(c,'#d69a61',0,314,W,11);grandpa(c,128,322,0,t*.1);kuzgo(c,318,311,t);
}
function museum(c,items=[],t=0){fill(c,'#4a3a44',0,0,W,H);fill(c,'#463744',0,0,W,140);for(let i=0;i<5;i++){rr(c,'#613f42',15+i*76,29,67,88,8);rr(c,'#e5b56f',20+i*76,34,57,78,7);fill(c,'#c58a56',22+i*76,36,53,10)}for(let i=0;i<3;i++)rr(c,'#372e3b',0,148+i*106,W,99,1);
 const shown=items.slice(-12);for(let j=0;j<12;j++){let x=43+(j%4)*100,y=190+Math.floor(j/4)*106;rr(c,'#523b3d',x-30,y-25,60,51,7);const o=shown[j];if(o){el(c,'#a5704d',x,y+17,24,6);object(c,{...o,x,y,r:Math.min(24,o.r||18),buried:false},t)}else{el(c,'#342d34',x,y+1,17,15);line(c,'#684c44',2,[[x-10,y+21],[x+10,y+21]])}}for(let row=0;row<3;row++){rr(c,'#ba8557',9,230+row*106,372,11,4);fill(c,'#7e513f',12,238+row*106,366,4)}
 kuzgo(c,320,472,t);
}
function result(c,items=[],t=0){fill(c,'#382a40',0,0,W,H);fill(c,'#463846',0,99,W,230);for(let i=0;i<4;i++){const x=12+i*75;rr(c,'#725446',x,112,67,164,9);rr(c,'#c39362',x+4,118,59,151,6);rr(c,'#553942',x+7,122,53,141,3);for(let row=0;row<2;row++){const n=i+row*4,o=items.slice(-8)[n];const y=148+row*73;el(c,'#2e2737',x+33,y+18,23,5);if(o)object(c,{...o,x:x+33,y,r:Math.min(o.r||19,21),buried:false},t);else el(c,'#4c3840',x+33,y,14,13);rr(c,'#c99661',x+5,y+26,57,6,2)}}rr(c,'#aa774e',0,279,W,13,3);rr(c,'#714d45',0,291,W,7,2);rr(c,'#9a684e',303,216,84,41,4);kuzgo(c,344,226,t);el(c,'#ffd98b',350,126,25,12);line(c,'#b98d60',4,[[350,116],[350,107]]);}
function draw(c,screen,s){c.save();c.scale(screen.width/W,screen.height/H);scene(c,s);c.restore()}
root.KaziCizim={W,H,scene,draw,object,coin,pot,kuzgo,menu,museum,shop,result};
})(typeof globalThis!=='undefined'?globalThis:this);
