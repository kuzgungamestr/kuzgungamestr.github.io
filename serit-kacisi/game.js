'use strict';
const R=window.Rally,S=window.RallyScene,$=id=>document.getElementById(id),KEY='kuzgun-rally-v2',PREF='kuzgun-portal-preferences-v1',oldKey='kuzgun-portal-records-v1';
function read(key,f){try{return JSON.parse(localStorage.getItem(key)||'null')??f}catch{return f}}
function write(key,v){try{localStorage.setItem(key,JSON.stringify(v))}catch{}}
let records=Array.from({length:4},(_,i)=>{const x=read(KEY,[])[i];return x&&Number.isInteger(x.stars)&&x.stars>=1&&x.stars<=3&&Number.isFinite(x.time)&&x.time>0&&Number.isFinite(x.points)?x:null});
const url=new URL(location.href),incoming=url.searchParams.getAll('etap').length===1&&url.hash.startsWith('#meydan=')?R.parseTarget(url.searchParams.get('etap'),url.hash.slice(8)):null;
let activeTarget=null;
const fmt=t=>(t/100).toFixed(2)+' sn';
const goalText=t=>t.stars+'★ · '+fmt(t.time)+' · '+t.points+' puan';
if(incoming){$('challengeCard').hidden=false;$('challengeStage').textContent=R.stages[incoming.level].name;$('challengeGoal').textContent=goalText(incoming);$('play').firstChild.textContent='NORMAL ETAPLAR '}
else if(url.searchParams.has('etap')||url.hash.startsWith('#meydan='))$('invalidChallenge').hidden=false;
const old=read(oldKey,{})?.serit;if(Number.isFinite(old)){$('oldRecord').hidden=false;$('oldRecord').textContent='Eski Şerit Kaçışı rekorun: '+old+' puan (klasik sürüm kaydı korundu).'}
const unlocked=i=>i===0||!!records[i-1],first=records.findIndex(x=>!x);
let s=R.create(first<0?0:first),paused=false,last=0,acc=0,lastHud=0,menuWasRunning=false;
const pedals=RallyFeel.create(),motion=matchMedia('(prefers-reduced-motion: reduce)');let held={boost:false,brake:false},previousCue=null,pedalCue=null,feedback=null;const pedalPointers=new Set();
const ctx=$('track').getContext('2d'),P=()=>{let v=read(PREF,{});return {favorites:Array.isArray(v?.favorites)?v.favorites:[],recent:Array.isArray(v?.recent)?v.recent:[]}},star=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function fav(){const yes=P().favorites.includes('serit');$('fav').textContent=yes?'♥':'♡';$('fav').setAttribute('aria-pressed',String(yes));$('fav').setAttribute('aria-label',yes?'Favorilerden çıkar':'Favorilere ekle')}
$('fav').onclick=()=>{let p=P();p.favorites=p.favorites.includes('serit')?p.favorites.filter(x=>x!=='serit'):[...p.favorites,'serit'];write(PREF,p);fav()};
function recent(){const p=P();p.recent=['serit',...p.recent.filter(x=>x!=='serit')].slice(0,8);write(PREF,p)}
function sound(e,after=false){window.KuzgunSound?.play(e,after)}
function syncPedals(){const p=pedals.read();for(const id of ['boost','brake'])$(id).setAttribute('aria-pressed',String(p[id]));$('driveMode').textContent=p.brake?'FREN':p.boost?'GAZ':'SEYİR';$('driveMode').dataset.mode=p.brake?'brake':p.boost?'boost':'cruise'}
function clearHeld(){for(const id of pedals.clear())if(typeof id==='number')for(const p of ['boost','brake'])try{if($(p).hasPointerCapture(id))$(p).releasePointerCapture(id)}catch{};pedalPointers.clear();held={boost:false,brake:false};pedalCue=null;syncPedals()}
function resetFeel(){feedback=null;previousCue=null;pedalCue=null;window.KuzgunSound?.clear();$('status').removeAttribute('data-feel')}
function pulse(kind,text){feedback={kind,text,until:s.time+(kind==='hit'?1.1:.78)};$('status').textContent=text;$('status').dataset.feel=kind}
function paint(){S.draw(ctx,s,{pedals:held,feedback:feedback&&s.time<feedback.until?feedback:null,reduced:motion.matches})}
function control(){const active=s.phase==='running'&&!paused;for(const id of ['left','right','boost','brake'])$(id).disabled=!active;$('pause').disabled=s.phase!=='running';$('pause').textContent=paused?'Devam et':'Duraklat'}
function cards(el){el.replaceChildren();R.stages.forEach((r,i)=>{let b=document.createElement('button');b.className='stage-row';b.disabled=!unlocked(i);if(i===s.level)b.setAttribute('aria-current','true');const d=document.createElement('div'),name=document.createElement('b'),sub=document.createElement('small'),badge=document.createElement('em');name.textContent=r.name;sub.textContent=records[i]?records[i].time.toFixed(2)+' sn · '+records[i].points+' puan':r.length+' m · '+r.par+' sn';badge.textContent=records[i]?star(records[i].stars):unlocked(i)?'→':'Kilitli';d.append(name,sub);b.append(d,badge);b.onclick=()=>{menuWasRunning=false;if($('menu').open)$('menu').close();select(i);if(document.body.classList.contains('racing'))begin()};el.append(b)})}
function hud(){const r=R.stages[s.level];$('speed').textContent=Math.round(s.speed*3.6);$('timer').textContent=s.time.toFixed(1);$('health').textContent='● '.repeat(s.health)+'○ '.repeat(3-s.health);$('cleared').textContent=s.cleared+'/'+r.zones.length;$('distance').textContent=Math.floor(s.d)+' / '+r.length+' m';$('goal').textContent=activeTarget?'Rakip: '+activeTarget.stars+'★ / '+fmt(activeTarget.time):'Hedef ≤ '+r.par+' sn';$('progress').style.width=(s.d/r.length*100)+'%';$('speedFill').style.width=Math.min(100,s.speed/r.max*100)+'%';splitHud()}
function splitHud(){
 const el=$('split');el.hidden=!activeTarget;
 if(!activeTarget){el.textContent='';delete el.dataset.pace;return}
 const i=s.splits.length-1;
 if(i<0){el.textContent='Arkadaş hedefi: '+fmt(activeTarget.time);delete el.dataset.pace;return}
 const delta=s.splits[i]-activeTarget.splits[i],ahead=delta<0;
 el.textContent='Ara '+(i+1)+' / '+activeTarget.splits.length+' · '+(delta===0?'Aynı hız':(ahead?'−':'+')+fmt(Math.abs(delta))+(ahead?' önde':' geride'));el.dataset.pace=delta===0?'tie':ahead?'ahead':'behind';
}
function overlay(){window.KuzgunMusic?.setActive(s.phase==='running'&&!paused&&!$('raceScreen').hidden,s.phase!=='running');const r=R.stages[s.level],ready=s.phase==='ready',won=s.phase==='won',lost=s.phase==='lost';$('overlay').hidden=s.phase==='running'&&!paused;$('overlayLabel').textContent=r.tag;$('overlayTitle').textContent=ready?'Hazır mısın?':paused?'Duraklatıldı':won?'Finiş!':lost?'Etap bitti':'';
$('overlayText').textContent=ready?'Hızını ayarla, engellere çarpmadan finişe ulaş.':paused?'Süre durdu. Devam ederek yarışa dön.':won?s.time.toFixed(2)+' sn · '+R.result(s).points+' puan · '+s.cleared+' engel grubu geçildi.':'Üç darbe aldın. Rotanı ve hızını değiştirerek yeniden dene.';$('starDisplay').hidden=!won&&!lost;$('starDisplay').textContent=star(R.result(s).stars);$('start').hidden=!ready&&!paused;$('start').textContent=paused?'Devam et':'OYNA';$('retry').hidden=!won&&!lost;$('next').hidden=!won||s.level>=3||!!activeTarget;$('share').hidden=!won||!R.shareTarget(s);$('retry').textContent=activeTarget?'Aynı hedefle rövanş':'Tekrar oyna';
 const tr=$('targetResult');tr.hidden=!(activeTarget&&(won||lost));
 if(!tr.hidden){const result=lost?-1:R.compare(R.result(s),activeTarget);tr.dataset.outcome=result>0?'win':result<0?'lose':'tie';tr.textContent=(result>0?'Hedefi geçtin!':result<0?'Hedefe bu kez ulaşamadın.':'Berabere!')+' '+goalText(activeTarget)+(won?' · Yıldız, süre, puan sırasıyla.':'')}
 control()}
