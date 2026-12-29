// Recorded CC0 sprite regions from portal/audio/SOURCES.md. No music bus changes.
window.MaviSes=(()=>{
 let context,buffers={},rolling,volume,last=-1,lastBrake=-1,braking=false;
 const sources=window.offlineAnkara?{}:{plaka:'/portal/oyun/ses/plaka-v1.mp3',kelime:'/portal/oyun/ses/kelime-v1.mp3'};
 function init(){
  const C=window.AudioContext||window.webkitAudioContext;
  if(!C||!window.Ses?.acik)return;
  if(!context){
   context=new C();
   for(const [k,url] of Object.entries(sources))
    fetch(url).then(r=>r.arrayBuffer()).then(data=>context.decodeAudioData(data)).then(b=>buffers[k]=b).catch(()=>{});
  }
  if(context.state==='suspended')context.resume().catch(()=>{});
 }
 for(const e of ['pointerdown','keydown','click'])addEventListener(e,init,true);
 function clip(k,t,length,gain,loop=false){
  if(!buffers[k]||!window.Ses?.acik)return;
  const a=context.createBufferSource(),g=context.createGain();
  a.buffer=buffers[k];g.gain.value=gain;a.connect(g).connect(context.destination);
  if(loop){a.loop=true;a.loopStart=t;a.loopEnd=t+length;a.start(0,t);volume=g}
  else a.start(0,t,length);
  return a;
 }
 function stop(){rolling?.stop();rolling=null;last=lastBrake=-1;braking=false}
 function run(s,c){
  if(!window.Ses?.acik){stop();return}
  if(window.offlineAnkara&&context&&s.speed>.3){
   if(!rolling){
    rolling=context.createOscillator();rolling.type='triangle';volume=context.createGain();volume.gain.value=.036;
    rolling.connect(volume).connect(context.destination);rolling.start();
   }
   rolling.frequency.setTargetAtTime(44+s.speed*5,context.currentTime,.045);
   if(c.brake&&!braking&&s.speed>3)fx(940,.3,.08,true);
   braking=c.brake;
   if((c.right||c.left)&&s.time>last+.55){fx(440,.05,.035);last=s.time}
   return;
  }
  if(s.speed>.3){
   rolling ||=clip('plaka',2.51,8.1,0,true);
   if(rolling){rolling.playbackRate.value=.77+s.speed*.027;volume.gain.setTargetAtTime(.014*s.speed,context.currentTime,.065)}
   if(c.brake&&!braking&&s.speed>3&&s.time>lastBrake+.85){clip('plaka',16.55,.69,.34);lastBrake=s.time}
   braking=c.brake;
  }else if(rolling)stop();
  if((c.right||c.left)&&s.time>last+.55){clip('plaka',16.2,.103,.36);last=s.time}
 }
 function fx(freq,length,level,noise=false){
  if(!context||!window.Ses?.acik)return;
  const t=context.currentTime,g=context.createGain();
  let source;
  if(noise){
   const buffer=context.createBuffer(1,Math.ceil(context.sampleRate*length),context.sampleRate);
   const samples=buffer.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
   source=context.createBufferSource();source.buffer=buffer;
   const filter=context.createBiquadFilter();filter.type='bandpass';filter.frequency.value=freq;
   source.connect(filter).connect(g);
  }else{
   source=context.createOscillator();source.frequency.value=freq;source.connect(g);
  }
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+.009);
  g.gain.exponentialRampToValueAtTime(.0001,t+length);g.connect(context.destination);
  source.start(t);source.stop(t+length);
 }
 return {run,stop,coin:()=>fx(1580,.23,.05),foot:()=>fx(185,.17,.24,true),
  hiss:()=>{fx(2500,.55,.23,true);fx(96,.19,.12)}};

})();
