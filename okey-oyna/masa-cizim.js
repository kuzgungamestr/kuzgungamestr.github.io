(function(root){
'use strict';
const raven=new Image();raven.src='/img/kuzgo.webp';const halil=new Image(),riza=new Image();halil.src='/okey-oyna/halil-cizgi.webp?v=209';riza.src='/okey-oyna/riza-cizgi.webp?v=209';
const color=['#b31c2a','#202020','#1559ab','#805600'];
function geom(land){return land?{W:1000,H:600,table:[94,94,812,496],top:[500,86],left:[103,283],right:[897,283],rack:[155,410,690,145],stock:[686,230],indicator:[686,306],incoming:[230,360],throwAt:[770,360],tea:[[177,170],[823,170],[580,165],[100,423]],discard:[[770,360],[785,230],[610,170],[230,360]]}:{W:390,H:760,table:[7,187,376,431],top:[195,117],left:[43,273],right:[347,273],rack:[11,590,368,115],stock:[158,350],indicator:[232,350],incoming:[58,466],throwAt:[328,466],tea:[[28,407],[362,407]],discard:[[328,466],[292,248],[235,240],[58,466]]}}
function draw(canvas,st={}){
 const land=st.landscape??canvas.clientWidth>canvas.clientHeight,g=geom(land),{W,H}=g,c=canvas.getContext('2d'),dpr=Math.min(devicePixelRatio||1,2),cw=canvas.clientWidth||W,ch=canvas.clientHeight||H;
 if(canvas.width!==Math.round(cw*dpr)||canvas.height!==Math.round(ch*dpr)){canvas.width=Math.round(cw*dpr);canvas.height=Math.round(ch*dpr)}
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},round=(x,y,w,h,r,f,s,l=1)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}},ellipse=(x,y,rx,ry,f,s,l=1)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}},line=(pts,col,w=1)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke()};
 const poly=(pts,col)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=col;c.fill()};
 function tile(x,y,n,k=0,w=32,h=50,rot=0,back=false){c.save();c.translate(x,y);c.rotate(rot);const r=Math.max(2,w*.085),d=Math.max(2,h*.07);round(-w/2+1,-h/2+d+1,w,h,r,'#483526');round(-w/2,-h/2+d,w,h,r,'#b6a17b');round(-w/2,-h/2,w,h,r,back?'#d8c7a7':'#fff5dc','#e1cfac',.7);line([[-w/2+r,-h/2+1],[w/2-r,-h/2+1]],'#fffcee',1);
 if(back){round(-w/2+3,-h/2+3,w-6,h-6,r,'#eaddc3','#baa784',.5)}
 else if(n==='*'){for(let i=0;i<8;i++){c.save();c.rotate(i*Math.PI/4);ellipse(0,-w*.18,w*.065,w*.16,'#233a62');c.restore()}ellipse(0,0,w*.06,w*.06,'#eee2c4')}
 else{c.fillStyle=color[k]||color[0];c.font='700 '+Math.round(Math.min(h*.48,w*.66))+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,0,0)}
 c.restore()}
 function tea(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s);ellipse(0,7,25,13,'#302d2b55');ellipse(0,4,25,12,'#f4e5c4','#c5ac85');ellipse(0,3,19,8,'#d4ba8d');poly([[-9,-24],[9,-24],[6,-15],[4,-7],[7,2],[-7,2],[-4,-7],[-6,-15]],'#c8864e');poly([[-7,-21],[7,-21],[4,-16],[3,-7],[5,0],[-5,0],[-3,-7],[-4,-16]],'#8f4125');ellipse(0,-24,9,3,'#ad6539','#ffefd3');line([[-4,-15],[-3,-7]],'#f6d5a5',1.6);round(9,1,6,6,1,'#fff2d5');round(15,1,6,6,1,'#fff2d5');c.restore()}
 function seat(x,y,p,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);
 // Shoulder-up actors stand behind the wood. The old ring crossed Kuzgo's eyes.
 const k=st.kisi?.[p],img=k?({Kuzgo:raven,'Halil Usta':halil,'Rıza Dayı':riza})[k.bot]:p===2?raven:p===3?halil:riza,kuzgo=img===raven;
 if(land){round(-46,-38,92,84,31,'#6f4b37','#b98e60',2);round(-40,-32,80,72,27,'#203c46')}
 else {round(-43,-17,86,61,15,'#60412f','#b98e60',2);round(-37,-12,74,53,12,'#263c49')}
 if(k?.icon){c.save();if(k.uzak)c.globalAlpha=.4;ellipse(0,-10,land?36:38,land?36:38,'#fff0d2','#c9975c',3);c.font=(land?50:52)+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#241c3d';c.fillText(k.icon,0,-7);c.restore()}
 else if(img.complete&&img.naturalWidth){
  c.save();c.beginPath();c.rect(-70,-70,140,112);c.clip();
  if(kuzgo){const sh=Math.round(img.naturalHeight*.68),h=land?110:114,w=h*img.naturalWidth/sh;c.drawImage(img,0,0,img.naturalWidth,sh,-w/2,42-h,w,h)}
  else{const h=land?86:91,w=h*img.naturalWidth/img.naturalHeight;c.drawImage(img,-w/2,41-h,w,h)}c.restore();
 }else{ellipse(0,0,21,25,'#cba275');round(-27,21,54,23,8,p===3?'#325b62':'#906b48')}
 // No outline above the sprite: it belongs to the chair, not the face.
 c.restore()}
 function rivalRack(x,y,rot,sc,p){c.save();c.translate(x,y);c.rotate(rot);c.scale(sc,sc);round(-55,-20,110,43,5,'#603b26','#cc9d61',1.8);let n=st.game?.state?.hands?.[p]?.length??14;for(let i=0;i<Math.min(n,15);i++){let row=Math.floor(i/8),col=i%8;tile(-45+col*12.8,row?10:-9,'',0,11,15,0,true)}c.restore()}
 function face(id,x,y,rot=0){if(id==null)return;const s=st.game?.state;if(!s||!root.Okey)return;const k=id>=104?root.Okey.joker(s.indicator):root.Okey.key(id);tile(x,y,id>=104?'*':root.Okey.num(k),root.Okey.color(k),land?27:30,land?40:44,rot)}
 // Night garden surrounding the same table, not a second panel.
 rect(0,0,W,H,'#172833');rect(0,0,W,land?78:185,land?'#23264b':'#29234f');rect(0,land?43:83,W,land?43:102,land?'#394967':'#434772');
 for(let i=0;i<37;i++){let x=(i*71+13)%W,y=(i*17+8)%(land?38:62);ellipse(x,y,.8,.8,'#e8ce9d')}
 const moonX=land?W-132:W-58;ellipse(moonX,25,18,18,'#f1d194');ellipse(moonX+8,18,16,16,'#23264b');
 const ridge=[];for(let i=0;i<11;i++)ridge.push([i*W/10,(land?42:111)+(i%3)*9]);poly([...ridge,[W,land?75:185],[0,land?75:185]],'#293b4e');
 for(let i=0;i<(land?50:24);i++){let x=(i*41+7)%W,y=(land?66:143)+(i*5)%18;rect(x,y,3,2,i%3?'#c78d57':'#f4d499')}
 if(!land){
  // The lights, skyline and side railing belong to the night tea garden.
  const cord=[];for(let x=0;x<=390;x+=39)cord.push([x,69+9*Math.sin(x/390*Math.PI)]);
  line(cord,'#19263f',1.5);for(let i=0;i<7;i++){let x=20+i*58,y=69+9*Math.sin(x/390*Math.PI);line([[x,y],[x,y+5]],'#19263f',1.2);ellipse(x,y+10,3.9,5.5,'#ffe3a4','#a77850',.7)}
  rect(0,181,W,25,'#573e35');rect(0,181,W,4,'#bc875c');
  for(let i=0;i<7;i++)line([[i*65-20,186],[i*65-20,204]],'#352f38',2);
  rect(0,611,W,H-611,'#292942');for(let i=0;i<7;i++)line([[i*70-16,615],[i*70+43,H]],'#454057',2);
 }
 const [tx,ty,tw,th]=g.table;
 // True table edge and rail. The single felt surface reaches the player's rack.
 round(tx+4,ty+12,tw,th,land?70:39,'#0e1d24');round(tx,ty,tw,th,land?70:39,'#663d2b','#3d2b23',2);round(tx+5,ty+5,tw-10,th-10,land?65:35,'#ac7745','#e2ba7c',2);round(tx+15,ty+15,tw-30,th-31,land?57:28,'#123746','#694829',2.5);round(tx+20,ty+20,tw-40,th-41,land?53:25,'#27596d');
 // Original woven-felt field: no copied logo. Two lightly bordered neutral organizing zones and a dedicated right-hand draw strip.
 const field=land?[265,187,370,218]:[82,285,226,228], strip=land?[653,174,69,176]:[107,310,176,82];
 function mat(x,y,w,h,columns){round(x,y,w,h,7,'#183e52','#789dab55',1.1);c.save();c.beginPath();c.roundRect(x+2,y+2,w-4,h-4,5);c.clip();const step=w/columns;for(let i=1;i<columns;i++)line([[x+i*step,y+2],[x+i*step,y+h-2]],'#8eb3c021',.75);for(let yy=y+step;yy<y+h;yy+=step)line([[x+2,yy],[x+w-2,yy]],'#8eb3c021',.75);c.restore()}
 if(land){mat(...field,14);line([[field[0]+field[2]/2,field[1]+4],[field[0]+field[2]/2,field[1]+field[3]-4]],'#a0c0cc70',1.3)}else{round(...field,17,'#24586b','#7295a04a',1.1);for(let i=0;i<5;i++){const yy=field[1]+28+i*40;line([[field[0]+12,yy],[field[0]+field[2]-12,yy]],'#78a3b00c',.7)}line([[195,field[1]+13],[195,field[1]+26]],'#a0c0cc40',1);line([[195,field[1]+field[3]-26],[195,field[1]+field[3]-13]],'#a0c0cc40',1);}
 round(...strip,9,'#16384a','#a2bece55',1.3);
 if(land)line([[strip[0]+6,strip[1]+strip[3]/2],[strip[0]+strip[2]-6,strip[1]+strip[3]/2]],'#a0c0cc50',.8);else line([[195,strip[1]+8],[195,strip[1]+strip[3]-8]],'#a0c0cc50',1);
 for(let i=0;i<220;i++){let x=tx+21+(i*57)%(tw-42),y=ty+22+(i*73)%(th-44);if(x>tx+30&&x<tx+tw-30&&y>ty+30&&y<ty+th-30)line([[x,y],[x+2,y+1]],'#b4d0dc10',.7)}
 const [cx,cy]=g.stock,[ix,iy]=g.indicator;
 // Chairs and actual three opponents distributed by seating, not in one line.
 seat(...g.top,2,land?1.03:1.04);seat(...g.left,3,land?.94:.82);seat(...g.right,1,land?.94:.82);
 rivalRack(g.top[0],g.top[1]+(land?62:75),0,land?1.15:.85,2);
 if(land){rivalRack(g.left[0]+79,g.left[1],Math.PI/2,.94,3);rivalRack(g.right[0]-79,g.right[1],-Math.PI/2,.94,1)}else{rivalRack(g.left[0]+52,g.left[1]+69,Math.PI/2,.70,3);rivalRack(g.right[0]-52,g.right[1]+69,-Math.PI/2,.70,1)}
 for(const [x,y] of g.tea) tea(x,y,land?.9:.62);
 // Central pile faces the player, with physical draws and discards.
 if(!st.menu){for(let j=3;j>=0;j--)tile(cx+j*1.6,cy-j*2.5,'',0,land?37:35,land?52:51,0,true);
 if(st.game?.state){const s=st.game.state;face(s.indicator,ix,iy);for(const p of [0,1,2])if(st.flyingP!==p)face(s.discards[p].at(-1),...g.discard[p],p===0?-.12:p===1?.08:0);if(st.rack!==false)face(s.discards[3].at(-1),...g.discard[3],-.08)}
 else{tile(ix,iy,8,0,land?32:29,land?50:46);tile(...g.incoming,10,1,land?31:29,land?49:46,-.08);tile(...g.throwAt,5,2,land?31:29,land?49:46,.10);tile(...g.discard[1],12,3,land?31:29,land?49:46)}}
 const [rx,ry,rw,rh]=g.rack;
 if(st.rack!==false){round(rx-5,ry-5,rw+10,rh+10,9,'#5a3826','#d3a16d',2);round(rx,ry,rw,rh,6,'#9c6a3d');round(rx+3,ry+3,rw-6,rh*.46,4,'#633d29');round(rx+3,ry+rh*.51,rw-6,rh*.45,4,'#633d29');rect(rx+4,ry+rh*.48,rw-8,5,'#d3a46c');rect(rx+4,ry+rh-8,rw-8,5,'#d3a46c');
 if(!st.menu&&!st.result){let cols=14,vals=[1,12,7,2,3,1,7,9,5,4,8,6,12,8,8],ks=[0,1,2,0,0,1,1,2,1,0,0,0,1,0,2],cell=(rw-8)/cols,hh=Math.min(cell/.625,rh*.43);for(let i=0;i<vals.length;i++){let idx=i+(i>=12?2:0);tile(rx+4+cell*(idx%cols+.5),ry+rh*(idx<cols?.25:.74),i===8?'*':vals[i],ks[i],cell-3,hh)}}}
 }
 root.BahceMasa={draw,geom,ready:()=>Promise.all([raven,halil,riza].map(im=>im.decode().catch(()=>{})))};
})(window);
