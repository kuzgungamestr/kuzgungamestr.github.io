const assert=require('node:assert/strict'), fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto');
const root=path.join(__dirname,'..','dolmus-oyunu'), wav=fs.readFileSync(path.join(root,'audio/v51-realcues.wav'));
assert.equal(crypto.createHash('sha256').update(wav).digest('hex'),'6974388692fb5a9ce68d1a2d446f1809df05d3ef63db4dec44ee65730364c7b7');
assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.toString('ascii',8,12),'WAVE');assert.equal(wav.readUInt16LE(22),1);assert.equal(wav.readUInt32LE(24),44100);assert.equal(wav.readUInt16LE(34),16);assert.equal(wav.readUInt32LE(40),wav.length-44);
const length=(wav.length-44)/2, sr=44100, js=fs.readFileSync(path.join(root,'motor-ses.js'),'utf8');
assert(!/createOscillator\s*\(|createBuffer\s*\(|Math\.random/.test(js));
function harness(offline=false,failed=false){
 const started=[],stopped=[],requests=[],globalEvents={},documentEvents={};
 class Context{
  constructor(){this.state='running';this.currentTime=1}
  createBufferSource(){return {playbackRate:{value:1},connect(x){return x},disconnect(){},start(_now,offset,duration){started.push({offset,duration,source:this,buffer:this.buffer});},stop(){if(!this.stopped){this.stopped=true;stopped.push(this);this.onended?.()}}}}
  createGain(){return{gain:{value:0,setTargetAtTime(v){this.value=v}},connect(x){return x},disconnect(){}}}
  async decodeAudioData(b){return {duration:b.byteLength===wav.byteLength?length/sr:20,byteLength:b.byteLength}}
  async resume(){this.state='running'}
 }
 const document={hidden:false,addEventListener(e,f){documentEvents[e]=f}},window={offlineAnkara:offline,Ses:{acik:true},AudioContext:Context};
 vm.runInNewContext(js,{window,document,addEventListener(e,f){globalEvents[e]=f},setTimeout(f){f()},fetch:async u=>{requests.push(u);return failed?{ok:false,status:404}:{ok:true,arrayBuffer:async()=>u.includes('wav')?wav.buffer.slice(wav.byteOffset,wav.byteOffset+wav.byteLength):new ArrayBuffer(200)}}});
 return {s:window.MaviSes,window,document,documentEvents,globalEvents,requests,started,stopped};
}
(async()=>{
 const h=harness();
 assert.equal(h.started.length,0); assert.equal(h.s.hiss(),false); assert.equal(h.requests.length,0);
 h.globalEvents.pointerdown();
 await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));
 assert.equal(h.requests.length,2);assert.equal(h.started.length,0);
 assert.equal(h.s.hiss(),true);assert.equal(h.started.length,1);assert.equal(h.started[0].offset,.08);assert.equal(h.started[0].duration,.64);
 assert.equal(h.s.hiss(true),true);assert.equal(h.started.length,2);assert.equal(h.started[1].offset,.82);assert.equal(h.started[1].duration,.474989);assert(h.started[0].source.stopped);
 for(let j=0;j<4;j++)assert.equal(h.s.foot(),true);
 assert.deepEqual(h.started.slice(2,6).map(v=>v.offset),[1.394989,1.743855,2.126349,1.394989]);assert(h.started[2].source.stopped&&h.started[3].source.stopped);
 assert.equal(h.s.coin(),true);assert.equal(h.started[6].offset,2.468503);
 for(const e of h.started)assert((e.offset+e.duration)<=length/sr);
 h.s.run({speed:8,time:2},{gas:true});assert(h.started.some(e=>e.offset===2.51&&e.source.loop));
 h.s.run({speed:0,time:3},{});assert(h.started.find(e=>e.offset===2.51).source.stopped);assert(!h.started[6].source.stopped);
 h.s.stop();assert(h.started[6].source.stopped&&h.started[1].source.stopped);
 h.s.hiss();const last=h.started.at(-1);h.window.Ses.acik=false;h.documentEvents.click({target:{closest(){return true}}});assert(last.source.stopped);assert.equal(h.s.hiss(),false);
 h.window.Ses.acik=true;h.document.hidden=true;assert.equal(h.s.hiss(),false);
 h.document.hidden=false;h.s.hiss();h.document.hidden=true;h.documentEvents.visibilitychange();assert(h.started.at(-1).source.stopped);
 const off=harness(true);off.globalEvents.pointerdown();assert.equal(off.requests.length,0);assert.equal(off.s.hiss(),false);assert.equal(off.s.foot(),false);assert.equal(off.s.coin(),false);off.s.run({speed:10,time:9},{brake:true});assert.equal(off.started.length,0);
 const f=harness(false,true);f.globalEvents.pointerdown();await new Promise(r=>setImmediate(r));assert.equal(f.s.hiss(),false);assert.equal(f.started.length,0);
 console.log('V5.1 audio runtime PASS: WAV hash/header/ranges; pregesture silence; one real door clip & stop; 3 rotating steps; coin; road mute/pause/visibility; offline & failed fetch silent');
})().catch(e=>{console.error(e);process.exit(1)});
