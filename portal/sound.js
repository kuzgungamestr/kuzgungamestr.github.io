/* Kuzgun Oyun: licensed CC0 recorded Foley, on by default, starts with the first user gesture; a saved 'off' stays off. */
'use strict';
(()=>{
const KEY='kuzgun-portal-sound-v1';
const baseFiles={click:'click',card:'card',page:'page',confirm:'thunk',wrong:'reject',land:'step1',jump:'step2',step:'step3',pickup:'click',crash:'thunk',win:'thunk'};
const baseLevels={click:.42,card:.55,page:.58,confirm:.55,wrong:.43,land:.43,jump:.34,step:.24,pickup:.57,crash:.67,win:.63};
// Each game's sounds carry its own physical character; no synthesized notes or music.
const profiles={
 sokak:{files:baseFiles,levels:{...baseLevels,nobet:1.3,kurye:1.3,kelime:1.3,okey:1.3,tavla:1.3,mangala:1.3,plaka:1.3,mahalle:1.3,sarnic:1.3,kutu:1.3,merdiven:1.3,sehir:1.3,refleks:1.3,dolmus:1.3,serit:1.3,kuzgo:1.3,click:1.3}},
 merdiven:{files:{click:'world-merdiven',start:'world-merdiven',select:'world-merdiven',lock:'world-merdiven',confirm:'world-merdiven',wrong:'world-merdiven',joker:'world-merdiven',round:'world-merdiven',win:'world-merdiven',finish:'world-merdiven'},levels:{click:.32,start:.59,select:.37,lock:.53,confirm:.55,wrong:.40,joker:.50,round:.45,win:.67,finish:.55}},
 courier:{files:{click:'click',start:'plate-start',jump:['step2','step1'],land:['step1','step3','step2'],step:['step1','step2','step3'],pickup:'card',crash:'stone-tap2',win:'gate-finish'},levels:{click:.44,start:.58,jump:.35,land:.5,step:.26,pickup:.72,crash:.63,win:.68}},
 dolmus:{files:{click:'click',start:'plate-start',drive:'plate-touch',wait:'plate-tick',pickup:'gate-open',wrong:'traffic-horn',win:'gate-latch'},levels:{click:.37,start:.6,drive:.30,wait:.32,pickup:.7,wrong:.40,win:.72}},
 football:{files:{click:'click',start:'match-whistle',confirm:['ball-kick1','ball-kick2','ball-kick3'],wall:'wood-tap',goal:'match-whistle',win:'match-finish',wrong:'match-finish'},levels:{click:.4,start:.42,confirm:.80,wall:.36,goal:.56,win:.55,wrong:.44}},
 kelime:{files:{click:'card',start:'page',confirm:'pencil-mark',pickup:'pencil-mark',wrong:'plate-dull',win:'plate-round'},levels:{click:.38,start:.55,confirm:.67,pickup:.42,wrong:.42,win:.72}},
 mangala:{files:{click:'click',start:'wood-tap',card:['stone-tap','stone-tap2'],confirm:'wood-tap',pickup:'stone-tap2',win:'gate-latch'},levels:{click:.4,start:.45,card:.38,confirm:.62,pickup:.55,win:.65}},
 okey:{files:{click:'click',start:'ceramic-tap2',card:['ceramic-tap','ceramic-tap2'],pickup:'ceramic-tap2',win:'plate-finish',wrong:'plate-dull'},levels:{click:.4,start:.55,card:.56,pickup:.65,win:.66,wrong:.46}},
 tavla:{files:{click:'click',roll:['dice-roll1','dice-roll2'],move:'wood-tap',confirm:'stone-tap',win:'gate-latch'},levels:{click:.36,roll:.68,move:.49,confirm:.64,win:.65}},
 refleks:{files:{click:'plate-touch',confirm:'plate-lock',wrong:'plate-dull',win:'plate-finish'},levels:{click:.42,confirm:.58,wrong:.46,win:.64}},
 serit:{files:{click:'plate-touch',start:'plate-start',confirm:'plate-lock-alt',crash:'stone-tap2',win:'gate-latch',wrong:'plate-dull'},levels:{click:.32,start:.57,confirm:.53,crash:.66,win:.72,wrong:.52}},

 nobet:{files:{click:'click',start:'plate-start',page:'page',confirm:'gate-latch',wrong:'reject',win:'plate-round',tick:'plate-tick',timeout:'plate-timeout'},levels:{click:.52,start:.61,page:.62,confirm:.65,wrong:.49,win:.7,tick:.42,timeout:.67}},
 kutu:{files:{click:'click',start:'plate-start',select:'card',reveal:'gate-open',offer:'plate-round',decision:'gate-latch',finish:'thunk'},levels:{click:.48,start:.67,select:.65,reveal:.63,offer:.65,decision:.68,finish:.65}},
 plaka:{files:{click:'plate-touch',start:'plate-start',confirm:['plate-lock','plate-lock-alt'],series:'plate-series',wrong:'plate-dull',round:'plate-round',win:'plate-finish',tick:'plate-tick',timeout:'plate-timeout'},
 levels:{click:.78,start:.78,confirm:.93,series:.9,wrong:.78,round:.75,win:.9,tick:.63,timeout:.87}},
 fener:{files:{click:'plate-touch',start:'stone-plate',confirm:'gate-latch',gate:'gate-open',plate:'stone-plate',wrong:'stone-fall',land:['step1','step2','step3'],jump:['step2','step3','step1'],pickup:'seal-pickup',win:'gate-finish'},
 levels:{click:.65,start:.78,confirm:.9,gate:.8,plate:.73,wrong:.86,land:.5,jump:.34,pickup:.88,win:.82}}
};
const soundWorlds={"sokak":{"file":"world-sokak-v2","events":{"nobet":[[0.05,0.53]],"kurye":[[0.65,0.515],[1.235,0.995]],"kelime":[[2.3,0.75]],"okey":[[3.12,0.3],[3.49,0.33]],"tavla":[[3.89,0.595],[4.555,0.45]],"mangala":[[5.075,0.525]],"plaka":[[5.67,0.5]],"mahalle":[[6.24,0.275],[6.5849,0.29]],"sarnic":[[6.9449,1.735],[8.7499,1.705]],"kutu":[[10.5249,0.73]],"merdiven":[[11.3249,1.055]],"sehir":[[12.4499,0.955]],"refleks":[[13.4749,1.035]],"dolmus":[[14.5799,1.15]],"serit":[[15.7999,1.035]],"kuzgo":[[16.9049,1.05],[18.0249,0.55],[18.6449,1.045],[19.7599,0.61]],"click":[[20.4399,0.225]]}},"plaka":{"file":"world-plaka","events":{"click":[[0.0,0.186009]],"start":[[0.186009,0.536009]],"confirm":[[0.722018,0.296009],[1.018027,0.326009]],"series":[[1.344036,0.296009]],"wrong":[[1.640045,0.24102]],"round":[[1.881066,0.596009]],"win":[[2.477075,0.636009]],"tick":[[3.113084,0.11102]],"timeout":[[3.224104,0.436009]]}},"fener":{"file":"world-fener","events":{"click":[[0.0,0.276009]],"start":[[0.276009,0.436009]],"confirm":[[0.712018,0.696009]],"gate":[[1.408027,1.136009]],"plate":[[2.544036,0.356009]],"wrong":[[2.900045,0.145896]],"land":[[3.045941,0.139025],[3.184966,0.141565],[3.326531,0.145896]],"jump":[[3.472426,0.111565],[3.583991,0.105896],[3.689887,0.119025]],"pickup":[[3.808912,0.256009]],"win":[[4.064921,1.346009]]}},"courier":{"file":"world-courier","events":{"click":[[0.0,0.186009]],"start":[[0.186009,0.686009]],"jump":[[0.872018,0.256009],[1.128027,0.296009]],"land":[[1.424036,0.316009],[1.740045,0.346009],[2.086054,0.366009]],"step":[[2.452063,0.236009],[2.688073,0.256009],[2.944082,0.276009]],"pickup":[[3.220091,0.456009]],"crash":[[3.6761,0.586009]],"win":[[4.262109,0.666009]]}},"dolmus":{"file":"world-dolmus-v2","events":{"click":[[0.0,0.176009]],"start":[[0.176009,0.616009]],"drive":[[0.792018,0.176009]],"wait":[[0.968027,0.176009]],"pickup":[[1.144036,1.186009]],"wrong":[[2.330045,0.566009]],"win":[[2.896054,0.636009]],"board":[[3.532063,0.596009]],"alight":[[4.128073,0.356009]],"transfer":[[4.484082,1.136009]]}},"football":{"file":"world-football-v2","events":{"click":[[0.0,0.186009]],"start":[[0.186009,0.466009]],"confirm":[[0.652018,0.246054],[0.898073,0.256009],[1.154082,0.256009]],"wall":[[1.410091,0.276009]],"goal":[[1.6861,1.436009],[3.122109,1.336009]],"win":[[4.458118,0.536009]],"wrong":[[4.994127,0.356009]]}},"kelime":{"file":"world-kelime","events":{"click":[[0.0,0.256009]],"start":[[0.256009,0.536009]],"confirm":[[0.792018,0.416009]],"pickup":[[1.208027,0.466009]],"wrong":[[1.674036,0.416009]],"win":[[2.090045,0.636009]]}},"mangala":{"file":"world-mangala","events":{"click":[[0.0,0.266009]],"start":[[0.266009,0.496009]],"card":[[0.762018,0.386009],[1.148027,0.536009]],"confirm":[[1.684036,0.686009]],"pickup":[[2.370045,0.586009]],"win":[[2.956054,0.536009]]}},"okey":{"file":"world-okey","events":{"click":[[0.0,0.186009]],"start":[[0.186009,0.506009]],"card":[[0.692018,0.306009],[0.998027,0.276009]],"pickup":[[1.274036,0.356009]],"win":[[1.630045,0.606009]],"wrong":[[2.236054,0.276009]]}},"tavla":{"file":"world-tavla-v2","events":{"click":[[0.0,0.206009]],"roll":[[0.206009,0.836009],[1.042018,0.836009],[1.878027,1.086009]],"move":[[2.964036,0.316009]],"confirm":[[3.280045,0.386009]],"win":[[3.666054,0.716009]]}},"refleks":{"file":"world-refleks","events":{"click":[[0.0,0.186009]],"confirm":[[0.186009,0.216009]],"wrong":[[0.402018,0.196009]],"win":[[0.598027,0.436009]]}},"serit":{"file":"world-serit-v2","events":{"click":[[0.0,0.196009]],"start":[[0.196009,0.456009]],"confirm":[[0.652018,0.196009]],"crash":[[0.848027,0.586009]],"win":[[1.434036,0.556009]],"wrong":[[1.990045,0.466009]],"boost":[[2.456054,0.256009]],"brake":[[2.712063,0.386009]],"split":[[3.098073,0.256009]]}},"nobet":{"file":"world-nobet","events":{"click":[[0.0,0.236009]],"start":[[0.236009,0.456009]],"page":[[0.692018,0.826009]],"confirm":[[1.518027,0.456009]],"wrong":[[1.974036,0.286009]],"win":[[2.260045,0.406009]],"tick":[[2.666054,0.236009]],"timeout":[[2.902063,0.596009]]}},"kutu":{"file":"world-kutu","events":{"click":[[0.0,0.216009]],"start":[[0.216009,0.386009]],"select":[[0.602018,0.306009]],"reveal":[[0.908027,0.386009]],"offer":[[1.294036,0.176009]],"decision":[[1.470045,0.676009]],"finish":[[2.146054,0.586009]]}},"merdiven":{"file":"world-merdiven","events":{"click":[[0.0,0.206009]],"start":[[0.206009,0.396009]],"select":[[0.602018,0.206009]],"lock":[[0.808027,0.356009]],"confirm":[[1.164036,0.806009]],"wrong":[[1.970045,0.366009]],"joker":[[2.336054,0.386009]],"round":[[2.722063,0.326009]],"win":[[3.048073,0.816009]],"finish":[[3.864082,0.426009]]}}};
const mixLevels={"plaka":{"click":[0.79829],"start":[0.76812],"confirm":[0.78772,0.794],"series":[0.77984],"wrong":[0.77971],"round":[0.77541],"win":[0.77328],"tick":[0.95569],"timeout":[0.76173]},"fener":{"click":[0.6112],"start":[0.77484],"confirm":[0.78302],"gate":[0.77078],"plate":[0.80229],"wrong":[1.87027],"land":[2.05195,2.25827,2.35272],"jump":[0.83142,0.98399,0.81139],"pickup":[0.77457],"win":[0.78295]},"courier":{"click":[0.75062],"start":[0.77628],"jump":[0.57182,0.7582],"land":[0.64906,0.68376,0.75475],"step":[0.45232,0.68839,0.63841],"pickup":[0.98164],"crash":[0.77326],"win":[0.80499]},"dolmus":{"click":[0.59734],"start":[0.76764],"drive":[0.64079],"wait":[0.70223],"pickup":[0.50718],"wrong":[0.2444],"win":[0.77396],"board":[0.77633],"alight":[0.77599],"transfer":[0.72361]},"football":{"click":[0.75723],"start":[0.37561],"confirm":[0.76439,0.76783,0.78715],"wall":[0.78571],"goal":[0.74692,0.75207],"win":[0.31227],"wrong":[0.29371]},"kelime":{"click":[0.55665],"start":[0.77814],"confirm":[0.77003],"pickup":[0.6849],"wrong":[1.05315],"win":[1.30472]},"mangala":{"click":[0.77381],"start":[0.76561],"card":[0.78091,0.77545],"confirm":[0.79449],"pickup":[0.77005],"win":[0.77165]},"okey":{"click":[0.68672],"start":[0.79015],"card":[0.79272,0.77445],"pickup":[0.77301],"win":[0.77482],"wrong":[0.77381]},"tavla":{"click":[0.71515],"roll":[0.76197,0.75416,0.76027],"move":[0.75921],"confirm":[0.78235],"win":[0.7797]},"refleks":{"click":[0.79596],"confirm":[0.76475],"wrong":[0.7724],"win":[0.75819]},"serit":{"click":[0.57297],"start":[0.77372],"confirm":[0.77212],"crash":[0.76722],"win":[0.78423],"wrong":[0.3075],"boost":[0.78047],"brake":[0.41961],"split":[0.77412]},"nobet":{"click":[0.78493],"start":[0.72002],"page":[0.76381],"confirm":[0.78188],"wrong":[0.35088],"win":[1.25362],"tick":[0.52661],"timeout":[0.85339]},"kutu":{"click":[1.31136],"start":[1.66159],"select":[1.81336],"reveal":[1.77157],"offer":[0.77035],"decision":[0.75582],"finish":[0.77113]},"merdiven":{"click":[0.776],"start":[0.77291],"select":[0.73063],"lock":[0.77902],"confirm":[0.79947],"wrong":[0.33692],"joker":[2.16798],"round":[0.7746],"win":[0.75741],"finish":[0.81203]}};
const profile=document.documentElement.dataset.soundProfile;
const world=soundWorlds[profile];
const selected=profiles[profile]||{files:baseFiles,levels:baseLevels};
const files=selected.files,levels=selected.levels;
const backgrounds={nobet:{file:"booth-vent",level:.12},serit:{file:"road-interior",level:.14}};
const background=backgrounds[profile];
const rotations=new Map();
const Context=window.AudioContext||window.webkitAudioContext;
let ambientWanted=false,ambientSource=null,ambientPending=false,ambientToken=0;
let enabled=true,ctx=null,master=null,loaded=new Map(),loading=new Map(),sources=new Set(),generation=0,last=new Map();
try{enabled=localStorage.getItem(KEY)!=='off'}catch{}
function refresh(){
 for(const b of document.querySelectorAll('[data-sound-toggle]')){
  b.setAttribute('aria-pressed',String(enabled&&!!Context));
  if(document.documentElement.lang==='en'){
    b.disabled=!Context;
    b.textContent=!Context?'No audio':enabled?'♪ Sound on':'♪ Sound off';
    b.setAttribute('aria-label',!Context?'Audio unavailable':enabled?'Mute game audio':'Unmute game audio');
    continue;
  }
  b.textContent=!Context?'Ses yok':enabled?'♪ Ses açık':'♪ Ses kapalı';
  b.setAttribute('aria-label',!Context?'Tarayıcı ses desteği yok':enabled?'Oyun sesini kapat':'Oyun sesini aç');
  b.disabled=!Context;
 }
}
function stopAmbient(){ambientToken++;ambientPending=false;if(ambientSource){try{ambientSource.stop()}catch{}ambientSource=null}}
function halt(){stopAmbient();generation++;for(const src of sources){try{src.stop()}catch{}}sources.clear();last.clear()}
function getBuffer(name){
 if(loaded.has(name))return Promise.resolve(loaded.get(name));
 if(loading.has(name))return loading.get(name);
 const job=fetch('/portal/sfx/'+name+'.mp3',{cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('sound unavailable');return r.arrayBuffer()}).then(a=>(ctx||new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(1,1,44100)).decodeAudioData(a)).then(b=>{loaded.set(name,b);return b}).catch(()=>null).finally(()=>loading.delete(name));
 loading.set(name,job);return job;
}
function startAmbient(){
 if(!background||!ambientWanted||!enabled||!ctx||document.hidden||ambientSource||ambientPending)return;
 const token=ambientToken;ambientPending=true;
 getBuffer(background.file).then(buffer=>{if(token!==ambientToken)return;ambientPending=false;
  if(!buffer||!ambientWanted||!enabled||document.hidden||ctx.state!=="running")return;
  try{const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buffer;src.loop=true;g.gain.value=background.level;src.connect(g);g.connect(master);ambientSource=src;src.onended=()=>{if(ambientSource===src)ambientSource=null;try{src.disconnect();g.disconnect()}catch{}};src.start()}catch{}
 });
}
function ambience(active){ambientWanted=!!active;if(!ambientWanted)stopAmbient();else startAmbient()}
function activate(){
 if(!enabled||!Context||document.hidden)return;
 try{
  if(!ctx){ctx=new Context();master=ctx.createGain();master.gain.value=.65;master.connect(ctx.destination)}
  if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{});
 }catch{return}
 // Begin loading only after sound is enabled and a deliberate input happened.
 if(world)getBuffer(world.file);else for(const n of new Set(Object.values(files).flat()))getBuffer(n);
 if(ambientWanted)startAmbient();
}
function play(event,preview=false){
 if(!enabled||!ctx||(!files[event]&&!world?.events[event])||document.hidden)return;
 const now=performance.now(), prior=last.get(event)??-Infinity;if(now-prior<65)return;last.set(event,now);
 const entry=files[event];let file=entry,clip=null,mixGain=null;const variants=world?.events[event];if(variants?.length){let i=rotations.get(event)||0;const variant=i%variants.length;clip=variants[variant];mixGain=mixLevels[profile]?.[event]?.[variant]??null;rotations.set(event,i+1);file=world.file}else if(Array.isArray(entry)){let i=rotations.get(event)||0;file=entry[i%entry.length];rotations.set(event,i+1)}
 // On a phone the very first tap also has to wake the audio device, so wait for it.
 const token=generation,limit=profile==='sokak'?480:380,awake=ctx.state==='running'?null:ctx.resume();return Promise.all([getBuffer(file),awake]).then(([buffer])=>{
  if(!buffer||!enabled||token!==generation||document.hidden||ctx.state!=='running'||(!preview&&performance.now()-now>limit))return false;
  try{
   if(sources.size>=4){const oldest=sources.values().next().value;try{oldest.stop()}catch{};sources.delete(oldest)}
   const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buffer;g.gain.value=mixGain??levels[event]??.45;src.connect(g);g.connect(master);sources.add(src);
   src.onended=()=>{sources.delete(src);try{src.disconnect();g.disconnect()}catch{}};
   if(clip){const duration=Math.min(clip[1],buffer.duration-clip[0]);if(duration>0)src.start(0,clip[0],duration)}else src.start();
   return true;
  }catch{return false}
 }).catch(()=>false);
}
function toggle(){
 enabled=!enabled;if(!enabled)halt();
 try{localStorage.setItem(KEY,enabled?'on':'off')}catch{}
 refresh();if(enabled){activate();play('click',true)}
}
function onInput(e){if(e.isTrusted&&enabled)activate()}
document.addEventListener('pointerdown',onInput,{capture:true,passive:true});document.addEventListener('keydown',onInput,{capture:true});
// A touch only counts as a gesture when it ends, so the tap itself must activate too.
document.addEventListener('click',onInput,{capture:true});
document.addEventListener('click',e=>{const b=e.target.closest('[data-sound-toggle]');if(b){if(e.isTrusted)toggle();return}if(e.isTrusted&&enabled&&e.target.closest('[data-fav],.chip,#gameFavorite,#focus')){activate();play('click')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt()});
window.addEventListener('pagehide',halt);
window.addEventListener('storage',e=>{if(e.key===KEY){enabled=e.newValue!=='off';if(!enabled)halt();refresh()}});
window.KuzgunSound={play,ambience};
// The street answers the very first tap: fetch its one small pack once the page has loaded.
if(profile==='sokak'&&enabled&&Context&&!navigator.connection?.saveData)window.addEventListener('load',()=>setTimeout(()=>{if(enabled)getBuffer(world.file)},200),{once:true});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
})();
