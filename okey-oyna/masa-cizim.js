(function(root){
'use strict';
const raven=new Image();raven.src='/img/kuzgo.webp';const halil=new Image(),riza=new Image();halil.src='/okey-oyna/halil-usta.webp?v=208';riza.src='/okey-oyna/riza-dayi.webp?v=208';
const color=['#b31c2a','#202020','#1559ab','#805600'];
function geom(land){return land?{W:1000,H:600,table:[94,94,812,496],top:[500,86],left:[103,283],right:[897,283],rack:[155,410,690,145],stock:[686,230],indicator:[686,306],incoming:[230,360],throwAt:[770,360],tea:[[177,170],[823,170],[580,165],[100,423]],discard:[[770,360],[785,230],[610,170],[230,360]]}:{W:390,H:760,table:[8,140,374,598],top:[195,111],left:[45,250],right:[345,250],rack:[11,574,368,126],stock:[291,365],indicator:[291,430],incoming:[68,478],throwAt:[322,478],tea:[[57,186],[333,186],[250,193],[195,512]],discard:[[322,478],[298,285],[265,225],[68,478]]}}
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
 ellipse(0,6,45,46,'#0d2030');ellipse(0,0,44,44,'#885f3c','#d3a975',2.4);ellipse(0,0,40,40,'#203a46');
 const img=p===2?raven:p===3?halil:riza;
 if(img.complete&&img.naturalWidth){
  c.save();if(p!==2){c.beginPath();c.arc(0,0,39,0,Math.PI*2);c.clip();const h=82,w=h*img.naturalWidth/img.naturalHeight;c.drawImage(img,-w/2,-41,w,h)}else{const h=100,w=h*img.naturalWidth/img.naturalHeight;c.drawImage(img,-w/2,-h*.59,w,h)}c.restore()
 }else{ellipse(0,0,21,25,'#cba275');round(-27,21,54,23,8,p===3?'#325b62':'#906b48')}
 ellipse(0,0,42,42,'#00000000','#d2b384',1.2);
 c.restore()}
 function rivalRack(x,y,rot,sc,p){c.save();c.translate(x,y);c.rotate(rot);c.scale(sc,sc);round(-55,-20,110,43,5,'#603b26','#cc9d61',1.8);let n=st.game?.state?.hands?.[p]?.length??14;for(let i=0;i<Math.min(n,15);i++){let row=Math.floor(i/8),col=i%8;tile(-45+col*12.8,row?10:-9,'',0,11,15,0,true)}c.restore()}
 function face(id,x,y,rot=0){if(id==null)return;const s=st.game?.state;if(!s||!root.Okey)return;const k=id>=104?root.Okey.joker(s.indicator):root.Okey.key(id);tile(x,y,id>=104?'*':root.Okey.num(k),root.Okey.color(k),land?27:25,land?40:37,rot)}
 // Night garden surrounding the same table, not a second panel.
 rect(0,0,W,H,'#172833');rect(0,0,W,land?78:117,'#23264b');rect(0,land?43:69,W,land?43:58,'#394967');
 for(let i=0;i<37;i++){let x=(i*71+13)%W,y=(i*17+8)%(land?38:62);ellipse(x,y,.8,.8,'#e8ce9d')}
 const moonX=land?W-132:W-58;ellipse(moonX,25,18,18,'#f1d194');ellipse(moonX+8,18,16,16,'#23264b');
 const ridge=[];for(let i=0;i<11;i++)ridge.push([i*W/10,(land?42:77)+(i%3)*9]);poly([...ridge,[W,land?75:117],[0,land?75:117]],'#293b4e');
 for(let i=0;i<(land?50:24);i++){let x=(i*41+7)%W,y=(land?66:94)+(i*5)%12;rect(x,y,3,2,i%3?'#c78d57':'#f4d499')}
 const [tx,ty,tw,th]=g.table;
 // True table edge and rail. The single felt surface reaches the player's rack.
 round(tx+4,ty+12,tw,th,land?70:39,'#0e1d24');round(tx,ty,tw,th,land?70:39,'#663d2b','#3d2b23',2);round(tx+5,ty+5,tw-10,th-10,land?65:35,'#ac7745','#e2ba7c',2);round(tx+15,ty+15,tw-30,th-31,land?57:28,'#123746','#694829',2.5);round(tx+20,ty+20,tw-40,th-41,land?53:25,'#27596d');
 // Original woven-felt field: no copied logo. Two lightly bordered neutral organizing zones and a dedicated right-hand draw strip.
 const field=land?[265,187,370,218]:[103,237,158,237], strip=land?[653,174,69,176]:[269,334,45,122];
 function mat(x,y,w,h,columns){round(x,y,w,h,7,'#183e52','#789dab55',1.1);c.save();c.beginPath();c.roundRect(x+2,y+2,w-4,h-4,5);c.clip();const step=w/columns;for(let i=1;i<columns;i++)line([[x+i*step,y+2],[x+i*step,y+h-2]],'#8eb3c021',.75);for(let yy=y+step;yy<y+h;yy+=step)line([[x+2,yy],[x+w-2,yy]],'#8eb3c021',.75);c.restore()}
 mat(...field,land?14:6);line([[field[0]+field[2]/2,field[1]+4],[field[0]+field[2]/2,field[1]+field[3]-4]],'#a0c0cc70',1.3);
 round(...strip,9,'#16384a','#a2bece55',1.3);
 line([[strip[0]+6,strip[1]+strip[3]/2],[strip[0]+strip[2]-6,strip[1]+strip[3]/2]],'#a0c0cc50',.8);
 for(let i=0;i<220;i++){let x=tx+21+(i*57)%(tw-42),y=ty+22+(i*73)%(th-44);if(x>tx+30&&x<tx+tw-30&&y>ty+30&&y<ty+th-30)line([[x,y],[x+2,y+1]],'#b4d0dc10',.7)}
 const [cx,cy]=g.stock,[ix,iy]=g.indicator;
 // Chairs and actual three opponents distributed by seating, not in one line.
 seat(...g.top,2,land?1.03:.94);seat(...g.left,3,land?.94:.66);seat(...g.right,1,land?.94:.66);
 rivalRack(g.top[0],g.top[1]+(land?62:54),0,land?1.15:.85,2);
 rivalRack(g.left[0]+(land?79:42),g.left[1]+(land?0:48),Math.PI/2,land?.94:.67,3);
 rivalRack(g.right[0]-(land?79:42),g.right[1]+(land?0:48),-Math.PI/2,land?.94:.67,1);
 for(const [x,y] of g.tea) tea(x,y,land?.9:.62);
 // Central pile faces the player, with physical draws and discards.
 if(!st.menu){for(let j=3;j>=0;j--)tile(cx+j*1.6,cy-j*2.5,'',0,land?37:31,land?52:45,0,true);
 if(st.game?.state){const s=st.game.state;face(s.indicator,ix,iy);for(const p of [0,1,2])if(st.flyingP!==p)face(s.discards[p].at(-1),...g.discard[p],p===0?-.12:p===1?.08:0);if(st.rack!==false)face(s.discards[3].at(-1),...g.discard[3],-.08)}
 else{tile(ix,iy,8,0,land?32:29,land?50:46);tile(...g.incoming,10,1,land?31:29,land?49:46,-.08);tile(...g.throwAt,5,2,land?31:29,land?49:46,.10);tile(...g.discard[1],12,3,land?31:29,land?49:46)}}
 const [rx,ry,rw,rh]=g.rack;
 if(st.rack!==false){round(rx-5,ry-5,rw+10,rh+10,9,'#5a3826','#d3a16d',2);round(rx,ry,rw,rh,6,'#9c6a3d');round(rx+3,ry+3,rw-6,rh*.46,4,'#633d29');round(rx+3,ry+rh*.51,rw-6,rh*.45,4,'#633d29');rect(rx+4,ry+rh*.48,rw-8,5,'#d3a46c');rect(rx+4,ry+rh-8,rw-8,5,'#d3a46c');
 if(!st.menu&&!st.result){let cols=14,vals=[1,12,7,2,3,1,7,9,5,4,8,6,12,8,8],ks=[0,1,2,0,0,1,1,2,1,0,0,0,1,0,2],cell=(rw-8)/cols,hh=Math.min(cell/.625,rh*.43);for(let i=0;i<vals.length;i++){let idx=i+(i>=12?2:0);tile(rx+4+cell*(idx%cols+.5),ry+rh*(idx<cols?.25:.74),i===8?'*':vals[i],ks[i],cell-3,hh)}}}
 }
 root.BahceMasa={draw,geom,ready:()=>Promise.all([raven,halil,riza].map(im=>im.decode().catch(()=>{})))};
})(window);
