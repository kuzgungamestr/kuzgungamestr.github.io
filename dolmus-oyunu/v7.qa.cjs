const A=require('node:assert/strict'),M=require('./surus-motoru.js'),vm=require('node:vm'),fs=require('node:fs');
const book=M.account();
for(const [key,,price] of M.shop){
 book.cash=price-1;A(!M.buy(book,key));book.cash++;A(M.buy(book,key));A.equal(book.cash,0);
 book.cash=5000;A(!M.buy(book,key));A.equal(book.cash,5000)
}
A.deepEqual(book.fleet,[0,1,2]);A(book.gear.license);
const fixture={...M.create(),phase:'done',comfort:77,delivered:1,gear:book.gear,fuel:5.3};
const bill=M.settle(book,fixture);A.equal(bill.satisfaction,84);A.equal(bill.cost,0);A.equal(book.tank,44);A.equal(book.clean,2);A.equal(bill.fleet,50);
const cash=book.cash;M.settle(book,fixture);A.equal(cash,book.cash);
A.equal(M.lines.length,8);
for(let id=0;id<8;id++)for(const guest of [false,true]){
 const s=M.create(id);let ticks=0,wait=0,durations=[],roles=new Set();
 while(s.phase!=='done'&&ticks<24000){
  const r=M.road(s),v=s.speed;
  if(s.phase!=='drive'){wait++;durations[s.index]=(durations[s.index]||0)+1}
  M.step(s,{right:s.lane<.76,accept:guest&&r.offer,door:r.can,brake:r.delta<=r.warn&&v>.3,gas:r.delta>r.warn&&v<10&&r.delta>5});ticks++;
  if(s.phase==='boarding'){
   s.queue.forEach(p=>roles.add(p.role));
   if(s.ticket)A(!s.fare);
   if(s.fare&&s.fare.answer===null)M.pay(s,50-s.fare.price)
  }
 }
 A.equal(s.phase,'done');A.equal(s.missed,0);A.equal(s.served,M.lines[id].stops.length);
 A(Math.abs(s.time-ticks/60)<.001);A.equal(s.errors,0);A.equal(s.change,s.served-1);
 A(Math.max(...durations)<=9*60);
 A.equal(M.finishedScore(s)-M.finishedScore({...s,time:s.time+1}),1);
 console.log(M.lines[id].name,guest?'Kuzgo':'Normal',Math.floor(s.time),'sn',Math.round(wait/60),'sn durak',durations.map(x=>(x/60).toFixed(1)).join(' / '));
}
const controls={},cache={};let radio,utter;
const ctx={window:{SpeechSynthesisUtterance:class{},speechSynthesis:{getVoices:()=>[{localService:true,lang:'tr-TR'}],cancel(){},speak:u=>utter=u}},
 SpeechSynthesisUtterance:class{},setTimeout(f,ms){if(ms===150)f()},Audio:class{constructor(){radio=this}play(){return Promise.resolve()}pause(){}},
 URL:{createObjectURL:f=>'blob:'+f.name,revokeObjectURL(){}},document:{addEventListener(){},getElementById:id=>controls[id]??={setAttribute(){}}},
 localStorage:{getItem:k=>cache[k],setItem:(k,v)=>cache[k]=v}};
vm.runInNewContext(fs.readFileSync(__dirname+'/radyo.js','utf8'),ctx);
const fm=ctx.window.AnkaraFM;fm.scene('play');
controls.pickMusic.onchange({target:{files:['deneme1.mp3','deneme2.wav'].map(name=>({name,type:'audio/mpeg'}))}});
A.equal(radio.src,'blob:deneme1.mp3');controls.level.oninput({target:{value:70}});A.equal(radio.volume,.7);
fm.line('Kaptan');A(radio.volume<.2);utter.onend();A.equal(radio.volume,.7);
controls.favorite.onclick();controls.rotation.onclick();controls.rotation.onclick();radio.onended();A.equal(radio.src,'blob:deneme2.wav');
controls.rotation.onclick();controls.nextTrack.onclick();A.equal(radio.src,'blob:deneme1.mp3');
controls.favorite.onclick();A.equal(controls.rotation.textContent,'Sırayla');A(!JSON.stringify(cache).includes('deneme'));
console.log('V8 PASS · 16 trips, shop, fleet, satisfaction, local audio, ducking, favorites and shuffle');
