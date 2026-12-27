const M=require('./liman-motor.js');const assert=require('node:assert/strict');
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
 let relay=s.relays.find(r=>r.platform===id+1);if(relay){const holder=relay.role,other=1-holder;walk(holder,relay.x);wait(55);if(!s.platforms[id+1].live)return 'relay failed to open '+id; if(!cross(other,id+1))return 'relay partner cross '+id; if(!s.relays.find(r=>r.platform===id+1).latched)return 'relay failed to latch '+id; if(!cross(holder,id+1))return 'relay holder cross '+id; continue;}
 if(!cross(0,id+1))return 'F cross '+id+' to '+(id+1)+' from '+JSON.stringify(s.players[0])+' target '+JSON.stringify(s.platforms[id+1]);if(!cross(1,id+1))return 'P cross '+id+' to '+(id+1);
 }
 walk(0,s.doors?.[0].x??s.gate.x);walk(1,s.doors?.[1].x??s.gate.x);wait(20);
 return s.phase==='won'?'won '+s.t.toFixed(2)+'s / falls '+s.falls+' '+JSON.stringify(M.score(s)):'locked '+JSON.stringify({j:s.jewels,p:s.plates,w:s.wheels,b:s.bird,k:s.keyDrop,platforms:s.platforms.map(x=>[x.type,x.live,x.moved]),p0:s.players[0],p1:s.players[1]})
}
assert.equal(M.levels.length,20);let rare=0;
for(let i=0;i<20;i++){const result=solve(i);assert(result.startsWith('won'),result);assert.equal(s.falls,0);assert(s.jewels.every(j=>j.got));assert(s.open);if(s.rare)rare++;console.log(i+1,M.levels[i].name,result)}
assert.equal(rare,M.levels.filter(r=>r.bird).length);

for(let i=0;i<20;i++){const a=M.make(i),b=M.make(i,true);assert.equal(a.width,2080);assert.equal(b.width,1060);assert(a.platforms.length>=b.platforms.length+5);assert(a.gate.x>1900);assert(a.jewels[1].x>1600);}
console.log('20 wide rooms + legacy geometry: PASS');

// First chamber: real solo-input switching between the two characters.
// Wrong role cannot hold the relay, leaving before a friend crosses retracts it.
s=M.make(0);walk(0,226);wait(45);assert(s.platforms[1].live);assert(cross(0,1));assert(cross(1,1));
let r=s.relays[0];walk(0,280);walk(1,r.x);wait(45);assert(!s.platforms[r.platform].live,'wrong role cannot hold plate');
walk(0,r.x);wait(45);assert(s.platforms[r.platform].live);assert(!r.latched);
walk(0,280);wait(45);assert(!s.platforms[r.platform].live,'release before partner lands retracts bridge');assert(!r.latched);
walk(0,r.x);wait(45);assert(cross(1,r.platform));assert(s.relays[0].latched);assert(cross(0,2));
walk(0,625);tick(0,{right:true},25);tick(0,{},65);
assert(s.bonus.got,'lower optional path collects a brass fragment');assert.equal(s.falls,0);assert(cross(0,3),'lower route returns to main path');
assert(s.relays[0].latched&&s.platforms[2].live,'bridge stays latched after holder leaves');
console.log('First room real wrong-role refusal, retract, partner latch, optional fragment, recovery PASS');
// V4 geometry is available untouched; no new puzzle changes old time challenges.
for(let i=0;i<20;i++){let a=M.make(i,false,true);assert.equal(a.relays.length,0);assert.equal(a.doors,null);assert.equal(a.bonus,null);assert.deepEqual(a.platforms.slice(0,M.wideLevels[i].ps.length).map(p=>[p.x,p.y,p.w,p.type]),M.wideLevels[i].ps.map(p=>[p.x,p.y,p.w,p.type]))}
console.log('V4 challenge layout and old V3 layout kept separate PASS');
const target={room:0,mode:'solo',stars:3,time:30,points:1680};
assert(M.compareTarget({time:35,stars:3,points:1740},target,0,'solo'));
assert(!M.compareTarget({time:20,stars:3,points:1670},target,0,'solo'));
assert(!M.compareTarget({time:20,stars:2,points:1900},target,0,'solo'));
console.log('Optional fragment points are meaningful in same-version challenge PASS');