function refreshHome(){const r=R.stages[s.level];$('homeTag').textContent=r.tag;$('homeStage').textContent=r.name;$('homeTarget').textContent=r.length+' m · hedef '+r.par+' sn';$('completion').textContent=records.filter(Boolean).length+'/4 etap tamamlandı';$('totalStars').textContent='★ '+records.reduce((n,r)=>n+(r?.stars||0),0)+'/12'}
function showHome(){window.KuzgunMusic?.setActive(false,true);if(s.phase==='running'&&!paused)pause();document.body.classList.remove('focus','racing');$('focus').setAttribute('aria-pressed','false');$('focus').textContent='⛶ Oyun alanı';$('raceScreen').hidden=true;$('homeScreen').hidden=false;$('portal').hidden=false;$('home').hidden=true;$('about').hidden=false;select(unlocked(s.level)?s.level:(records.findIndex(x=>!x)<0?0:records.findIndex(x=>!x)));window.scrollTo(0,0)}
function enter(){document.body.classList.add('racing');$('raceScreen').hidden=false;$('homeScreen').hidden=true;$('portal').hidden=true;$('home').hidden=false;$('about').hidden=true;window.scrollTo(0,0);begin()}
function select(i,t=null){if(!unlocked(i)&&t?.level!==i)return;activeTarget=t;s=R.create(i);paused=false;clearHeld();resetFeel();last=0;acc=0;let r=R.stages[i];$('tag').textContent=r.tag;$('stageName').textContent=r.name;$('status').textContent='Hazır. Gaz, fren ve yön tuşlarını kullan.';hud();overlay();cards($('stageList'));refreshHome();paint()}
function begin(){if(paused){paused=false;clearHeld();last=0;acc=0;overlay();return}if(s.phase==='ready'){R.start(s);recent();last=0;acc=0;$('status').textContent='Yarış başladı. Sarı araç senin.';sound('start');overlay()}}
function pause(){if(s.phase!=='running')return;paused=!paused;clearHeld();window.KuzgunSound?.clear();previousCue=null;acc=0;last=0;overlay()}
function move(dir){if(!paused&&s.phase==='running'){const before=s.lane;R.lane(s,dir);if(before!==s.lane){const id=dir<0?'left':'right',el=$(id);el.classList.remove('steered');void el.offsetWidth;el.classList.add('steered')}}}
function pedal(name,id,down,cancel=false){const before=pedals.read();if(down){if(s.phase!=='running'||paused)return;if(!pedals.set(id,name))return;if(!before[name])pedalCue=name}else pedals.release(id,cancel);syncPedals()}
for(const id of ['boost','brake']){
 const b=$(id);b.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();pedalPointers.add(e.pointerId);try{b.setPointerCapture(e.pointerId)}catch{}pedal(id,e.pointerId,true)});
 b.addEventListener('pointerup',e=>{pedalPointers.delete(e.pointerId);pedal(id,e.pointerId,false)});
 for(const event of ['pointercancel','lostpointercapture'])b.addEventListener(event,e=>{if(pedalPointers.delete(e.pointerId))pedal(id,e.pointerId,false,true)});
 b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)pedal(id,'button-'+id,true)}});
 b.addEventListener('keyup',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();pedal(id,'button-'+id,false)}});b.addEventListener('blur',()=>pedal(id,'button-'+id,false,true))
}
for(const [id,dir] of [['left',-1],['right',1]]){
 const b=$(id);b.addEventListener('pointerdown',e=>{if(e.button!==0||paused||s.phase!=='running')return;move(dir)});
 // Pointer press already steered; keyboard/assistive activation still works.
 b.addEventListener('click',e=>{if(e.detail===0)move(dir)});
}
$('start').onclick=begin;$('pause').onclick=pause;$('retry').onclick=()=>{select(s.level,activeTarget);begin()};$('next').onclick=()=>{select(s.level+1);begin()};$('restart').onclick=()=>{select(s.level,activeTarget);begin()};$('play').onclick=$('soundStart').onclick=enter;$('challengePlay').onclick=()=>{if(!incoming)return;select(incoming.level,incoming);enter()};$('home').onclick=showHome;$('endMenu').onclick=showHome;$('homeChoose').onclick=()=>{menuWasRunning=false;cards($('menuList'));$('menu').showModal()};$('help').onclick=()=>$('helpMenu').showModal();$('closeHelp').onclick=()=>$('helpMenu').close();
$('choose').onclick=()=>{menuWasRunning=s.phase==='running'&&!paused;if(menuWasRunning)pause();cards($('menuList'));$('menu').showModal()};$('closeMenu').onclick=()=>$('menu').close();$('menu').addEventListener('close',()=>{if(menuWasRunning&&paused)pause();menuWasRunning=false});
$('focus').onclick=()=>{const enabled=document.body.classList.toggle('focus');$('focus').setAttribute('aria-pressed',String(enabled));$('focus').textContent=enabled?'⛶ Normal görünüm':'⛶ Oyun alanı'};
function key(e,down){if(!down){const k=e.key.toLowerCase();if(['w','arrowup','s','arrowdown'].includes(k)){pedals.release('key-'+k);syncPedals();return}}if(!document.body.classList.contains('racing')||e.altKey||e.ctrlKey||e.metaKey||$('menu').open||$('helpMenu').open||e.target.closest('input,select,textarea'))return;const k=e.key.toLowerCase();if(['w','arrowup','s','arrowdown','a','arrowleft','d','arrowright'].includes(k)){e.preventDefault();if(k==='w'||k==='arrowup'){if(!e.repeat)pedal('boost','key-'+k,down)}else if(k==='s'||k==='arrowdown'){if(!e.repeat)pedal('brake','key-'+k,down)}else if(down&&!e.repeat)move(k==='a'||k==='arrowleft'?-1:1)}else if(down&&!e.repeat&&(k==='p'||k==='escape'))pause()}
window.addEventListener('keydown',e=>key(e,true));window.addEventListener('keyup',e=>key(e,false));window.addEventListener('blur',()=>{clearHeld();if(s.phase==='running'&&!paused)pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){clearHeld();if(s.phase==='running'&&!paused)pause()}})
function finish(){clearHeld();if(s.phase==='won'){let r=R.result(s),b=records[s.level];if(!activeTarget&&(!b||r.stars>b.stars||(r.stars===b.stars&&r.time<b.time))){records[s.level]=r;write(KEY,records)}const done=s;queueMicrotask(()=>{if(s===done&&s.phase==='won')sound('win',true)});$('status').textContent='Etap tamamlandı!'}else{$('status').textContent='Üç darbe aldın.';const done=s;queueMicrotask(()=>{if(s===done&&s.phase==='lost')sound('wrong',true)})}cards($('stageList'));refreshHome();hud();overlay()}
$('share').onclick=()=>{const raw=R.shareTarget(s);if(!raw)return;const r=R.result(s),u=new URL('https://kuzgungames.com.tr/serit-kacisi/');u.searchParams.set('etap',String(s.level+1));u.hash='meydan='+raw;$('shareText').value='Şerit Kaçışı · '+R.stages[s.level].name+'\n'+r.stars+'★ · '+r.time.toFixed(2)+' sn · '+r.points+' puan\nAynı pistte beni geçebilir misin?\n'+u.href;$('copyStatus').textContent='';$('nativeShare').hidden=!navigator.share;$('shareDialog').showModal()};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('shareText').value);$('copyStatus').textContent='Meydan okuma bağlantısı kopyalandı.'}catch{$('shareText').focus();$('shareText').select();$('copyStatus').textContent='Metni seçip kopyalayabilirsin.'}};
$('nativeShare').onclick=async()=>{try{await navigator.share({title:'Şerit Kaçışı',text:$('shareText').value})}catch{}};
$('closeShare').onclick=()=>$('shareDialog').close();
function frame(t){const dt=last?Math.min((t-last)/1000,.1):0;last=t;
 if(s.phase==='running'&&!paused){
  acc+=dt;let events=[],sampled=false,sampledCue=null;while(acc>=1/120&&s.phase==='running'){sampled=true;held=pedals.read(true);if(held[pedalCue])sampledCue=held.brake?'brake':pedalCue;R.tick(s,1/120,held);events.push(...s.events);acc-=1/120}
  // Only sampled pedals produce a sound; a short tap gets one simulation step.
  if(sampled){const cue=RallyFeel.choose(events,sampledCue,s.time,previousCue);if(cue){previousCue=cue;sound(cue.event)}pedalCue=null;}
  if(events.includes('hit'))pulse('hit','DARBE · '+s.health+'/3 dayanıklılık');
  else if(events.includes('clear'))pulse('clear',s.combo+' güvenli geçiş serisi');
  if(feedback&&s.time>=feedback.until){feedback=null;$('status').removeAttribute('data-feel')}
  if(s.phase!=='running')finish();if(events.length||t-lastHud>75){hud();lastHud=t}
 }
 if(document.body.classList.contains('racing'))paint();requestAnimationFrame(frame)
}
fav();recent();select(s.level);requestAnimationFrame(frame)
