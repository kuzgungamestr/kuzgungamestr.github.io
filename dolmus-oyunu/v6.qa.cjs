const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),M=require('./surus-motoru.js');
const controls={},events={},storage={};
let radio;
class Audio{
 constructor(){radio=this}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
}
const ctx={setTimeout:f=>f(),window:{KuzgunMusic:{setActive(on){assert(!on)}}},Audio,
 document:{getElementById:k=>controls[k]??={setAttribute(){}},addEventListener:(k,f)=>events[k]=f},
 localStorage:{getItem:k=>storage[k],setItem:(k,v)=>storage[k]=v}};
const bootstrap=()=>vm.runInNewContext(fs.readFileSync(__dirname+'/radyo.js','utf8'),ctx);
bootstrap();const scene=ctx.window.AnkaraFM.scene;
scene('home');assert(!radio.src);scene('play');assert(!radio.paused,'Müzik açık başlar');controls.fmToggle.onclick();assert(radio.paused);controls.fmToggle.onclick();assert.match(radio.src,/misket/);
radio.onended();assert.match(radio.src,/ah-bir/);controls.nextTrack.onclick();assert.match(radio.src,/sut-ictim/);
radio.onended();assert.match(radio.src,/misket/);controls.prevTrack.onclick();assert.match(radio.src,/sut-ictim/);
controls.rotation.onclick();radio.onended();assert.match(radio.src,/sut-ictim/);
scene('settings');assert(radio.paused);scene('play');assert(!radio.paused);
ctx.document.hidden=true;events.visibilitychange();assert(radio.paused);ctx.document.hidden=false;
controls.station.onclick();bootstrap();ctx.window.AnkaraFM.scene('play');assert(radio.paused);
controls.station.onclick();assert(!radio.paused);assert.match(radio.src,/sut-ictim/);
for(const n of [1,2,3,5,7])for(const out of [0,1,3]){
 let s=M.create();s.phase='boarding';s.queue=Array.from({length:n+out},(_,id)=>({out:id<out,id}));
 s.ticket={first:out,base:15,price:15,answer:null};
 let frames=0,est=0,last=Infinity;
 while(s.phase==='boarding'&&frames<1500){
  M.step(s);
  if(s.fare&&s.phase==='boarding'){
   const left=M.fareSeconds(s);assert(left<=last);last=left;if(!frames)est=left;frames++;
  }
 }
 assert(Math.abs(frames/60-est)<.06);
}
console.log('06 FM PASS · Auto, loop, manual, mute, persist, pause. Fare countdown PASS · 15 queues');
