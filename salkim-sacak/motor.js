(function(root,factory){const v=factory();if(typeof module==='object')module.exports=v;else root.SalkimMotor=v})(globalThis,function(){
'use strict';
const R=18,DX=38,DY=33,MAXROW=13,LEFT=35,RIGHT=355,ORIGIN={x:195,y:694},BASKET_Y=600,STEP=4,SHOT_SPEED=640,TIME=150;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),key=(r,c)=>r+','+c,cols=r=>r%2?8:9;
const pos=(r,c,offset=0)=>({x:43+c*DX+(r%2)*DX/2,y:128+r*DY+offset});
const valid=(r,c)=>Number.isInteger(r)&&Number.isInteger(c)&&r>=0&&r<=MAXROW&&c>=0&&c<cols(r);
function near(r,c){const d=r%2?1:-1;return [[r,c-1],[r,c+1],[r-1,c],[r-1,c+d],[r+1,c],[r+1,c+d]].filter(([a,b])=>valid(a,b))}
function rng(seed){let n=seed>>>0;return()=>{n=(n+0x6d2b79f5)|0;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function hash(s){let h=2166136261;for(const x of String(s))h=Math.imul(h^x.charCodeAt(0),16777619);return h>>>0}
function dayKey(d=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
function mapOf(a){return new Map(a.map(v=>[key(v.r,v.c),v]))}
function connected(board,start,color=null){const o=mapOf(board),seen=new Set(),q=start.filter(k=>o.has(k));for(let i=0;i<q.length;i++){const k=q[i];if(seen.has(k))continue;const v=o.get(k);if(!v||(color!==null&&v.k!==color))continue;seen.add(k);for(const [a,b] of near(v.r,v.c)){const n=key(a,b);if(!seen.has(n)&&o.has(n)&&(color===null||o.get(n).k===color))q.push(n)}}return seen}
function components(board){const rem=new Map(board.map(v=>[key(v.r,v.c),v])),groups=[];while(rem.size){const k=rem.keys().next().value,found=connected([...rem.values()],[k]);const arr=[];for(const id of found){arr.push(rem.get(id));rem.delete(id)}groups.push(arr)}return groups}
function build(seed,level=1){const r=rng(seed),n=clamp(4+Math.floor((level-1)/3),4,7),arr=[],palette=[0,1,2,3],shift=Math.floor(r()*4);
 // Alternating rows are a hex grid. Every branch must connect to top.
 for(let row=0;row<n;row++)for(let col=0;col<cols(row);col++){
   if(row===n-1&&col!==3&&col!==4&&(col===0||col===cols(row)-1||r()<.24))continue;
   let color=palette[(Math.floor((col+row*.54)/2)+shift)%4];if(row>0&&r()<.15)color=Math.floor(r()*4);
   arr.push({r:row,c:col,k:color});
 }
 const seen=connected(arr,arr.filter(v=>v.r===0).map(v=>key(v.r,v.c)));return arr.filter(v=>seen.has(key(v.r,v.c)));
}
function pick(s){
 if(!s.board.length)return 0;const available=new Set(s.board.map(v=>v.k));
 // Dedicated seeded fruit stream; bird movement and cosmetic physics cannot change the sequence.
 // Exhausted colours are skipped, so the final isolated fruit remains playable.
 for(let i=0;i<32;i++){const k=Math.floor(s.fruitRng()*4);if(available.has(k))return k}
 return [...available].sort((a,b)=>a-b)[0]
}
function birdPick(s){if(!s.board.length){s.bird=null;return}const a=s.board.filter(x=>x.r>=1),p=(a.length?a:s.board)[Math.floor(s.rng()*(a.length||s.board.length))];const old=s.bird&&pos(s.bird.r,s.bird.c,s.offset);s.bird={r:p.r,c:p.c,shots:3};s.birdMotion={at:s.time,from:old||{x:p.c<4?-40:430,y:190},to:pos(p.r,p.c,s.offset),kind:'land'}}
function create({seed=1,day=dayKey(),level=1}={}){const s={seed:seed>>>0,day,level,rng:rng((seed^0x2eacff)>>>0),fruitRng:rng((seed^0x6723a9)>>>0),fxRng:rng((seed^0x3a7421)>>>0),board:build(seed,level),offset:0,time:0,phase:'ready',shot:null,drops:[],particles:[],basket:195,basketTarget:195,score:0,shots:0,misses:0,streak:0,popped:0,fallen:0,caught:0,bestDrop:0,bestBunch:[],events:[],bird:null,birdMotion:null,lastDescend:-9,lastMiss:-9,lastCatch:0,impact:null,swapped:false,paused:false,done:false,win:false,notice:'',noticeAt:0,firstClear:0,clearBonus:0};s.current=pick(s);s.next=pick(s);birdPick(s);return s}
function aimAngle(dx,dy){let a=Math.atan2(dy,dx);if(a>=0)a=dx>=0?-.18:-Math.PI+.18;return clamp(a,-Math.PI+.18,-.18)}
function slot(board,offset,x,y,hit){const map=mapOf(board),allowed=new Map();const add=(r,c)=>{if(valid(r,c)&&!map.has(key(r,c)))allowed.set(key(r,c),{r,c,...pos(r,c,offset)})};
 if(hit)for(const [r,c] of near(hit.r,hit.c))add(r,c);
 else for(let c=0;c<cols(0);c++)add(0,c);
 if(!allowed.size){for(let r=0;r<=MAXROW;r++)for(let c=0;c<cols(r);c++)if(r===0||near(r,c).some(([a,b])=>map.has(key(a,b))))add(r,c)}
 if(!allowed.size)return null;return [...allowed.values()].sort((a,b)=>(a.x-x)**2+(a.y-y)**2-((b.x-x)**2+(b.y-y)**2))[0]
}
function trace(board,offset,angle){const p=board.map(v=>({...v,...pos(v.r,v.c,offset)}));let x=ORIGIN.x,y=ORIGIN.y,dx=Math.cos(angle),dy=Math.sin(angle),bounces=0;const points=[{x,y,bounces}];let hit=null,snap=null;
 for(let i=0;i<1000;i++){let nx=x+dx*STEP,ny=y+dy*STEP;if(nx<LEFT){nx=LEFT+(LEFT-nx);dx=Math.abs(dx);bounces++}else if(nx>RIGHT){nx=RIGHT-(nx-RIGHT);dx=-Math.abs(dx);bounces++}x=nx;y=ny;points.push({x,y,bounces});
  let best=Infinity;for(const v of p){let d=(v.x-x)**2+(v.y-y)**2;if(d<(R*2-1.5)**2&&d<best){hit=v;best=d}}
  if(hit||y<=128+offset){snap=slot(board,offset,x,y,hit);break}
 }
 if(snap)points.push({x:snap.x,y:snap.y,bounces});return {points,snap,hit,bounces}
}
function swap(s){if(s.phase!=='ready'||s.done||s.paused||s.swapped)return false;[s.current,s.next]=[s.next,s.current];s.swapped=true;emit(s,'degis');return true}
function emit(s,type,n=0){s.events.push({type,n,t:s.time})}
function say(s,text){s.notice=text;s.noticeAt=s.time+2}
function fire(s,angle){if(s.phase!=='ready'||s.done||s.paused)return false;const tr=trace(s.board,s.offset,angle);if(!tr.snap)return false;s.phase='flight';s.shots++;s.shot={...tr,k:s.current,i:0,dist:0};emit(s,'sal');return true}
function moveBasket(s,x){if(!s.done&&!s.paused)s.basketTarget=clamp(x,50,340)}
function evaluate(board,placed,bird){const after=[...board,placed],id=key(placed.r,placed.c),group=connected(after,[id],placed.k);const birdIn=bird&&group.has(key(bird.r,bird.c));const need=birdIn?2:3;const removed=group.size>=need?after.filter(v=>group.has(key(v.r,v.c))):[];
 let remain=after.filter(v=>!removed.some(k=>v.r===k.r&&v.c===k.c));const top=connected(remain,remain.filter(v=>v.r===0).map(v=>key(v.r,v.c)));
 const falling=remain.filter(v=>!top.has(key(v.r,v.c)));remain=remain.filter(v=>top.has(key(v.r,v.c)));
 return {remain,removed,falling,birdIn}}
function createDrop(s,group){const points=group.map(v=>({...v,...pos(v.r,v.c,s.offset)})),cx=points.reduce((a,b)=>a+b.x,0)/points.length,cy=points.reduce((a,b)=>a+b.y,0)/points.length;
 const balls=points.map(v=>({x:v.x-cx,y:v.y-cy,k:v.k,r:R}));
 return {x:cx,y:cy,balls,n:balls.length,vy:0,age:0,rot:0,spin:(s.fxRng()-.5)*1.05,extent:Math.max(...balls.map(v=>v.y))+R}
}
function launchDrops(s,falling){for(const group of components(falling)){const d=createDrop(s,group);s.drops.push(d);if(d.n>s.bestDrop){s.bestDrop=d.n;s.bestBunch=d.balls.map(b=>({...b}));}s.fallen+=d.n;emit(s,'kop',d.n)}}
function resolve(s){const z=s.shot;s.shot=null;const placed={r:z.snap.r,c:z.snap.c,k:z.k},r=evaluate(s.board,placed,s.bird);s.board=r.remain;emit(s,'deg',1);
 if(r.removed.length){s.popped+=r.removed.length;s.score+=r.removed.length*10;s.streak++;s.misses=0;emit(s,'pat',r.removed.length);for(const v of r.removed){const p=pos(v.r,v.c,s.offset);s.particles.push({...p,k:v.k,age:0})}}
 else {s.streak=0;s.misses++;if(s.misses>=3){s.offset+=16;s.lastDescend=s.time;s.misses=0;emit(s,'cardak');say(s,'Çardak biraz indi!')}}
 if(r.falling.length)launchDrops(s,r.falling);
 if(s.bird){const exists=s.board.some(v=>v.r===s.bird.r&&v.c===s.bird.c);if(!exists){const prev=pos(s.bird.r,s.bird.c,s.offset);s.birdMotion={at:s.time,from:prev,to:{x:prev.x<195?-85:475,y:185},kind:'leave'};s.bird=null;emit(s,'kanat');say(s,'Kuzgo uçtu!')}
 else if(near(placed.r,placed.c).some(([a,b])=>s.bird.r===a&&s.bird.c===b)&&!r.removed.length){birdPick(s);emit(s,'gakKisa')}
 else if(--s.bird.shots<=0){const b=s.bird,prev=pos(b.r,b.c,s.offset);s.birdMotion={at:s.time,from:prev,to:{x:prev.x<195?-85:475,y:150},kind:'eat'};s.bird=null;s.board=s.board.filter(v=>v.r!==b.r||v.c!==b.c);const top=connected(s.board,s.board.filter(v=>v.r===0).map(v=>key(v.r,v.c)));const drop=s.board.filter(v=>!top.has(key(v.r,v.c)));s.board=s.board.filter(v=>top.has(key(v.r,v.c)));if(drop.length)launchDrops(s,drop);emit(s,'gakKiz');say(s,'Kuzgo bir tane yedi!')}}
 if(!s.bird&&s.shots%5===0&&s.board.length){birdPick(s);emit(s,'gakMerak')}
 s.current=s.board.some(v=>v.k===s.next)?s.next:pick(s);s.next=pick(s);s.swapped=false;s.phase=s.drops.length?'fall':'ready';
 if(s.phase==='ready')afterShot(s)
}
function afterShot(s){if(!s.board.length){s.done=true;s.win=true;s.firstClear=s.shots;s.clearBonus=400+Math.floor((TIME-s.time)*4)+Math.max(0,35-s.shots)*10;s.score+=s.clearBonus;s.phase='done';emit(s,'kazan');return}
 if(s.board.some(v=>pos(v.r,v.c,s.offset).y+R>=536)){s.done=true;s.win=false;s.phase='done';emit(s,'kaybet')}}
function step(s,dt=1/60){if(s.done||s.paused)return s;dt=clamp(dt,0,.05);s.time+=dt;s.basket+=clamp(s.basketTarget-s.basket,-400*dt,400*dt);
 for(const p of s.particles)p.age+=dt;s.particles=s.particles.filter(p=>p.age<.45);if(s.notice&&s.time>s.noticeAt)s.notice='';
 if(s.time>=TIME){s.time=TIME;s.done=true;s.win=false;s.phase='done';emit(s,'kaybet');return s}
 if(s.phase==='flight'){
  const z=s.shot;z.dist+=SHOT_SPEED*dt;const next=Math.min(z.points.length-1,Math.floor(z.dist/STEP));const b0=z.points[z.i].bounces,b1=z.points[next].bounces;for(let i=b0;i<b1;i++)emit(s,'sek');z.i=next;if(z.i===z.points.length-1)resolve(s)
 }else if(s.phase==='fall'){
  for(const d of s.drops){d.age+=dt;if(d.age<.32)continue;d.vy+=720*dt;d.y+=d.vy*dt;d.rot+=d.spin*dt;
   if(d.y+d.extent>=BASKET_Y){d.end=true;const caught=Math.abs(d.x-s.basket)<=52;const add=d.n*(caught?40:20);s.score+=add;s.impact={at:s.time,x:d.x,n:d.n,caught,k:d.balls[0]?.k||0};if(caught){s.caught+=d.n;s.lastCatch=s.time;emit(s,'sepet',d.n)}else{s.lastMiss=s.time;emit(s,'masa',d.n);}say(s,'+'+add+' · '+d.n+' tane '+(caught?'sepette!':'masada!'))}
  }
  s.drops=s.drops.filter(d=>!d.end);
  if(!s.drops.length){s.phase='ready';afterShot(s)}
 }
 return s}
function chooseAngle(s,steps=25){let best=null;for(let i=0;i<steps;i++){const a=-Math.PI+.2+(-.2-(-Math.PI+.2))*i/(steps-1),tr=trace(s.board,s.offset,a);if(!tr.snap)continue;const p={r:tr.snap.r,c:tr.snap.c,k:s.current},r=evaluate(s.board,p,s.bird);const score=r.removed.length*10+r.falling.length*40-Math.max(0,p.r-4)*4+(r.removed.length?0:-1);if(!best||score>best.score)best={angle:a,score,tr}}return best}
return {R,DX,DY,LEFT,RIGHT,ORIGIN,BASKET_Y,TIME,STEP,key,cols,pos,near,valid,build,connected,components,create,aimAngle,trace,evaluate,swap,moveBasket,fire,step,chooseAngle,hash,dayKey};
});
