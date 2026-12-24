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
