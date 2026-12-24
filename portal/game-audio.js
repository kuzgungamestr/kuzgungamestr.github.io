/* Kuzgun Oyun's opt-in, per-game audio. Playback of approved existing audio assets only. */
'use strict';
(()=>{
 const profile=document.documentElement.dataset.soundProfile;
 const cfg=window.KuzgunAudioProfiles?.[profile];
 if(!cfg)return;
 const FX='kuzgun-portal-sound-v1',MUSIC='kuzgun-portal-music-v1',Context=window.AudioContext||window.webkitAudioContext;
 const clamp=x=>Math.max(0,Math.min(1,x));
 let effects=false,music=false,volume=.5,hasMusicPreference=false;
 try{effects=localStorage.getItem(FX)==='on';const p=JSON.parse(localStorage.getItem(MUSIC)||'null');hasMusicPreference=typeof p?.enabled==='boolean';music=hasMusicPreference?p.enabled:effects;volume=Number.isFinite(p?.volume)?clamp(p.volume):.5}catch{}
 let ctx=null,fxGain=null,musicGain=null,gesture=false,active=false,fxSource=null,musicSource=null,musicOffset=0,musicStarted=0,musicPending=false,fxToken=0,musicToken=0,fxFailed=false,musicFailed=false;
 const buffers=new Map(),pending=new Map();
 function setButton(b,enabled,label,failed){b.setAttribute('aria-pressed',String(enabled&&!failed&&!!Context));b.textContent=!Context?'Ses yok':failed?'Yüklenemedi':label+' '+(enabled?'açık':'kapalı');b.setAttribute('aria-label',b.textContent);b.disabled=!Context||failed}
 function refresh(){for(const b of document.querySelectorAll('[data-sound-toggle]'))setButton(b,effects,'♪ Efekt',fxFailed);for(const b of document.querySelectorAll('[data-music-toggle]'))setButton(b,music,'♫ Müzik',musicFailed);for(const b of document.querySelectorAll('[data-music-volume]'))b.value=String(Math.round(volume*100))}
 function saveMusic(){hasMusicPreference=true;try{localStorage.setItem(MUSIC,JSON.stringify({enabled:music,volume}))}catch{}}
 function getBuffer(file){if(buffers.has(file))return Promise.resolve(buffers.get(file));if(pending.has(file))return pending.get(file);const p=fetch(file).then(r=>{if(!r.ok)throw Error('Audio source '+r.status);return r.arrayBuffer()}).then(x=>ctx.decodeAudioData(x)).then(b=>{buffers.set(file,b);pending.delete(file);return b}).catch(e=>{pending.delete(file);throw e});pending.set(file,p);return p}
 function stopFx(){fxToken++;if(fxSource){try{fxSource.stop()}catch{}fxSource=null}}
 function stopMusic(reset=false){musicToken++;musicPending=false;if(musicSource){const b=buffers.get(cfg.music);if(b&&!reset)musicOffset=(musicOffset+Math.max(0,ctx.currentTime-musicStarted))%b.duration;try{musicSource.stop()}catch{}musicSource=null}if(reset)musicOffset=0}
 function musicReady(){return active&&music&&gesture&&ctx?.state==='running'&&!document.hidden&&!musicFailed}
 function syncMusic(){if(!musicReady()){stopMusic();return}if(musicSource||musicPending)return;const token=++musicToken;musicPending=true;getBuffer(cfg.music).then(b=>{if(token!==musicToken)return;musicPending=false;if(!musicReady())return;const source=ctx.createBufferSource();source.buffer=b;source.loop=true;source.connect(musicGain);source.onended=()=>{if(musicSource===source)musicSource=null;try{source.disconnect()}catch{}};musicSource=source;musicStarted=ctx.currentTime;source.start(0,musicOffset%b.duration)}).catch(()=>{if(token===musicToken){musicPending=false;musicFailed=true;refresh()}})}
 function activate(){if(!Context||document.hidden)return;gesture=true;try{if(!ctx){ctx=new Context();fxGain=ctx.createGain();fxGain.gain.value=.96;fxGain.connect(ctx.destination);musicGain=ctx.createGain();musicGain.gain.value=volume*.85;musicGain.connect(ctx.destination)}if(effects&&!fxFailed)getBuffer(cfg.effects).catch(()=>{fxFailed=true;refresh()});if(ctx.state!=='running')ctx.resume().then(syncMusic).catch(()=>{});else syncMusic()}catch{}}
 let lastEvent='',lastAt=-Infinity;
 function play(event){const mapped=cfg.aliases?.[event]||event,clip=cfg.events[mapped];if(!clip||!effects||!gesture||!ctx||document.hidden||fxFailed)return;const clickTime=performance.now();if(mapped==='tick'&&lastEvent!=='tick'&&clickTime-lastAt<220)return;if(mapped===lastEvent&&clickTime-lastAt<75)return;lastAt=clickTime;lastEvent=mapped;const token=++fxToken;getBuffer(cfg.effects).then(b=>{if(token!==fxToken||!effects||document.hidden||ctx.state!=='running'||performance.now()-clickTime>450)return;const [offset,duration]=clip;if(offset+duration>b.duration+.02)return;if(fxSource)try{fxSource.stop()}catch{}const source=ctx.createBufferSource();source.buffer=b;source.connect(fxGain);fxSource=source;source.onended=()=>{if(fxSource===source)fxSource=null;try{source.disconnect()}catch{}};source.start(0,offset,duration)}).catch(()=>{fxFailed=true;refresh()})}
 function setActive(on,reset=false){active=!!on;if(!active)stopMusic(reset);else syncMusic()}
 function setVolume(val){volume=clamp(val);if(musicGain)musicGain.gain.value=volume*.85;saveMusic();refresh()}
 function onInput(e){if(e.isTrusted)activate()}
 document.addEventListener('pointerdown',onInput,{capture:true,passive:true});document.addEventListener('keydown',onInput,{capture:true});
 document.addEventListener('click',e=>{if(!e.isTrusted)return;const fx=e.target.closest('[data-sound-toggle]'),mu=e.target.closest('[data-music-toggle]');if(fx){effects=!effects;try{localStorage.setItem(FX,effects?'on':'off')}catch{}if(!effects)stopFx();else activate();refresh();return}if(mu){music=!music;saveMusic();if(!music)stopMusic();else activate();refresh();return}activate()},{capture:true});
 document.addEventListener('input',e=>{const b=e.target.closest('[data-music-volume]');if(b&&e.isTrusted&&Number.isFinite(Number(b.value)))setVolume(Number(b.value)/100)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){gesture=false;stopFx();stopMusic()}});
 window.addEventListener('pagehide',()=>{gesture=false;stopFx();stopMusic()});
 window.addEventListener('storage',e=>{if(e.key===FX){effects=e.newValue==='on';if(!effects)stopFx();refresh()}if(e.key===MUSIC){try{const p=JSON.parse(e.newValue||'null');music=p?.enabled===true;volume=Number.isFinite(p?.volume)?clamp(p.volume):.5;if(musicGain)musicGain.gain.value=volume*.85;refresh();syncMusic()}catch{}}});
 window.KuzgunSound={play,clear:stopFx,ambience:()=>{}};
 window.KuzgunMusic={setActive};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh()
})();
