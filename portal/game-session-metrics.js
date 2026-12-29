/* Kuzgun Oyun · consented per-game lifecycle analytics. No SDK, profile or replay. */
(function(root){
'use strict';
const GAMES=new Set(['bilgi-yarismasi','cati-kuryesi','dolmus-oyunu','fener-ve-poyraz','gunun-nobeti','hafiza-oyunu','iki-kisilik-futbol','isiklari-sondur','kazi-var','kedi-kuyrugu','kelime-bulmaca','kutu-yarismasi','mangala-oyna','okey-oyna','plaka-oyunu','salkim-sacak','sehir-dedektifi','sekerci-dukkani','serit-kacisi','tavla-oyna']);
const EN=new Set(['cati-kuryesi','fener-ve-poyraz','iki-kisilik-futbol','tavla-oyna']);
const MODES=new Set(['standard','daily','level','practice','challenge','solo','duo','duel','cup','career','marathon','hard','transfer']);
function route(path){const m=/^\/(en\/)?([a-z-]+)\/$/.exec(path);if(!m||!GAMES.has(m[2])||(m[1]&&!EN.has(m[2])))return null;return{game:m[2],language:m[1]?'en':'tr'}}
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
const key='hrafel.game.measurement.v1.'+r.game+(qa?'.qa':'');
let decision=null,visit=null,events=0,read=null,phase='menu',timer=null,dialog=null,settings=null;
try{decision=root.localStorage.getItem(key)}catch{}
let optIn=decision==='yes'&&ready&&!blocked();
const permitted=()=>optIn&&ready&&!blocked()&&events<300;
const session=makeSession({clock:()=>root.performance.now(),visible:()=>!doc.hidden&&doc.hasFocus()&&!dialog?.open,allowed:permitted,uuid:()=>root.crypto.randomUUID(),emit:(event,props)=>{
 if(!permitted())return;visit??=root.crypto.randomUUID();events++;
 root.fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload(config,visit,r,env,event,props)),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
}});
function poll(){if(!read)return;try{const s=read();if(!s)return;phase=s.phase;session.sync(s);if(settings){settings.hidden=phase==='play'||phase==='pause';settings.style.display=settings.hidden?'none':'inline-block'}}catch{session.pause()}}
function select(value){optIn=value&&ready&&!blocked();decision=optIn?'yes':'no';if(!optIn){session.disable();visit=null}try{root.localStorage.setItem(key,decision)}catch{optIn=false;decision='no';session.disable();visit=null}
 if(dialog?.open)dialog.close();if(settings)settings.textContent=optIn?(en?'Measurement: on':'Ölçüm: açık'):(en?'Measurement: off':'Ölçüm: kapalı');}
function consent(){
 if(!dialog){dialog=doc.createElement('dialog');dialog.id='hrafelSessionConsent';dialog.setAttribute('aria-labelledby','hrafelSessionTitle');
 dialog.style.cssText='position:fixed;inset:0;margin:auto;max-width:min(440px,calc(100% - 32px));width:100%;box-sizing:border-box;background:#171c46;color:#fff;border:2px solid #ffd23f;border-radius:16px;padding:18px;z-index:2147483647;font:16px/1.45 system-ui,sans-serif;max-height:calc(100dvh - 32px);overflow:auto;text-align:left';
 const title=doc.createElement('h2');title.id='hrafelSessionTitle';title.style.cssText='font:700 20px/1.3 system-ui;margin:0 0 10px;color:#fff';title.textContent=qa?(en?'QA · test data only':'QA · sadece test verisi'):(en?'Game measurement':'Oyun ölçümü');
 const desc=doc.createElement('p');desc.textContent=en?'Allow optional measurement of game starts, active time, mode, stage, completion and exits. Temporary random IDs only; no profiles, recordings, scores, or background time. You can play without sharing.':'Oyun başlangıcı, aktif süre, mod, aşama, tamamlanma ve çıkış ölçümüne isteğe bağlı izin ver. Geçici rastgele kimlik kullanılır; profil, ekran kaydı, skor veya arka plan süresi alınmaz. İzin vermeden de oynayabilirsin.';
 const yes=doc.createElement('button'),no=doc.createElement('button');yes.type=no.type='button';
 for(const b of [yes,no])b.style.cssText='display:block;width:100%;min-height:44px;margin:8px 0;padding:10px;border:1px solid #ffd23f;border-radius:9px;background:#202746;color:#fff;font:600 15px/1.3 system-ui;cursor:pointer;box-sizing:border-box';
 yes.textContent=en?'Allow measurement':'Ölçüme izin ver';no.textContent=qa?(en?'Play normally instead':'Normal oyuna geç'):(en?'Play without measurement':'Ölçümsüz devam et');
 yes.onclick=()=>select(true);no.onclick=()=>{if(qa){root.location.assign(loc.pathname);return}select(false)};
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(qa)root.location.assign(loc.pathname);else select(false)});
 const notice=doc.createElement('p');notice.id='hrafelSessionNotice';notice.setAttribute('role','status');dialog.append(title,desc,notice,yes,no);doc.body.append(dialog);
 }
 const yes=dialog.querySelector('button');yes.disabled=!ready||blocked();dialog.querySelector('#hrafelSessionNotice').textContent=yes.disabled?(en?'Measurement unavailable or blocked by privacy settings.':'Ölçüm bağlantısı yok veya gizlilik ayarı engelliyor.'):'';
 if(typeof dialog.showModal==='function'&&!dialog.open)dialog.showModal();else if(!dialog.open)select(false);
}
settings=doc.createElement('button');settings.id='hrafelSessionSettings';settings.type='button';settings.style.cssText='position:fixed;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:10000;min-height:44px;background:#171c46;color:#fff;border:1px solid #ffd23f;border-radius:10px;padding:8px 12px;font:600 13px system-ui';settings.textContent=optIn?(en?'Measurement: on':'Ölçüm: açık'):(en?'Measurement: off':'Ölçüm: kapalı');settings.onclick=()=>{if(optIn)select(false);consent()};doc.body.append(settings);
root.HrafelGameSession={watch(fn){if(read)return;read=fn;timer=root.setInterval(poll,100);poll()},restart(reason){session.restart(r.game==='fener-ve-poyraz'&&r.language==='tr'&&reason==='next_room'?'next_room':undefined)},complete(){session.stop('complete')},exit(){session.stop('exit')}};
if(!optIn&&(qa||decision!=='no')&&!blocked())consent();
else if(qa&&!optIn)consent();
for(const e of ['pointerdown','keydown','touchstart'])doc.addEventListener(e,ev=>{if(ev.isTrusted)session.input()},{passive:true});
doc.addEventListener('visibilitychange',()=>session.pause());root.addEventListener('blur',()=>session.pause());
root.addEventListener('pagehide',()=>{session.stop('pagehide');if(timer!==null){root.clearInterval(timer);timer=null}});
root.addEventListener('pageshow',()=>{if(timer===null&&read){timer=root.setInterval(poll,100);poll()}});
root.addEventListener('storage',e=>{if(e.key===key||e.key===null){optIn=e.newValue==='yes'&&ready&&!blocked();if(!optIn){session.disable();visit=null}settings.textContent=optIn?(en?'Measurement: on':'Ölçüm: açık'):(en?'Measurement: off':'Ölçüm: kapalı')}});
})(typeof window!=='undefined'?window:null);
