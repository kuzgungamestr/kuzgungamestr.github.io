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
  return {start,sample,stage,stop,pause:()=>{wasPlaying=false;previous=clock()},disable:()=>{running=false;wasPlaying=false;activeMs=0;next=60000;round=0;runId='';hasStarted=false}};
 }
 function payload(key,visitId,language,event,props,environment="production"){
  return {api_key:key,distinct_id:visitId,event,properties:{...props,app_id:'kuzgun_oyun',environment:environment==='test'?'test':'production',game_id:'refleks-testi',language,'$process_person_profile':false,'$geoip_disable':true}};
 }
 function endpoint(config){
  if(config?.enabled!==true||!/^phc_[A-Za-z0-9_-]{20,}$/.test(config.token||''))return null;
  if(!['https://us.i.posthog.com','https://eu.i.posthog.com'].includes(config.host))return null;
  return config.host+'/capture/';
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={createTracker,payload,endpoint};return}
 if(!root?.document)return;
 const doc=root.document,loc=root.location;
 if(loc.protocol!=='https:'||!/^(www\.)?kuzgungames\.com\.tr$/.test(loc.hostname)||!/^\/(en\/)?refleks-testi\/$/.test(loc.pathname))return;
 const en=loc.pathname.startsWith('/en/'),language=en?'en':'tr',qa=/(?:^|[?&])hrafel_qa=1(?:&|$)/.test(loc.search||''),environment=qa?'test':'production',key='hrafel.game.posthog.consent.v1'+(qa?'.qa':'');
 const config=root.HRAFEL_POSTHOG_CONFIG, url=endpoint(config);
 // No runtime config/no consent = no request. No SDK autocapture or external scripts.
 if(!url||typeof root.crypto?.randomUUID!=='function'||typeof root.fetch!=='function')return;
 let optIn=false,visitId=null,events=0;
 const privacyBlocked=()=>root.navigator.globalPrivacyControl===true||['1','yes'].includes(root.navigator.doNotTrack)||root.doNotTrack==='1';
 try{optIn=root.localStorage.getItem(key)==='yes'&&!privacyBlocked()}catch{}
 const tracker=createTracker({allowed:()=>optIn&&!privacyBlocked()&&events<300,visible:()=>!doc.hidden&&doc.hasFocus(),clock:()=>root.performance.now(),uuid:()=>root.crypto.randomUUID(),send:(event,props)=>{
  if(!optIn||privacyBlocked()||events>=300)return;
  visitId??=root.crypto.randomUUID();events++;
  const body=payload(config.token,visitId,language,event,props,environment);
  // Official capture API, no cookies, referrer or custom persistent ID. No retry on unload.
  root.fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true,credentials:'omit',referrerPolicy:'no-referrer'}).catch(()=>{});
 }});
 root.HrafelGameMetrics=tracker;
 function setConsent(value){optIn=!!value&&!privacyBlocked();if(!optIn){tracker.disable();visitId=null}try{root.localStorage.setItem(key,optIn?'yes':'no')}catch{optIn=false;tracker.disable();visitId=null}draw()}
 const container=doc.createElement('section'),desc=doc.createElement('p'),button=doc.createElement('button');
 container.setAttribute('aria-label',en?'Optional game analytics':'İsteğe bağlı oyun analitiği');
 container.style.cssText='padding:12px;margin:12px 0;border:1px solid currentColor;border-radius:10px;font-size:14px;text-align:left';
 desc.textContent=en?'Optional PostHog measurement: starts, active time, mode, round, completion and exit, using a temporary random visit ID. No scores, profiles, recordings or pause/background time. Play without sharing.':'İsteğe bağlı PostHog ölçümü: geçici rastgele ziyaret kimliğiyle başlatma, aktif süre, mod, tur, tamamlama ve çıkış. Skor, kişi profili, ekran kaydı, mola ve arka plan süresi gönderilmez. Paylaşmadan oynayabilirsin.';
 button.type='button';button.className='dugme koyu';button.style.minHeight='44px';button.onclick=()=>setConsent(!optIn);
 function draw(){button.textContent=privacyBlocked()?(en?'Privacy setting blocks analytics':'Gizlilik ayarın ölçümü engelliyor'):optIn?(en?'Turn off optional game analytics':'Oyun ölçümünü kapat'):(en?'Allow optional game analytics':'Oyun ölçümüne izin ver');button.disabled=privacyBlocked();button.setAttribute('aria-pressed',String(optIn&&!privacyBlocked()));}
 if(qa){const notice=doc.createElement('strong');notice.textContent=en?'QA MODE · test data only':'QA TEST MODU · veriler yalnız test olarak ayrılır';container.append(notice)}
 container.append(desc,button);draw();
 const menu=doc.getElementById('menu');if(menu)menu.append(container);
 doc.addEventListener('visibilitychange',()=>tracker.pause());
 root.addEventListener('pagehide',()=>tracker.stop('pagehide'));
 root.addEventListener('blur',()=>tracker.pause());
 root.addEventListener('storage',ev=>{if(ev.key===key||ev.key===null){optIn=ev.newValue==='yes'&&!privacyBlocked();if(!optIn){tracker.disable();visitId=null}draw()}});
})(typeof window!=='undefined'?window:null);
