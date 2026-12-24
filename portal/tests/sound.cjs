const vm=require('vm'), fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const code=fs.readFileSync(path.join(__dirname,'../sound.js'),'utf8');
async function make(profile='',stored='off'){
 const events={},winEvents={},reads=[],plays=[],stops=[],gains=[];let tick=100;
 const state={enabled:stored};const button={textContent:'',setAttribute(p,v){this[p]=v},disabled:false};
 const document={documentElement:{dataset:{soundProfile:profile}},querySelectorAll:()=>[button],hidden:false,readyState:'complete',addEventListener(n,f){(events[n]??=[]).push(f)}};
 const localStorage={getItem:()=>state.enabled,setItem(k,v){state.enabled=v}};
 const fetch=async filename=>{reads.push(filename);assert.ok(fs.existsSync(path.join(__dirname,'..','..',filename)));return{ok:true,arrayBuffer:async()=>({filename})}};
 class AudioContext{
  constructor(){this.state='suspended';this.destination={}}
  async resume(){this.state='running'}
  async decodeAudioData(b){return b}
  createGain(){const g={gain:{value:null},connect(){},disconnect(){}};gains.push(g);return g}
  createBufferSource(){return{buffer:null,connect(){},disconnect(){},start(){plays.push(this.buffer.filename)},stop(){stops.push(this.buffer.filename);this.onended?.()}}}
 }
 const ctx={document,localStorage,fetch,performance:{now:()=>tick},window:{AudioContext,addEventListener(n,f){(winEvents[n]??=[]).push(f)}},Map,Set};
 vm.runInNewContext(code,ctx);
 const flush=()=>new Promise(resolve=>setImmediate(resolve));
 const play=async name=>{tick+=90;ctx.window.KuzgunSound.play(name);await flush()};
 const toggle=async (trusted=true)=>{tick+=90;for(const f of events.click)f({isTrusted:trusted,target:{closest:()=>button}});await flush()};
 const input=async()=>{tick+=90;for(const f of events.pointerdown)f({isTrusted:true});await flush()};
 return {document,reads,plays,stops,gains,button,state,events,winEvents,play,toggle,input,flush,ambience:async v=>{ctx.window.KuzgunSound.ambience(v);await flush()}}
}
(async()=>{
 const p=await make('plaka');assert.equal(p.reads.length,0);assert.equal(p.button['aria-pressed'],'false');await p.play('confirm');assert.equal(p.plays.length,0);
 await p.toggle(false);assert.equal(p.reads.length,0);await p.toggle();assert.equal(p.reads.length,10);assert.equal(p.plays.length,1);assert(p.plays[0].includes('plate-touch'));
 await p.play('start');await p.play('confirm');await p.play('confirm');await p.play('series');await p.play('wrong');await p.play('round');await p.play('win');await p.play('tick');await p.play('timeout');
 assert.deepEqual(p.plays.map(n=>path.basename(n)),['plate-touch.mp3','plate-start.mp3','plate-lock.mp3','plate-lock-alt.mp3','plate-series.mp3','plate-dull.mp3','plate-round.mp3','plate-finish.mp3','plate-tick.mp3','plate-timeout.mp3']);
 assert(p.stops.length>=4,'polyphony cap');
 await p.toggle();const count=p.plays.length;await p.play('win');assert.equal(p.plays.length,count);assert.equal(p.state.enabled,'off');assert.equal(p.button['aria-pressed'],'false');
 const f=await make('fener','on');assert.equal(f.reads.length,0);await f.play('start');assert.equal(f.plays.length,0);await f.input();assert.equal(f.reads.length,10);for(const n of ['start','jump','land','land','land','pickup','gate','confirm','plate','wrong','win'])await f.play(n);
 assert.deepEqual(f.plays.map(n=>path.basename(n)),['stone-plate.mp3','step2.mp3','step1.mp3','step2.mp3','step3.mp3','seal-pickup.mp3','gate-open.mp3','gate-latch.mp3','stone-plate.mp3','stone-fall.mp3','gate-finish.mp3']);
 f.document.hidden=true;f.events.visibilitychange.forEach(fn=>fn());const c=f.plays.length;await f.play('win');assert.equal(f.plays.length,c);
 const other=await make('');await other.toggle();await other.play('confirm');await other.play('wrong');assert.equal(other.plays.at(-2),'/portal/sfx/thunk.mp3');assert.equal(other.plays.at(-1),'/portal/sfx/reject.mp3');
 const cases={
 courier:['click','start','jump','land','step','pickup','crash','win'],dolmus:['click','start','drive','wait','pickup','wrong','win'],football:['click','start','confirm','wall','goal','win','wrong'],kelime:['click','start','confirm','pickup','wrong','win'],mangala:['click','start','card','confirm','pickup','win'],okey:['click','start','card','pickup','win','wrong'],tavla:['click','roll','move','confirm','win'],refleks:['click','confirm','wrong','win'],serit:['click','start','confirm','crash','win','wrong'],nobet:['click','start','page','confirm','wrong','win','tick','timeout'],kutu:['click','start','select','reveal','offer','decision','finish']};
 for(const [name,events] of Object.entries(cases)){const g=await make(name);await g.toggle();let n=g.plays.length;for(const e of events)await g.play(e);assert.equal(g.plays.length,n+events.length,name+' mapping');await g.toggle();n=g.plays.length;await g.play(events[0]);assert.equal(g.plays.length,n,name+' muted')}
 for(const name of ['nobet','serit']){const a=await make(name);await a.ambience(true);assert.equal(a.reads.length,0);await a.toggle();await a.flush();assert(a.plays.some(x=>x.includes(name==='nobet'?'booth-vent':'road-interior')),name+' loop starts');await a.ambience(false);assert(a.stops.some(x=>x.includes(name==='nobet'?'booth-vent':'road-interior')),name+' stop');await a.ambience(true);await a.toggle();assert.equal(a.state.enabled,'off');let n=a.plays.length;await a.ambience(true);assert.equal(a.plays.length,n)}
 console.log('13 profile mappings / both real ambiance lifecycle mock tests PASS');
 console.log('PASS audio event profile routes, alternating recordings, gesture gate, untrusted ignored, persistent opt-in without autoplay, mute, visibility halt, 4 voice limit, legacy fallback (mocked WebAudio).');
})().catch(e=>{console.error(e);process.exitCode=1})
