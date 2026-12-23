/* Catı Kuryesi — original small rooftop platform adventure. */
'use strict';
const W=480,H=270, PW=17, PH=23, FIXED=1/120, SPEED=139, GRAV=910, JUMP=332;
const zones=[
 {name:"İlk teslimat",note:"Mavi çatıdan sarı pakete ulaş.",roofs:[[0,218,116,52],[151,205,116,65],[296,218,184,52]],parcel:[202,181],goal:[438,196],start:[22,195]},
 {name:"Ara sokak",note:"Daha yüksek çatıya çık.",roofs:[[0,227,97,43],[134,196,88,74],[258,215,99,55],[390,188,90,82]],parcel:[174,172],goal:[442,166],start:[23,204]},
 {name:"Bacalar",note:"Bacaları atla, paketi unutma.",roofs:[[0,218,126,52],[158,218,104,52],[295,202,185,68]],parcel:[231,194],goal:[443,180],start:[22,195],hazards:[[76,202,13,16],[364,186,13,16]]},
 {name:"Kısa çatılar",note:"Her sıçrama doğru zamanda.",roofs:[[0,224,83,46],[117,194,69,76],[218,218,70,52],[321,184,66,86],[419,207,61,63]],parcel:[246,194],goal:[449,185],start:[21,201]},
 {name:"Rüzgâr geçidi",note:"Alçak ve yüksek çatılar arasında ilerle.",roofs:[[0,208,101,62],[139,235,74,35],[251,201,82,69],[370,224,110,46]],parcel:[282,177],goal:[442,202],start:[21,185],hazards:[[405,208,14,16]]},
 {name:"Son adres",note:"Son paketi teslim et, geceyi tamamla.",roofs:[[0,224,89,46],[127,190,64,80],[224,222,70,48],[330,194,65,76],[427,174,53,96]],parcel:[261,198],goal:[447,152],start:[19,201],hazards:[[345,178,11,16]]}
];
const fresh=(n)=>({level:n,x:zones[n].start[0],y:zones[n].start[1],vx:0,vy:0,ground:true,face:1,coyote:.10,buffer:0,parcel:false,done:false,dead:false,elapsed:0,steps:0});
function overlap(x,y,w,h,a){return x<a[0]+a[2]&&x+w>a[0]&&y<a[1]+a[3]&&y+h>a[1]}
function tick(s,move,jump,dt=FIXED){
 if(s.done||s.dead)return;
 const z=zones[s.level];s.elapsed+=dt;s.steps++;
 if(jump)s.buffer=.11;else s.buffer=Math.max(0,s.buffer-dt);
 s.coyote=s.ground?.1:Math.max(0,s.coyote-dt);
 if(s.buffer>0&&s.coyote>0){s.vy=-JUMP;s.ground=false;s.coyote=0;s.buffer=0}
 s.vx=move*SPEED;if(move)s.face=move;
 const px=s.x,py=s.y;
 s.x=Math.max(0,Math.min(W-PW,s.x+s.vx*dt));
 // Solid walls on elevated rooftops. A standing courier can walk off an edge.
 for(const a of z.roofs)if(overlap(s.x,s.y,PW,PH,a)){
   if(px+PW<=a[0]+.01&&move>0)s.x=a[0]-PW;
   else if(px>=a[0]+a[2]-.01&&move<0)s.x=a[0]+a[2];
 }
 s.vy+=GRAV*dt;s.y+=s.vy*dt;s.ground=false;
 for(const a of z.roofs){if(s.x+PW>a[0]&&s.x<a[0]+a[2]){
   if(s.vy>=0&&py+PH<=a[1]+.8&&s.y+PH>=a[1]){s.y=a[1]-PH;s.vy=0;s.ground=true}
   else if(s.vy<0&&py>=a[1]+a[3]-.8&&s.y<=a[1]+a[3]){s.y=a[1]+a[3];s.vy=0}
 }}
 if(s.y>H+35||(z.hazards||[]).some(a=>overlap(s.x,s.y,PW,PH,a))){s.dead=true;return}
 if(!s.parcel&&overlap(s.x,s.y,PW,PH,[z.parcel[0]-2,z.parcel[1]-2,20,20]))s.parcel=true;
 if(s.parcel&&overlap(s.x,s.y,PW,PH,[z.goal[0]-4,z.goal[1]-5,30,30]))s.done=true;
}
function rect(x,y,w,h,c,extra=''){return '<rect x="'+Math.round(x)+'" y="'+Math.round(y)+'" width="'+w+'" height="'+h+'" fill="'+c+'" '+extra+'/>'}
function render(s,time=0,kind="all"){
 const z=zones[s.level];const sky=['#16283d','#192a43','#24314b','#2a3149','#202841','#231f36'][s.level];
 let a='';if(kind!=='foreground'){a=rect(0,0,W,H,sky)+rect(0,0,W,72,'#242f49')+rect(0,72,W,47,'#32435b')+rect(0,119,W,73,'#45506a')+rect(0,192,W,78,'#52586b');
 const moonX=385-20*s.level; a+='<circle cx="'+moonX+'" cy="47" r="25" fill="#f7e0a4"/><circle cx="'+(moonX+8)+'" cy="42" r="24" fill="#242f49"/>';
 for(let i=0;i<34;i++){let x=(i*83+17)%470,y=(i*37+8)%102;a+=rect(x,y,i%7===0?2:1,i%7===0?2:1,i%4===0?'#f2cd83':'#90a3b7')}
 for(let i=0;i<14;i++){let x=i*40-20,y=119+(i*19%43),w=33+(i*7%14);a+=rect(x,y,w,H-y,'#32445a')+rect(x+4,y-3,w-8,3,'#3b526a');for(let j=y+9;j<225;j+=13)for(let k=x+6;k<x+w-4;k+=11)if((j+k+i)%3!==0)a+=rect(k,j,3,5,(j+k)%4?'#5d6674':'#c6985d')}
 for(let i=0;i<9;i++){let x=i*61-15,y=160+(i*17%37),w=53;a+=rect(x,y,w,H-y,'#283340')+rect(x,y,w,3,'#637080');for(let j=y+12;j<264;j+=17)for(let k=x+7;k<x+w-6;k+=13)if((j+k)%3!==0)a+=rect(k,j,6,8,(j+k)%5?'#384b58':'#c49b63')}
 for(const [x,y,w,h] of z.roofs){a+=rect(x,y,w,h,'#192431')+rect(x,y,w,5,'#d6a65f')+rect(x,y+5,w,5,'#647b90')+rect(x,y+10,w,3,'#a27f5c');for(let u=y+19;u<H;u+=14){for(let v=x+(u%2?0:7);v<x+w-12;v+=21)a+=rect(v,u,13,1,'#364757')}for(let v=x+12;v<x+w-10;v+=31){a+=rect(v,y+22,14,23,'#101924')+rect(v+3,y+25,8,17,(v%3===0?'#e6ad68':'#57728b'))+rect(v+6,y+25,2,17,'#1f2d3b')}}
 for(const [x,y,w,h] of z.hazards||[]){a+=rect(x-2,y,w+4,3,'#cf7d62')+rect(x,y+3,w,h-3,'#8f4d4b')+rect(x+3,y+4,2,h-5,'#b96953')}
}
 if(kind==='background')return a;
 const [gx,gy]=z.goal;a+=rect(gx-4,gy-10,27,32,'#19202b')+rect(gx,gy-7,20,29,s.parcel?'#70d6a2':'#c68d57')+rect(gx+4,gy-3,12,22,'#2e3f47')+rect(gx+14,gy+6,2,3,'#ffdda2');
 a+=rect(gx-6,gy-15,31,3,'#f7cf82')+rect(gx+9,gy-21,2,6,s.parcel?'#7ce8a7':'#f7cf82');
 if(!s.parcel){const [x,y]=z.parcel;const bob=Math.round(Math.sin(time*5)*2);a+=rect(x-3,y+18,22,2,'#101a24')+rect(x,y+bob,17,17,'#f2ad55')+rect(x+2,y+2+bob,13,13,'#efca84')+rect(x+7,y+bob,3,17,'#a36b45')+rect(x,y+7+bob,17,3,'#a36b45')+rect(x+4,y+3+bob,3,3,'#fff3bd')}
 let x=Math.round(s.x),y=Math.round(s.y),f=s.face,leg=s.ground&&s.vx?Math.floor(time*14)%2:0;
 // Courier silhouette: satchel, beanie, windbreaker and boots.
 a+='<g transform="translate('+x+' '+y+')'+(f<0?' translate(17 0) scale(-1 1)':'')+'">'+rect(2,0,11,4,'#e3a45a')+rect(0,4,14,3,'#e3a45a')+rect(4,7,10,7,'#f3ca98')+rect(11,8,2,2,'#202431')+rect(2,14,13,6,'#cf6459')+rect(0,12,5,8,'#f0b969')+rect(14,14,3,7,'#f4c995')+rect(4,19,4,4-leg,'#2b2631')+rect(11,19,4,3+leg,'#2b2631')+rect(3,22-leg,6,1,'#141922')+rect(10,22,6,1,'#141922')+'</g>';
 if(s.parcel)a+=rect(x+4,y-6,10,6,'#efbf68')+rect(x+8,y-6,2,6,'#9d653f');
 return a;
}
if(typeof module!=='undefined')module.exports={zones,fresh,tick,render,W,H,PW,PH,FIXED,SPEED};
