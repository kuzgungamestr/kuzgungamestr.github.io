// Recorded CC0 sprite regions from portal/audio/SOURCES.md. No music bus changes.
window.MaviSes=(()=>{
 let context,buffers={},rolling,volume,last=-1,lastBrake=-1,braking=false;
 const sources={plaka:'/portal/oyun/ses/plaka-v1.mp3',kelime:'/portal/oyun/ses/kelime-v1.mp3'};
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
  if(s.speed>.3){
   rolling ||=clip('plaka',2.51,8.1,0,true);
   if(rolling){rolling.playbackRate.value=.77+s.speed*.027;volume.gain.setTargetAtTime(.014*s.speed,context.currentTime,.065)}
   if(c.brake&&!braking&&s.speed>3&&s.time>lastBrake+.85){clip('plaka',16.55,.69,.34);lastBrake=s.time}
   braking=c.brake;
  }else if(rolling)stop();
  if((c.right||c.left)&&s.time>last+.55){clip('plaka',16.2,.103,.36);last=s.time}
 }
 return {run,stop,hiss:()=>clip('kelime',9.54,.525,.67)};
})();
