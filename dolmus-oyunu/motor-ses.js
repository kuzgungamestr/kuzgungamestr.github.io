// CC0 field/foley recordings only. Source, trims and levels: SESLER.md (V5.1).
// No oscillator, generated noise or shared music changes.
window.MaviSes=(()=>{
 let context,buffers={},pending=new Set(),rolling,volume,last=-1,lastBrake=-1,braking=false,footIndex=0;
 const active=new Map();
 const sources=window.offlineAnkara?{}:{plaka:'/portal/oyun/ses/plaka-v1.mp3',real:'audio/v51-realcues.wav'};
 const cues={open:[.08,.64],close:[.82,.474989],foot0:[1.394989,.248866],foot1:[1.743855,.282494],foot2:[2.126349,.242154],coin:[2.468503,.338209]};
 const enabled=()=>!!window.Ses?.acik&&!document.hidden;
 function init(){
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C||!enabled()||window.offlineAnkara)return;
  try{
   if(!context)context=new C();
   if(context.state==='suspended')context.resume().catch(()=>{});
   for(const [k,url] of Object.entries(sources)){
    if(buffers[k]||pending.has(k))continue;
    pending.add(k);
    fetch(url).then(r=>{if(!r.ok)throw Error('sound '+r.status);return r.arrayBuffer()})
      .then(data=>context.decodeAudioData(data)).then(b=>buffers[k]=b).catch(()=>{}).finally(()=>pending.delete(k));
   }
  }catch{}
 }
 for(const e of ['pointerdown','touchend','keydown','click'])addEventListener(e,init,true);
 function end(a){if(!a)return;try{a.stop()}catch{}}
 function clip(k,t,length,gain,loop=false,kind){
  if(!buffers[k]||!enabled()||context?.state!=='running')return;
  const a=context.createBufferSource(),g=context.createGain();
  a.buffer=buffers[k];g.gain.value=gain;a.connect(g).connect(context.destination);
  if(kind){end(active.get(kind));active.set(kind,a)}
  a.onended=()=>{if(active.get(kind)===a)active.delete(kind);try{a.disconnect();g.disconnect()}catch{}};
  if(loop){a.loop=true;a.loopStart=t;a.loopEnd=t+length;a.start(0,t);volume=g}
  else a.start(0,t,length);
  return a;
 }
 function effect(name,kind){
  const [offset,length]=cues[name];
  return !!clip('real',offset,length,.90,false,kind);
 }
 function stopRolling(){end(rolling);rolling=null;volume=null}
 function stop(){
  stopRolling();for(const a of active.values())end(a);active.clear();
  last=lastBrake=-1;braking=false;
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 addEventListener('pagehide',stop);
 addEventListener('storage',()=>{if(!enabled())stop()});
 // The shared switch updates its preference after the click handler.
 document.addEventListener('click',e=>{if(e.target.closest('[data-sound-toggle],[data-ses]'))setTimeout(()=>{if(!enabled())stop()},0)});
 function run(s,c){
  if(!enabled()){stop();return}
  if(s.speed>.3){
   rolling ||=clip('plaka',2.51,8.1,0,true);
   if(rolling){rolling.playbackRate.value=.77+s.speed*.027;volume.gain.setTargetAtTime(.014*s.speed,context.currentTime,.065)}
   if(c.brake&&!braking&&s.speed>3&&s.time>lastBrake+.85){clip('plaka',16.55,.69,.34,false,'brake');lastBrake=s.time}
   braking=c.brake;
  }else {if(rolling)stopRolling();braking=false}
  if((c.right||c.left)&&s.time>last+.55){clip('plaka',16.2,.103,.36,false,'signal');last=s.time}
 }
 return {run,stop,coin:()=>effect('coin','coin'),
  foot:()=>effect('foot'+(footIndex++%3),'foot'),
  hiss:(closing=false)=>effect(closing?'close':'open','door')};
})();
