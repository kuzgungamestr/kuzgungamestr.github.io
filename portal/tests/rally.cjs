const assert=require('node:assert/strict'),R=require('../../serit-kacisi/engine.js');
for(let i=0;i<4;i++){let s=R.start(R.create(i));for(let k=0;k<120*100&&s.phase==='running';k++){const c=R.stages[i],z=c.zones.find(z=>z[0]>=s.d);if(z&&z[0]-s.d<85&&z[1].includes(s.lane))R.target(s,[0,1,2].filter(l=>!z[1].includes(l)).sort((a,b)=>Math.abs(a-s.x)-Math.abs(b-s.x))[0]);R.tick(s,1/120,{boost:true})}
assert.equal(s.phase,'won');assert.equal(s.hits,0);assert.equal(s.cleared,R.stages[i].zones.length);assert.equal(R.result(s).stars,3);console.log(i+1,R.result(s),s.cleared);}
let s=R.start(R.create(0));for(let i=0;i<120*100&&s.phase==='running';i++){const next=R.stages[0].zones.find(z=>z[0]>=s.d);if(next)R.target(s,next[1][0]);R.tick(s,1/120,{boost:true})}assert.equal(s.phase,'lost');assert.equal(s.health,0);assert.equal(s.hits,3);let q=R.start(R.create(0));for(let i=0;i<120;i++)R.tick(q,1/120);const before=q.speed;for(let i=0;i<120;i++)R.tick(q,1/120,{brake:true});assert(q.speed<before);let a=R.start(R.create(0)),b=R.start(R.create(0));for(let i=0;i<30*3;i++)R.tick(a,1/30);for(let i=0;i<120*3;i++)R.tick(b,1/120);assert(Math.abs(a.d-b.d)<1);console.log('brake, loss, 30/120hz, three stars OK')
for(let i=0;i<4;i++)for(let mode=0;mode<3;mode++){
 const t=R.stages[i],s=R.start(R.create(i));
 for(let k=0;k<120*180&&s.phase==='running';k++){
  const z=t.zones.find(z=>z[0]>=s.d);
  if(z&&z[0]-s.d<80&&z[1].includes(s.lane)) R.target(s,[0,1,2].filter(l=>!z[1].includes(l)).sort((a,b)=>Math.abs(a-s.x)-Math.abs(b-s.x))[0]);
  R.tick(s,1/120,{boost:mode===0,brake:mode===2});
 }
 assert.equal(s.phase,'won');const raw=R.shareTarget(s),r=R.result(s),target=R.parseTarget(String(i+1),raw);assert(target);assert.equal(target.splits.length,t.zones.length);assert.equal(R.compare(r,target),0);assert.equal(R.compare({...r,time:r.time+.01},target),-1);assert.equal(R.compare({...r,time:r.time-.01},target),1);
 for(const v of ['0','5','01','-1','2.0'])assert.equal(R.parseTarget(v,raw),null);
 const [stars,tm,pts,...xs]=raw.split('-');assert.equal(R.parseTarget(String(i+1),[stars,tm,pts,...xs.slice(1)].join('-')),null);
 assert.equal(R.parseTarget(String(i+1),[stars,tm,pts,0,...xs.slice(1)].join('-')),null);
 assert.equal(R.parseTarget(String(i+1),[stars,tm,pts,tm,...xs.slice(1)].join('-')),null);
}
assert.equal(R.shareTarget(R.create(0)),null);
console.log('12 full runs, actual checkpoint timestamps, strict target, comparison and unfinished rejection passed');
