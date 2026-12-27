(()=>{'use strict';
const M=window.FenerLiman,A=window.FenerArt,$=s=>document.getElementById(s),OLD3='kuzgun-sarnic-v3',OLD4='kuzgun-sarnic-v4',WIDE='kuzgun-sarnic-v5',OLD2='kuzgun-sarnic-v2',PREF='kuzgun-portal-preferences-v1',N=M.levels.length,sound=x=>window.Ses?.cal(x),reduced=matchMedia('(prefers-reduced-motion: reduce)');
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},valid=r=>r&&Number.isFinite(r.time)&&r.time>0&&Number.isInteger(r.stars)&&r.stars>0&&r.stars<=3,best=(a,b)=>!a?b:!b?a:a.stars>b.stars||a.stars===b.stars&&((!legacy&&!wideOnly&&a.points!==b.points)?(a.points||0)>(b.points||0):a.time<=b.time)?a:b;
const q=new URLSearchParams(location.search),legacy=/^#rota3=/.test(location.hash),wideOnly=/^#rota4=/.test(location.hash),KEY=legacy?OLD3:wideOnly?OLD4:/^#rota5=/.test(location.hash)?WIDE:'kuzgun-sarnic-v9',version=legacy?'rota3':wideOnly?'rota4':/^#rota5=/.test(location.hash)?'rota5':'rota9',make=i=>modern?M.chamber(i):M.make(i,legacy,wideOnly);
const v8=/^#rota5=/.test(location.hash),modern=!v8&&!legacy&&!wideOnly;
const book=modern?M.chambers:M.levels;
const previous=load(WIDE,{}),albumKey='kuzgun-sarnic-v9-album';
const saved=load(albumKey,{}),album={items:Array.from({length:N},(_,i)=>saved.items?.[i]===true),times:{},scarf:!!saved.scarf};
for(const m of ['solo','duo'])album.times[m]=Array.from({length:N},(_,i)=>{let t=saved.times?.[m]?.[i];return Number.isFinite(t)&&t>0?t:null});
const collected=()=>album.items.filter(Boolean).length;
const day=()=>Math.floor((Date.now()+10800000)/86400000)%N;
let daily=null;
function remember(r){
 if(!modern)return '';
 const times=album.times[mode],prior=times[level];
 times[level]=Math.min(prior||Infinity,r.time);
 if(s.bonus?.got)album.items[level]=true;
 put(albumKey,album);
 return prior?' · '+(r.time<prior?'Yeni rekor! ':'En iyi ')+times[level]+' sn':' · İlk süre';
}
function map(){
 const list=$('roomList');list.replaceChildren();
 book.forEach((room,i)=>{
  if(modern&&i%4===0){
   const h=document.createElement('h3');h.textContent=room.world;list.append(h)
  }
  const b=document.createElement('button'),p=document.createElement('small');
  b.textContent=(i+1)+'. '+room.name;b.disabled=!unlocked(i)&&i!==challenge&&i!==daily;
  const record=bestAt(i),bestTime=Math.min(album.times.solo[i]||Infinity,album.times.duo[i]||Infinity);
  p.textContent=record?'★'.repeat(record.stars)+(modern&&Number.isFinite(bestTime)?' · '+bestTime+' sn':''):b.disabled?'Kilitli':historical(i)?'Eski rekor saklı':'Açık';
  if(modern&&!b.disabled)p.textContent+=' · %'+(record?(M.chamber(i).bonus&&!album.items[i]?67:100):0)+(album.items[i]?' ◆':'');
  b.append(p);b.onclick=()=>{level=i;$('roomDialog').close();menu()};list.append(b)
 });
 $('collection').hidden=!modern;
 $('count').textContent=collected()+' / 16 tılsım';
 $('scarf').disabled=collected()<2;
 $('scarf').textContent=collected()<2?'Atkı · 2 tılsım':album.scarf?'Atkıyı çıkar':'Atkıyı tak';
 $('today').textContent='Günün odası · '+book[day()].name;
 $('roomDialog').showModal()
}
$('today').onclick=()=>{daily=day();level=daily;$('roomDialog').close();start(level,'solo')};
$('scarf').onclick=()=>{album.scarf=!album.scarf;put(albumKey,album);$('scarf').textContent=album.scarf?'Atkıyı çıkar':'Atkıyı tak'};

let old=load(OLD2,{}),old3=load(OLD3,{}),old4=load(OLD4,{}),raw=load(KEY,{}),records={solo:Array.from({length:N},(_,i)=>valid(raw.solo?.[i])?raw.solo[i]:null),duo:Array.from({length:N},(_,i)=>valid(raw.duo?.[i])?raw.duo[i]:null)};
const bestAt=i=>best(records.solo[i],records.duo[i]),historical=i=>modern&&(valid(previous.solo?.[i])||valid(previous.duo?.[i]))||valid(old.solo?.[i])||valid(old.duo?.[i])||valid(old3.solo?.[i])||valid(old3.duo?.[i])||valid(old4.solo?.[i])||valid(old4.duo?.[i]),highest=()=>Math.max(-1,...records.solo.map((_,i)=>bestAt(i)||historical(i)?i:-1)),unlocked=i=>i<Math.min(N,highest()+4)||valid(old.solo?.[i])||valid(old.duo?.[i])||valid(old3.solo?.[i])||valid(old3.duo?.[i]);
const room=q.get('oda'),challenge=/^[1-9]\d?$/.test(room||'')&&+room<=N?+room-1:null,targetMatch=/^#rota[3459]=(solo|duo)-([123])-([1-9]\d{0,6})(?:-([1-9]\d{0,4}))?$/.exec(location.hash),target=challenge!==null&&targetMatch?{room:challenge,mode:targetMatch[1],stars:+targetMatch[2],time:+targetMatch[3]/100,...(!legacy&&!wideOnly&&targetMatch[4]?{points:+targetMatch[4]}:{})}:null;
let level=challenge??Math.max(0,M.levels.findIndex((_,i)=>!bestAt(i))),mode=target?.mode||'solo',view='menu',s=make(level),active=0,paused=false,viewToken=0,acc=0,last=0,camera=null,timerId=0,keys=new Map(),pulse=[{},{}],noticeSeq=0;
const fingers=new Map();
function clear(){
 keys.clear();
 for(const [id,b] of fingers)if(b.hasPointerCapture(id))b.releasePointerCapture(id);
 fingers.clear();
 for(const player of s.players)player.jbuffer=0;
pulse=[{},{}];document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))}
for(const id of ['controls','scene','splitScene']){
 $(id).addEventListener('contextmenu',e=>{if(view==='play'&&!paused)e.preventDefault()})
}
window.addEventListener('orientationchange',clear);
window.screen.orientation?.addEventListener?.('change',clear);
window.addEventListener('pagehide',clear);
function music(){window.KuzgunMusic?.setActive(!paused&&!document.hidden&&(view==='menu'||view==='play'));if(view!=='play'||paused||document.hidden)window.Ses?.dongu(null)}
function show(type){view=type;viewToken++;$('stage').dataset.view=type;for(const x of ['menu','play','result'])$(x).hidden=x!==type;$('hud').hidden=type!=='play';$('back').href=type==='menu'?'/':'#';$('back').setAttribute('aria-label',type==='menu'?'Oyun salonuna dön':type==='play'?'Oyunu durdur':'Menüye dön');$('stage').classList.remove('split');$('splitScene').hidden=true;clear();camera=null;$('status').classList.remove('visible');noticeSeq++;music();hud()}
function menu(){paused=false;clearTimeout(timerId);s=make(level);show('menu');$('startName').textContent=target?.room===level?'Hedef: '+target.stars+' yıldız · '+String(target.time).replace('.',',')+' sn'+(Number.isFinite(target.points)?' · '+target.points+' puan':'')+' · '+(target.mode==='duo'?'iki kişi':'tek kişi'):book[level].name;$('progress').textContent=records.solo.filter((_,i)=>bestAt(i)).length+'/'+N;favorite()}
function recent(){let p=load(PREF,{}),r=Array.isArray(p.recent)?p.recent:[];p.recent=['sarnic',...r.filter(a=>a!=='sarnic')].slice(0,8);put(PREF,p)}
function start(i,m){if(i<0||i>=N||(!unlocked(i)&&i!==challenge&&i!==daily))return;level=i;mode=m;active=0;s=make(i);s.scarf=modern&&album.scarf&&collected()>=2;paused=false;clearTimeout(timerId);acc=0;last=0;show('play');recent();sound('dokun');if(i===0)return;else if(s.bird)tip('Kuzgo anahtarı kaptı!');else tip(s.name);}
function tip(t,life=2200){const tag=++noticeSeq,b=$('status');b.textContent=t;b.classList.add('visible');setTimeout(()=>{if(tag===noticeSeq)b.classList.remove('visible')},life)}
function radar(){
 const canvas=$('radar');canvas.hidden=!modern;
 if(!modern)return;
 const c=canvas.getContext('2d'),u=x=>8+x/s.width*164,v=y=>5+y/790*96;
 c.clearRect(0,0,180,108);
 for(const a of s.platforms){
  c.fillStyle=a.optional?'#ffe079':a.live?'#b4c3d9':'#716590';
  c.fillRect(u(a.x),v(a.y),a.w/s.width*164,4)
 }
 for(const o of [...s.jewels,...s.doors,...s.players]){
  if(o.got)continue;
  c.fillStyle=o.role?'#5ff0f3':o.role===0?'#ffaf59':'#fff';
  if(o.face){c.beginPath();c.arc(u(o.x),v(o.y)-5,6,0,7);c.fill()}
  else c.fillRect(u(o.x)-3,v(o.y)-7,6,6)
 }
}
function hud(){if(view!=='play')return;if(!paused&&s.phase==='playing'&&s.relays?.length){const r=s.relays.find(r=>!r.latched&&!r.announced&&s.players.some(p=>Math.abs(p.x-r.x)<155&&Math.abs(p.y-r.y)<120));if(r){r.announced=true;tip((r.role?'Poyraz':'Fener')+' levhada, diğeri köprüde.',3200)}}$('stage').dataset.active=String(active);$('roomNo').textContent=(level+1)+' / '+N;let ts=Math.floor(s.t);$('timer').textContent=Math.floor(ts/60)+':'+String(ts%60).padStart(2,'0');$('relics').querySelectorAll('i').forEach((x,i)=>x.classList.toggle('got',s.jewels[i].got));$('relics').setAttribute('aria-label',s.jewels.filter(j=>j.got).length+' / 2 mühür');
document.querySelector('.solo-pad').hidden=mode!=='solo';document.querySelector('.duo-pads').hidden=mode!=='duo';$('activeName').textContent=active?'Poyraz':'Fener';$('swap').setAttribute('aria-label',active?'Fener’e geç':'Poyraz’a geç');$('windSolo').hidden=active!==1;$('keyHint').textContent=matchMedia('(pointer:coarse)').matches&&modern?book[level].world:mode==='duo'?'Fener A D W • Poyraz ← → ↑ Enter':'A D veya ← → • W / ↑ • Q değiştir'+(active?' • E üfle':'');
radar();$('mini').hidden=modern;const minis=$('mini').children;minis[0].style.left=(s.players[0].x/s.width*100)+'%';minis[1].style.left=(s.players[1].x/s.width*100)+'%';minis[2].style.left='0%';minis[3].style.left=(s.gate.x/s.width*100)+'%';
const off=$('offscreen');let gap=Math.abs(s.players[1].x-s.players[0].x);off.hidden=mode==='duo'||gap<Math.min(360,innerWidth*.85)||innerWidth>=1000;if(!off.hidden)off.textContent=(active?'Fener':'Poyraz')+(s.players[1-active].x>s.players[active].x?' →':' ←');$('sound').classList.toggle('muted',window.Ses?.acik===false);
}
function scoreSave(){if(s.phase!=='won')return;let r=M.score(s),f=load(KEY,{});for(let m of ['solo','duo'])for(let i=0;i<N;i++)if(valid(f[m]?.[i]))records[m][i]=best(records[m][i],f[m][i]);records[mode][level]=best(records[mode][level],r);put(KEY,records)}
function finish(){const token=viewToken;scoreSave();const delta=remember(M.score(s));clear();window.Ses?.dongu(null);let r=M.score(s),comparison=M.compareTarget(r,target,level,mode);$('roomResult').textContent=s.name;$('stars').textContent='★'.repeat(r.stars)+'☆'.repeat(3-r.stars);const scoreEl=document.createElement('strong'),details=document.createElement('span');scoreEl.textContent=r.points.toLocaleString('tr-TR')+' puan';details.textContent=String(r.time).replace('.',',')+' sn'+delta+' · '+(r.falls?r.falls+' düşüş · Üç yıldız için düşmeden bitir.':s.doors?'İki arkadaş, iki mühür, iki kapı.':'İki arkadaş, iki mühür, tek çıkış.')+(s.bonus?.got?'\nBakır tılsım +80 puan':'')+(s.rare?'\nKuzgo: Gak, bu sefer anahtar sizin!':'')+(comparison!==null?'\n'+(comparison?'Arkadaş hedefi geçildi!':'Hedef biraz daha ileride.'): '');$('endStats').replaceChildren(scoreEl,details);$('next').textContent=level===N-1?'Baştan yolculuk':'Bir oda daha';document.querySelector('.result-title h2').textContent=s.falls>4?'Birlikte başardınız!':'Kapı açıldı!';timerId=setTimeout(()=>{if(token===viewToken&&view==='play')show('result')},reduced.matches?10:520)}
function swap(){if(view!=='play'||mode!=='solo'||paused||s.phase!=='playing')return;clear();active=1-active;camera=null;sound('dokun');hud()}
function press(tag,role,act){if(view!=='play'||paused||s.phase!=='playing'||keys.has(tag))return;keys.set(tag,[role,act]);pulse[role][act]=true}
function release(tag){keys.delete(tag)}
document.querySelectorAll('#controls [data-act]').forEach(b=>{const action=b.dataset.act,role=()=>b.dataset.role==null?active:Number(b.dataset.role);
b.addEventListener('pointerdown',e=>{e.preventDefault();if(view!=='play'||paused||e.button!==0)return;fingers.set(e.pointerId,b);try{b.setPointerCapture(e.pointerId)}catch{}press('p'+e.pointerId,role(),action);b.classList.add('held')});
for(const e of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(e,x=>{if(fingers.get(x.pointerId)!==b)return;
 fingers.delete(x.pointerId);
 release('p'+x.pointerId);
 if(![...fingers.values()].includes(b)){
   if(e!=='pointerup'||action==='left'||action==='right')delete pulse[role()][action];
   b.classList.remove('held')
 }});b.addEventListener('keydown',e=>{if(![' ','Enter'].includes(e.key)||e.repeat||paused)return;e.preventDefault();e.stopPropagation();press('b'+role()+action,role(),action);b.classList.add('held')});b.addEventListener('keyup',e=>{release('b'+role()+action);b.classList.remove('held')})})
const keyMap=(code)=>mode==='solo'?({KeyA:[active,'left'],ArrowLeft:[active,'left'],KeyD:[active,'right'],ArrowRight:[active,'right'],KeyW:[active,'jump'],ArrowUp:[active,'jump'],Space:[active,'jump'],KeyE:[1,'wind'],Enter:[1,'wind']})[code]:({KeyA:[0,'left'],KeyD:[0,'right'],KeyW:[0,'jump'],ArrowLeft:[1,'left'],ArrowRight:[1,'right'],ArrowUp:[1,'jump'],Enter:[1,'wind']})[code];
window.addEventListener('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey||e.target.closest('dialog,input,textarea,select'))return;if(view!=='play')return;if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)pause();return}if(paused||s.phase!=='playing')return;if(e.code==='KeyQ'&&mode==='solo'){e.preventDefault();if(!e.repeat)swap();return}let a=keyMap(e.code);if(a&&!(mode==='solo'&&a[1]==='wind'&&active===0)){if(('Space'===e.code||'Enter'===e.code)&&e.target.closest('button,a'))return;e.preventDefault();if(!e.repeat)press('k'+e.code,...a)}});window.addEventListener('keyup',e=>release('k'+e.code));window.addEventListener('blur',clear);
function pause(){if(view==='play'&&!paused&&s.phase==='playing'){paused=true;clear();music();$('pauseDialog').showModal()}}function resume(){if(!paused)return;$('pauseDialog').close();paused=false;last=0;music()}
function draw(t){let v=s;const landscape=innerWidth>innerHeight&&innerWidth>=680,desktop=landscape&&innerWidth>=1000;const split=view==='play'&&mode==='duo'&&!desktop&&(Math.abs(s.players[0].x-s.players[1].x)>Math.min(340,innerWidth*.78)||Math.abs(s.players[0].y-s.players[1].y)>190);$('stage').classList.toggle('split',split);$('splitScene').hidden=!split;
if(view==='menu'||view==='result'){const result=view==='result';const heroY=result?328:363,zoom=landscape?Math.min(innerWidth/1060,innerHeight/570):1.055;v={...M.make(result?level:4,true),theme:modern?level>>2:0,celebrate:result,players:[{role:0,x:350,y:heroY,face:1,ground:true,scale:1.55},{role:1,x:459,y:heroY,face:result?-1:1,ground:true,scale:1.55}],platforms:[{x:205,y:heroY,w:365,live:true,type:'stone'},{x:0,y:heroY+92,w:160,live:true,type:'stone'},{x:605,y:heroY-32,w:265,live:true,type:'light'}],plates:[],wheels:result?[]:[{x:535,y:heroY-69,on:false,angle:t*.25}],jewels:result?[]:[{x:525,y:heroY-32,role:0,got:true}],bird:{x:507,y:heroY-158,face:1,key:!result,scale:130},gate:result?{x:404,y:heroY}:null,keyDrop:null,open:result,ready:result,water:510,windRings:[]};A.render($('scene'),v,t,{cameraX:landscape?555:422,cameraY:landscape?(-30):heroY-innerHeight*(result?.51:.57)/zoom,zoom,active:-1,presentation:true,reduced:reduced.matches});return}
let target=mode==='solo'?s.players[active].x+42*(s.players[active].face||1):split?s.players[0].x:(s.players[0].x+s.players[1].x)/2;let fy=mode==='solo'?s.players[active].y:split?s.players[0].y:(s.players[0].y+s.players[1].y)/2;camera=camera===null?{x:target,y:fy}:{x:camera.x+(target-camera.x)*(reduced.matches?1:.19),y:camera.y+(fy-camera.y)*(reduced.matches?1:.16)};A.render($('scene'),v,t,{desktop,cameraX:desktop?undefined:camera.x,focusY:camera.y,active:split?0:mode==='solo'?active:-1,reduced:reduced.matches,split});if(split)A.render($('splitScene'),v,t,{cameraX:s.players[1].x,focusY:s.players[1].y,active:1,reduced:reduced.matches,split:true});}
function cues(es){for(const e of es){sound(({relayOn:'levha',relayLatch:'kapi',bonus:'muhur'})[e]||e);if(e==='relayOn')tip(mode==='solo'?'Karakteri değiştir, köprüye atla.':'Arkadaşın köprüye atlasın.');if(e==='relayLatch')tip('Köprü sabit!');if(e==='bonus')tip('Bakır tılsım! +80 puan');if(e==='kanat')tip(s.bird?.stage===2?'Anahtar düştü!':'Gak! Parlak benim.',1900);if(e==='muhur')tip('Bir mühür daha!');if(e==='kapi')tip('Kapı açıldı. Birlikte çıkın!');if(e==='suya'||e==='diken')tip('Son güvenli taşındasın.',1300);if(e==='kaybet')tip('Bir yıldız kaldı. Kapıya devam.',1700);if(e==='cark'&&s.wheels.every(w=>w.on))tip('Çarklar çalışıyor!');}}
function frame(now){if(paused||document.hidden){last=0;acc=0;requestAnimationFrame(frame);return}if(!last)last=now;acc=Math.min(.08,acc+Math.max(0,now-last)/1000);last=now;if(view==='play'&&!paused&&s.phase==='playing'&&!document.hidden){let ip=[{},{}],ev=[];for(const [r,a]of keys.values())ip[r][a]=true;while(acc+1e-10>=M.STEP){const cur=ip.map((d,i)=>({...d,...pulse[i]}));M.tick(s,cur);pulse=[{},{}];acc-=M.STEP;ev.push(...s.events);if(s.phase==='won')break}if(ev.length)cues([...new Set(ev)]);if(s.phase==='won')finish()}else acc=0;draw(reduced.matches?0:now/1000);requestAnimationFrame(frame)}
setInterval(()=>{hud();if(view==='play'&&!paused&&s.phase==='playing'&&!document.hidden)window.Ses?.dongu('damla',1,.8)},100);
function favorite(){let a=load(PREF,{}),f=Array.isArray(a.favorites)&&a.favorites.includes('sarnic');$('favorite').textContent=f?'Favorilerde':'Favorilere ekle';$('favorite').setAttribute('aria-pressed',String(!!f))}
$('favorite').onclick=()=>{let p=load(PREF,{}),a=Array.isArray(p.favorites)?p.favorites:[];p.favorites=a.includes('sarnic')?a.filter(x=>x!=='sarnic'):[...a,'sarnic'];put(PREF,p);favorite();sound('dokun')};
$('solo').onclick=()=>start(level,target?.room===level?target.mode:'solo');$('duo').onclick=()=>start(level,'duo');$('swap').onclick=swap;$('hint').onclick=()=>tip((s.relays?.some(r=>!r.latched)&&s.players.some(p=>Math.abs(p.x-s.relays[0].x)<300)?'İşaretli karakter levhada dursun; diğeri köprüye atlasın.':book[level].hint),4000);$('help').onclick=()=>$('helpDialog').showModal();$('rooms').onclick=map;
$('back').onclick=e=>{if(view==='play'){e.preventDefault();pause()}else if(view==='result'){e.preventDefault();menu()}};$('resume').onclick=resume;$('restart').onclick=()=>{$('pauseDialog').close();start(level,mode)};$('pauseMenu').onclick=()=>{$('pauseDialog').close();menu()};$('pauseDialog').addEventListener('cancel',e=>{e.preventDefault();resume()});$('retry').onclick=()=>start(level,mode);$('next').onclick=()=>start(level===N-1?0:level+1,mode);$('endMenu').onclick=menu;
$('share').onclick=()=>{const r=M.score(s),url=new URL(location.pathname,location.origin);url.searchParams.set('oda',level+1);url.hash=version+'='+mode+'-'+r.stars+'-'+Math.round(r.time*100)+(!legacy&&!wideOnly?'-'+r.points:'');$('shareText').value=url.href;$('copyStatus').textContent='';$('shareDialog').showModal()};$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('shareText').value);$('copyStatus').textContent='Bağlantı kopyalandı.'}catch{$('shareText').select();$('copyStatus').textContent='Bağlantıyı seç ve kopyala.'}};document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.addEventListener('visibilitychange',()=>{if(document.hidden){clear();if(view==='play'&&!paused&&s.phase==='playing')pause()}last=0;music()});menu();requestAnimationFrame(frame);
})();
