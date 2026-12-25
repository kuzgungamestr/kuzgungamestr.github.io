/* Kuzgun Oyun's per-game audio: effects on by default, music opt-in, nothing before the first gesture. Playback of approved existing audio assets only. */
'use strict';
(()=>{
 const profile=document.documentElement.dataset.soundProfile;
 const cfg=window.KuzgunAudioProfiles?.[profile];
 if(!cfg)return;
 const FX='kuzgun-portal-sound-v1',MUSIC='kuzgun-portal-music-v1',Context=window.AudioContext||window.webkitAudioContext;
 const clamp=x=>Math.max(0,Math.min(1,x));
 let effects=true,music=false,volume=.5;
 try{effects=localStorage.getItem(FX)!=='off';const p=JSON.parse(localStorage.getItem(MUSIC)||'null');music=p?.enabled===true;volume=Number.isFinite(p?.volume)?clamp(p.volume):.5}catch{}
 let ctx=null,fxGain=null,musicGain=null,gesture=false,active=false,fxSource=null,musicSource=null,musicOffset=0,musicStarted=0,musicPending=false,fxToken=0,musicToken=0,fxEnd=0,fxQueue=null;
 const buffers=new Map(),pending=new Map(),status={effects:'idle',music:'idle'};
 function setButton(b,enabled,label,kind){
  const state=status[kind],failed=enabled&&state==='error',loading=enabled&&state==='loading';
  b.setAttribute('aria-pressed',String(enabled&&!failed&&!!Context));
  b.textContent=!Context?'Ses yok':failed?label.split(' ')[0]+' Tekrar':loading?label.split(' ')[0]+' Bekle':label+' '+(enabled?'açık':'kapalı');
  b.setAttribute('aria-label',!Context?'Bu tarayıcıda ses desteklenmiyor':failed?label+' yüklenemedi. Yeniden dene':loading?label+' yükleniyor; kapatmak için dokun':b.textContent);
  b.disabled=!Context;
 }
 function refresh(){for(const b of document.querySelectorAll('[data-sound-toggle]'))setButton(b,effects,'♪ Efekt','effects');for(const b of document.querySelectorAll('[data-music-toggle]'))setButton(b,music,'♫ Müzik','music');for(const b of document.querySelectorAll('[data-music-volume]'))b.value=String(Math.round(volume*100));for(const b of document.querySelectorAll('[data-play-with-sound]'))b.hidden=!Context||(effects&&music)}
 function saveMusic(){try{localStorage.setItem(MUSIC,JSON.stringify({enabled:music,volume}))}catch{}}
 function setStatus(kind,next){if(status[kind]!==next){status[kind]=next;refresh()}}
 // Each asset has one in-flight request. Its status belongs to the asset, not to
 // a particular game event, so a delayed error cannot disable a later request.
 function getBuffer(kind){
  const file=cfg[kind];if(buffers.has(file))return Promise.resolve(buffers.get(file));if(pending.has(file))return pending.get(file);
  if(status[kind]==='error')return Promise.reject(Error('Retry audio manually'));
  setStatus(kind,'loading');
  const controller=typeof AbortController==='function'?new AbortController():null;let timer;
  const request=Promise.resolve().then(()=>fetch(file,controller?{signal:controller.signal}:undefined)).then(r=>{if(!r.ok)throw Error('Audio source '+r.status);return r.arrayBuffer()}).then(x=>ctx.decodeAudioData(x));
  const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>{controller?.abort();reject(Error('Audio load timed out'))},20000)});
  const p=Promise.race([request,timeout]).then(b=>{if(!(b?.duration>0))throw Error('Empty audio');buffers.set(file,b);pending.delete(file);setStatus(kind,'ready');return b}).catch(e=>{pending.delete(file);setStatus(kind,'error');throw e}).finally(()=>clearTimeout(timer));
  pending.set(file,p);return p
 }
 function cancelQueuedFx(){if(fxQueue!==null){clearTimeout(fxQueue);fxQueue=null}}
 function stopFx(){fxToken++;cancelQueuedFx();fxEnd=0;if(fxSource){try{fxSource.stop()}catch{}fxSource=null}}
 function stopMusic(reset=false){musicToken++;musicPending=false;if(musicSource){const b=buffers.get(cfg.music);if(b&&!reset)musicOffset=(musicOffset+Math.max(0,ctx.currentTime-musicStarted))%b.duration;try{musicSource.stop()}catch{}musicSource=null}if(reset)musicOffset=0}
 function musicReady(){return active&&music&&gesture&&ctx?.state==='running'&&!document.hidden&&status.music!=='error'}
 function syncMusic(){
  if(!musicReady()){if(musicSource||musicPending)stopMusic();return}
  if(musicSource||musicPending)return;
  const token=++musicToken;musicPending=true;
  getBuffer('music').then(b=>{
   if(token!==musicToken)return;musicPending=false;if(!musicReady())return;
   let source;
   try{source=ctx.createBufferSource();source.buffer=b;source.loop=true;source.connect(musicGain);source.onended=()=>{if(musicSource===source)musicSource=null;try{source.disconnect()}catch{}};musicSource=source;musicStarted=ctx.currentTime;source.start(0,musicOffset%b.duration)}
   catch{if(musicSource===source)musicSource=null;try{source?.disconnect()}catch{}setStatus('music','error')}
  }).catch(()=>{if(token===musicToken)musicPending=false})
 }
 function activate(){
  if(!Context||document.hidden)return;gesture=true;
  try{if(!ctx){ctx=new Context();fxGain=ctx.createGain();fxGain.gain.value=.96;fxGain.connect(ctx.destination);musicGain=ctx.createGain();musicGain.gain.value=volume*.85;musicGain.connect(ctx.destination)}
   if(effects&&status.effects==='idle')getBuffer('effects').catch(()=>{});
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
  cancelQueuedFx();const token=++fxToken;
  getBuffer('effects').then(b=>{
   if(token!==fxToken||!effects||document.hidden||ctx.state!=='running'||performance.now()-clickTime>450)return;
   const [offset,duration]=clip;if(offset+duration>b.duration+.02)return;
   const start=()=>{
    fxQueue=null;if(token!==fxToken||!effects||document.hidden||ctx.state!=='running')return;
    if(fxSource&&(!afterCurrent||ctx.currentTime<fxEnd-.02))try{fxSource.stop()}catch{}
    let source;
    try{source=ctx.createBufferSource();source.buffer=b;source.connect(fxGain);fxSource=source;fxEnd=ctx.currentTime+duration;source.onended=()=>{if(fxSource===source){fxSource=null;fxEnd=0}try{source.disconnect()}catch{}};source.start(0,offset,duration)}
    catch{if(fxSource===source)fxSource=null;try{source?.disconnect()}catch{}setStatus('effects','error')}
   };
   // A result may appear immediately while the last answer sound finishes.
   // Use audio time to preserve the tail; later actions/mute cancel this one-shot.
   if(afterCurrent&&fxSource&&fxEnd>ctx.currentTime)fxQueue=setTimeout(start,Math.ceil((fxEnd-ctx.currentTime)*1000)+12);
   else start()
  }).catch(()=>{})
 }
 function setActive(on,reset=false){active=!!on;if(!active)stopMusic(reset);else syncMusic()}
 function setVolume(val){volume=clamp(val);if(musicGain)musicGain.gain.value=volume*.85;saveMusic();refresh()}
 function onInput(e){if(e.isTrusted)activate()}
 document.addEventListener('pointerdown',onInput,{capture:true,passive:true});document.addEventListener('keydown',onInput,{capture:true});
 document.addEventListener('click',e=>{
  if(!e.isTrusted)return;
  if(e.target.closest('[data-play-with-sound]')){effects=music=true;try{localStorage.setItem(FX,'on')}catch{}saveMusic();activate();if(status.effects==='error')retry('effects');if(status.music==='error')retry('music');refresh();return}
  const fx=e.target.closest('[data-sound-toggle]'),mu=e.target.closest('[data-music-toggle]');
  if(fx){if(effects&&status.effects==='error'){retry('effects');return}effects=!effects;try{localStorage.setItem(FX,effects?'on':'off')}catch{}if(!effects)stopFx();else if(status.effects==='error')retry('effects');else activate();refresh();return}
  if(mu){if(music&&status.music==='error'){retry('music');return}music=!music;saveMusic();if(!music)stopMusic();else if(status.music==='error')retry('music');else activate();refresh();return}
  activate()
 },{capture:true});
 document.addEventListener('input',e=>{const b=e.target.closest('[data-music-volume]');if(b&&e.isTrusted&&Number.isFinite(Number(b.value)))setVolume(Number(b.value)/100)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){gesture=false;stopFx();stopMusic()}});
 window.addEventListener('pagehide',()=>{gesture=false;stopFx();stopMusic()});
 window.addEventListener('storage',e=>{if(e.key===FX){effects=e.newValue!=='off';if(!effects)stopFx();refresh()}if(e.key===MUSIC){try{const p=JSON.parse(e.newValue||'null');music=p?.enabled===true;volume=Number.isFinite(p?.volume)?clamp(p.volume):.5;if(musicGain)musicGain.gain.value=volume*.85;refresh();syncMusic()}catch{}}});
 window.KuzgunSound={play,clear:stopFx,ambience:()=>{}};
 window.KuzgunMusic={setActive};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh()
})();
