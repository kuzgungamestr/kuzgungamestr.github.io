'use strict';
const A=require('node:assert/strict'),D=require('../../cati-kuryesi/game.js'),F=require('../../cati-kuryesi/feel.js'),N=require('../../cati-kuryesi/night.js');
let q=F.create();
q.set(1,1);q.release(1);A.deepEqual(q.sample(),{move:1,jump:false});A.deepEqual(q.sample(),{move:0,jump:false});
q.set(2,1);q.set('key-d',1);q.release(2);A.equal(q.sample().move,1);A.equal(q.sample().move,1);q.release('key-d');A.equal(q.sample().move,0);
q.set(3,'jump');q.release(3);A.equal(q.sample().jump,true);A.equal(q.sample().jump,false);
q.set(4,'jump');q.release(4,true);A.equal(q.sample().jump,false);
q.set(5,-1);q.set(6,'jump');A.deepEqual(q.sample(),{move:-1,jump:true});A.deepEqual(q.sample(),{move:-1,jump:false});q.clear();A.deepEqual(q.sample(),{move:0,jump:false});
q.set(7,-1);q.set(8,1);A.equal(q.sample().move,0);q.clear();
const paths=[[42.8],[36.9,356.6],[42.8,237.4,334.8],[21,285.1],[41.8,153,319.9],[32.9,297,401.3]];
let night=N.fresh(),count=0;
for(let i=0;i<6;i++){const a=D.fresh(i),b=D.fresh(i);q=F.create();q.set('r',1);let j=0;for(let k=0;k<1000&&!a.dead&&!a.done;k++){const jump=j<paths[i].length&&a.x>=paths[i][j];if(jump){j++;q.set('j','jump');q.release('j')}const b0={vy:b.vy,ground:b.ground,parcel:b.parcel};D.tick(a,1,jump);const input=q.sample();D.tick(b,input.move,input.jump);const ev=F.events(b0,b);if(ev.includes('jump'))count++;A.deepEqual(a,b)}A(a.done);night=N.finishAttempt(night,b)}
A.equal(night.delivered,6);A.equal(count,paths.flat().length);
let c=D.fresh(0);for(let k=0;k<200&&c.ground;k++)D.tick(c,1,false);A(!c.ground&&c.coyote>0);let before={vy:c.vy,ground:c.ground,parcel:c.parcel};D.tick(c,1,true);A(F.events(before,c).includes('jump'),'coyote impulse');
const pickup=F.cue(['land','jump','pickup'],1);A.equal(pickup.event,'pickup');A.equal(F.cue(['land'],1.2,pickup),null);A.equal(F.cue(['jump'],1.7,pickup).event,'jump');
let vis=F.visual(['pickup','land'],c,D.zones[0]);A.equal(vis.length,2);A(F.svg(vis,c,D.zones[0]).includes('circle'));A(F.svg(vis,c,D.zones[0],true).includes('r="10"'));
console.log('Courier short inputs, independent sources, cancel, exact 6/6 physics, coyote sound, priority and world feedback PASS');
