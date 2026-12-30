const {createPresence}=require('../game-metrics.js'),assert=require('node:assert/strict');
let t=0,allowed=false,visible=true,playing=false,seen=[];
const p=createPresence({allowed:()=>allowed,visible:()=>visible,playing:()=>playing,clock:()=>t,send:(event,props)=>seen.push({event,...props})});
p.input();assert.equal(seen.length,0);
allowed=true;p.input();assert.equal(seen[0].presence_state,'browsing');
t=29999;p.poll();assert.equal(seen.length,1);
t=30000;playing=true;p.poll();assert.equal(seen[1].presence_state,'playing');
t=60000;visible=false;p.poll();assert.equal(seen[2].presence_state,'away');
t=90000;p.poll();assert.equal(seen.length,3);
visible=true;playing=false;t=120000;p.poll();assert.equal(seen.length,3);
p.input();assert.equal(seen[3].presence_state,'browsing');
t=150000;allowed=false;p.poll();assert.equal(seen.length,4);
p.reset();allowed=true;p.poll();assert.equal(seen.length,4);
p.input();assert.equal(seen[4].presence_state,'browsing');
assert.deepEqual(seen.map(x=>x.presence_seq),[1,2,3,4,5]);
let count=0;const cap=createPresence({allowed:()=>true,visible:()=>true,playing:()=>true,clock:()=>t,send:()=>count++,limit:2});
cap.poll();t+=30000;cap.poll();t+=30000;cap.poll();assert.equal(count,2)
console.log('PASS opt-in, 30s throttle, playing/browsing/away, hidden/idle, opt-out, monotonic sequence, budget cap')
