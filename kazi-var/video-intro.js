(()=>{'use strict';
 const KEY='kuzgun-kazi-intro-three-v1', $=id=>document.getElementById(id), audio=window.Kazi7Audio;
 let playedInPage=false,open=false,chosen=null,trigger=null,priorAudio=null,scene=null,raf=0,elapsed=0,last=0,token=0,started=false,ended=false,captionIndex=-1,resizeHandler=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const seen=()=>{try{return localStorage.getItem(KEY)==='1'}catch{return false}},record=()=>{playedInPage=true;try{localStorage.setItem(KEY,'1')}catch{}};
 const dialog=document.createElement('div');dialog.id='kazi-cinematic';dialog.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-label','Kazı Var: Mahallenin kayıp hatıraları');
 dialog.innerHTML='<div class="kc-shell"><canvas aria-label="Dede ve Kuzgo arasındaki 3D hikâye"></canvas><div class="kc-loading">Mahalleye gidiyoruz…</div><div class="kc-shade"></div><div class="kc-caption" id="kc-caption" role="status" aria-live="polite" hidden><span class="kc-caption-text"></span></div><div class="kc-controls"><button id="kc-sound" type="button">Sesi aç</button><button id="kc-skip" type="button">Atla</button><button id="kc-play" type="button" hidden>Kazıya başla</button></div></div>';
 document.body.append(dialog);
 const canvas=dialog.querySelector('canvas'),loading=dialog.querySelector('.kc-loading'),mute=$('kc-sound'),skip=$('kc-skip'),music=new Audio('sanat/v7/orman-hikaye-miks-v2.mp3');
 const caption=$('kc-caption'),play=$('kc-play'),line=caption.querySelector('.kc-caption-text');
 const beats=[
  [0,'Bir sabah Dede mahallede yürüyordu.'],
  [4,'Yolda eskimiş bir defter buldu.'],
  [7.4,'İçindeki harita, kayıp hatıraların gömüldüğü yeri gösteriyordu.'],
  [11.5,'Dede: Bu işaret nerede?'],
  [13.0,'Kuzgo: Gak! Ormanın içinde.'],
  [14.1,'Dede: Haydi gidelim!'],
  [15.5,'Bir süre sonra şehri geride bıraktılar.'],
  [19.1,'Tepeleri aşıp eski orman patikasını takip ettiler.'],
  [22.9,'Sonunda ormanın içindeki eski kazı yerini buldular.']
 ];
 function showCaption(t){let i=0;for(let j=1;j<beats.length;j++)if(t>=beats[j][0])i=j;if(i!==captionIndex){captionIndex=i;line.textContent=beats[i][1];caption.hidden=false}}
 function endStory(fallback=false){if(!open||ended)return;ended=true;started=false;cancelAnimationFrame(raf);music.pause();loading.hidden=true;dialog.classList.toggle('kc-fallback',fallback);dialog.classList.add('kc-ended');dialog.querySelector('.kc-shade').style.setProperty('--cut','0');line.textContent=fallback?'Dede eski bir defterdeki haritayı buldu. Kuzgo ile şehrin dışındaki ormana gidip kazı alanına ulaştılar. Kayıp hatıraları şimdi sen bul.':'Kayıp hatıraları şimdi sen gün yüzüne çıkar.';caption.hidden=false;skip.hidden=true;play.hidden=false;play.focus()}
 music.preload='metadata';music.volume=1;
 function syncMute(){music.muted=window.Ses?.acik===false||audio?.metrics?.().musicEnabled===false;label()}
 function label(){mute.textContent=music.muted?'Sesi aç':'Sesi kapat';mute.setAttribute('aria-pressed',String(!music.muted))}
 function finish(){if(!open)return;open=false;token++;cancelAnimationFrame(raf);music.pause();try{scene?.dispose()}catch{};scene=null;dialog.hidden=true;$('app').inert=false;document.body.classList.remove('kc-open');if(resizeHandler)window.removeEventListener('resize',resizeHandler);record();if(audio&&priorAudio)audio.view=priorAudio;priorAudio?.call(audio,'menu',false);const cb=chosen;chosen=null;const b=trigger;trigger=null;cb?.call(b);b?.blur();}
 function tick(now){if(!open||ended||document.hidden)return;if(last)elapsed=Math.min(26,elapsed+Math.min((now-last)/1000,1));last=now;if(!music.muted&&!music.paused&&music.readyState>=2){const clock=music.currentTime;if(Math.abs(clock-elapsed)>.75){try{music.currentTime=elapsed}catch{}}}try{scene.render(elapsed);dialog.dataset.time=elapsed.toFixed(2);showCaption(elapsed);const cut=Math.max(...[4,7.4,11.5,15.5,19.1,22.9].map(t=>Math.max(0,1-Math.abs(elapsed-t)/.18)));dialog.querySelector('.kc-shade').style.setProperty('--cut',cut.toFixed(3))}catch{endStory(true);return}if(elapsed>=26){endStory();return}raf=requestAnimationFrame(tick)}
 async function start(btn,cb){if(open)return;open=true;let id=++token;chosen=cb;trigger=btn;elapsed=0;last=0;started=false;ended=false;captionIndex=-1;caption.hidden=true;skip.hidden=false;play.hidden=true;dialog.classList.remove('kc-ended','kc-fallback');dialog.dataset.time='0';
 if(audio?.view){priorAudio=audio.view;priorAudio.call(audio,'menu',true);audio.view=(screen,paused)=>priorAudio.call(audio,screen,open||paused)}
 $('app').inert=true;dialog.hidden=false;loading.hidden=false;document.body.classList.add('kc-open');syncMute();music.currentTime=0;if(!music.muted)music.play().catch(()=>{});skip.focus();
 try{let mod=await import('./three/scene.js?v=7');if(!open||id!==token)return;if(!canvas.getContext('webgl2')){endStory(true);return}scene=mod.createScene(canvas);scene.render(0);try{music.currentTime=0}catch{};loading.hidden=true;showCaption(0);started=true;resizeHandler=()=>{if(scene)scene.resize()};window.addEventListener('resize',resizeHandler);raf=requestAnimationFrame(tick)}catch(err){console.warn('3D intro unavailable; showing story summary',err);if(open&&id===token)endStory(true)}
 }
 for(const id of ['arcade','daily','practice','duel']){const b=$(id);if(!b)continue;const action=b.onclick;b.onclick=function(e){if(open)return;const params=new URLSearchParams(location.search),force=params.has('intro');if(reduced.matches||params.has('seed'))return action?.call(b,e);if(!force&&(id==='arcade'?playedInPage:(seen()||/devam et|meydan okumaya/i.test(b.textContent))))return action?.call(b,e);start(b,action)}}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();endStory(true)});skip.onclick=finish;play.onclick=finish;mute.onclick=()=>{music.muted=!music.muted;if(!music.muted&&!ended){try{music.currentTime=elapsed}catch{};music.play().catch(()=>{})}else music.pause();label()};
 document.addEventListener('visibilitychange',()=>{if(!open)return;cancelAnimationFrame(raf);last=0;if(document.hidden)music.pause();else if(started){if(!music.muted){try{music.currentTime=elapsed}catch{};music.play().catch(()=>{})};raf=requestAnimationFrame(tick)}});
 document.addEventListener('keydown',e=>{if(!open)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish()}else if(e.key==='Tab'){e.preventDefault();(document.activeElement===mute?(ended?play:skip):mute).focus()}},true);
})();

