const vm=require('vm'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const cfgCode=fs.readFileSync(path.join(__dirname,'../audio-profiles.js'),'utf8'),code=fs.readFileSync(path.join(__dirname,'../game-audio.js'),'utf8');
async function make(fx='on',preference=null){
 const events={},winEvents={},starts=[],stops=[],fetched=[],gains=[];let t=1000;const states=new Map([['kuzgun-portal-sound-v1',fx]]);if(preference)states.set('kuzgun-portal-music-v1',JSON.stringify(preference));
 const b=()=>({textContent:'',disabled:false,setAttribute(k,v){this[k]=v}}),effect=b(),music=b(),volume=b();
 const document={documentElement:{dataset:{soundProfile:'plaka'}},hidden:false,readyState:'complete',querySelectorAll:s=>s==='[data-sound-toggle]'?[effect]:s==='[data-music-toggle]'?[music]:[volume],addEventListener(n,f){(events[n]??=[]).push(f)}};
 class AC{constructor(){this.state='suspended';this.destination={};this.currentTime=5}resume(){this.state='running';return Promise.resolve()}createGain(){let g={gain:{value:0},connect(){},disconnect(){}};gains.push(g);return g}decodeAudioData(b){return Promise.resolve(b)}createBufferSource(){return {buffer:null,loop:false,connect(){},disconnect(){},start(...args){starts.push({file:this.buffer.file,loop:this.loop,args})},stop(){stops.push(this.buffer.file);this.onended?.()}}}}
 const ctx={document,localStorage:{getItem:k=>states.get(k)??null,setItem:(k,v)=>states.set(k,v)},fetch:async file=>{fetched.push(file);assert(fs.existsSync(path.join(__dirname,'../..',file)));return{ok:true,arrayBuffer:async()=>({file,duration:file.includes('music')?29.412:2.309})}},performance:{now:()=>t},window:{AudioContext:AC,addEventListener(n,f){(winEvents[n]??=[]).push(f)}},Map,Set};
 vm.runInNewContext(cfgCode,ctx);vm.runInNewContext(code,ctx);
 const flush=()=>new Promise(r=>setImmediate(r)),fire=async(n,sel='',trusted=true)=>{t+=500;for(const f of events[n]||[])f({isTrusted:trusted,target:{closest:x=>x===sel?{}:null}});await flush()};
 const play=async e=>{t+=500;ctx.window.KuzgunSound.play(e);await flush()};
 return {ctx,document,effect,music,starts,stops,fetched,gains,states,fire,play,flush,setActive:async(on,reset)=>{ctx.window.KuzgunMusic.setActive(on,reset);await flush()}}
}
(async()=>{
 let a=await make();assert.equal(a.music['aria-pressed'],'true');await a.setActive(true);assert.equal(a.starts.length,0);await a.fire('pointerdown','',false);assert.equal(a.fetched.length,0);await a.fire('pointerdown');assert.equal(a.starts.filter(x=>x.loop).length,1);assert.equal(a.fetched.length,2);
 await a.play('click');assert.equal(a.starts.length,1,'unnecessary click stays silent');
 for(const k of ['start','confirm','wrong','tick','timeout','finish','series','round','win'])await a.play(k);
 assert.equal(a.starts.filter(x=>!x.loop).length,9);assert(a.starts.filter(x=>!x.loop).every(x=>x.file.includes('plaka-fx')));assert(a.starts.filter(x=>!x.loop).every(x=>x.args[1]+x.args[2]<=2.309));
 let n=a.starts.length;await a.fire('click','[data-sound-toggle]');await a.play('confirm');assert.equal(a.starts.length,n);assert(!a.stops.includes('/portal/audio/plaka-music-v1.mp3'));
 await a.fire('click','[data-music-toggle]');assert(a.stops.includes('/portal/audio/plaka-music-v1.mp3'));await a.fire('click','[data-music-toggle]');assert.equal(a.starts.filter(x=>x.loop).length,2);await a.setActive(false);assert.equal(a.stops.filter(x=>x.includes('music')).length,2);
 await a.setActive(true);assert.equal(a.starts.filter(x=>x.loop).length,3);a.document.hidden=true;await a.fire('visibilitychange');n=a.starts.length;a.document.hidden=false;await a.setActive(true);assert.equal(a.starts.length,n);await a.fire('pointerdown');assert.equal(a.starts.filter(x=>x.loop).length,4);
 let b=await make('off');assert.equal(b.music['aria-pressed'],'false');await b.setActive(true);await b.fire('pointerdown');assert.equal(b.starts.length,0);await b.fire('click','[data-music-toggle]');assert.equal(b.starts.filter(x=>x.loop).length,1);await b.play('correct');assert.equal(b.starts.length,1);
 let c=await make();await c.fire('pointerdown');const before=c.starts.length;c.ctx.window.KuzgunSound.play('confirm');c.ctx.window.KuzgunSound.clear();await c.flush();assert.equal(c.starts.length,before,'pending cue cannot enter a new trial');await c.play('confirm');assert.equal(c.starts.length,before+1);const stopBefore=c.stops.length;c.ctx.window.KuzgunSound.clear();assert.equal(c.stops.length,stopBefore+1,'active cue cleared');
 console.log('PASS separate toggles, actual configured cue ranges, gesture gate, no click, 6 cues, alias routing, one FX at a time, pause/resume, mute and hidden tab, legacy silence preserved (mock)');
})().catch(e=>{console.error(e);process.exitCode=1});
