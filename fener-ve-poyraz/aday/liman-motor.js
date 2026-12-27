/* Twenty hand-planned light/wind chambers. Deterministic fixed-step co-op.
 * Simulation has no canvas, DOM, clocks, sound, saves or random global state. */
(function(root,f){const v=f();if(typeof module==='object')module.exports=v;else root.FenerLiman=v})(typeof window!=='undefined'?window:globalThis,()=>{
'use strict';
const W=2080,H=790,STEP=1/120, G=1050, P=(x,y,w,type='stone',extra={})=>({x,y,w,h:22,type,...extra});
const classicLevels=[
 {name:'Uyanan köprü',theme:0,ps:[P(0,480,246),P(246,480,218,'light'),P(464,480,188),P(702,441,358)],j:[[405,448],[805,409]],hint:'Fener’i köprüye yaklaştır, ışık yolu açar.'},
 {name:'Yelkenli taş',theme:1,ps:[P(0,470,230),P(240,470,100,'sail',{tx:405,ty:470}),P(490,470,165),P(706,430,354)],j:[[563,439],[817,399]],hint:'Poyraz’la yelkene doğru üfle, köprüyü yaklaştır.',wind:[{x:275,y:420,kind:'sail',p:1}]},
 {name:'Işıklı merdiven',theme:2,ps:[P(0,510,205),P(230,445,152,'light'),P(419,380,155),P(612,326,165,'light'),P(806,280,254)],j:[[332,413],[705,294]],hint:'İki gizli taş, iki ayrı fener ışığı.'},
 {name:'Çarka nefes',theme:3,ps:[P(0,492,285),P(340,435,210),P(610,390,200),P(865,353,195)],j:[[450,403],[716,359]],wheels:[{x:242,y:445}],hint:'Çark yalnız Poyraz’ın yönüne tepki verir.'},
 {name:'Kuzgo’nun anahtarı',theme:4,ps:[P(0,470,260),P(290,431,215),P(557,431,210),P(829,395,231)],j:[[440,399],[686,399]],bird:{x:417,y:355,tx:590,ty:350},hint:'Işık Kuzgo’yu yerinden kaldırır; Poyraz anahtarı düşürür.'},
 {name:'Çifte mühür',theme:0,ps:[P(0,490,230),P(290,430,210),P(540,385,220),P(817,454,243)],j:[[359,398],[924,423]],plates:[{x:440,y:430,role:0},{x:649,y:385,role:1}],hint:'Ayrı renk ve biçimdeki iki levhayı sırayla yak.'},
 {name:'Batık kayık',theme:1,ps:[P(0,477,218),P(230,477,122,'sail',{tx:365,ty:445}),P(497,445,185),P(735,390,150),P(918,390,142)],j:[[590,413],[805,358]],wind:[{x:280,y:423,kind:'sail',p:1}],hint:'Yelkenli taşı çapraz yukarı sür.'},
 {name:'Kemerin gölgesi',theme:2,ps:[P(0,515,205),P(243,444,145,'light'),P(425,371,190),P(665,444,154,'light'),P(870,409,190)],j:[[315,412],[735,412]],bird:{x:558,y:296,tx:712,ty:370},hint:'Kemer üstündeki Kuzgo kaçınca aşağıya bak.'},
 {name:'Dengesiz iskele',theme:3,ps:[P(0,505,230),P(294,452,120,'sail',{tx:367,ty:420}),P(538,390,165),P(775,377,285)],j:[[588,359],[909,345]],wind:[{x:326,y:406,kind:'sail',p:1}],wheels:[{x:635,y:330}],hint:'Önce yelkeni rüzgârla sür, çarkı en üstte döndür.'},
 {name:'Ay ışığı',theme:4,ps:[P(0,490,235),P(290,430,190),P(540,361,155,'light'),P(755,310,305)],j:[[360,398],[818,278]],plates:[{x:400,y:430,role:0}],bird:{x:620,y:285,tx:812,ty:240},hint:'Fener önce levhayı, sonra kuşun tüneğini aydınlatsın.'},
 {name:'Su kapıları',theme:0,ps:[P(0,500,220),P(274,445,195),P(506,403,155),P(725,350,170),P(925,350,135)],j:[[365,412],[777,317]],wheels:[{x:422,y:392},{x:820,y:300}],waterRise:1.3,hint:'İki çarkı döndürürsen su çekilir.'},
 {name:'İki rüzgâr',theme:1,ps:[P(0,484,208),P(215,484,115,'sail',{tx:347,ty:456}),P(445,456,166),P(620,456,115,'sail',{tx:738,ty:419}),P(865,400,195)],j:[[515,423],[931,368]],wind:[{x:252,y:427,kind:'sail',p:1},{x:665,y:405,kind:'sail',p:3}],hint:'İki yelkeni de kendi hizasında yakala.'},
 {name:'Mozaik koridor',theme:2,ps:[P(0,450,270),P(285,508,175,'light'),P(511,460,165),P(727,398,177),P(920,398,140)],j:[[365,476],[811,366]],plates:[{x:550,y:460,role:1}],bird:{x:600,y:386,tx:800,ty:326},hint:'Mozaik aşağıda; Kuzgo üstüne çıkınca ikiniz birlikte yaklaşın.'},
 {name:'Paslı çark',theme:3,ps:[P(0,520,210),P(252,457,163),P(460,389,170,'light'),P(690,328,150),P(890,270,170)],j:[[324,425],[958,238]],wheels:[{x:365,y:404},{x:795,y:276}],waterRise:1.5,hint:'Çarklara arka arkaya yaklaş; ışık her yükseklikte lazım.'},
 {name:'Saklanan anahtar',theme:4,ps:[P(0,510,222),P(278,450,170,'light'),P(500,399,150),P(710,470,180),P(936,391,124)],j:[[362,418],[986,359]],bird:{x:575,y:325,tx:791,ty:394},plates:[{x:835,y:470,role:1}],hint:'Kuzgo’nun ikinci tüneği aşağıda; Poyraz rüzgârı oraya çevir.'},
 {name:'Yukarı akan su',theme:0,ps:[P(0,511,212),P(238,450,150,'light'),P(402,385,142),P(558,325,140,'light'),P(730,267,146),P(918,267,142)],j:[[477,353],[797,235]],wheels:[{x:500,y:337}],waterRise:1.7,hint:'Yüksel, suyu boşaltan çarkı çalıştır.'},
 {name:'Köprü nöbeti',theme:1,ps:[P(0,487,260),P(265,487,175,'light'),P(480,431,150),P(650,431,120,'sail',{tx:776,ty:373}),P(875,373,185)],j:[[369,455],[927,342]],wind:[{x:686,y:382,kind:'sail',p:3}],plates:[{x:526,y:431,role:0},{x:941,y:373,role:1}],hint:'Işık köprüsü, iki levha, rüzgârla son iskele.'},
 {name:'Gizli oda',theme:2,ps:[P(0,455,225),P(249,500,140,'light'),P(425,439,150),P(605,374,155,'light'),P(811,309,249)],j:[[480,407],[865,277]],bird:{x:671,y:300,tx:869,ty:236},wheels:[{x:538,y:391}],hint:'Karanlık inişten çık, çark ve iki tüneği birlikte çöz.'},
 {name:'Son yükseliş',theme:3,ps:[P(0,520,210),P(241,458,155),P(429,396,108,'sail',{tx:480,ty:382}),P(628,352,140,'light'),P(813,293,247)],j:[[311,426],[900,261]],wind:[{x:469,y:445,kind:'sail',p:2}],wheels:[{x:718,y:304}],waterRise:1.9,hint:'Yukarıdaki yelkeni önden üfle, aydınlanan son kemere tırman.'},
 {name:'Gün ışığı',theme:4,ps:[P(0,510,225),P(258,449,145,'light'),P(434,390,166),P(630,329,118,'sail',{tx:687,ty:315}),P(847,274,213)],j:[[502,358],[911,242]],wind:[{x:667,y:335,kind:'sail',p:3}],plates:[{x:343,y:449,role:0},{x:931,y:274,role:1}],wheels:[{x:555,y:343}],bird:{x:540,y:316,tx:895,ty:202},waterRise:1.6,hint:'Işığı, çarkı, rüzgârı ve Kuzgo’yu son çıkışa taşı.'}
];
// A second navigable wing of every room, not a scaled-up picture. Each silhouette
// has its own staircase, ledges and descent. Initial puzzle positions are preserved.
const profiles=[
 [-84,-78,-72,-65,-50],[-72,35,-83,-75,-58],[-78,55,-83,-77,-44],
 [35,-80,-83,62,-75],[-80,-72,60,-83,-60],[50,-78,45,-80,-63],
 [-72,-80,60,-83,55],[-45,-84,60,-70,-75],[36,-83,-65,80,-57],
 [-80,60,-77,-82,70],[25,-80,-77,45,-66],[-68,-80,55,-76,48],
 [-74,65,-85,-70,42],[45,-81,-83,68,-55],[-82,45,-75,58,-78],
 [-54,-63,65,-82,-73],[-80,-81,52,-65,50],[-65,60,-82,-75,50],
 [-55,40,-77,55,-82],[-82,55,-80,-75,65]
];
const clampY=y=>Math.min(704,Math.max(177,y));
const wideLevels=classicLevels.map((l,i)=>{
 const dy=170,shift=o=>({...o,y:o.y+dy,...(o.ty==null?{}:{ty:o.ty+dy})});
 let ps=l.ps.map(shift),j=l.j.map(([x,y])=>[x,y+dy]),plates=(l.plates||[]).map(shift),wheels=(l.wheels||[]).map(shift),wind=(l.wind||[]).map(shift);
 let y=ps[ps.length-1].y;const x=[1114,1302,1489,1679,1874],w=[140,136,138,151,206];
 for(let k=0;k<5;k++){
  y=clampY(y+profiles[i][k]);let type='stone',extra={};
  if((i+k)%4===2&&k===2)type='light';
  if(i%5===1&&k===1){type='sail';extra={tx:x[k]+38,ty:y-12};wind.push({x:x[k]+42,y:y-45,kind:'sail',p:ps.length})}
  ps.push(P(x[k],y,w[k],type,extra));
 }
 // The second seal marks the new wing's destination, not the old exit.
 const pen=ps[ps.length-2];j[1]=[pen.x+pen.w*.59,pen.y-32];
 if(i>=5&&i%3===2){let q=ps[ps.length-3];plates.push({x:q.x+q.w*.65,y:q.y,role:i%2})}
 if(i>=8&&i%4===1){let q=ps[ps.length-2];wheels.push({x:q.x+q.w*.38,y:q.y-49})}
 return {...l,ps,j,plates,wheels,wind,bird:l.bird?shift(l.bird):undefined,
  ...(i===12?{spikes:[{x:445,y:705,w:62}]}:{})};
});
// Every new chamber has a true partner-operated counterweight, not just two
// characters following one another. Roles alternate, and some chambers add a
// lower optional ledge with a brass fragment: shortcut/risk is visible in-world.
const levels=wideLevels.map((l,i)=>{
 const ps=l.ps.map(p=>({...p})),origCount=classicLevels[i].ps.length;
 // Vary the gaps and island widths while retaining the authored puzzle geometry.
 const shift=(i%4)*6;
 for(let k=0;k<4;k++){const a=ps[origCount+k];if(a.type==='stone'){a.x+=(k%2?shift:-shift);a.w-=shift*.5;}}
 const relays=[];
 const candidates=[origCount+2,origCount+1,origCount+3];
 const id=i===0?2:candidates.find(n=>ps[n].type==='stone'&&ps[n-1].type==='stone')??candidates.find(n=>ps[n].type==='stone');
 const src=ps[id-1],bridge=ps[id];
 bridge.type='relay';
 relays.push({source:id-1,platform:id,role:i%2,x:Math.round(src.x+src.w*.50),y:src.y});
 let optional=[],bonus=null;
 // Lower fork within the jump height from both landings; can turn back at any time.
 for(const n of [...Array(3)].map((_,k)=>k+origCount+1).concat([...Array(origCount-1)].map((_,k)=>k+1))){
  let a=ps[n-1],b=ps[n];if(a.type!=='stone'||b.type!=='stone'||Math.abs(a.y-b.y)>67)continue;
  const x=Math.round(a.x+a.w-12),w=Math.round(b.x-x+28),y=Math.max(a.y,b.y)+25;
  if(w<42||w>120||y>727||i===0)continue;
  optional.push({...P(x,y,w,'stone'),optional:true});bonus={x:x+w*.5,y:y-23};break;
 }
 if(i===0)bonus={x:674,y:666};return {...l,ps,relays,optional,bonus};
});
const close=(x,y,X,Y,dx=35,dy=42)=>Math.abs(x-X)<dx&&Math.abs(y-Y)<dy,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function make(i,legacy=false,wideOnly=false){if(!Number.isInteger(i)||i<0||i>=levels.length)throw new RangeError('room');let l=(legacy?classicLevels:wideOnly?wideLevels:levels)[i], ps=l.ps.map((p,id)=>({...p,id,live:p.type!=='light'&&p.type!=='relay',charge:0,fromX:p.x,fromY:p.y,moved:false})),start=ps[0].y;
for(const p of l.optional||[])ps.push({...p,id:ps.length,live:true,fromX:p.x,fromY:p.y});
if(i===0)ps.push({...P(650,legacy?519:689,49,'stone'),id:ps.length,live:true,optional:true,fromX:650,fromY:legacy?519:689});
return {room:i,name:l.name,theme:l.theme,phase:'playing',legacy,wideOnly,width:legacy?1060:W,height:legacy?570:H,t:0,falls:0,water:legacy?555:775,waterRise:l.waterRise||0,platforms:ps,
players:[0,1].map(role=>({role,x:role===0?62:116,y:start,vx:0,vy:0,face:1,ground:true,on:0,safe:{x:role===0?62:116,y:start},coyote:.1,jbuffer:0,lastJ:false,squash:0,windWait:0,respawnLock:false})),
jewels:l.j.map((j,role)=>({role,x:j[0],y:j[1],got:false})),
relays:(l.relays||[]).map(r=>({...r,held:false,latched:false,charge:0})),bonus:l.bonus?{...l.bonus,got:false}:null,doors:legacy||wideOnly?null:[{x:1935,y:l.ps[l.ps.length-1].y},{x:2028,y:l.ps[l.ps.length-1].y}],
plates:(l.plates||[]).map(p=>({...p,on:false})),wheels:(l.wheels||[]).map(p=>({...p,angle:0,on:false,charge:0})),wind:l.wind||[],spikes:legacy?(i===12?[{x:445,y:535,w:62}]:[]):l.spikes||[],bird:l.bird?{...l.bird,face:1,key:true,flight:false,stage:0,stun:0,ready:false}:null,keyDrop:null,gate:{x:legacy?1008:W-52,y:l.ps[l.ps.length-1].y},ready:false,open:false,rare:false,windRings:[],events:[]}}
// Grid coordinates are column then elevation. Order describes the main traversal.
const worlds=['Kadim Sarnıç','Rüzgârlı İskele','Kristal Mağarası','Saatli Su Değirmeni','Gece Harabeleri'];
const plans=[
 ['İlk kemer','00 11 22 33 24 15 06','L',1],
 ['İki yaka','00 10 21 32 43 34 25 16','',2],
 ['Karga yuvası','00 11 22 32 43 54 45 36 26','B',1],
 ['Kilit taşı','00 10 21 32 23 14 05 16 26','XL',2],
 ['Yelken aç','00 11 21 32 43 54 45 36 26 16','S',1],
 ['Ters akıntı','00 10 21 32 43 53 64 55 46 36','D',2],
 ['Çifte makara','00 11 22 33 44 35 26 16 06','SW',1],
 ['Fırtına gözü','00 10 21 32 43 34 25 15 06','SBD',2],
 ['Prizma','00 11 22 33 43 54 45 36 26','M',1],
 ['Donmuş göl','00 10 21 32 43 54 64 55 46 36 26','MI',2],
 ['Sönen lamba','00 11 22 33 24 15 06 16 26 36','MRB',1],
 ['Gölge kuyusu','00 10 21 32 43 54 45 36 26 16 06','XMIW',2],
 ['Taşın ağırlığı','00 10 21 32 43 54 45 36 26','XH',2],
 ['Sarkaç','00 11 22 33 44 54 65 56 46 36','TW',1],
 ['Su saati','00 10 21 32 43 34 25 16 06','XHTB',2],
 ['Gece vardiyası','00 11 22 33 43 54 65 56 46 36 26','TSW',1],
 ['Ay geçidi','00 11 22 33 44 35 26 16 06','PB',1],
 ['Kaybolan iz','00 10 21 32 43 54 65 56 46 36 26 16','PMRI',2],
 ['Tutulma','00 11 22 32 43 54 65 56 46 36 26','PTBW',1],
 ['Yuvaya dönüş','00 10 21 32 43 54 65 56 46 36 26 16 06','XHMTBW',2]
];
const chambers=plans.map(([name,path,flags,source],i)=>({name,path,flags,source,world:worlds[i>>2],
 hint:[flags.includes('X')?'Sandığı turkuaz yuvaya it.':'',flags.includes('M')?'Poyraz aynayı üflesin, Fener ışık tutsun.':'',flags.includes('S')?'Yelkeni üfleyerek taşı.':'',flags.includes('W')?'Çarkı iki kez üfle.':'',flags.includes('B')?'Kuzgo’ya ışık tut, sonra üfle.':''].filter(Boolean).join(' ')||'Halkada Fener, baklavada Poyraz beklesin.'}));
function chamber(i){
 const s=make(i),l=chambers[i],has=k=>l.flags.includes(k);
 const ps=l.path.split(' ').map(([x,y],id)=>{
  const cx=118+x*162,w=id===0?230:138;
  return {...P(cx-w/2,694-88*y,w),id,cx,live:true,charge:0}
 });
 const n=ps.length-1,src=l.source,mid=src+2,end=ps[n];
 const at=(j,h=0)=>({x:ps[j].cx,y:ps[j].y-h});
 const relay=(j,role)=>{Object.assign(ps[j+1],{live:false,type:'relay'});return {...at(j),source:j,platform:j+1,held:false,latched:false,charge:0,role}};
 Object.assign(s,{v9:true,name:l.name,theme:i>>2,width:Math.max(...ps.map(p=>p.cx))+118,height:790,
  platforms:ps,water:764,waterRise:0,wind:[],spikes:[],plates:[],wheels:[],bird:null,bonus:null,
  relays:[relay(src,i%2)],slide:0,lit:!has('M'),errors:{},route:n,
  doors:[-43,43].map(dx=>({x:end.cx+dx,y:end.y})),gate:at(n),
  jewels:[{...at(i%2?mid:n-1,32),role:0,got:false},{...at(i%2?n-1:mid,32),role:1,got:false}]});
 for(const p of s.players){p.y=p.safe.y=694;p.scale=1.12}
 if(has('L'))ps[1].type='light';
 if(has('X'))s.box={x:162,y:694,goal:210,set:false};
 if(has('H')){const p=ps[1];p.lift=true;p.top=p.y;p.y+=130;p.live=false}
 if(has('S')){let p=ps[mid];Object.assign(p,{type:'sail',tx:p.x,ty:p.y,moved:false});p.y+=48;p.x-=48;s.wind=[{p:mid}]}
 if(has('D')){ps[mid+1].draft=true;ps[mid+2].y-=47}
 if(has('I'))ps[n-2].ice=true;
 if(has('D'))ps[mid+1].current=i%2?1:-1;
 if(has('R'))ps[1].spray=true;
 if(has('M')){ps[mid].mirror=true;s.receiver=at(mid+1,48);s.mirror=mid}
 if(has('T'))ps[n-2].clock=true;
 if(has('R'))ps[1].shade=true;
 if(has('P')){ps[mid].portal=true;ps[n-2].portal=true;s.portal=[mid,n-2]}
 if(has('B')){const a=at(has("T")&&!has("P")?n-1:n-2,76);s.bird={...at(n-3,72),tx:a.x,ty:a.y,face:-1,key:true,stage:0,stun:0}}
 if(has('W'))s.wheels.push({...at(n-1,60),charge:0,on:false,angle:0});
 if(i>=10&&n-3>mid&&!has('P')&&!ps[n-3].clock)s.relays.push(relay(n-4,1-i%2));
 ps[src+1].shutter=true;
 // Side galleries: one player doubles back for a seal while the other can ascend.
 if([2,5,6,8,9,11,12,13,15,17,19].includes(i)){
  const j=src+1,role=i%2,anchor=ps[j],cx=anchor.cx-157,y=anchor.y-56;
  const id=ps.length;
  ps.push({...P(cx-49,y,98),cx,id,live:true,gallery:true});
  s.fork={j,id,role};
  s.jewels[role]={x:cx,y:y-29,role,got:false}
 }
 // Optional high alcove over the turn, reached by jumping out and back.
 const far=s.portal?ps[n-2]:ps.reduce((a,b)=>a.cx>b.cx?a:b);
 if(i!==1&&i!==5&&i!==12&&i!==16){
  const cx=far.cx+133,y=(far.ty??far.y)-82;
  ps.push({...P(cx-37,y,74),id:ps.length,cx,optional:true,live:true});
  s.width+=154;s.bonus={x:cx,y:y-25,got:false}
 }
 return s
}
function mechanisms(s,dt){
 const [f,p]=s.players;
 if(s.mirror!==undefined){
  const a=s.platforms[s.mirror];
  s.beam=s.rotated&&!f.dark&&cone(f,a.cx,a.y-24,210,85);
 }
 s.slide=clamp(s.slide+(s.relays[0].held||s.relays[0].latched?1:-1)*dt*7,0,1);
 if(s.box){
  const b=s.box;
  if(!b.set)for(const a of s.players)if(a.on===0&&a.x>b.x-36&&a.x<=b.x&&a.vx>0){
   b.x=Math.min(b.goal,b.x+a.vx*dt*.73);a.x=Math.min(a.x,b.x-34);
   if(b.x===b.goal){b.set=true;evt(s,'levha');break}
  }
  const pl=s.platforms[1];
  if(pl.lift&&b.set){
   const before=pl.y;pl.y=Math.max(pl.top,pl.y-110*dt);pl.live=true;
   for(const rider of s.players)if(rider.on===pl.id)rider.y+=pl.y-before
  }
 }
 for(const a of s.platforms)if(a.clock)a.live=Math.sin(s.t*Math.PI/2)>-.4||s.players.some(p=>p.on===a.id);
 for(const w of s.wheels)if(w.on)w.angle+=dt*3;
 if(!s.lit){
  if(s.beam){s.lit=true;evt(s,'isik')}
 }
 if(s.portal)for(const a of s.players){
  const [from,to]=s.portal;
  if(a.on===from&&Math.abs(a.x-s.platforms[from].cx)<25&&s.lit){
   const dest=s.platforms[to];a.x=dest.cx;a.on=to;a.y=dest.y;evt(s,'tasi')
  }
 }
}
function evt(s,x){s.events.push(x)}
function cone(p,x,y,limit=218,height=100){return ((x-p.x)*p.face>=-18)&&((x-p.x)*p.face<limit)&&Math.abs(y-(p.y-37))<height}
function checkpoint(p,plat){if(!plat.clock&&(!plat.lift||plat.y===plat.top)&&plat.type!=='sail'&&plat.type!=='relay'&&plat.live){p.safe={x:clamp(p.x,plat.x+18,plat.x+plat.w-18),y:plat.y}}}
function resetPlayer(s,p,reason='suya'){p.x=p.safe.x;p.y=p.safe.y;p.vx=0;p.vy=0;p.ground=true;p.on=s.platforms.find(a=>Math.abs(a.y-p.y)<1&&p.x>a.x&&p.x<a.x+a.w)?.id??0;p.squash=.12;p.jbuffer=0;p.respawnLock=true; s.falls++;if(s.v9)s.errors[reason]=(s.errors[reason]||0)+1;evt(s,reason);if(s.falls===4)evt(s,'kaybet')}
function wind(s,p){evt(s,'ufle');
if(s.v9&&s.mirror!==undefined){const a=s.platforms[s.mirror];if(cone(p,a.cx,a.y-24,225,105))s.rotated=true}
p.windWait=.36;s.windRings.push({x:p.x,y:p.y-34,face:p.face,t:0});const partner=s.players[0];if(!partner.ground&&cone(p,partner.x,partner.y-29,142,80)&&partner.vy> -90){partner.vy=-310;partner.squash=-.12;evt(s,'tasi')}
for(const a of s.wind){const pl=s.platforms[a.p];if(!pl.moved&&cone(p,pl.x+pl.w/2,pl.y-45,240,118)){pl.moved=true;evt(s,'yelken')}}
for(const w of s.wheels)if(!w.on&&cone(p,w.x,w.y,202,93)){w.charge=Math.min(1,w.charge+.5);w.angle+=1.4;evt(s,'cark');if(w.charge>=1){w.on=true;s.water=Math.min(s.height-15,s.water+36)}}
let b=s.bird;if(b&&b.stage===1&&cone(p,b.x,b.y,220,126)){b.stage=2;b.flight=true;b.key=false;s.keyDrop={x:b.tx,y:b.ty+32,vy:0,got:false};evt(s,'kanat');evt(s,'tasi')}
}
function tick(s,input=[{},{}],dt=STEP){if(s.phase!=='playing')return s;dt=clamp(Number(dt)||STEP,STEP/4,STEP*2);s.t+=dt;s.events=[];s.water=Math.max(s.legacy?480:650,...s.players.map(p=>p.safe.y+17),s.water-s.waterRise*dt);
if(s.v9)mechanisms(s,dt);
for(const r of s.relays||[]){const a=s.platforms[r.platform],holder=s.players[r.role];
 r.held=(!s.box||s.box.set)&&holder.ground&&holder.on===r.source&&Math.abs(holder.x-r.x)<26;
 const was=a.live;r.charge=r.latched||r.held?Math.min(.16,r.charge+dt):Math.max(0,r.charge-dt*2);
 a.live=r.latched||(r.held&&r.charge>=.16);if(a.live&&!was)evt(s,'relayOn');
}
for(const a of s.platforms){if(a.type==='sail'&&a.moved){let px=a.x,py=a.y;a.x+=clamp((a.tx-a.x)*dt*3,-220*dt,220*dt);a.y+=clamp((a.ty-a.y)*dt*3,-165*dt,165*dt);if(Math.abs(a.tx-a.x)<.3)a.x=a.tx;if(Math.abs(a.ty-a.y)<.3)a.y=a.ty;for(const p of s.players)if(p.ground&&p.on===a.id){p.x+=a.x-px;p.y+=a.y-py}}}
for(const [role,p] of s.players.entries()){let a=input[role]||{},dir=(a.right?1:0)-(a.left?1:0);if(p.respawnLock){if(!dir||a.jump)p.respawnLock=false;else dir=0}if(dir)p.face=dir;
const under=s.platforms[p.on];
if(s.v9)p.dark=under?.spray&&role===0?1.3:Math.max(0,(p.dark||0)-dt);
const accel=under?.ice?880:1900;
let speed=role?245:225;p.vx+=clamp((dir*speed-p.vx),-accel*dt,accel*dt);p.x=clamp(p.x+(p.vx+(dir?under?.current||0:0)*30)*dt,15,s.width-15);p.squash*=Math.pow(.004,dt);p.windWait=Math.max(0,p.windWait-dt);
if(a.jump&&!p.lastJ)p.jbuffer=.145;p.lastJ=!!a.jump;if(p.ground)p.coyote=.11;else p.coyote-=dt;
if(p.jbuffer>0&&p.coyote>0){p.vy=under?.draft?(role?-620:-575):role?-530:-495;p.ground=false;p.on=null;p.coyote=0;p.jbuffer=0;p.squash=-.14;evt(s,'zipla')}else p.jbuffer=Math.max(0,p.jbuffer-dt);
let prev=p.y;p.vy+=G*dt;p.y+=p.vy*dt;let landed=null;if(p.vy>=0){for(const pl of s.platforms){if(pl.live&&p.x>pl.x-8&&p.x<pl.x+pl.w+8&&prev<=pl.y+.6&&p.y>=pl.y&&(!landed||pl.y<landed.y))landed=pl}}
if(landed){if(!p.ground){p.squash=.18;if(p.vy>120)evt(s,'in')}p.y=landed.y;p.vy=0;p.ground=true;p.on=landed.id;checkpoint(p,landed)}else{p.ground=false;p.on=null}
if(s.spikes.some(z=>p.x>z.x-8&&p.x<z.x+z.w+8&&p.y>=z.y-11&&p.y<=z.y+22&&!p.ground)){resetPlayer(s,p,'diken');continue}
if(s.v9&&s.slide<.95){
 const gate=s.platforms[s.relays[0].platform];
 if(Math.abs(p.x-gate.cx)<17&&p.y>gate.y-98&&p.y<gate.y+4){
  p.x=gate.cx+(p.x<gate.cx?-17:17);p.vx=0
 }
}
if(p.y>s.water-4&&p.y>p.safe.y+12||p.y>s.height+25){resetPlayer(s,p);continue}
if(role===1&&a.wind&&p.windWait<=0)wind(s,p);
}
for(const r of s.relays||[]){const other=s.players[1-r.role],a=s.platforms[r.platform];if(!r.latched&&r.held&&a.live&&other.ground&&other.on===r.platform){
 r.latched=true;checkpoint(other,{...a,type:'stone'});evt(s,'relayLatch');
}}
if(s.bonus&&!s.bonus.got&&s.players.some(p=>close(p.x,p.y-22,s.bonus.x,s.bonus.y,24,28))){s.bonus.got=true;evt(s,'bonus')}
const f=s.players[0];for(const pl of s.platforms)if(pl.type==='light'&&!pl.live){const target=pl.x+Math.min(pl.w/2,36);if(!f.dark&&cone(f,target,pl.y-10,190,125)){pl.charge=Math.min(.28,pl.charge+dt);if(pl.charge>=.28){pl.live=true;evt(s,'isik')}}else pl.charge=Math.max(0,pl.charge-dt*1.5)}
for(const j of s.jewels)if(!j.got&&close(s.players[j.role].x,s.players[j.role].y-31,j.x,j.y,30,48)){j.got=true;evt(s,'muhur')}
for(const a of s.plates)if(!a.on&&close(s.players[a.role].x,s.players[a.role].y,a.x,a.y,24,8)){a.on=true;evt(s,'levha')}
let b=s.bird;if(b){if(!f.dark&&b.stage===0&&cone(f,b.x,b.y,205,123)){b.stun+=dt;if(b.stun>.25){b.stage=1;b.flight=true;evt(s,'kanat');evt(s,'gakMerak')}}else if(b.stage===0)b.stun=0;if(b.stage>0){const goal=b.stage===1?b.tx:b.tx+75,gy=b.stage===1?b.ty:b.ty-55;b.x+=clamp((goal-b.x)*dt*3.4,-190*dt,190*dt);b.y+=clamp((gy-b.y)*dt*3.4,-165*dt,165*dt);b.face=b.x<goal?1:-1}}
if(s.keyDrop&&!s.keyDrop.got){const k=s.keyDrop;let old=k.y;k.vy+=G*dt;k.y+=k.vy*dt;for(const p of s.platforms)if(p.live&&k.x>=p.x&&k.x<=p.x+p.w&&old<=p.y-18&&k.y>=p.y-18){k.y=p.y-18;k.vy=0;break}if(k.y>s.height){let p=s.platforms.find(x=>x.live&&x.x+x.w>=k.x)||s.platforms[s.platforms.length-1];k.x=p.x+p.w/2;k.y=p.y-18;k.vy=0}for(const p of s.players)if(close(p.x,p.y-25,k.x,k.y,29,38)){k.got=true;evt(s,'muhur')}}
s.windRings=s.windRings.filter(z=>(z.t+=dt)<.36);
s.ready=(!s.v9||s.lit)&&(s.relays||[]).every(r=>r.latched)&&s.jewels.every(j=>j.got)&&s.plates.every(a=>a.on)&&s.wheels.every(w=>w.on)&&s.platforms.filter(p=>p.type==='light').every(p=>p.live)&&s.platforms.filter(p=>p.type==='sail').every(p=>p.moved)&&(!b||s.keyDrop?.got);
if(s.ready&&!s.open){s.open=true;evt(s,'kapi')}
if(s.open&&s.players.every(p=>{const d=s.doors?.[p.role]||s.gate;return close(p.x,p.y,d.x,d.y,s.doors?33:55,28)})){s.phase='won';if(s.bird&&s.falls===0&&s.keyDrop?.got){s.rare=true;evt(s,'gakSevin')}evt(s,'kazan')}
return s}
function score(s){const time=Math.round(s.t*100)/100;return {time,stars:s.phase==='won'?(s.falls===0?3:s.falls<4?2:1):0,points:s.phase==='won'?Math.max(100,1800-Math.round(s.t*4)-s.falls*90+(s.bonus?.got?80:0)):0,falls:s.falls}}
function compareTarget(result,target,room,mode){if(!target||target.room!==room||target.mode!==mode)return null;if(result.stars!==target.stars)return result.stars>target.stars;if(Number.isFinite(target.points)&&result.points!==target.points)return result.points>target.points;return result.time<target.time}
return {W,H,STEP,chambers,chamber,levels,wideLevels,classicLevels,make,tick,score,cone,compareTarget}
});
