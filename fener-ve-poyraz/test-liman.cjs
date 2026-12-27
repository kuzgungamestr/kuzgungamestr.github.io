const engine=require('./liman-motor.js');const M={...engine,levels:engine.classicLevels,make:i=>engine.make(i,true)};const assert=require('node:assert/strict');
let s; const tick=(role,a,n=1)=>{for(let k=0;k<n;k++)M.tick(s,role===0?[a,{}]:[{},a])};const wait=(n=50)=>tick(0,{},n);const walk=(role,x)=>{let p=s.players[role],i=0;while(Math.abs(x-p.x)>9&&i++<900&&s.phase==='playing'){tick(role,x>p.x?{right:true}:{left:true});if(!p.ground&&p.vy>20)break;}tick(role,{},18);return Math.abs(x-p.x)<20};
const face=(role,f)=>{if(s.players[role].face!==f){tick(role,f===1?{right:true}:{left:true},3);tick(role,{},5)}};
function cross(role,id){let p=s.players[role],dst=s.platforms[id],src=s.platforms[p.on];if(!src)return false;
 if(p.on===id)return true;
 if(!dst.live)return false;
 // try launch points and trajectories, choose shortest legal action sequence
 const start=JSON.parse(JSON.stringify(s)),a0=src.x+15,a1=src.x+src.w-14,ends=[dst.x+14,dst.x+24,dst.x+Math.min(70,dst.w/2),dst.x+dst.w/2,dst.x+dst.w-16];let starts=[a1,a1-16,a1-32,a1-48,a1-64,clamp(dst.x+12,a0,a1),a0+16];let ok;
 for(let x of starts)for(let target of ends){s=JSON.parse(JSON.stringify(start));p=s.players[role];let d=target>=p.x?1:-1;if(!walk(role,x)||p.on!==src.id)continue;d=target>=p.x?1:-1;
  if(Math.abs(dst.y-src.y)<1&&dst.x<=src.x+src.w+9){walk(role,target);if(p.on===id){ok=s;break}}
  else {tick(role,{jump:true,[d>0?'right':'left']:true});for(let k=0;k<170;k++){let delta=target-p.x,action=Math.abs(delta)>12?(delta>0?{right:true}:{left:true}):{};tick(role,action);if(p.ground&&k>12)break;}if(p.on===id&&p.ground){ok=s;break}}
 }
 if(ok){s=ok;return true;}s=start;return false;
}
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
function activities(id){const pl=s.platforms[id];for(let role=0;role<2;role++){let j=s.jewels[role],p=s.players[role];if(!j.got&&j.x>pl.x+5&&j.x<pl.x+pl.w-5&&Math.abs(j.y-pl.y)<70)walk(role,j.x);
 for(const a of s.plates)if(a.role===role&&!a.on&&a.x>pl.x&&a.x<pl.x+pl.w&&Math.abs(a.y-pl.y)<5)walk(role,a.x);
 if(role===0&&s.bird?.stage===0&&s.bird.x>=pl.x-50&&s.bird.x<=pl.x+pl.w+150&&Math.abs(s.bird.y-(pl.y-37))<120){walk(0,clamp(s.bird.x-85,pl.x+15,pl.x+pl.w-19));face(0,1);wait(50)}
 if(role===1){for(const a of s.wheels)if(!a.on&&a.x>=pl.x-55&&a.x<=pl.x+pl.w+160&&Math.abs(a.y-(pl.y-37))<90){let x=clamp(a.x-80,pl.x+15,pl.x+pl.w-19);walk(1,x);face(1,a.x>=s.players[1].x?1:-1);tick(1,{wind:true},110)}
 if(s.bird?.stage===1&&s.bird.x>=pl.x-60&&s.bird.x<=pl.x+pl.w+180&&Math.abs(s.bird.y-(pl.y-37))<122){let x=clamp(s.bird.x-75,pl.x+15,pl.x+pl.w-19);walk(1,x);face(1,s.bird.x>=s.players[1].x?1:-1);tick(1,{wind:true},110)}}
 if(s.keyDrop&&!s.keyDrop.got&&s.keyDrop.x>=pl.x+10&&s.keyDrop.x<=pl.x+pl.w-10&&Math.abs(s.keyDrop.y-pl.y)<70)walk(role,s.keyDrop.x);
}}
function solve(i){s=M.make(i);for(let id=0;id<M.levels[i].ps.length;id++){activities(id);let next=s.platforms[id+1];if(!next||next.optional)break;let pl=s.platforms[id];if(next.type==='light'&&!next.live){walk(0,pl.x+pl.w-18);face(0,1);wait(50)}if(next.type==='sail'&&!next.moved){walk(1,pl.x+pl.w-18);face(1,1);tick(1,{wind:true},100);wait(260)}
 if(!cross(0,id+1))return 'F cross '+id+' to '+(id+1)+' from '+JSON.stringify(s.players[0])+' target '+JSON.stringify(s.platforms[id+1]);if(!cross(1,id+1))return 'P cross '+id+' to '+(id+1);
 }
 walk(0,s.gate.x);walk(1,s.gate.x);wait(20);
 return s.phase==='won'?'won '+s.t.toFixed(2)+'s / falls '+s.falls+' '+JSON.stringify(M.score(s)):'locked '+JSON.stringify({j:s.jewels,p:s.plates,w:s.wheels,b:s.bird,k:s.keyDrop,platforms:s.platforms.map(x=>[x.type,x.live,x.moved]),p0:s.players[0],p1:s.players[1]})
}
assert.equal(M.levels.length,20);let rare=0;
for(let i=0;i<20;i++){const result=solve(i);assert(result.startsWith('won'),result);assert.equal(s.falls,0);assert(s.jewels.every(j=>j.got));assert(s.open);if(s.rare)rare++;console.log(i+1,M.levels[i].name,result)}
assert.equal(rare,M.levels.filter(r=>r.bird).length);
s=M.make(0);for(let k=0;k<125;k++)tick(0,{right:true});assert(s.platforms[1].live,'first touch creates bridge');assert(!s.open);assert(!s.jewels[1].got);const x=s.players[1].x;for(let k=0;k<100;k++)tick(0,{right:true});assert.equal(s.players[1].x,x,'independent movement');assert(!s.open,'one player cannot win');
s=M.make(1);for(let k=0;k<200;k++)tick(0,{right:true,wind:true});assert(!s.platforms[1].moved,'Fener cannot move sails');
s=M.make(1);walk(1,213);face(1,-1);tick(1,{wind:true},100);assert(!s.platforms[1].moved,'Poyraz must face sail');face(1,1);tick(1,{wind:true},100);wait(180);assert(s.platforms[1].moved&&s.platforms[1].x>s.platforms[1].fromX+80,'real sail displacement');
s=M.make(4);walk(0,215);assert(!s.bird.stage,'light is directional and range limited');assert(!s.rare);assert(!s.open);
s=M.make(0);walk(0,227);wait(45);walk(0,625);const old=s.t,base=JSON.parse(JSON.stringify(s));tick(0,{right:true},25);tick(0,{},55);assert(s.players[0].on===4,'optional lower stone can catch safe route');assert(cross(0,3),'safe stepping route reaches upper platform');const safeTime=s.t-old; s=base;assert(cross(0,3),'direct leap reaches same upper platform');const fastTime=s.t-old;console.log('Choice: safe stepping route '+safeTime.toFixed(2)+'s vs direct leap '+fastTime.toFixed(2)+'s; rare reaction '+rare+' chambers, absent in ordinary rooms.');


