/* Kazı Var'a özel ses katmanı. Portalın ses tercihlerini veya kayıtlarını değiştirmez. */
(()=>{'use strict';
const KEY='kuzgun-kazi-var-music-v1', Ctx=window.AudioContext||window.webkitAudioContext;
const url=p=>new URL('sanat/v7/'+p,document.baseURI).href;
let preference=true;try{preference=localStorage.getItem(KEY)!=='off'}catch{}
let ctx,musicGain,sfxGain,track,sprite,source,offset=0,startedAt=0,loading=false,screen='menu',paused=false,unlocked=false,volume=-1,duckUntil=0,hidden=false,loads=0,counts={},fallbacks={},playing=new Set();
// Gerçek kayıtlar (define-tarif.json). Burada olmayan olaylar oyunun kazi-v1 paketindeki gerçek kaydı çalar.
const MAP={"gold":[[0.905,0.41],[1.37,0.49]],"gem":[[1.918,1.0]],"chest":[[2.975,1.38]]};let turn=0;
const legacy={launch:'sal',gold:'sikke',rock:'tas',gem:'hedef',chest:'esya',warn:'gakMerak',success:'hedef',fail:'kaybet',grab:'tut',soil:'toprak',release:'sal',crack:'catlak',break:'kir',water:'su',relic:'esya',bird:'kanat',steal:'gak',rescue:'gakSevin',tick:'dokun',miss:'toprak',wash:'yika',end:'kazan',pit:'durak'};
const master=()=>window.Ses?.acik!==false;
function paint(){for(const id of ['music-menu','music-pause']){const e=document.getElementById(id);if(e){e.textContent=preference?'Müzik açık ♫':'Müzik kapalı';e.setAttribute('aria-pressed',String(preference));e.setAttribute('aria-label',preference?'Arka plan müziğini kapat':'Arka plan müziğini aç')}}}
function loadAudio(file){return fetch(url(file)).then(r=>{if(!r.ok)throw Error('Audio '+r.status);return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b))}
function prepare(){if(!Ctx||loading)return;loading=true;try{ctx=new Ctx();musicGain=ctx.createGain();musicGain.gain.value=0;musicGain.connect(ctx.destination);sfxGain=ctx.createGain();sfxGain.gain.value=.75;sfxGain.connect(ctx.destination);loadAudio('../../../portal/audio/kazi-music-v2.mp3').then(b=>{track=b;loads++;sync()}).catch(()=>{});loadAudio('define-v1.mp3').then(b=>{sprite=b;loads++}).catch(()=>{})}catch{}}
function unlock(){if(!Ctx)return;unlocked=true;hidden=document.hidden;prepare();if(ctx&&ctx.state!=='running')ctx.resume().then(sync).catch(()=>{});sync()}
function stop(){if(!source)return;offset=track?((offset+ctx.currentTime-startedAt)%track.duration):0;try{source.stop();source.disconnect()}catch{}source=null;volume=-1}
function stopFx(){for(const s of playing){try{s.stop();s.disconnect()}catch{}}playing.clear()}
function sync(){if(!ctx)return;const audible=unlocked&&!hidden&&!document.hidden&&master()&&preference&&!paused&&ctx.state==='running';if(!audible){stop();if(!master()||hidden||document.hidden||paused)stopFx();return}if(!track)return;
 if(!source){source=ctx.createBufferSource();source.buffer=track;source.loop=true;source.loopStart=0.15;source.loopEnd=43.5938;source.connect(musicGain);musicGain.gain.setValueAtTime(0,ctx.currentTime);source.start(0,offset);startedAt=ctx.currentTime;volume=-1}
 const base=screen==='play'?.34:screen==='museum'?.19:.25;const v=base*(ctx.currentTime<duckUntil?.45:1);if(v!==volume){volume=v;musicGain.gain.setTargetAtTime(v,ctx.currentTime,.14)}
}
function view(v,p){screen=v;paused=!!p;sync()}
function cue(name){if(!master()||document.hidden||hidden||paused)return;counts[name]=(counts[name]||0)+1;const slot=MAP[name];if(slot&&sprite&&ctx?.state==='running'&&unlocked){if(playing.size>=5)return;try{const s=ctx.createBufferSource();s.buffer=sprite;s.connect(sfxGain);playing.add(s);s.onended=()=>{playing.delete(s);s.disconnect()};const [at,len]=slot[turn++%slot.length];s.start(0,at,len);if(['gem','chest'].includes(name)){duckUntil=ctx.currentTime+len+.1;sync()}return}catch{}}
 const old=legacy[name];if(old){fallbacks[name]=(fallbacks[name]||0)+1;window.Ses?.cal(old)}
}
function event(e,s){switch(e.type){case'launch':cue('launch');break;case'grab':cue(e.kind==='rock'?'rock':'grab');break;case'soil':cue('soil');break;case'release':case'recall':cue('release');break;case'crack':cue('crack');break;case'break':cue('break');break;case'find':if(e.kind!=='cache')cue(e.kind==='gem'?'gem':e.kind==='gold'?'gold':'relic');break;case'cache':cue('chest');break;case'quota':cue('success');break;case'pipe':cue('water');break;case'bird-warning':cue('warn');break;case'bird-in':cue('bird');break;case'bird-steal':cue('steal');break;case'bird-caught':cue('rescue');break;case'miss':cue('miss');break;case'rock-out':cue('rock');break;case'wash':cue('wash');break;case'end':cue(e.failed?'fail':'end');break;case'pit-end':cue(e.failed?'fail':'pit');break;case'target-celebrate':cue('success');break}}
function toggle(){preference=!preference;try{localStorage.setItem(KEY,preference?'on':'off')}catch{}paint();sync()}
for(const id of ['music-menu','music-pause'])document.getElementById(id)?.addEventListener('click',toggle);
for(const e of ['pointerdown','keydown','click'])document.addEventListener(e,unlock,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{hidden=document.hidden;sync()});
window.addEventListener('blur',()=>{hidden=true;sync()});window.addEventListener('focus',()=>{hidden=document.hidden;sync()});window.addEventListener('pagehide',()=>{hidden=true;sync()});
window.addEventListener('storage',e=>{if(e.key===KEY){preference=e.newValue!=='off';paint();sync()}});
window.Kazi7Audio={event,cue,view,metrics:()=>({context:ctx?.state||'locked',musicLoaded:!!track,fxLoaded:!!sprite,musicPlaying:!!source,musicEnabled:preference,master:master(),loads,playing:playing.size,cues:{...counts},fallbacks:{...fallbacks}})};paint();
})();
