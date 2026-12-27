const assert=require('node:assert/strict'),M=require('./liman-motor');
const replays=[];
function solve(i){
 const s=M.chamber(i),ps=s.platforms,replay=[];
 function go(r,dir=0,jump=false,wind=true){
  const ip=[{},{}];ip[r]={left:dir<0,right:dir>0,jump,wind:r===1&&wind};
  M.tick(s,ip);
  const key=[r,dir,+jump,+wind].join('/');
  if(replay.at(-1)?.[0]===key)replay.at(-1)[1]++;else replay.push([key,1])
 }
 function wait(r,n){while(n-->0&&s.phase==='playing')go(r)}
 function walk(r,x){
  let p=s.players[r];
  for(let k=0;k<190&&s.phase==='playing';k++){
   if(Math.abs(p.x-x)<4&&Math.abs(p.vx)<18)return;
   const acc=ps[p.on]?.ice?880:1900;
   let dx=x-p.x-p.vx*Math.abs(p.vx)/(2*acc);
   go(r,Math.abs(dx)<2?0:Math.sign(dx))
  }
 }
 if(s.box){walk(1,205);wait(1,155)}
 for(let j=1;j<=s.route;j++){
  let a=ps[j],relay=s.relays.find(z=>z.platform===j),order=relay?[1-relay.role,relay.role]:[0,1];
  if(relay){walk(relay.role,relay.x);wait(relay.role,26)}
  for(const r of order){
   let p=s.players[r];if(p.on>=j)continue;
   const direction=Math.sign(a.cx-p.x);
   if(a.type==='light'||a.type==='sail'||a.mirror||a.clock){
    for(const k of [0,1]){go(k,direction);wait(k,a.clock?3:60)}
    if(a.clock)while(s.t%4>1.12&&s.t%4<3.85)go(r)
   }
   if(!a.live)throw Error('inactive '+j+' '+JSON.stringify(s.relays));
   let x=a.cx;
   for(let k=0;k<195;k++){
    const dx=x-p.x-p.vx*Math.abs(p.vx)/3800;
    go(r,Math.abs(dx)<2?0:Math.sign(dx),k===0);
    if(k>8&&p.ground)break
   }
   if(p.on!==j&&p.on!==s.portal?.[1])throw Error('to '+j+' r'+r+' landed '+p.on+' at '+Math.round(p.x)+','+p.y);
   if(p.on===j)walk(r,x);
   wait(r,16)
  }
  if(process.env.BONUS&&s.bonus&&!s.bonus.got&&ps[j].cx===s.bonus.x-133&&ps[j].y===s.bonus.y+107){
   const r=1,p=s.players[r];
   for(const target of [ps.length-1,j]){
    let x=ps[target].cx;
    for(let k=0;k<195;k++){
     const dx=x-p.x-p.vx*Math.abs(p.vx)/3800;
     go(r,Math.abs(dx)<2?0:Math.sign(dx),k===0);
     if(k>8&&p.ground)break
    }
    if(p.on!==target)throw Error('alcove '+target+' landed '+p.on);
    walk(r,x)
   }
  }
  if(s.fork?.j===j){
   const {id,role:r}=s.fork,p=s.players[r];
   for(const target of [id,j]){
    let x=ps[target].cx;
    for(let k=0;k<195;k++){
     const dx=x-p.x-p.vx*Math.abs(p.vx)/3800;
     go(r,Math.abs(dx)<2?0:Math.sign(dx),k===0);
     if(k>8&&p.ground)break
    }
    if(p.on!==target)throw Error('gallery '+target+' landed '+p.on);
    walk(r,x)
   }
  }
  if(s.bird&&j===s.route-3){wait(0,50);wait(1,85)}
  if(j===s.route-1)wait(1,95)
 }
 for(let r=0;r<=1;r++)walk(r,s.doors[r].x)
 if(s.phase!=='won')throw Error(JSON.stringify([s.relays.map(r=>r.latched),s.lit,s.jewels.map(a=>a.got),s.wheels,s.bird?.stage,s.keyDrop,s.players.map(p=>[p.x,p.on])]))
 if(process.env.BONUS&&s.bonus)assert(s.bonus.got,'missed bonus');
 assert.equal(s.falls,0);replays[i]=replay;console.log(i+1,s.name,M.score(s))
}
M.chambers.forEach((_,i)=>{try{solve(i)}catch(e){console.error(i+1,e.message);process.exitCode=1}})
if(process.argv[2])require('fs').writeFileSync(process.argv[2],JSON.stringify(replays))

const room=M.chamber(0),pad=room.relays[0],bridge=room.platforms[pad.platform];
const set=(r,k)=>{const a=room.platforms[k];Object.assign(room.players[r],{on:k,x:a.cx,y:a.y,ground:true})};
const ticks=n=>{while(n--)M.tick(room)};
room.platforms[1].live=true;
set(1,pad.source);ticks(30);assert(!bridge.live);
set(0,pad.source);ticks(30);assert(bridge.live);
set(0,0);ticks(3);assert(!bridge.live&&!pad.latched);
set(0,pad.source);ticks(30);set(1,pad.platform);ticks(1);assert(pad.latched);
set(0,0);ticks(4);assert(bridge.live);
room.players[0].y=850;ticks(1);assert.equal(room.falls,1);
assert.equal(room.players[0].y,room.players[0].safe.y);
assert.equal(M.chamber(0).falls,0);
const record={time:20,stars:3,points:1700},goal={...record,mode:'solo',room:0};
assert.equal(M.compareTarget(record,goal,1,'solo'),null);
assert.equal(M.compareTarget(record,goal,0,'duo'),null);
assert.equal(M.compareTarget(record,goal,0,'solo'),false);
assert.equal(M.compareTarget({...record,time:19},goal,0,'solo'),true);
assert.equal(M.chambers.filter((_,i)=>M.chamber(i).bonus).length,16);
for(let i=0;i<20;i++){
 const old=M.make(i);assert.equal(old.doors.length,2);
 assert(old.relays.length);assert(M.make(i,true).legacy&&M.make(i,false,true).wideOnly)
}
console.log('Wrong role, early release, latch, fall, reset, target, 16 alcoves, V8 load PASS');
