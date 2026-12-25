/* Kuzgun Oyun's per-game audio: effects and music on by default, nothing before the first gesture. Effects are cut from real CC0 recordings (portal/audio/SOURCES.md); one file per game, several takes per event. */
'use strict';
(()=>{
 const profile=document.documentElement.dataset.soundProfile;
 const cfg=window.KuzgunAudioProfiles?.[profile];
 if(!cfg)return;
 const FX='kuzgun-portal-sound-v1',MUSIC='kuzgun-portal-music-v1',Context=window.AudioContext||window.webkitAudioContext;
 const clamp=x=>Math.max(0,Math.min(1,x));
 let effects=true,music=true,volume=.4;
 // Music starts on since 26 December 2026. A choice made since then carries v:2 and is kept; an older record only
 // tells the old default (off, .5), so its "off" is ignored and only a volume the player really moved survives.
 function readMusic(text){let p=null;try{p=JSON.parse(text||'null')}catch{}const own=p?.v===2,v=p?.volume;music=!own||p.enabled!==false;volume=Number.isFinite(v)&&(own||v!==.5)?clamp(v):.4}
 try{effects=localStorage.getItem(FX)!=='off';readMusic(localStorage.getItem(MUSIC))}catch{}
 // Rebuilt games have one speaker button (data-ses) in view while playing: it silences the music too.
 const speaker=()=>!!document.querySelector?.('[data-ses]'),muted=()=>speaker()&&window.Ses?.acik===false,musicOn=()=>music&&!muted();
 let ctx=null,fxGain=null,musicGain=null,gesture=false,active=true,musicSource=null,musicOffset=0,musicStarted=0,musicPending=false,fxToken=0,musicToken=0,fxEnd=0,fxQueue=null;const raw={};const voices=new Set(),takes=new Map(),QUIET=new Set(['tick','step']);
 const buffers=new Map(),pending=new Map(),status={effects:'idle',music:'idle'};
 function setButton(b,enabled,label,kind){
  const state=status[kind],failed=enabled&&state==='error',loading=enabled&&state==='loading';
  b.setAttribute('aria-pressed',String(enabled&&!failed&&!!Context));
  b.textContent=!Context?'Ses yok':failed?label.split(' ')[0]+' Tekrar':loading?label.split(' ')[0]+' Bekle':label+' '+(enabled?'açık':'kapalı');
  b.setAttribute('aria-label',!Context?'Bu tarayıcıda ses desteklenmiyor':failed?label+' yüklenemedi. Yeniden dene':loading?label+' yükleniyor; kapatmak için dokun':b.textContent);
  b.disabled=!Context;
 }
 function refresh(){for(const b of document.querySelectorAll('[data-sound-toggle]'))setButton(b,effects,'♪ Efekt','effects');for(const b of document.querySelectorAll('[data-music-toggle]'))setButton(b,musicOn(),'♫ Müzik','music');for(const b of document.querySelectorAll('[data-music-volume]'))b.value=String(Math.round(volume*100));for(const b of document.querySelectorAll('[data-play-with-sound]'))b.hidden=!Context||(effects&&music)}
 function saveMusic(){try{localStorage.setItem(MUSIC,JSON.stringify({enabled:music,volume,v:2}))}catch{}}
 function setStatus(kind,next){if(status[kind]!==next){status[kind]=next;refresh()}}
 // Each asset has one in-flight request. Its status belongs to the asset, not to
 // a particular game event, so a delayed error cannot disable a later request.
 function getBuffer(kind){
  const file=cfg[kind];if(buffers.has(file))return Promise.resolve(buffers.get(file));if(pending.has(file))return pending.get(file);
  if(status[kind]==='error')return Promise.reject(Error('Retry audio manually'));
  setStatus(kind,'loading');
  const controller=typeof AbortController==='function'?new AbortController():null;let timer;
  const request=Promise.resolve().then(()=>{const early=raw[kind];delete raw[kind];return early||fetch(file,controller?{signal:controller.signal}:undefined)}).then(r=>{if(!r.ok)throw Error('Audio source '+r.status);return r.arrayBuffer()}).then(x=>ctx.decodeAudioData(x));
  const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{controller?.abort();reject(Error('Audio load timed out'))},20000)});
  const p=Promise.race([request,timeout]).then(b=>{if(!(b?.duration>0))throw Error('Empty audio');buffers.set(file,b);pending.delete(file);setStatus(kind,'ready');return b}).catch(e=>{pending.delete(file);setStatus(kind,'error');throw e}).finally(()=>clearTimeout(timer));
  pending.set(file,p);return p
 }
 function cancelQueuedFx(){if(fxQueue!==null){clearTimeout(fxQueue);fxQueue=null}}
 function stopFx(){fxToken++;cancelQueuedFx();fxEnd=0;for(const v of [...voices])fade(v,.015);voices.clear()}
 function fade(v,time){try{const t=ctx.currentTime;v.g.gain.setValueAtTime(v.g.gain.value,t);v.g.gain.linearRampToValueAtTime(0,t+time);v.stop(t+time+.01)}catch{}}
 // Decoders may add a few ms before an mp3; measure the first sound and correct every offset.
 const shifts=new Map();
 function shift(b){if(!shifts.has(b)){let f=0;try{const d=b.getChannelData(0),n=Math.min(d.length,Math.round(b.sampleRate*.3));let i=0;while(i<n&&Math.abs(d[i])<.04)i++;const x=i/b.sampleRate-cfg.first;if(i<n&&Math.abs(x)>.004&&Math.abs(x)<.09)f=x}catch{}shifts.set(b,f)}return shifts.get(b)}
 function pick(event,clip){if(!Array.isArray(clip[0]))return clip;let i=Math.floor(Math.random()*clip.length);if(clip.length>1&&i===takes.get(event))i=(i+1)%clip.length;takes.set(event,i);return clip[i]}
 // The music file has a little spare sound on both sides; only the part between the two loop points repeats.
 function loopOf(b){const l=cfg.loop;return l&&l[1]<=b.duration?l:[0,b.duration]}
 function stopMusic(reset=false){musicToken++;musicPending=false;if(musicSource){const b=buffers.get(cfg.music);if(b&&!reset)musicOffset=(musicOffset+Math.max(0,ctx.currentTime-musicStarted))%(loopOf(b)[1]-loopOf(b)[0]);const old=musicSource;try{const t=ctx.currentTime,g=old.g.gain;g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(0,t+.12);old.stop(t+.13)}catch{try{old.stop()}catch{}}musicSource=null}if(reset)musicOffset=0}
 function musicReady(){return active&&musicOn()&&gesture&&ctx?.state==='running'&&!document.hidden&&status.music!=='error'}
 function syncMusic(){
  if(!musicReady()){if(musicSource||musicPending)stopMusic();return}
  if(musicSource||musicPending)return;
  const token=++musicToken;musicPending=true;
  getBuffer('music').then(b=>{
   if(token!==musicToken)return;musicPending=false;if(!musicReady())return;
   let source;
   try{source=ctx.createBufferSource();source.buffer=b;source.loop=true;const [from,to]=loopOf(b);source.loopStart=from;source.loopEnd=to;const g=ctx.createGain(),t=ctx.currentTime;source.g=g;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.6);source.connect(g);g.connect(musicGain);source.onended=()=>{if(musicSource===source)musicSource=null;try{source.disconnect();g.disconnect()}catch{}};musicSource=source;musicStarted=t;source.start(0,from+musicOffset%(to-from))}
   catch{if(musicSource===source)musicSource=null;try{source?.disconnect()}catch{}setStatus('music','error')}
  }).catch(()=>{if(token===musicToken)musicPending=false})
 }
 function activate(){
  if(!Context||document.hidden)return;gesture=true;
  try{if(!ctx){ctx=new Context();fxGain=ctx.createGain();fxGain.gain.value=.96;fxGain.connect(ctx.destination);musicGain=ctx.createGain();musicGain.gain.value=volume*.85;musicGain.connect(ctx.destination);ctx.onstatechange=()=>{if(ctx.state==='running')syncMusic()}}
   if(effects&&!window.Ses&&status.effects==='idle')getBuffer('effects').catch(()=>{});
   if(ctx.state!=='running')ctx.resume().then(syncMusic).catch(()=>{});else syncMusic()
  }catch{}
 }
 function retry(kind){
  if(!Context||document.hidden)return;const file=cfg[kind];
  buffers.delete(file);setStatus(kind,'idle');activate();
  // Music can be retried from a menu or paused screen: load now, but play only
  // when the game explicitly enters an active music scene.
  if(ctx&&status[kind]==='idle')getBuffer(kind).then(()=>{if(kind==='music')syncMusic()}).catch(()=>{})
 }
 let lastEvent='',lastAt=-Infinity;
 function play(event,afterCurrent=false){
  const mapped=cfg.aliases?.[event]||event,clip=cfg.events[mapped];
  if(!clip||!effects||!gesture||!ctx||document.hidden||status.effects==='error')return;
  const clickTime=performance.now();if(mapped==='tick'&&lastEvent!=='tick'&&clickTime-lastAt<220)return;if(mapped===lastEvent&&clickTime-lastAt<75)return;lastAt=clickTime;lastEvent=mapped;
  cancelQueuedFx();const token=fxToken,big=!!cfg.big?.includes(mapped),limit=big?900:450;
  // The very first tap also has to wake the audio device, so wait for it.
  const awake=ctx.state==='running'?null:ctx.resume();
  Promise.all([getBuffer('effects'),awake]).then(([b])=>{
   if(token!==fxToken||!effects||document.hidden||ctx.state!=='running'||performance.now()-clickTime>limit)return;
   const start=()=>{
    fxQueue=null;if(token!==fxToken||!effects||document.hidden||ctx.state!=='running')return;
    const [offset,duration]=pick(mapped,clip);if(offset+duration>b.duration+.02)return;
    // The same event restarts softly, a big moment pushes the others back, different events overlap.
    for(const v of [...voices])if(v.event===mapped)fade(v,.04);else if(big)fade(v,v.big?.15:.35);
    if(voices.size>=6)fade(voices.values().next().value,.03);
    let source,g;
    try{source=ctx.createBufferSource();g=ctx.createGain();source.buffer=b;source.event=mapped;source.big=big;source.g=g;g.gain.value=!big&&[...voices].some(v=>v.big&&ctx.currentTime<v.until)?.5:1;source.until=ctx.currentTime+Math.min(1.2,duration);source.connect(g);g.connect(fxGain);voices.add(source);if(!QUIET.has(mapped))fxEnd=ctx.currentTime+Math.min(duration,.5);source.onended=()=>{voices.delete(source);try{source.disconnect();g.disconnect()}catch{}};source.start(0,Math.max(0,offset+shift(b)),duration)}
    catch{voices.delete(source);try{source?.disconnect()}catch{}setStatus('effects','error')}
   };
   // A result may appear immediately after the last answer sound. Let that sound's
   // body be heard first; later actions/mute cancel this one-shot.
   if(afterCurrent&&fxEnd>ctx.currentTime)fxQueue=setTimeout(start,Math.ceil((fxEnd-ctx.currentTime)*1000)+12);
   else start()
  }).catch(()=>{})
 }
 // Games call (true) while playing, (false,true) in a menu or on a result, (false) for a pause. The same piece keeps
 // running from the menu into the game; only a pause stops it, and it goes on from the same place.
 function setActive(on,reset=false){active=!!(on||reset);if(!active)stopMusic();else syncMusic()}
 function setVolume(val){volume=clamp(val);if(musicGain)musicGain.gain.value=volume*.85;saveMusic();refresh()}
 function onInput(e){if(e.isTrusted)activate()}
 document.addEventListener('pointerdown',onInput,{capture:true,passive:true});document.addEventListener('keydown',onInput,{capture:true});
 // iPhone opens the sound only when the finger lifts, and sends no click for a tap on an empty place.
 for(const n of ['pointerup','touchend'])document.addEventListener(n,onInput,{capture:true,passive:true});
 document.addEventListener('click',e=>{
  if(!e.isTrusted)return;
  if(e.target.closest('[data-ses]')){activate();setTimeout(()=>{refresh();syncMusic()},0);return}
  if(e.target.closest('[data-play-with-sound]')){effects=music=true;try{localStorage.setItem(FX,'on')}catch{}saveMusic();activate();if(status.effects==='error')retry('effects');if(status.music==='error')retry('music');refresh();return}
  const fx=e.target.closest('[data-sound-toggle]'),mu=e.target.closest('[data-music-toggle]');
  if(fx){if(effects&&status.effects==='error'){retry('effects');return}effects=!effects;try{localStorage.setItem(FX,effects?'on':'off')}catch{}if(!effects)stopFx();else if(status.effects==='error')retry('effects');else activate();refresh();return}
  if(mu){if(musicOn()&&status.music==='error'){retry('music');return}music=!musicOn();if(music&&muted())document.querySelector('[data-ses]').click();saveMusic();if(!music)stopMusic();else if(status.music==='error')retry('music');else activate();refresh();return}
  activate()
 },{capture:true});
 document.addEventListener('input',e=>{const b=e.target.closest('[data-music-volume]');if(b&&e.isTrusted&&Number.isFinite(Number(b.value)))setVolume(Number(b.value)/100)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){gesture=false;stopFx();stopMusic()}});
 window.addEventListener('pagehide',()=>{gesture=false;stopFx();stopMusic()});
 window.addEventListener('storage',e=>{if(e.key===FX){effects=e.newValue!=='off';if(!effects)stopFx();refresh();setTimeout(()=>{refresh();syncMusic()},0)}if(e.key===MUSIC){readMusic(e.newValue);if(musicGain)musicGain.gain.value=volume*.85;refresh();syncMusic()}});
 // Quietly fetch the effects and then the music after the page has loaded, so the first touch can sound at once.
 function early(kind){raw[kind]=fetch(cfg[kind]);return raw[kind].catch(()=>{delete raw[kind]})}
 window.addEventListener('load',()=>setTimeout(async()=>{if(!Context||navigator.connection?.saveData)return;if(effects&&!ctx&&!window.Ses)await early('effects');if(musicOn()&&!buffers.has(cfg.music)&&!pending.has(cfg.music))early('music')},400),{once:true});
 window.KuzgunSound={play,clear:stopFx,ambience:()=>{}};
 window.KuzgunMusic={setActive};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh()
})();
