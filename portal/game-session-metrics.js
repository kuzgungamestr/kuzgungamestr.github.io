/* Kuzgun Oyun · consented per-game lifecycle analytics. No SDK, profile or replay. */
(function(root){
'use strict';
const GAMES=new Set(['bilgi-yarismasi','cati-kuryesi','dolmus-oyunu','fener-ve-poyraz','gunun-nobeti','hafiza-oyunu','iki-kisilik-futbol','isiklari-sondur','kazi-var','kedi-kuyrugu','kelime-bulmaca','kozbekci','kutu-yarismasi','mangala-oyna','okey-oyna','plaka-oyunu','salkim-sacak','satranc-aksam-masasi','sehir-dedektifi','sekerci-dukkani','serit-kacisi','tam-bacadan','tavla-oyna']);
const EN=new Set(['cati-kuryesi','fener-ve-poyraz','iki-kisilik-futbol','tam-bacadan','tavla-oyna']);
const MODES=new Set(['standard','daily','level','practice','challenge','solo','duo','duel','cup','career','marathon','hard','transfer','online']);
/* Online odada oyun, sayfa değil oda belirler: game_id oyunun kendi adı, game_mode 'online'. */
function route(path){if(path==='/online/')return{game:'online',language:'tr',online:true};const m=/^\/(en\/)?([a-z-]+)\/$/.exec(path);if(!m||!GAMES.has(m[2])||(m[1]&&!EN.has(m[2])))return null;return{game:m[2],language:m[1]?'en':'tr'}}
function normalizeMode(v){return MODES.has(v)?v:'standard'}
function validStage(v){return Number.isInteger(v)&&v>=1&&v<=10000}
function makeSession({clock,visible,allowed,uuid,emit,checkpoint=30000}) {
 let id=null,mode='',stage=1,ms=0,previous=clock(),playing=false,threshold=checkpoint,prior=false,seen='menu',lastInput=clock(),pendingNextRoom=false;
 const event=(action,extra={})=>{if(id&&allowed())try{emit('kuzgun_game_'+action,{run_id:id,game_mode:mode,round:stage,active_ms:Math.floor(ms),...extra})}catch{}};
 function stop(reason){if(id)event(reason==='complete'?'complete':'exit',reason==='complete'?{}:{exit_reason:reason});id=null;playing=false;previous=clock();pendingNextRoom=false}
 function start(next,initialStage){if(id||!allowed()||!visible())return;try{id=uuid()}catch{return}if(!id)return;mode=normalizeMode(next);stage=validStage(initialStage)?initialStage:1;ms=0;threshold=checkpoint;previous=clock();playing=false;event('start',{repeat_in_visit:prior,...(pendingNextRoom?{start_reason:'next_room'}:{})});pendingNextRoom=false;prior=true}
 function sample(active){const now=clock(),delta=now-previous;previous=now;
  if(!id||!allowed()||!visible()){playing=false;return}
  if(playing&&active&&delta>=0&&delta<=350){ms+=delta;if(ms>=threshold){event('checkpoint');threshold=ms+checkpoint}}
  playing=!!active;
 }
 function sync(state) {
  if(!state||!['menu','play','pause','result'].includes(state.phase))return;
  const phase=state.phase;
  if(phase==='result'){sample(false);stop('complete');seen=phase;return}
  if(phase==='menu'){sample(false);stop('exit');seen=phase;return}
  if(!allowed()){id=null;playing=false;pendingNextRoom=false;seen=phase;return}
  if(phase==='play'&&!id&&state.active!==false)start(state.mode,state.stage);
  if(id&&validStage(state.stage))stage=state.stage;
  sample(phase==='play'&&(state.active!==false)&&(!state.turnBased||clock()-lastInput<=90000));
  seen=phase;
 }
 return {sync,stop,pause:()=>sample(false),input:()=>{lastInput=clock()},restart:(reason)=>{stop('exit');seen='menu';lastInput=clock();pendingNextRoom=reason==='next_room'&&allowed()},disable:()=>{id=null;playing=false;previous=clock();ms=0;prior=false;pendingNextRoom=false},get phase(){return seen},get running(){return id!==null}};
}
function payload(config,visit,r,environment,event,props){
 return {api_key:config.token,distinct_id:visit,event,properties:{...props,app_id:'kuzgun_oyun',game_id:r.game,language:r.language,environment,'$process_person_profile':false,'$geoip_disable':true}};
}
function endpoint(c){return c?.enabled===true&&/^phc_[A-Za-z0-9_-]{20,}$/.test(c.token||'')&&['https://us.i.posthog.com','https://eu.i.posthog.com'].includes(c.host)?c.host+'/capture/':null}
if(typeof module!=='undefined'&&module.exports){module.exports={route,GAMES,EN,makeSession,payload,endpoint};return}
if(!root?.document)return;
const doc=root.document,loc=root.location,r=route(loc.pathname);
if(root.HrafelGameSession||loc.protocol!=='https:'||!/^(www\.)?kuzgungames\.com\.tr$/.test(loc.hostname)||!r)return;
const qa=new URLSearchParams(loc.search).get('hrafel_qa')==='1',env=qa?'test':'production',en=r.language==='en',config=root.HRAFEL_POSTHOG_CONFIG,url=endpoint(config);
const ready=!!url&&typeof root.crypto?.randomUUID==='function'&&typeof root.fetch==='function';
if(!ready&&!qa)return;
const blocked=()=>root.navigator.globalPrivacyControl===true||['1','yes'].includes(root.navigator.doNotTrack)||root.doNotTrack==='1';
let visit=null,events=0,read=null,timer=null,optIn=false,oda=null;
/* İzin satırı ortak dosyada: portal/olcum-izni.js. O dosya yoksa (eski sayfa önbellekte kaldıysa) ölçüm kapalı kalır. */
const consent=root.HrafelConsent?.create({language:r.language,qa,oldKey:'hrafel.game.measurement.v1.'+r.game,available:()=>ready&&!blocked(),change:value=>{optIn=value;if(!value){session.disable();visit=null}}});
const permitted=()=>optIn&&ready&&!blocked()&&events<300;
const session=makeSession({clock:()=>root.performance.now(),visible:()=>!doc.hidden&&doc.hasFocus(),allowed:permitted,uuid:()=>root.crypto.randomUUID(),emit:(event,props)=>{
 if(!permitted())return;visit??=root.crypto.randomUUID();events++;
 root.fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload(config,visit,r.online?{...r,game:oda}:r,env,event,props)),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
}});
optIn=!!consent?.yes;
function poll(){if(!read)return;try{const s=read();if(!s)return;if(r.online&&!session.running&&s.phase==='play'){if(!GAMES.has(s.game))return;oda=s.game}session.sync(s);consent?.tick(s.phase,s.active!==false&&!doc.hidden)}catch{session.pause()}}
root.HrafelGameSession={watch(fn){if(read)return;read=fn;timer=root.setInterval(poll,100);poll()},restart(reason){session.restart(r.game==='fener-ve-poyraz'&&r.language==='tr'&&reason==='next_room'?'next_room':undefined)},complete(){session.stop('complete')},exit(){session.stop('exit')}};
for(const e of ['pointerdown','keydown','touchstart'])doc.addEventListener(e,ev=>{if(ev.isTrusted)session.input()},{passive:true});
doc.addEventListener('visibilitychange',()=>session.pause());root.addEventListener('blur',()=>session.pause());
root.addEventListener('pagehide',()=>{session.stop('pagehide');if(timer!==null){root.clearInterval(timer);timer=null}});
root.addEventListener('pageshow',()=>{if(timer===null&&read){timer=root.setInterval(poll,100);poll()}});
})(typeof window!=='undefined'?window:null);
