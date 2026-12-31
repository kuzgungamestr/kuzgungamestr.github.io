'use strict';
const M=require('../../salkim-sacak/motor.js'),assert=require('node:assert/strict');
for(let seed=0;seed<500;seed++){
 const b=M.build(seed);assert.deepEqual(b,M.build(seed));assert(b.length>=28);assert.equal(new Set(b.map(v=>M.key(v.r,v.c))).size,b.length);
 assert(b.every(v=>M.valid(v.r,v.c)&&v.k>=0&&v.k<4));assert.equal(M.connected(b,b.filter(v=>v.r===0).map(v=>M.key(v.r,v.c))).size,b.length);
}
const board=[{r:0,c:3,k:0},{r:1,c:3,k:0},{r:2,c:4,k:1},{r:3,c:3,k:2}];
let z=M.evaluate(board,{r:0,c:4,k:0},null);assert.equal(z.removed.length,3);assert.equal(z.falling.length,2);assert.equal(z.remain.length,0);
z=M.evaluate(board,{r:0,c:2,k:0},{r:0,c:3,shots:3});assert(z.birdIn&&z.removed.length>=2);
// Kuzgo is a real rule: two adjacent tiles pop only if the bird marks the connected color.
const pair=[{r:0,c:1,k:2},{r:0,c:6,k:1}],added={r:0,c:2,k:2};
assert.equal(M.evaluate(pair,added,null).removed.length,0);
assert.equal(M.evaluate(pair,added,{r:0,c:1,shots:3}).removed.length,2);
for(let seed=0;seed<20;seed++){const a=M.create({seed}),b=M.create({seed});assert.deepEqual(a.bird,b.bird);assert.deepEqual(a.birdMotion,b.birdMotion);}
let witnessed=false;
for(let seed=0;seed<30&&!witnessed;seed++){
 const s=M.create({seed});for(let i=0;i<3000&&!s.done&&!witnessed;i++){
  if(s.phase==='ready')M.fire(s,M.chooseAngle(s,25).angle);
  if(s.phase==='fall'&&s.drops.length)M.moveBasket(s,s.drops[0].x);
  const before=s.caught;M.step(s,1/60);
  if(s.impact?.caught&&s.caught>before){assert(s.impact.n>=1);assert.equal(s.caught-before,s.impact.n);assert.equal(s.impact.at,s.time);witnessed=true;}
 }
}
assert(witnessed,'real catch impact must exist');
for(let seed=0;seed<100;seed++){
 const s=M.create({seed}),a=-Math.PI+.25+2.65*((seed%33)/32),p=M.trace(s.board,s.offset,a);assert(p.snap);assert(!s.board.some(v=>v.r===p.snap.r&&v.c===p.snap.c));
 assert(p.points.every(p=>p.x>=M.LEFT-.01&&p.x<=M.RIGHT+.01));
 assert(M.fire(s,a));assert.deepEqual(s.shot.snap,p.snap);assert(!M.fire(s,a));for(let j=0;j<700&&s.phase!=='ready'&&!s.done;j++)M.step(s,.04);assert(s.phase==='ready'||s.done);
}
let stats={smart:{wins:0,tot:0,shots:0,best:0},random:{wins:0,tot:0,shots:0,best:0}},drop=0,caught=0,banks=0;
for(let seed=0;seed<200;seed++){
 let s=M.create({seed}),smart=seed<100,kind=smart?'smart':'random',r=(seed+13)*13849;
 for(let i=0;i<3001&&!s.done;i++){
  if(s.phase==='ready'){let a;if(smart){let u=M.chooseAngle(s,19);if(u.score<0&&!s.swapped){let old=s.current;[s.current,s.next]=[s.next,s.current];let v=M.chooseAngle(s,19);[s.current,s.next]=[s.next,s.current];if(v.score>u.score){M.swap(s);u=v}}a=u.angle}else{r=(Math.imul(r,1664525)+1013904223)>>>0;a=-Math.PI+.2+(Math.PI-.4)*r/4294967296}
   if(!M.fire(s,a))throw Error('shot refused in ready')
  }
  if(s.phase==='fall'&&s.drops.length)M.moveBasket(s,smart?s.drops.reduce((p,c)=>p.n>c.n?p:c).x:40+(r%310));
  M.step(s,.05);
  for(const e of s.events){drop+=e.type==='kop';caught+=e.type==='sepet';banks+=e.type==='sek'}s.events.length=0;
  assert(s.board.every(v=>M.valid(v.r,v.c)));assert.equal(new Set(s.board.map(v=>M.key(v.r,v.c))).size,s.board.length);
 }
 assert(s.done);const o=stats[kind];o.wins+=s.win;o.tot+=s.score;o.shots+=s.shots;o.best=Math.max(o.best,s.score);assert(s.score>=s.popped*10);assert(s.caught<=s.fallen);
}
for(let seed=0;seed<10;seed++){const s=M.create({seed});for(let i=0;i<3001;i++)M.step(s,.05);assert.equal(s.score,0);assert.equal(s.shots,0);assert(s.done&&!s.win)}
assert(drop>20&&caught>10&&banks>10);assert(stats.smart.wins>stats.random.wins);assert(stats.smart.tot>stats.random.tot,'accurate planning must outperform random stalling');
console.log('500 seeded connected boards, 100 real traces, 200 complete rounds, 10 idle rounds PASS',JSON.stringify({stats,drop,caught,banks}));