// Real collision with broken metal below room 13's gap and the fourth-fall downgrade.
s=M.make(12);
s.players[0].x=475;s.players[0].y=516;s.players[0].vy=220;s.players[0].ground=false;s.players[0].on=null;
let seen=false;for(let k=0;k<35;k++){tick(0,{});if(s.events.includes('diken')){seen=true;break}}
assert(seen);assert.equal(s.falls,1);assert(s.players[0].ground);
s.falls=3;s.players[0].x=475;s.players[0].y=519;s.players[0].vy=300;s.players[0].ground=false;s.players[0].on=null;
let lost=false;for(let k=0;k<35;k++){tick(0,{});if(s.events.includes('kaybet')){lost=true;break}}
assert(lost);assert.equal(s.falls,4);assert.equal(s.phase,'playing');
console.log('Hazard and actual 2-star loss: PASS');

s=M.make(12);s.platforms[1].live=true;s.players[0].safe={x:442,y:508};s.players[0].x=475;s.players[0].y=523;s.players[0].vy=300;s.players[0].ground=false;s.players[0].on=null;
for(let k=0;k<240;k++)tick(0,{right:true});
assert.equal(s.falls,1,'held direction must not repeatedly punish the same mistake');
tick(0,{},1);assert(!s.players[0].respawnLock);
console.log('Held-input fall recovery: PASS');

const friend={room:4,mode:'solo',stars:3,time:25};
assert.equal(M.compareTarget({stars:3,time:12},friend,4,'solo'),true);
assert.equal(M.compareTarget({stars:2,time:12},friend,4,'solo'),false);
assert.equal(M.compareTarget({stars:3,time:25},friend,4,'solo'),false);
assert.equal(M.compareTarget({stars:3,time:12},friend,5,'solo'),null);
assert.equal(M.compareTarget({stars:3,time:12},friend,4,'duo'),null);
assert.equal(M.compareTarget({stars:3,time:12},null,4,'solo'),null);
console.log('Friend target: same room and same mode only: PASS');

// Character posing is visual-only, distinct for walking, air, wind and rest.
require('./liman-cizim.js');
const pose=globalThis.FenerArt.pose,assertPose=require('node:assert/strict');
const basePose={role:0,x:0,y:480,vx:0,vy:0,ground:true,squash:0};
const check=(p,t,o)=>pose({...basePose,...p},t,o);
assertPose.notEqual(check({},.3).body,check({},1.1).body);
const walkA=check({x:15,vx:225},1),walkB=check({x:45,vx:225},1);
assertPose.ok(walkA.footA*walkB.footA<0&&walkA.footA===-walkA.footB);
assertPose.notEqual(check({ground:false,vy:-495},1).footA,check({ground:false,vy:200},1).footA);
assertPose.ok(check({role:1,windWait:.22},1).blow>.65);
assertPose.equal(check({role:0,windWait:.22},1).blow,0);
assertPose.equal(check({},1,{light:.5}).light,.5);
assertPose.equal(check({squash:.18},1).stretch,.18);
assertPose.deepEqual(check({vx:225},1,{reduced:true}),check({vx:225},15,{reduced:true}));
assertPose.deepEqual(check({vx:225},1,{reduced:true}),check({vx:225,x:90},15,{reduced:true}));
console.log('Character pose: stride, landing, idle, wind, lantern, reduced motion PASS');

assertPose.notEqual(check({role:0,vx:210,x:33},.4).footA,check({role:1,vx:210,x:33},.4).footA);
assertPose.notEqual(check({role:0},.7).body,check({role:1},.7).body);
console.log('Distinct role stride and idle motion PASS');
