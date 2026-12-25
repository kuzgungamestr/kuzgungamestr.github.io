const assert=require('node:assert/strict'),E=require('../../fener-ve-poyraz/engine.js'),C=require('../../fener-ve-poyraz/controls.js'),Scene=require('../../fener-ve-poyraz/scene.js');
const c=C.create();
c.set('p1',0,'jump');c.release('p1');assert.equal(c.read()[0].jump,undefined);assert.equal(c.sample()[0].jump,true,'quick tap retained through fixed step');assert.equal(c.sample()[0].jump,undefined);
c.set('p1',0,'right');assert.equal(c.sample()[0].right,true);c.release('p1',true);assert.equal(c.sample()[0].right,undefined,'drag outside stops immediately');c.set('p1',0,'left');assert.equal(c.sample()[0].left,true);c.release('p1',true);
c.set('p2',1,'jump');c.release('p2',true);assert.equal(c.sample()[1].jump,undefined,'cancel drops unsampled jump');
c.set('p1',0,'right');c.set('p2',1,'jump');c.set('k',1,'left');let v=c.sample();assert(v[0].right&&v[1].jump&&v[1].left);c.release('p1');assert(!c.sample()[0].right);c.clear();assert.deepEqual(c.sample(),[{},{}]);
c.set('p1',0,'jump');assert(c.sample()[0].jump);c.release('p1');c.set('p2',0,'jump');c.release('p2');assert.equal(c.sample()[0].jump,false,'releases between engine steps');assert.equal(c.sample()[0].jump,true,'next edge not lost');assert(!c.sample()[0].jump);
c.set('p1',0,'jump');c.set('k1',0,'jump');assert(c.sample()[0].jump);c.release('p1');assert(c.sample()[0].jump,'other held source remains');c.clear();
c.set('x',0,'right');c.set('x',0,'left');assert.equal(c.sample()[0].right,undefined);assert(c.sample()[0].left);c.clear();
let a=E.begin(E.make(0));E.tick(a,E.STEP,[{},{}]);c.set('tap',0,'jump');c.release('tap');E.tick(a,E.STEP,c.sample());assert(a.players[0].vy<0,'real engine received quick tap');c.clear();
// Identical sequence of held inputs produces exactly identical engine states.
const s1=E.begin(E.make(0)),s2=E.begin(E.make(0)),controller=C.create();
for(let t=0;t<800;t++){
 const i=t<240?{right:true}:t===240?{jump:true}:t>410&&t<600?{left:true}:{};
 for(const act of ['left','right','jump']){if(i[act])controller.set(act,0,act);else controller.release(act)}
 E.tick(s1,E.STEP,[i,{}]);E.tick(s2,E.STEP,controller.sample());assert.deepEqual(s1,s2,'held-input timing '+t)
}
const gate=C.cue(['switch','jump'],10,null);assert.equal(gate.sound,'gate');assert.equal(C.cue(['land','jump'],10.1,gate),null);assert.equal(C.cue(['collect'],10.2,gate).sound,'pickup');assert.equal(C.cue(['fall','collect'],10.1,gate).sound,'fall');assert.equal(C.cue(['land'],11,gate).sound,'land');
const fx=['seal','gate','bridge','pad','exit','fall'].map((kind,i)=>({kind,time:2,x:25+i*20,y:45,role:i%2}));
const first=Scene.feedback(fx,2.15);for(const k of fx.map(x=>x.kind))assert(first.includes('data-feedback="'+k+'"'));assert.equal(Scene.feedback(fx,3),'');assert.equal(Scene.feedback(fx,1),'');
const room=E.make(0),reduced=Scene.overlay(room,0,true,true);assert(reduced.includes('data-character="0"')&&reduced.includes('data-character="1"'));
console.log('PASS short taps, role independence, cancellation/drag release, rearm, held inputs identical engine state, prioritized cues, timed world feedback');
