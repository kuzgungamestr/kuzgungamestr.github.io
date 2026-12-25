'use strict';
const assert=require('node:assert/strict'),R=require('../../serit-kacisi/engine.js'),F=require('../../serit-kacisi/feel.js');
const q=F.create();assert(q.set(1,'boost'));q.release(1);assert.deepEqual(q.read(true),{boost:true,brake:false});assert.deepEqual(q.read(true),{boost:false,brake:false});
q.set(2,'boost');q.set('key-w','boost');q.release(2);assert(q.read(true).boost);assert(q.read(true).boost);q.release('key-w');assert(!q.read(true).boost);
q.set(3,'brake');q.release(3,true);assert(!q.read(true).brake);
q.set(4,'boost');q.set(5,'brake');assert.deepEqual(q.read(true),{boost:true,brake:true});assert.deepEqual(q.clear(),[4,5]);assert.deepEqual(q.read(true),{boost:false,brake:false});
const a=R.start(R.create(0)),b=R.start(R.create(0));q.set('w','boost');for(let i=0;i<1400;i++){if(i===500){q.set('s','brake')}if(i===600){q.release('s')}if(i===700){q.release('w')}R.tick(a,1/120,{boost:i<700,brake:i>=500&&i<600});R.tick(b,1/120,q.read(true));}assert.deepEqual(a,b);
const split=F.choose(['clear'],'boost',1);assert.equal(split.event,'split');const crash=F.choose(['hit','clear'],'brake',1.02,split);assert.equal(crash.event,'crash');assert.equal(F.choose(['clear'],'boost',1.1,crash),null);assert.equal(F.choose([],'brake',1.7,crash).event,'brake');
console.log('Rally input tap, mixed sources, cancellation, 1400 tick exact parity, priority feedback PASS');
