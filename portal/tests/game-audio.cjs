const vm=require('vm'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const cfgCode=fs.readFileSync(path.join(__dirname,'../audio-profiles.js'),'utf8'),code=fs.readFileSync(path.join(__dirname,'../game-audio.js'),'utf8');
async function make(fx='on',preference=null,options={}){
 const events={},winEvents={},starts=[],stops=[],fetched=[],gains=[];let t=1000,ac;const states=new Map([['kuzgun-portal-sound-v1',fx]]);if(preference)states.set('kuzgun-portal-music-v1',JSON.stringify(preference));
 const b=()=>({textContent:'',disabled:false,setAttribute(k,v){this[k]=v}}),effect=b(),music=b(),volume=b(),soundStart=b();
 const document={documentElement:{dataset:{soundProfile:options.profile||'plaka'}},hidden:false,readyState:'complete',querySelectorAll:s=>s==='[data-sound-toggle]'?[effect]:s==='[data-music-toggle]'?[music]:s==='[data-play-with-sound]'?[soundStart]:[volume],addEventListener(n,f){(events[n]??=[]).push(f)}};
 class AC{constructor(){this.state='suspended';this.destination={};this.currentTime=5;ac=this}resume(){this.state='running';return Promise.resolve()}createGain(){let g={gain:{value:0,setValueAtTime(){},linearRampToValueAtTime(){}},connect(){},disconnect(){}};gains.push(g);return g}decodeAudioData(b){return options.decode?options.decode(b):Promise.resolve(b)}createBufferSource(){return {buffer:null,loop:false,connect(){},disconnect(){},start(...args){starts.push({file:this.buffer.file,loop:this.loop,from:this.loopStart,to:this.loopEnd,args})},stop(){stops.push(this.buffer.file);this.onended?.()}}}}
 if(options.speaker)document.querySelector=()=>({click(){ctx.window.Ses.acik=!ctx.window.Ses.acik}});
 const ctx={document,setTimeout:options.setTimeout||setTimeout,clearTimeout:options.clearTimeout||clearTimeout,AbortController,localStorage:{getItem:k=>states.get(k)??null,setItem:(k,v)=>states.set(k,v)},fetch:async (file,init)=>{fetched.push(file);assert(fs.existsSync(path.join(__dirname,'../..',file)));if(options.fetch)return options.fetch(file,init);return{ok:true,arrayBuffer:async()=>({file,duration:file.includes('music')?80:options.fxDuration||60})}},performance:{now:()=>t},window:{...(options.speaker?{Ses:{acik:true}}:{}),AudioContext:AC,addEventListener(n,f){(winEvents[n]??=[]).push(f)}},Map,Set};
 vm.runInNewContext(cfgCode,ctx);vm.runInNewContext(code,ctx);
 const flush=()=>new Promise(r=>setImmediate(r)),fire=async(n,sel='',trusted=true)=>{t+=500;for(const f of events[n]||[])f({isTrusted:trusted,target:{closest:x=>x===sel?{}:null}});await flush()};
 const play=async e=>{t+=500;ctx.window.KuzgunSound.play(e);await flush()};
 return {ctx,document,effect,music,soundStart,starts,stops,fetched,gains,states,fire,play,flush,advance:dt=>{t+=dt;if(ac)ac.currentTime+=dt/1000},storage:async(k,v)=>{states.set(k,v);for(const f of winEvents.storage||[])f({key:k,newValue:v});await flush()},setActive:async(on,reset)=>{ctx.window.KuzgunMusic.setActive(on,reset);await flush()}}
}
(async()=>{
 const ilk=await make(null);assert.equal(ilk.effect['aria-pressed'],'true','effects on by default');assert.equal(ilk.music['aria-pressed'],'true','music on by default');assert.equal(ilk.fetched.length,0,'nothing before a gesture');await ilk.fire('pointerdown');assert.equal(ilk.starts.filter(x=>x.loop).length,1,'the first touch in the menu starts the music');assert.equal(ilk.gains[1].gain.value,.4*.85);await ilk.setActive(false,true);await ilk.setActive(true);assert.equal(ilk.starts.filter(x=>x.loop).length,1,'menu and game share one running piece');await ilk.play('confirm');assert.equal(ilk.starts.length,2);
 // Only an "off" chosen after the change counts; an older record held the old default. A moved volume survives.
 const eski=await make('on',{enabled:false,volume:.5});assert.equal(eski.music['aria-pressed'],'true');assert.equal((await make('on',{enabled:false,volume:.2})).music['aria-pressed'],'true');
 const kapali=await make('on',{enabled:false,volume:.5,v:2});assert.equal(kapali.music['aria-pressed'],'false');await kapali.fire('pointerdown');assert.equal(kapali.starts.length,0);
 await ilk.fire('click','[data-music-toggle]');assert.deepEqual(JSON.parse(ilk.states.get('kuzgun-portal-music-v1')),{enabled:false,volume:.4,v:2});
 for(const n of ['pointerup','touchend']){const x=await make();await x.fire(n);assert.equal(x.starts.filter(y=>y.loop).length,1,n)}
 // Rebuilt games: the speaker button silences the music as well, and the music button wakes both.
 {const r=await make('on',null,{speaker:true});await r.fire('pointerdown');assert.equal(r.starts.filter(x=>x.loop).length,1);r.ctx.window.Ses.acik=false;await r.fire('click','[data-ses]');await new Promise(f=>setTimeout(f,5));assert.equal(r.stops.length,1);assert.equal(r.music['aria-pressed'],'false');await r.fire('pointerdown');assert.equal(r.starts.length,1);await r.fire('click','[data-music-toggle]');assert.equal(r.ctx.window.Ses.acik,true);assert.equal(r.starts.length,2);assert.equal(r.music['aria-pressed'],'true')}
 let a=await make('on',{enabled:true,volume:.5});assert.equal(a.music['aria-pressed'],'true');await a.setActive(true);assert.equal(a.starts.length,0);await a.fire('pointerdown','',false);assert.equal(a.fetched.length,0);await a.fire('pointerdown');assert.equal(a.starts.filter(x=>x.loop).length,1);assert.equal(a.fetched.length,2);
 await a.play('click');assert.equal(a.starts.length,1,'unnecessary click stays silent');
 for(const k of ['start','confirm','wrong','tick','timeout','finish','series','round','win'])await a.play(k);
 assert.equal(a.starts.filter(x=>!x.loop).length,9);assert(a.starts.filter(x=>!x.loop).every(x=>x.file.includes('plaka-fx')));assert(a.starts.filter(x=>!x.loop).every(x=>x.args[1]+x.args[2]<=12));
 let n=a.starts.length;await a.fire('click','[data-sound-toggle]');await a.play('confirm');assert.equal(a.starts.length,n);assert(!a.stops.includes('/portal/audio/plaka-music-v2.mp3'));
 await a.fire('click','[data-music-toggle]');assert(a.stops.includes('/portal/audio/plaka-music-v2.mp3'));await a.fire('click','[data-music-toggle]');assert.equal(a.starts.filter(x=>x.loop).length,2);await a.setActive(false);assert.equal(a.stops.filter(x=>x.includes('music')).length,2);
 await a.setActive(true);assert.equal(a.starts.filter(x=>x.loop).length,3);a.document.hidden=true;await a.fire('visibilitychange');n=a.starts.length;a.document.hidden=false;await a.setActive(true);assert.equal(a.starts.length,n);await a.fire('pointerdown');assert.equal(a.starts.filter(x=>x.loop).length,4);
 let b=await make('off',{enabled:false,volume:.5,v:2});assert.equal(b.music['aria-pressed'],'false');await b.setActive(true);await b.fire('pointerdown');assert.equal(b.starts.length,0);await b.fire('click','[data-music-toggle]');assert.equal(b.starts.filter(x=>x.loop).length,1);await b.play('correct');assert.equal(b.starts.length,1);
 let c=await make();await c.fire('pointerdown');const before=c.starts.length;c.ctx.window.KuzgunSound.play('confirm');c.ctx.window.KuzgunSound.clear();await c.flush();assert.equal(c.starts.length,before,'pending cue cannot enter a new trial');await c.play('confirm');assert.equal(c.starts.length,before+1);const stopBefore=c.stops.length;c.ctx.window.KuzgunSound.clear();assert.equal(c.stops.length,stopBefore+1,'active cue cleared');

 const F='kuzgun-portal-sound-v1',U='kuzgun-portal-music-v1',fxFile='/portal/audio/plaka-fx-v2.mp3',musicFile='/portal/audio/plaka-music-v2.mp3';
 const response=file=>({ok:true,arrayBuffer:async()=>({file,duration:file.includes('music')?80:60})});
 const count=(a,file)=>a.fetched.filter(f=>f===file).length;
 const loops=a=>a.starts.filter(x=>x.loop),cues=a=>a.starts.filter(x=>!x.loop);
 let failures=new Map([[fxFile,1],[musicFile,1]]);
 const failThenPass=file=>{if(failures.get(file)>0){failures.set(file,failures.get(file)-1);return Promise.reject(Error('offline'))}return Promise.resolve(response(file))};
 let d=await make('on',{enabled:true,volume:.4},{fetch:failThenPass});
 await d.setActive(true);await d.fire('pointerdown');assert.equal(d.starts.length,0);assert.equal(d.effect.disabled,false);assert.equal(d.music.disabled,false);assert.match(d.effect['aria-label'],/Yeniden dene/);assert.match(d.music['aria-label'],/Yeniden dene/);
 for(let i=0;i<4;i++){await d.fire('pointerdown');await d.setActive(true);await d.play('confirm')}
 assert.equal(count(d,fxFile),1);assert.equal(count(d,musicFile),1,'no automatic retry loop');
 await d.fire('click','[data-sound-toggle]');assert.equal(count(d,fxFile),2);assert.equal(count(d,musicFile),1);assert.equal(d.states.get(F),'on');await d.play('confirm');assert.equal(cues(d).length,1);
 await d.setActive(false);await d.fire('click','[data-music-toggle]');assert.equal(count(d,musicFile),2);assert.equal(loops(d).length,0,'retry may preload paused but never play');assert.deepEqual(JSON.parse(d.states.get(U)),{enabled:true,volume:.4});
 await d.setActive(true);assert.equal(loops(d).length,1);d.advance(4200);await d.setActive(false);await d.setActive(true);assert(loops(d)[1].args[1]>=4.19,'pause offset');
 {const l=d.ctx.window.KuzgunAudioProfiles.plaka.loop,x=loops(d).at(-1);assert.deepEqual([x.from,x.to],[...l]);const was=x.args[1];d.advance((l[1]-l[0]+3)*1000);await d.setActive(false);await d.setActive(true);assert(Math.abs(loops(d).at(-1).args[1]-was-3)<.01,'resume wraps inside the loop')}
 // Decode failure is reported with the same retry UI; turning off the other channel works.
 let decodeOnce=true;let e=await make('on',{enabled:true,volume:.5},{fetch:async f=>response(f),decode:b=>{if(b.file===musicFile&&decodeOnce){decodeOnce=false;throw Error('decode')};return Promise.resolve(b)}});
 await e.setActive(true);await e.fire('pointerdown');assert.match(e.music['aria-label'],/Yeniden dene/);await e.play('confirm');assert.equal(cues(e).length,1);await e.fire('click','[data-music-toggle]');assert.equal(loops(e).length,1);assert.equal(count(e,musicFile),2);
 // Delayed fetch across rapid on/off, pause, hide; only the latest intended playback is allowed.
 let releaseMusic,releaseFx;
 let z=await make('on',{enabled:true,volume:.5},{fetch:f=>new Promise(resolve=>{if(f===musicFile)releaseMusic=()=>resolve(response(f));else releaseFx=()=>resolve(response(f))})});
 await z.setActive(true);await z.fire('pointerdown');assert.match(z.music['aria-label'],/yükleniyor/);await z.play('confirm');await z.fire('click','[data-music-toggle]');await z.fire('click','[data-music-toggle]');await z.setActive(false);z.document.hidden=true;await z.fire('visibilitychange');releaseMusic();releaseFx();await z.flush();assert.equal(z.starts.length,0);assert.equal(count(z,musicFile),1);assert.equal(count(z,fxFile),1);z.document.hidden=false;await z.setActive(true);assert.equal(z.starts.length,0);await z.fire('pointerdown');assert.equal(loops(z).length,1);await z.play('confirm');assert.equal(cues(z).length,1);
 // An error that arrives after the channel is switched off must not report enabled.
 let rejectLate;let w=await make('off',{enabled:true,volume:.5},{fetch:f=>new Promise((_,reject)=>{rejectLate=reject})});await w.setActive(true);await w.fire('pointerdown');await w.fire('click','[data-music-toggle]');rejectLate(Error('late failure'));await w.flush();assert.equal(w.music.textContent,'♫ Müzik kapalı');assert.equal(w.music['aria-pressed'],'false');
 // A stuck request becomes a retryable error. Late completion cannot replace the retry's buffer.
 let timerId=0,callbacks=new Map(),firstResolve,aborted=false,attempts=0;
 let slow=await make('off',{enabled:true,volume:.5},{setTimeout:f=>{callbacks.set(++timerId,f);return timerId},clearTimeout:id=>callbacks.delete(id),fetch:(file,init)=>{if(++attempts===1){init.signal.addEventListener('abort',()=>{aborted=true});return new Promise(resolve=>{firstResolve=resolve})}return Promise.resolve(response(file))}});
 await slow.setActive(true);await slow.fire('pointerdown');assert.equal(loops(slow).length,0);assert.equal(callbacks.size,1);for(const f of callbacks.values())f();await slow.flush();assert.equal(aborted,true);assert.match(slow.music['aria-label'],/Yeniden dene/);await slow.fire('click','[data-music-toggle]');assert.equal(loops(slow).length,1);firstResolve(response(musicFile));await slow.flush();assert.equal(loops(slow).length,1);assert.equal(slow.music['aria-label'],'♫ Müzik açık');assert.equal(callbacks.size,0);
 // Cross-tab preferences respect the current active/hidden state and volume.
 await d.storage(U,JSON.stringify({enabled:false,volume:.17,v:2}));assert.equal(d.music.textContent,'♫ Müzik kapalı');assert.equal(d.gains[1].gain.value,.17*.85);await d.storage(F,'off');assert.equal(d.effect['aria-pressed'],'false');
 // Fresh session stays silent unless explicitly opting in to both channels.
 let fresh=await make('off',{enabled:false,volume:.35,v:2});assert.equal(fresh.soundStart.hidden,false);await fresh.setActive(true);await fresh.fire('pointerdown');assert.equal(fresh.starts.length,0);await fresh.fire('click','[data-play-with-sound]',false);assert.equal(fresh.starts.length,0);await fresh.fire('click','[data-play-with-sound]');assert.equal(fresh.states.get(F),'on');assert.deepEqual(JSON.parse(fresh.states.get(U)),{enabled:true,volume:.35,v:2});assert.equal(fresh.soundStart.hidden,true);assert.equal(loops(fresh).length,1);await fresh.play('wrong');assert.equal(cues(fresh).length,1);
 // Final wrong cue plays its full .489 s; result is queued, not a gameplay wait.
 let timers=new Map(),id=0;let q=await make('on',{enabled:true,volume:.5},{setTimeout:(f,ms)=>{timers.set(++id,{f,ms});return id},clearTimeout:i=>timers.delete(i)});
 await q.fire('pointerdown');await q.play('wrong');q.advance(360);q.ctx.window.KuzgunSound.play('round',true);await q.flush();assert.equal(cues(q).length,1);assert.equal(q.stops.length,0);
 let queued=[...timers.values()][0];assert(queued.ms>=129&&queued.ms<=160, 'queue preserves remaining tail');q.advance(queued.ms);timers.clear();queued.f();assert.equal(cues(q).length,2);assert(q.stops.length<=1,'only a soft fade of the old tail');
 await q.play('wrong');q.advance(360);q.ctx.window.KuzgunSound.play('round',true);await q.flush();assert.equal(timers.size,1);q.ctx.window.KuzgunSound.clear();assert.equal(timers.size,0,'rematch/menu/mute cancels pending result');
 // Every game profile loads only its own loop and plays every configured effect region.
 const profiles=d.ctx.window.KuzgunAudioProfiles;let total=0;
 for(const [profile,cfg] of Object.entries(profiles)){
  const q=await make('on',{enabled:true,volume:.5},{profile,fxDuration:60});await q.setActive(true);await q.fire('pointerdown');assert.deepEqual(q.fetched.slice().sort(),[cfg.music,cfg.effects].sort());assert.equal(loops(q).length,1);for(const name of Object.keys(cfg.events)){await q.play(name);total++}assert.equal(cues(q).length,Object.keys(cfg.events).length);assert(cues(q).every(x=>x.file===cfg.effects));await q.setActive(false);assert.equal(q.stops.filter(x=>x===cfg.music).length,1)
 }
 assert.equal(total,75);
 // Several recorded takes per event: never the same one twice in a row; different events overlap, a big moment fades the rest.
 const v=await make('on',null,{profile:'tavla',fxDuration:60});await v.fire('pointerdown');let prior=-1;for(let i=0;i<20;i++){await v.play('move');const o=cues(v).at(-1).args[1];assert.notEqual(o,prior,'same take repeated');prior=o}
 const before2=v.stops.length;await v.play('roll');assert.equal(v.stops.length,before2,'different sounds overlap');await v.play('win');assert(v.stops.length>before2,'a win fades the small sounds');
 console.log('PASS two independent manual retries, offline/decode errors, no polling, pause/preload, late fetch, hide/rapid toggles, storage, all 15 profiles/75 cues');
 console.log('PASS separate toggles, actual configured cue ranges, gesture gate, no click, 6 cues, alias routing, one FX at a time, pause/resume, mute and hidden tab, legacy silence preserved (mock)');
})().catch(e=>{console.error(e);process.exitCode=1});
