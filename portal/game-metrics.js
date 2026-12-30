/* HRAFEL game analytics pilot: explicit opt-in, no identity/profile/replay. */
(function(root){
 'use strict';
 const MODES=new Set(['lig','gun','test','iki']);
 function createTracker({allowed,visible,send,clock,uuid}){
  let running=false,wasPlaying=false,previous=0,activeMs=0,next=60000,round=0,mode='',runId='',hasStarted=false;
  function emit(action,extra={}){
   if(allowed())try{send('kuzgun_game_'+action,{run_id:runId,game_mode:mode,round,active_ms:Math.floor(activeMs),...extra})}catch{}
  }
  function sample(playing){
   const now=clock();
   if(!running||!allowed()||!visible()){wasPlaying=false;previous=now;return}
   const delta=now-previous;
   if(wasPlaying&&playing&&delta>=0&&delta<=250){
    activeMs+=delta;
    if(activeMs>=next){emit('checkpoint');next+=60000}
   }
   previous=now;wasPlaying=!!playing;
  }
  function stage(n){if(running&&Number.isInteger(n)&&n>=1&&n<=10000)round=n}
  function stop(reason){
   if(!running)return;
   running=false;wasPlaying=false;
   if(reason==='complete')emit('complete');
   else if(reason==='exit'||reason==='pagehide')emit('exit',{exit_reason:reason});
  }
  function start(requestedMode){
   if(running)stop('exit');
   if(!allowed()||!visible()||!MODES.has(requestedMode))return;
   try{runId=uuid()}catch{return}
   if(!runId)return;
   mode=requestedMode;round=1;activeMs=0;next=60000;running=true;previous=clock();wasPlaying=false;
   emit('start',{repeat_in_visit:hasStarted});hasStarted=true;
  }
  return {start,sample,stage,stop,isPlaying:()=>running&&wasPlaying&&clock()-previous<=1000,pause:()=>{wasPlaying=false;previous=clock()},disable:()=>{running=false;wasPlaying=false;activeMs=0;next=60000;round=0;runId='';hasStarted=false}};
 }
 // Ephemeral presence is one page visit, not a uniquely identified person.
 // No request until explicitly opted in, no extra persistent ID, no idle heartbeat.
 function createPresence({allowed,visible,playing,send,clock,interval=30000,idle=60000,limit=120}){
  let lastInput=-Infinity,lastSent=-Infinity,count=0,lastState='',seq=0;
  function current(){const t=clock();return visible()?(playing()?'playing':t-lastInput<=idle?'browsing':'away'):'away'}
  function poll(){
   if(!allowed()||count>=limit)return;
   const t=clock(),state=current();
   if(state==='away'&&lastState!=='playing'&&lastState!=='browsing')return;
   if(t-lastSent<interval)return;
   lastSent=t;lastState=state;count++;
   send('kuzgun_presence',{presence_state:state,presence_seq:++seq});
  }
  return {poll,input:()=>{lastInput=clock();poll()},reset:()=>{lastInput=-Infinity;lastState='';lastSent=-Infinity},state:current};
 }
 function payload(key,visitId,language,event,props,environment="production"){
  return {api_key:key,distinct_id:visitId,event,properties:{...props,app_id:'kuzgun_oyun',environment:environment==='test'?'test':'production',game_id:'refleks-testi',language,'$process_person_profile':false,'$geoip_disable':true}};
 }
 function endpoint(config){
  if(config?.enabled!==true||!/^phc_[A-Za-z0-9_-]{20,}$/.test(config.token||''))return null;
  if(!['https://us.i.posthog.com','https://eu.i.posthog.com'].includes(config.host))return null;
  return config.host+'/capture/';
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={createTracker,createPresence,payload,endpoint};return}
 if(!root?.document)return;
 const doc=root.document,loc=root.location;
 if(loc.protocol!=='https:'||!/^(www\.)?kuzgungames\.com\.tr$/.test(loc.hostname)||!/^\/(en\/)?refleks-testi\/$/.test(loc.pathname))return;
 const en=loc.pathname.startsWith('/en/'),language=en?'en':'tr',qa=/(?:^|[?&])hrafel_qa=1(?:&|$)/.test(loc.search||''),environment=qa?'test':'production',key='hrafel.game.posthog.consent.v2'+(qa?'.qa':'');
 const config=root.HRAFEL_POSTHOG_CONFIG, url=endpoint(config);
 // No runtime config/no consent = no request. No SDK autocapture or external scripts.
 const ready=!!url&&typeof root.crypto?.randomUUID==='function'&&typeof root.fetch==='function';
 if(!ready&&!qa)return;
 let optIn=false,visitId=null,events=0,presenceEvents=0;
 const privacyBlocked=()=>root.navigator.globalPrivacyControl===true||['1','yes'].includes(root.navigator.doNotTrack)||root.doNotTrack==='1';
 try{optIn=root.localStorage.getItem(key)==='yes'&&!privacyBlocked()}catch{}
 const consented=()=>ready&&optIn&&!privacyBlocked();
 const permitted=()=>consented()&&events<300;
 const presencePermitted=()=>consented()&&presenceEvents<120;
 const send=(event,props)=>{
  const isPresence=event==='kuzgun_presence';
  if(!(isPresence?presencePermitted():permitted()))return;
  visitId??=root.crypto.randomUUID();if(isPresence)presenceEvents++;else events++;
  const body=payload(config.token,visitId,language,event,props,environment);
  // Official capture API, no cookies, referrer or custom persistent ID. No retry on unload.
  root.fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
 };
 const visible=()=>!doc.hidden&&doc.hasFocus();
 const tracker=createTracker({allowed:permitted,visible,clock:()=>root.performance.now(),uuid:()=>root.crypto.randomUUID(),send});
 const presence=createPresence({allowed:presencePermitted,visible,playing:tracker.isPlaying,clock:()=>root.performance.now(),send});
 root.HrafelGameMetrics=tracker;
 function setConsent(value){optIn=!!value&&ready&&!privacyBlocked();if(!optIn){tracker.disable();presence.reset();visitId=null}try{root.localStorage.setItem(key,optIn?'yes':'no')}catch{optIn=false;tracker.disable();visitId=null}draw()}
 const container=doc.createElement('section'),desc=doc.createElement('p'),button=doc.createElement('button'),status=doc.createElement('p'),settings=doc.createElement('button');
 container.id='hrafelMetricsConsent';
 container.setAttribute('aria-label',en?'Optional game analytics':'İsteğe bağlı oyun analitiği');
 container.style.cssText='display:grid;gap:7px;width:min(460px,calc(100% - 24px));box-sizing:border-box;margin:8px auto 0;padding:12px;border:2px solid #ffd23f;border-radius:12px;background:#171c46;color:#fff;font-size:14px;text-align:left';
 desc.style.margin='0';status.style.margin='0';status.setAttribute('role','status');
 desc.textContent=en?'Optional PostHog measurement: starts, active time, mode, round, outcome and active page/game sessions, using a temporary random ID. No scores, profiles, recordings or pause/background time.':'İsteğe bağlı PostHog ölçümü: geçici rastgele kimlikle başlangıç, aktif süre, mod, tur, sonuç ve aktif sayfa/oyun oturumları. Skor, profil, ekran kaydı, mola ve arka plan süresi yok.';
 button.type='button';button.className='dugme koyu';button.style.cssText='min-height:44px;width:100%;font-size:16px';button.onclick=()=>{setConsent(!optIn);if(permitted()){presence.input();doc.getElementById('basla')?.focus?.()}};
 settings.id='hrafelMetricsSettings';settings.type='button';settings.className='duz';settings.textContent=qa?(en?'QA measurement on · Turn off':'QA ölçümü açık · Kapat'):(en?'Measurement on · Turn off':'Ölçüm açık · Kapat');settings.onclick=()=>{setConsent(false);tracker.showConsent()};
 const starts=['basla','rakipAc','gunluk','testAc','ikiAc'].map(id=>doc.getElementById(id)).filter(Boolean);
 function draw(){
  const blocked=privacyBlocked(),enabled=permitted();
  button.textContent=!ready?(en?'Measurement unavailable':'Ölçüm bağlantısı kullanılamıyor'):blocked?(en?'Privacy setting blocks analytics':'Gizlilik ayarın ölçümü engelliyor'):optIn?(en?'Turn off optional game analytics':'Oyun ölçümünü kapat'):(en?'Allow optional game analytics':'Oyun ölçümüne izin ver');
  button.disabled=!ready||blocked;button.setAttribute('aria-pressed',String(optIn&&ready&&!blocked));
  status.textContent=qa?(enabled?(en?'Test measurement is on. You can play.':'Test ölçümü açık. Oyuna başlayabilirsin.'):(en?'To start the measured test, enable measurement first. You can play normally without sharing.':'Ölçümlü testi başlatmak için önce izin ver. Paylaşmadan normal oyunu oynayabilirsin.')):(en?'You can play without sharing.':'İzin vermeden de oynayabilirsin.');
  container.hidden=enabled;container.style.display=enabled?'none':'grid';settings.hidden=!enabled;settings.style.display=enabled?'inline-block':'none';if(scene?.parentNode===menu)menu.style.gridTemplateRows=enabled?'auto auto 1fr':'auto auto auto 1fr';
  if(qa)for(const b of starts)b.disabled=!enabled;
 }
 if(qa){const notice=doc.createElement('strong'),normal=doc.createElement('a');notice.textContent=en?'QA MODE · test data only':'QA TEST MODU · sadece test verisi';normal.href=loc.pathname;normal.textContent=en?'Play normally without test measurement':'Ölçümsüz normal oyuna geç';normal.style.cssText='display:block;min-height:44px;line-height:1.4;padding:10px 0;color:#fff;text-decoration:underline';container.append(notice,desc,status,button,normal)}
 else container.append(desc,status,button);
 const scene=doc.getElementById('manzara'),menu=doc.getElementById('menu');if(scene?.parentNode===menu){menu.style.gridTemplateRows='auto auto auto 1fr';menu.insertBefore(container,scene)}else if(menu)menu.append(container);
 if(menu)(menu.querySelector?.('.alt-dugmeler')||menu).append(settings);
 tracker.canStart=()=>!qa||(permitted()&&!doc.hidden&&doc.hasFocus());
 tracker.showConsent=()=>{draw();container.scrollIntoView?.({block:'center'});if(!button.disabled)button.focus?.()};
 draw();
 // Heartbeat only while recently interacting OR actually playing, visible and focused.
 root.setInterval?.(()=>presence.poll(),30000);
 for(const name of ['pointerdown','keydown','touchstart'])doc.addEventListener(name,e=>{if(e.isTrusted&&presencePermitted())presence.input()});
 doc.addEventListener('visibilitychange',()=>{tracker.pause();presence.poll()});
 root.addEventListener('pagehide',()=>tracker.stop('pagehide'));
 root.addEventListener('blur',()=>{tracker.pause();presence.poll()});
 root.addEventListener('storage',ev=>{if(ev.key===key||ev.key===null){optIn=ev.newValue==='yes'&&!privacyBlocked();if(!optIn){tracker.disable();presence.reset();visitId=null}draw()}});
})(typeof window!=='undefined'?window:null);
