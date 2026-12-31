'use strict';
// Ölçüm izni satırı: ne zaman sorar, eski cevapları nasıl okur, nereye yerleşir.
const assert=require('node:assert/strict'),{KEY,read,makeFlow,spot,touch}=require('../olcum-izni.js');
const box=o=>{const k=Object.keys(o);return {length:k.length,key:i=>k[i],getItem:x=>o[x]??null}};
const old='hrafel.game.measurement.v1.',cati=old+'cati-kuryesi',ref='hrafel.game.posthog.consent.v1';
assert.equal(read(box({}),cati,false),null);
assert.equal(read(box({[KEY]:'yes',[cati]:'no'}),cati,false),'yes','ortak cevap once gelir');
assert.equal(read(box({[cati]:'yes'}),cati,false),'yes');
assert.equal(read(box({[cati]:'yes'}),old+'kazi-var',false),null,'eski evet baska oyuna tasinmaz');
for(const k of [cati,ref])assert.equal(read(box({[k]:'no'}),old+'kazi-var',false),'no','eski hayir her yerde gecerli');
assert.equal(read(box({[cati+'.qa']:'no',[KEY+'.qa']:'yes'}),cati,false),null,'deneme cevabi gercege karismaz');
assert.equal(read(box({[cati]:'no',[KEY]:'no'}),cati,true),null);
assert.equal(read({getItem(){throw Error()}},cati,false),null);

function run(){let t=0,asked=[],hides=0;const f=makeFlow({clock:()=>t,ask:()=>asked.push(t),hide:()=>hides++});return {f,asked,get hides(){return hides},go(phase,sec,active=true){for(let i=0;i<sec*10;i++){t+=100;f.tick(phase,active)}}}}
let x=run();x.go('menu',30);x.go('play',120);x.go('pause',60);x.go('play',5);assert.equal(x.asked.length,0,'oynarken ve molada asla');
x.go('result',1);assert.equal(x.asked.length,0);x.go('result',1);assert.equal(x.asked.length,1,'tur bitince bir kez');x.go('result',60);assert.equal(x.asked.length,1);
x=run();x.go('play',2);x.go('result',10);assert.equal(x.asked.length,0,'iki saniyelik tur sayilmaz');
x=run();x.go('play',30);x.go('result',.5);x.go('play',1);x.go('pause',3);assert.equal(x.asked.length,0,'hemen yeniden baslayana sorulmaz');
x=run();x.go('play',20);x.go('menu',10);assert.equal(x.asked.length,0);x.go('play',30);x.go('menu',3);assert.equal(x.asked.length,1,'uzun oyundan menuye donus');
x=run();x.go('play',100,false);x.go('menu',5);assert.equal(x.asked.length,0,'tanitim oynanmis sayilmaz');
x=run();x.f.finish();x.go('play',60);x.go('result',10);assert.equal(x.asked.length,0,'cevap verildiyse sorma');

const view={width:390,height:844,safe:34},line={width:370,height:64},R=(left,top,w,h)=>({left,top,right:left+w,bottom:top+h});
const inside=(p,taken)=>{const r=R(p.x,p.y,line.width,line.height);assert(r.top>=0&&r.bottom<=view.height-view.safe&&r.left>=0&&r.right<=view.width);assert(!taken.some(t=>touch(r,t)))};
let p=spot([],line,view);assert.equal(p.y,844-34-10-64);
const again=[R(20,700,350,60),R(20,770,170,50),R(200,770,170,50)];p=spot(again,line,view);inside(p,again);assert(p.y<700-64);
assert.equal(spot([R(0,0,390,844)],line,view),null,'bos yer yoksa hic gorunme');
p=spot([R(500,700,440,100)],{width:430,height:64},{width:1440,height:900,safe:0});assert.equal(p.y,826);
p=spot([R(500,830,440,60)],{width:430,height:64},{width:1440,height:900,safe:0});assert.equal(p.x,1000,'bilgisayarda kose');assert(p.edge);assert(!spot(again,line,view).edge);
console.log('PASS ölçüm izni: zamanlama, eski cevaplar, boş yer');
