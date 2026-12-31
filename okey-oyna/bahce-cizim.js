(function(root){
'use strict';
const W=390,H=760, raven=new Image();raven.src='/img/kuzgo.webp';
function draw(canvas,st={}){
 const c=canvas.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2);
 const cw=canvas.clientWidth||W,ch=canvas.clientHeight||H;if(canvas.width!==Math.round(cw*dpr)||canvas.height!==Math.round(ch*dpr)){canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr)}
 c.setTransform(canvas.width/W,0,0,canvas.height/(st.landscape?560:H),0,0);
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},path=(v,f,s,l=1)=>{c.beginPath();v.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}},line=(v,s,l=1)=>{c.beginPath();v.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=s;c.lineWidth=l;c.lineCap='round';c.stroke()},ell=(x,y,rx,ry,f,s,l=1)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}},round=(x,y,w,h,r,f,s,l=1)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}};
 const color=['#b31c2a','#202020','#1559ab','#805600'];
 function flower(x,y,r){c.save();c.translate(x,y);c.fillStyle='#233a62';for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);ell(0,-r*.47,r*.17,r*.40,'#233a62');c.restore()}ell(0,0,r*.17,r*.17,'#f8efcf');c.restore()}
 function tile(x,y,n=7,k=0,w=40,h=54,angle=0,back=false){
  c.save();c.translate(x,y);c.rotate(angle);
  const r=Math.max(2,w*.085),depth=Math.max(2,h*.08);
  round(-w/2+1,-h/2+depth+1,w,h,r,'#4b3929');round(-w/2,-h/2+depth,w,h,r,'#beac89','#a99778',.6);round(-w/2,-h/2,w,h,r,back?'#dfd3b4':'#fff7df','#e5d5b4',.7);
  line([[-w/2+r,-h/2+1],[w/2-r,-h/2+1]],'#fffbee',Math.max(.6,w*.035));
  if(back){round(-w/2+Math.max(2,w*.12),-h/2+Math.max(2,w*.12),w-Math.max(4,w*.24),h-Math.max(4,w*.24),r*.6,'#ede1c5','#c9b99a',.55)}
  else if(n==='★'){flower(0,0,w*.43)}
  else{c.fillStyle=color[k];c.font='700 '+Math.round(Math.min(h*.48,w*.66))+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,0,0);if(document.documentElement.dataset.marks==='on'){c.font='bold '+Math.max(7,Math.round(h*.13))+'px Arial,sans-serif';c.fillText(['●','■','◆','▲'][k]+' '+['K','S','M','Y'][k],0,h*.30)}}
  c.restore()
 }
 function tea(x,y,angle=0,count=20){c.save();c.translate(x,y);c.rotate(angle);ell(0,8,28,13,'#704535');ell(0,4,25,10,'#f0e4c8','#a8a494');ell(0,4,20,7,'#d3c3a6');path([[-11,-32],[11,-32],[8,-20],[5,-11],[8,-2],[-8,-2],[-5,-11],[-8,-20]],'#efc29a','#fff1d0',1.7);path([[-8,-25],[8,-25],[6,-19],[4,-11],[6,-4],[-6,-4],[-4,-11],[-6,-19]],'#9e492e');ell(0,-31,11,3,'#b97042','#fff0c8',1);line([[-4,-23],[-4,-13]],'#f5c395',1.5);for(let i=0;i<count;i++)round(10+(i%5)*3.5,5-Math.floor(i/5)*3.5,3.5,3.5,.6,'#faf0d8','#c6ae87',.35);c.strokeStyle='#fff3d190';c.lineWidth=1.5;c.beginPath();c.moveTo(-1,-38);c.bezierCurveTo(-8,-45,9,-48,1,-57);c.stroke();c.restore()}
 function person(x,y,type){let skin=type?'#c89462':'#d5a279',coat=type?'#976b50':'#567c90',hair=type?'#41332c':'#342b3a';ell(x,y+70,54,41,'#182c31');round(x-49,y+24,98,91,22,coat,'#1d414e',2);path([[x-35,y+31],[x-9,y+24],[x,y+42],[x+11,y+24],[x+36,y+31],[x+22,y+86],[x-22,y+86]],type?'#c99b6b':'#9fb4a7');
 ell(x,y-5,31,34,hair);ell(x,y+3,23,27,skin);ell(x-13,y+4,5,14,type?'#b67c51':'#c28c63');ell(x+13,y+15,5,7,'#e4b188');ell(x-23,y+5,5,7,skin);ell(x+23,y+5,5,7,skin);path([[x-25,y-11],[x-16,y-30],[x+17,y-32],[x+27,y-7],[x+17,y-14],[x-4,y-16]],hair);
 line([[x-13,y-7],[x-8,y-9],[x-4,y-7]],hair,2);line([[x+4,y-7],[x+8,y-9],[x+13,y-7]],hair,2);ell(x-8,y+1,4,3,'#f3dfbd');ell(x+8,y+1,4,3,'#f3dfbd');ell(x-6,y+1,2.1,2.6,'#20272b');ell(x+6,y+1,2.1,2.6,'#20272b');line([[x-5,y+15],[x+1,y+17],[x+7,y+14]],'#794e40',1.8);line([[x-7,y+7],[x-2,y+10],[x+2,y+8]],'#a47152',1);
 if(type){round(x-17,y-5,14,12,4,null,'#74593b',1.3);round(x+3,y-5,14,12,4,null,'#74593b',1.3);line([[x-3,y-1],[x+3,y-1]],'#74593b',1.3)}else{line([[x-24,y+9],[x-26,y+22],[x-20,y+31]],'#594239',3);ell(x-22,y+20,2.5,4,'#d5ad6f')}line([[x-30,y+45],[x-24,y+66]],type?'#7c5845':'#3d6073',2);line([[x+30,y+45],[x+24,y+66]],type?'#7c5845':'#3d6073',2);
 }
 // hand-painted dusk. No UI elements here.
 rect(0,0,W,H,'#202847');rect(0,0,W,110,'#1b2149');rect(0,110,W,98,'#34496c');
 ell(313,45,27,27,'#eacb91');ell(326,35,25,25,'#1b2149');
 for(let i=0;i<36;i++){let x=(i*83+13)%W,y=(i*29+10)%92;ell(x,y,.7+(i%3)*.18,.7+(i%3)*.18,'#eacba8')}
 path([[0,102],[48,90],[76,101],[103,89],[140,109],[190,91],[242,104],[270,88],[317,96],[390,84],[390,131],[0,131]],'#273a48');
 for(let i=0;i<31;i++){let x=(i*41)%W,y=112+((i*7)%17);rect(x,y,4,2,i%3?'#d9a269':'#f5d7a0')}
 // ferry, reflections and railing
 path([[244,140],[321,140],[307,151],[258,151]],'#142831');rect(257,130,48,10,'#a9ada2');rect(267,123,26,6,'#a0a6a2');for(let i=0;i<7;i++)rect(260+i*6,132,3,4,'#ffd391');
 for(let i=0;i<46;i++){let x=(i*63+20)%W,y=150+(i*19)%56;line([[x,y],[x+4+(i%6)*4,y]],i%5===0?'#b39069':'#435d63',1)}
 rect(0,179,W,8,'#4d3830');for(let i=0;i<10;i++){let x=8+i*44;rect(x,186,6,85,'#4d3830');line([[x+2,187],[x+2,257]],'#88624c',1)}
 path([[0,0],[21,0],[18,116],[42,179],[0,222]],'#44372b');path([[390,0],[369,0],[375,102],[353,180],[390,215]],'#44372b');
 const lights=[[0,14],[46,28],[97,38],[150,43],[202,41],[255,32],[310,22],[367,7],[390,2]];
 line(lights,'#241f24',3);lights.slice(1,-1).forEach(([x,y])=>{line([[x,y],[x,y+10]],'#322d28',2);round(x-4,y+8,8,13,3,'#e6aa60');ell(x,y+20,5,9,'#ffe3a2')});
 // garden decking and chairs behind the table
 path([[0,207],[390,207],[390,760],[0,760]],'#55403d');for(let i=0;i<13;i++)line([[i*36-14,207],[i*65-100,760]],'#74534a',2);
 round(142,197,105,107,20,'#70462f','#b48657',2);for(let i=0;i<6;i++)rect(151+i*15,212,7,56,'#9d6a3d');
 person(65,244,0);person(332,244,1);
 if(raven.complete&&raven.naturalWidth){let scale=st.bristle===false?1:1.07;let rw=92*scale,rh=149*scale;c.save();c.translate(195,245);if(st.bristle!==false){for(let i of [-1,1]){path([[i*26,-4],[i*60,-20],[i*46,8],[i*58,22],[i*29,23]],'#172b46','#0c1728',1)}}c.drawImage(raven,-rw/2,-rh*.65,rw,rh);c.restore()}
 // tabletop: asymmetric actual felt inside wooden rim
 path([[43,302],[347,302],[390,463],[390,720],[0,720],[0,463]],'#342820');
 path([[43,289],[347,289],[390,445],[390,701],[0,701],[0,445]],'#be854d','#e0ae75',3);
 path([[52,305],[338,305],[381,451],[381,681],[9,681],[9,451]],'#0d5346','#503f30',3);
 path([[57,311],[333,311],[374,454],[374,675],[16,675],[16,454]],'#18705b');
 c.save();c.globalAlpha=.16;for(let i=0;i<95;i++){let x=(i*73)%370+10,y=313+(i*11)%360;if(y>440||x>55&&x<335)line([[x,y],[x+3,y+1]],'#9ab3a3',.7)}c.restore();
 // opponent racks are tactile closed tile backs
 for(let i=0;i<8;i++){tile(150+i*13,325,'',0,12,19,0,true);tile(150+i*13,343,'',0,12,19,0,true)}
 for(let i=0;i<7;i++){tile(57+i*8,370+i*2,'',0,11,19,.27,true);tile(287+i*8,390-i*3,'',0,11,19,-.27,true)}
 path([[13,304],[35,307],[73,331],[79,347],[68,353],[33,336],[13,332]],'#567c90','#3d6073',1.6);ell(73,347,15,8,'#d5a279','#b98c64');path([[377,304],[356,307],[321,331],[315,345],[326,353],[357,336],[377,331]],'#976b50','#75513f',1.6);ell(321,347,15,8,'#c89462','#a8754f');const scores=st.game?.scores||[20,20,20,20];tea(28,423,-.3,scores[3]);tea(356,423,.2,scores[1]);tea(195,369,0,scores[2]);tea(335,542,.15,scores[0]);
 // stack, indicator and discard
 for(let i=0;i<4;i++)round(108+i*2,439-i*3,43,55,5,'#d8c8a7','#ab9676');
 function actual(id,x,y,w=36,h=49,ang=0){if(id===undefined||id===null)return;const ind=st.game.state.indicator,k=id>=104?root.Okey.joker(ind):root.Okey.key(id);tile(x,y,id>=104?'★':root.Okey.num(k),root.Okey.color(k),w,h,ang)}
 if(st.game){let g=st.game.state;actual(g.indicator,196,459);actual(g.discards[1].at(-1),279,466,34,46,-.12);if(st.rack!==false)actual(g.discards[3].at(-1),101,514,34,46,.10);actual(g.discards[0].at(-1),235,510,43,59,-.23);actual(g.discards[2].at(-1),273,416,33,43,.05);}
 else if(!st.menu){tile(196,459,9,2,36,49,0,false);tile(279,466,3,1,34,46,-.12);tile(101,514,12,3,34,46,.10)}
 if(st.slam){ell(234,524,45,16,'#234f51');line([[202,515],[192,503]],'#ebc68a',2.5);line([[270,519],[284,512]],'#ebc68a',2.5);if(!st.game)tile(235,510,8,1,43,59,-.23);else actual(st.game.state.discards[0].at(-1),235,510,43,59,-.23);}
 // Foreground real rack, not a card or box
 if(!st.landscape){round(10,565,370,146,12,'#69412b','#d6a474',2);round(14,570,362,69,5,'#352c29');round(14,644,362,62,5,'#352c29');rect(14,636,362,8,'#c18c57');rect(14,700,362,9,'#c18c57');}
 const vals=[2,3,4,7,7,7,12,13,1,5,6,7,9,11],cols=[0,0,0,0,2,3,1,1,1,2,2,2,3,1];
 if(!st.landscape&&st.rack!==false)for(let i=0;i<vals.length;i++){let j=i<7?i:i+1;tile(38+(j%8)*45,614+Math.floor(j/8)*81,vals[i],cols[i],41,58,.01*((i%3)-1))}
 }
 root.BahceCizim={draw,ready:()=>raven.decode().catch(()=>{})};
})(window);
