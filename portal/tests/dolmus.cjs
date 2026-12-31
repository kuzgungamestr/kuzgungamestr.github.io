const assert=require('node:assert/strict'),D=require('../../dolmus-oyunu/engine.js');
function solve(i,start=D.init(i)){
 const seen=new Set(),queue=[[start,[]]];let at=0;
 while(at<queue.length){const [s,path]=queue[at++];if(s.state==='won')return {s,path};if(s.state!=='playing')continue;const key=[s.x,s.y,s.t,s.stop,s.incidents,...s.cars].join();if(seen.has(key))continue;seen.add(key);
 for(const a of D.actions){if(!D.possible(s,a))continue;const n=D.step(s,a);if(n.t>s.t&&n.incidents===s.incidents)queue.push([n,path.concat(a)])}}
}
for(let i=0;i<D.routes.length;i++){const r=D.routes[i];assert(r.stops.every(st=>D.road(r,...st.p)));assert(r.traffic.every(c=>c.path.every(p=>D.road(r,...p))));const result=solve(i);assert(result,'solvable '+i);assert.equal(result.s.onboard,0);let actual=D.init(i);for(const a of result.path){actual=D.step(actual,a);assert(!r.traffic.some((_,j)=>D.eq(D.car(r,actual,j),[actual.x,actual.y])));}assert.equal(result.s.delivered,r.stops.reduce((s,x)=>s+x.out,0));assert.equal(D.score(result.s).stars,3,'par '+i);assert.deepEqual(D.restore(result.s).state,'won');console.log(i+1,r.name,result.s.t,D.score(result.s),JSON.stringify(result.path));}
let s=D.init(0);assert.equal(D.step(s,'left').t,0);assert.equal(D.step(s,'stop').t,0);for(let i=0;i<D.routes[0].limit;i++)s=D.step(s,'wait');assert.equal(s.state,'lost');assert.equal(D.score(s).stars,0);assert.equal(D.restore({...s,onboard:99}),null);assert.equal(D.step(s,'up'),s);
let light={...D.init(0),x:3,y:2,t:2};assert.equal(D.green(D.routes[0].lights[0],2),false);assert.equal(D.step(light,'down').incidents,1);assert.equal(D.step(light,'down').y,2);
console.log('All routes, red light, invalid route, expiry, saves OK.');
// The new fifth route offers a shorter signal-controlled artery or longer quiet detour.
const routes5={
 main:['up','up','stop','right','wait','right','right','wait','right','right','right','stop','up','up','up','up','stop'],
 side:['up','up','stop','down','down','right','right','right','right','right','right','up','up','stop','up','wait','up','up','up','stop']
};
for(const [name,path] of Object.entries(routes5)){let s=D.init(4);for(const a of path){const before=s;s=D.step(s,a);assert.equal(s.t,before.t+1);assert.equal(s.incidents,0);assert(D.restore(s));}
 assert.equal(s.state,'won');assert.equal(s.delivered,6);assert.equal(s.onboard,0);assert.deepEqual(D.score(s),{points:name==='main'?930:885,stars:3});assert.deepEqual(D.receipt(s),{passengers:600,remaining:name==='main'?330:285,penalty:0});console.log('PASS '+name+' '+s.t+' moves '+D.score(s).points+' points');}

// All five routes can be challenged even when the normal campaign is locked.
for(let i=0;i<D.routes.length;i++){
 const {s,path}=solve(i),q=D.score(s),hash=D.challengeFragment(s),target=D.challengeTarget(hash);
 assert.deepEqual(target,{level:i,stars:q.stars,points:q.points});assert.equal(D.compareTarget(s,target),0);
 assert.equal(D.compareTarget(s,{...target,points:q.points-5}),1);
 assert.equal(D.compareTarget(s,{...target,points:q.points+5}),-1);
 assert.equal(D.compareTarget(s,{...target,stars:2,points:q.points+20}),1);
 const draft=D.step(D.init(i),path[0]),saved={hash,state:draft};
 assert.deepEqual(D.challengeRestore(hash,null).state,D.init(i));
 assert.equal(D.challengeRestore(hash,saved).state.t,draft.t);
 assert.deepEqual(D.challengeRestore(hash,{...saved,hash:'#wrong'}).state,D.init(i));
 assert.deepEqual(D.challengeRestore(hash,{hash,state:{...draft,onboard:999}}).state,D.init(i));
 assert.equal(D.challengeRestore(hash,{hash,state:D.init((i+1)%5)}).state.level,i);
 assert.equal(D.compareTarget(D.init(i),target),null);assert.equal(D.challengeFragment(D.init(i)),'');
}
for(const invalid of ['','#meydan=2-1-3-655','#meydan=1-0-3-655','#meydan=1-6-3-655','#meydan=1-01-3-655','#meydan=1-1-0-655','#meydan=1-1-4-655','#meydan=1-1-3-9999','#meydan=1-1-3-656','#meydan=1-1-3-0000','#meydan=1-1-3-5','#meydan=1-1-3-655&x=1','#meydan=1-1-3-655\n','#meydan=1-1-3-Infinity'])assert.equal(D.challengeTarget(invalid),null,invalid);
let lost=D.init(4);for(let i=0;i<D.routes[4].limit;i++)lost=D.step(lost,'wait');assert.equal(lost.state,'lost');assert.equal(D.compareTarget(lost,D.challengeTarget('#meydan=1-5-3-930')),null);
console.log('Five versioned route targets, score precedence, ties, loss and valid/invalid independent resume: PASS');
