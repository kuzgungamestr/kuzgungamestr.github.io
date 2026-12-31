const vm=require('vm'), fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const code=fs.readFileSync(path.join(__dirname,'../sound.js'),'utf8');
async function make(profile='',stored='off'){
 const events={},winEvents={},reads=[],plays=[],stops=[],gains=[],ranges=[];let tick=100;
 const state={enabled:stored};const button={textContent:'',setAttribute(p,v){this[p]=v},disabled:false};
 const document={documentElement:{dataset:{soundProfile:profile}},querySelectorAll:()=>[button],hidden:false,readyState:'complete',addEventListener(n,f){(events[n]??=[]).push(f)}};
 const localStorage={getItem:()=>state.enabled,setItem(k,v){state.enabled=v}};
 const fetch=async filename=>{reads.push(filename);assert.ok(fs.existsSync(path.join(__dirname,'..','..',filename)));return{ok:true,arrayBuffer:async()=>({filename,duration:60})}};
 class AudioContext{
  constructor(){this.state='suspended';this.destination={}}
  async resume(){this.state='running'}
  async decodeAudioData(b){return b}
  createGain(){const g={gain:{value:null},connect(){},disconnect(){}};gains.push(g);return g}
  createBufferSource(){return{buffer:null,connect(){},disconnect(){},start(when=0,offset=0,duration){plays.push(this.buffer.filename);ranges.push({file:this.buffer.filename,offset,duration})},stop(){stops.push(this.buffer.filename);this.onended?.()}}}
 }
 const ctx={document,localStorage,fetch,performance:{now:()=>tick},window:{AudioContext,addEventListener(n,f){(winEvents[n]??=[]).push(f)}},Map,Set};
 vm.runInNewContext(code,ctx);
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 const play=async name=>{tick+=90;ctx.window.KuzgunSound.play(name);await flush()};
 const toggle=async (trusted=true)=>{tick+=90;for(const f of events.click)f({isTrusted:trusted,target:{closest:()=>button}});await flush()};
 const input=async()=>{tick+=90;for(const f of events.pointerdown)f({isTrusted:true});await flush()};
 return {document,reads,plays,stops,gains,ranges,button,state,events,winEvents,play,toggle,input,flush,ambience:async v=>{ctx.window.KuzgunSound.ambience(v);await flush()}}
}
(async()=>{
 const manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'../sfx/WORLD-SOUNDS.json'),'utf8')),hashOwners=new Map();
 assert.equal(Object.keys(manifest).length,14);
 for(const [name,world] of Object.entries(manifest)){for(const [event,arr] of Object.entries(world.events)){assert.equal(arr.length,world.sources[event].length);arr.forEach(([offset,dur],i)=>{assert(offset>=0&&dur>0&&offset+dur<=world.duration+.001);const h=world.sources[event][i].pcm_sha256;assert(!hashOwners.has(h)||hashOwners.get(h)===name,'cross-game exact PCM duplicate');hashOwners.set(h,name)})}
  const g=await make(name);assert.equal(g.reads.length,0);await g.play('click');assert.equal(g.plays.length,0);await g.toggle(false);assert.equal(g.reads.length,0);await g.toggle();
  assert.equal(g.reads.length,1,name+' one audio pack');assert.equal(g.plays[0],'/portal/sfx/'+world.file+'.mp3');
  // Every event uses its own explicit sample range; rotation also verified.
  for(const [event,arr] of Object.entries(world.events)){const prior=event==='click'?1:0;for(let i=0;i<arr.length;i++){await g.play(event);const r=g.ranges.at(-1),expected=arr[(i+prior)%arr.length];assert.equal(r.file,'/portal/sfx/'+world.file+'.mp3');assert(Math.abs(r.offset-expected[0])<1e-6);assert(Math.abs(r.duration-expected[1])<1e-6)}}
  assert(g.stops.length>=1||g.plays.length<=4,'voice cap');let n=g.plays.length;await g.toggle();await g.play('click');assert.equal(g.plays.length,n);assert.equal(g.state.enabled,'off');assert.equal(g.button['aria-pressed'],'false');
 }
 assert.equal(hashOwners.size,122,'distinct physical samples');
 const mix=JSON.parse(fs.readFileSync(path.join(__dirname,'../sfx/MIX-LEVELS.json'),'utf8'));assert.equal(mix.measurements.length,122);for(const m of mix.measurements){assert(m.playback_peak<=.22001&&m.gain>0&&m.gain<=4);assert.equal(mix.events[m.game][m.event][m.variant],m.gain)}
 const restored=await make('plaka','on');assert.equal(restored.reads.length,0);await restored.play('start');assert.equal(restored.plays.length,0);await restored.input();await restored.play('start');assert.equal(restored.plays.length,1);restored.document.hidden=true;restored.events.visibilitychange.forEach(fn=>fn());const c=restored.plays.length;await restored.play('win');assert.equal(restored.plays.length,c);
 const other=await make('');await other.toggle();await other.play('confirm');await other.play('wrong');assert.equal(other.plays.at(-2),'/portal/sfx/thunk.mp3');assert.equal(other.plays.at(-1),'/portal/sfx/reject.mp3');
 for(const name of ['nobet','serit']){const a=await make(name);await a.ambience(true);assert.equal(a.reads.length,0);await a.toggle();await a.flush();assert(a.plays.some(x=>x.includes(name==='nobet'?'booth-vent':'road-interior')),name+' loop starts');await a.ambience(false);assert(a.stops.some(x=>x.includes(name==='nobet'?'booth-vent':'road-interior')),name+' stop');await a.ambience(true);await a.toggle();assert.equal(a.state.enabled,'off');let n=a.plays.length;await a.ambience(true);assert.equal(a.plays.length,n)}
 console.log('14 unique world packs / all 122 event variants / no cross-game PCM duplicates / both ambience lifecycle mock tests PASS');
 console.log('PASS audio event profile routes, alternating recordings, gesture gate, untrusted ignored, persistent opt-in without autoplay, mute, visibility halt, 4 voice limit, legacy fallback (mocked WebAudio).');
})().catch(e=>{console.error(e);process.exitCode=1})
