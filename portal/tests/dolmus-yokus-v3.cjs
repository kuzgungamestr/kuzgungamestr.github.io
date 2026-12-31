const assert=require('node:assert/strict'),D=require('../../dolmus-oyunu/yokus-motor.js'),old=require('../../dolmus-oyunu/engine.js');
function driver(level,seed,branch,noise=0,scout=false){
 let s=D.init(level,seed),held=false,frame=0,events=new Set(),max=0;
 while(s.state==='playing'&&frame<8000){
  if(D.atFork(s)){if(scout)assert(D.scout(s));assert(D.forkChoice(s,branch))}
  if(s.phase==='manual'){events.add('manual');assert(D.openDoor(s))}
  if(s.phase==='drive'){if(s.v<.1&&D.distance(s)>D.TOL+.1)held=true;if(held&&D.distance(s)<=D.brakeDistance(s)+noise)held=false}else held=false;
  D.tick(s,1/60,held);frame++;max=Math.max(max,s.onboard.length);s.events.forEach(e=>events.add(e.type));
 }
 return {s,r:D.result(s),events,max};
}
let wins={short:0,long:0,tie:0},three=0,manual=0,red=0,count=0;
for(let l=0;l<5;l++)for(let seed=1;seed<=40;seed++){
 const runs=['short','long'].map(b=>driver(l,seed,b,(seed%5-2)*.4,seed%2===0));
 for(let {s,r,events,max} of runs){
  assert.equal(s.state,'won');assert(max<=8);assert(s.delivered.length>=old.routes[l].stops.reduce((a,x)=>a+x.out,0));assert(r.perfects>=2);
  assert(s.t<s.route.limit&&r.points>=0&&r.stars>=1);if(r.stars===3)three++;
  assert.deepEqual(D.result(D.restore(JSON.parse(JSON.stringify(D.encode(s))))),r);
  assert.equal(D.restore({...D.encode(s),pos:-1}),null);
  assert.equal(D.restore({...D.encode(s),onboard:[...s.delivered,...s.delivered]}),null);
  if(events.has('manual'))manual++;if(events.has('traffic'))red++;count++;
 }
 const [a,b]=runs.map(x=>x.r),cmp=a.stars-b.stars||a.points-b.points;wins[cmp>0?'short':cmp<0?'long':'tie']++;
}
assert(wins.short>60&&wins.long>60,'Neither branch may dominate');
assert(three>230&&three<390,'Top rating needs meaningful but attainable skill');assert(manual>0&&red===200);
assert.equal(D.dateKey(new Date('2026-12-25T20:59:59Z')),'2026-12-25');
assert.equal(D.dateKey(new Date('2026-12-25T21:00:00Z')),'2026-12-26');
const a=D.daily('2026-12-26'),b=D.daily('2026-12-27');assert.notEqual(a.seed,b.seed);assert.deepEqual(a,D.daily('2026-12-26'));assert.deepEqual(D.makeRoute(a.level,a.seed),D.makeRoute(a.level,a.seed));
let s=D.init(0);assert(!D.scout(s)&&!D.openDoor(s)&&!D.forkChoice(s,'long'));for(let i=0;i<4000;i++)D.tick(s,1/60,false);assert.equal(s.state,'lost');
s=D.init(0);for(let i=0;i<1000;i++)D.tick(s,1/60,true);assert(s.missedStops>0,'Overshoot has consequence');
s=D.init(0);while(s.pos<40)D.tick(s,1/60,true);for(let i=0;i<1100;i++)D.tick(s,1/60,false);assert(s.missed.length>0,'Waiting passengers leave after patience expires');
const down=D.init(1),up=D.init(2);D.tick(down,.1,true);D.tick(up,.1,true);down.v=up.v=12;assert(D.brakeDistance(down)>D.brakeDistance(up));
assert.equal(old.routes.length,5);for(let i=0;i<5;i++){assert.equal(D.layouts[i].name,old.routes[i].name);assert.equal(D.layouts[i].time,old.routes[i].time)}
console.log('Dolmuş 400 gerçek motor seferi, dallar',wins,'3 yıldız',three,'manuel kapı',manual,'ışık',red,'günlük / sabır / fren / eski kayıt uyumu PASS');
