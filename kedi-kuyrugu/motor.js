(function(root,factory){const D=typeof module==='object'?require('./dunya.js'):root.KediDunya;const v=factory(D);if(typeof module==='object')module.exports=v;else root.KediMotor=v})(globalThis,function(D){
'use strict';
const TAU=Math.PI*2, norm=a=>(a+Math.PI*3)%TAU-Math.PI, SPEED=126,GAP=32;
const names=['Karamel','Duman','Misket','Kül','Fındık','Limon','Pati','Tarçın','Bulut','Zeytin','Çakıl','Köpük','Boncuk','Sütlaç','Lokum','Kestane','Çorap','Gofret','Çıtır','Gece','Kumru','Çınar','Badem','Mercan'];
function dateKey(d=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
function hash(s){let h=2166136261;for(const k of String(s))h=Math.imul(h^k.charCodeAt(0),16777619);return h>>>0}
function dailyCat(day){let t=Date.parse(day+'T00:00:00+03:00');return Number.isFinite(t)?((Math.floor(t/86400000)%24)+24)%24:hash(day)%24}
const point=(x,y)=>({x,y});
function ground(seed,day){const r=D.rng(seed),cats=[];const starts=[[382,838],[390,770],[391,707],[395,642],[390,595],[353,600],[430,608],[391,540],[391,478],[391,410]];
for(let i=0;i<44;i++){let p;if(i<starts.length)p=point(...starts[i]);else for(let j=0;j<600;j++){let x=26+r()*(D.W-52),y=26+r()*(D.H-52);const q=point(x,y);if(D.walk(x,y,23)&&D.ds(q,D.COURT)>102&&D.ds(q,D.DOG)>72&&cats.every(k=>D.ds(q,k)>48)){p=q;break}}if(!p)break;
cats.push({...p,id:i,kind:i%5,a:r()*TAU,follow:false,saved:false,special:i===14?dailyCat(day):null})}return cats}
function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if(((a.y>p.y)!=(b.y>p.y))&&(p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x))yes=!yes}return yes}
function area(poly){let a=0;for(let i=0;i<poly.length;i++){let j=(i+1)%poly.length;a+=poly[i].x*poly[j].y-poly[j].x*poly[i].y}return Math.abs(a)*.5}
function create({seed=1,day='2026-12-26'}={}){return {seed:seed>>>0,day,t:0,player:{x:391,y:894,a:-Math.PI/2},target:-Math.PI/2,trace:[{x:391,y:894,a:-Math.PI/2,d:0}],distance:0,tail:[],cats:ground(seed,day),savedCats:0,score:0,longest:0,trips:0,specials:[],dogAwake:false,bird:'waiting',birdAt:24+(seed%9),dropAt:0,notice:'',noticeAt:0,events:[],birdWarn:-1,birdFlight:null,fishReturn:null,depositFlight:null,scatter:[],ringArc:0,ringLast:null,ringStart:null,nextStep:.25,lastCross:-10,lastDeposit:-9,lastGather:-9,outside:false,done:false,paused:false,walked:0}}
function emit(s,type,value=0){s.events.push({type,value,t:s.t})}
function msg(s,text){s.notice=text;s.noticeAt=s.t+2}
function gather(s,k){if(k.follow||k.saved||s.bird==='stolen')return false;k.follow=true;s.tail.push({id:k.id,kind:k.kind,x:k.x,y:k.y,a:s.player.a,joinedAt:s.t});s.longest=Math.max(s.longest,s.tail.length);s.lastGather=s.t;emit(s,'miyav',s.tail.length);return true}
function pathAt(s,d){let tr=s.trace;if(d<=tr[0].d)return tr[0];let lo=0,hi=tr.length-1;while(lo+1<hi){let m=(lo+hi)>>1;if(tr[m].d<d)lo=m;else hi=m;}const a=tr[lo],b=tr[hi],f=(d-a.d)/(b.d-a.d||1);return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,a:Math.atan2(b.y-a.y,b.x-a.x)}}
function release(s,from){const dropped=s.tail.splice(from);for(const k of dropped){const c=s.cats.find(q=>q.id===k.id);c.follow=false;c.x=k.x;c.y=k.y;c.a=k.a;if(!D.walk(c.x,c.y,17)){let a=s.player.a;c.x=s.player.x-Math.cos(a)*25;c.y=s.player.y-Math.sin(a)*25;}c.cooldown=s.t+1.5;s.scatter.push({x:c.x,y:c.y,kind:c.kind,id:c.id,start:s.t,a:c.a})}return dropped.length}
function deposit(s){const n=s.tail.length;if(!n)return false;s.depositFlight={start:s.t,from:{...s.player},cats:s.tail.map(k=>({...k})),savedBefore:s.savedCats};s.score+=n*n;s.savedCats+=n;s.trips++;for(const k of s.tail){const q=s.cats.find(z=>z.id===k.id);q.follow=false;q.saved=true;if(q.special!==null&&!s.specials.includes(q.special))s.specials.push(q.special)}s.tail=[];s.lastDeposit=s.t;emit(s,'tepsi',n);msg(s,'+'+(n*n)+' · '+n+' kedi avluda!');return true}
function returnFish(s,forced=false){s.bird='returned';s.dropAt=0;s.fishReturn={start:s.t,to:{...s.player},forced};s.ringLast=null;s.ringStart=null;s.ringArc=0;emit(s,forced?'gakKisa':'gakSevin');emit(s,'balik');msg(s,forced?'Kuyruk kısaldı, balığı al!':'Balığı aldın! Gak!')}
function ringGuide(s){if(s.bird!=='stolen'||!s.birdFlight||s.tail.length<8)return;const p=s.player,d=D.ds(p,D.ROOF),r=Math.min(68,Math.max(43,s.tail.length*5.35)),a=Math.atan2(p.y-D.ROOF.y,p.x-D.ROOF.x);if(d<40||d>r+17){s.ringLast=null;s.ringStart=null;s.ringArc=0;return}if(s.ringLast===null)s.ringStart=a;if(s.ringLast!==null){const delta=norm(a-s.ringLast);if(Math.abs(delta)<.17)s.ringArc+=delta;else{s.ringArc=0;s.ringStart=a}if(Math.abs(s.ringArc)>=P300){returnFish(s);emit(s,'halka');return}}s.ringLast=a;}
const P300=Math.PI*5/3;
function loop(s){if(s.t-s.lastCross<1.3||s.tail.length<4)return;let idx=-1;for(let i=3;i<s.tail.length;i++){if(s.t-s.tail[i].joinedAt>.85&&s.distance>(i+1)*GAP&&D.ds(s.player,s.tail[i])<19){idx=i;break}}if(idx<0)return;let path=s.trace.filter(z=>z.d>=s.distance-(idx+1)*GAP-20).map(z=>({x:z.x,y:z.y}));if(path.length<8||area(path)<1200){let n=release(s,idx);s.lastCross=s.t;emit(s,'hirlama',n);msg(s,'Kuyruk dolaştı!');return}
let captured=s.cats.filter(k=>!k.follow&&!k.saved&&inside(k,path));const bird=s.bird==='stolen'&&inside(D.ROOF,path);
if(bird)returnFish(s);
if(s.bird!=='stolen'&&(captured.length||bird)){for(const k of captured)gather(s,k);emit(s,'halka',captured.length);if(!bird)msg(s,'Halka! '+captured.length+' kedi');s.lastCross=s.t;return}
const n=release(s,idx);s.lastCross=s.t;emit(s,'hirlama',n);msg(s,'Kuyruk dolaştı!')}
function steer(s,x,y){if(Math.hypot(x,y)>0.001)s.target=Math.atan2(y,x)}
function step(s,dt=1/60){if(s.paused||s.done)return s;dt=Math.max(0,Math.min(.05,dt));s.t+=dt;if(s.t>=90-1e-8){s.t=90;if(D.ds(s.player,D.COURT)<D.COURT.r)deposit(s);s.done=true;emit(s,s.score>0?'kazan':'kaybet');return s}
if(s.notice&&s.t>s.noticeAt)s.notice='';s.scatter=s.scatter.filter(o=>s.t-o.start<.55);
const p=s.player,turn=Math.min(Math.abs(norm(s.target-p.a)),dt*13);p.a=norm(p.a+Math.sign(norm(s.target-p.a))*turn);const speed=SPEED*(s.bird==='stolen'&&D.ds(p,D.ROOF)<115?.63:1);let x=p.x+Math.cos(p.a)*speed*dt,y=p.y+Math.sin(p.a)*speed*dt;
if(!D.walk(x,y)){
 // On a corner keep the player's intended bearing, not an automatic
 // perpendicular U-turn. Slide along the component that remains open;
 // a direct wall hit waits for another steering gesture.
 let dx=x-p.x,dy=y-p.y;
 const canX=Math.abs(dx)>.13&&D.walk(p.x+dx,p.y),canY=Math.abs(dy)>.13&&D.walk(p.x,p.y+dy);
 if(canX&&(!canY||Math.abs(dx)>=Math.abs(dy)))y=p.y;
 else if(canY)x=p.x;
 else{x=p.x;y=p.y}
}
const v=Math.hypot(x-p.x,y-p.y);p.x=x;p.y=y;s.distance+=v;s.walked+=v;const end=s.trace[s.trace.length-1];if(s.distance-end.d>=4)s.trace.push({x,y,a:p.a,d:s.distance});
const cutoff=s.distance-GAP*48-120;while(s.trace.length>2&&s.trace[1].d<cutoff)s.trace.shift();
for(let i=0;i<s.tail.length;i++){let k=s.tail[i],target=pathAt(s,s.distance-(i+1)*GAP),a=target.a;k.a=a;let f=Math.min(1,dt*(k.kind===3?10:18));k.x+=(target.x-k.x)*f;k.y+=(target.y-k.y)*f}
if(s.bird==='waiting'&&s.t>=s.birdAt&&s.tail.length>=8&&s.birdWarn<0){s.birdWarn=s.t;emit(s,'kanat');msg(s,'Gak! Balık geliyor!')}
if(s.bird==='waiting'&&s.birdWarn>=0&&s.t-s.birdWarn>=.72){if(s.tail.length<4){s.birdWarn=-1;}else{s.bird='stolen';s.ringLast=null;s.ringStart=null;s.ringArc=0;s.birdFlight={start:s.t,from:{...p}};s.dropAt=s.t+13;emit(s,'gakKiz');msg(s,'Balığı kaptım! Çatıyı sar.')}}
if(s.bird==='stolen'&&s.t>=s.dropAt&&s.tail.length>8){release(s,s.tail.length-1);s.dropAt=s.t+4}
for(const k of s.cats){if(!k.saved&&!k.follow&&(k.cooldown||0)<=s.t&&D.ds(p,k)<23)gather(s,k)}
loop(s);ringGuide(s);
if(!s.dogAwake&&D.ds(p,D.DOG)<D.DOG.r){s.dogAwake=true;const n=release(s,Math.ceil(s.tail.length/2));emit(s,'hav',n);if(n)msg(s,'Köpek uyandı! '+n+' kedi kaçtı.')}
const courtDistance=D.ds(p,D.COURT);if(courtDistance>D.COURT.r+14)s.outside=true;if(courtDistance<D.COURT.r&&s.outside){if(s.t-s.lastDeposit>1.2&&s.tail.length)deposit(s);s.outside=false;}
// The smallest feasible loop needs eight cats. A dog/scatter or banking
// while stolen cannot permanently lock gathering. Kuzgo gives back the fish
// only after an actual loss of the required tail; the lost cats/time remain.
if(s.bird==='stolen'&&s.birdFlight&&s.tail.length<8&&s.t-s.birdFlight.start>.8){returnFish(s,true);}
if(v>.3&&s.t>=s.nextStep){s.nextStep=s.t+.29;emit(s,'adim')}
return s}
return {create,step,steer,gather,release,deposit,inside,area,ground,dateKey,dailyCat,hash,names,GAP,SPEED}
});
