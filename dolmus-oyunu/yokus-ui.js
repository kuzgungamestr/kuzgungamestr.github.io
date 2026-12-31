'use strict';
(()=>{
const D=window.YokusMotor,C=window.YokusCizim,$=id=>document.getElementById(id),stage=$('stage'),canvas=$('scene'),ctx=canvas.getContext('2d');
const KEY='kuzgun-dolmus-yokus-v2',OLD='kuzgun-dolmus-v1',PREF='kuzgun-portal-preferences-v1',SESSION='kuzgun-dolmus-yokus-meydan-v2';
const read=(key,def,store=localStorage)=>{try{return JSON.parse(store.getItem(key)||'null')??def}catch{return def}},write=(key,val,store=localStorage)=>{try{store.setItem(key,JSON.stringify(val))}catch{}};
const safeRecord=x=>x&&Number.isInteger(x.stars)&&x.stars>=1&&x.stars<=3&&Number.isInteger(x.points)&&x.points>=0&&x.points<=10000?{stars:x.stars,points:x.points}:null;
let raw=read(KEY,{});if(!raw||typeof raw!=='object')raw={};
let old=read(OLD,{}),best=Array.from({length:5},(_,i)=>safeRecord(raw.best?.[i])),legacy=Array.from({length:5},(_,i)=>safeRecord(old.best?.[i])),days=raw.days&&typeof raw.days==='object'?raw.days:{};
const parse=hash=>{let m=/^#sefer=2-([1-5])-([0-9]{1,10})-([1-3])-([0-9]{1,4})$/.exec(hash);if(!m)return null;let level=+m[1]-1,seed=+m[2],stars=+m[3],points=+m[4];return seed<=4294967295&&points<=2200?{level,seed,stars,points}:null};
const target=parse(location.hash),initialHash=location.hash;
let saved=target?read(SESSION,{},sessionStorage):raw;
let s=target?(saved.hash===initialHash?D.restore(saved.state):null):D.restore(saved.state);
if(target&&(!s||s.level!==target.level||s.seed!==target.seed))s=D.init(target.level,target.seed);
let selection=s?.level??0,view='menu',pressed=false,keyHeld=false,pointer=null,paused=false,last=performance.now(),lastPersist=0,lastSeq=0,routeLen=0,toastTimer=0,worldT=0,visualSlope=.28,feedback='',feedbackUntil=0,feedbackType='',resultSaved=false;
const bird=new Image();bird.src='/img/kuzgo.webp';
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const say={
 start:[' İlk durağa doğru, şoför!','Bugün yokuşlar bizden sorulur.','Gak! Hadi, mahalle bekliyor.'],
 perfect:['Nokta durak!','Tam kapıya yanaştın!','Böyle durulur işte.'],
 service:['Yolcular tamam. Yola devam!','Koltuklar doluyor.','Bir mahalle daha!','Herkes yerinde, hadi!'],
 hardBrake:['Eyvah, portakallar yuvarlandı!','Yavaş be, poşetim gitti!','Gak! Kemerimi takayım.'],
 missedStop:['Durağı geçtik!','Bir dahaki sefere erken bırak.','Şu el sallayanı kaçırdık.'],
 scout:['Önden bakıp geliyorum.','Bir kanat turu atayım.','İki yolun hesabı bende!'],
 manualDoor:['Kuzgo dışarıda. Kapıyı sen aç.','Muavin yok, kapı sende!'],
 walkAway:['Bekleyen yolcu gitti.','Sabır bitti, yolcu yürüdü.'],
 traffic:['Kırmızı ışık. Bekliyoruz.','Işık yeşile dönsün.'],
 green:['Yeşil yandı!','Yol açık, devam.'],
 finish:['Herkes evine, biz de garaja!','Gak! Mahalle bize emanet.'],
 lose:['Bir sefer daha yaparız.','Yokuşta aceleye gerek yok.']
};
let said='';function phrase(type){let a=say[type]||[];if(!a.length)return '';let n=(s?.seq||0)%a.length;if(a[n]===said)n=(n+1)%a.length;return said=a[n].trim()}
function sound(type){if(type)window.KuzgunSound?.play(type)}
function showMessage(speech,type=''){feedback=speech;feedbackType=type;feedbackUntil=worldT+2.0}
function clearHold(){pressed=false;keyHeld=false;pointer=null;buttonState()}
function buttonState(){$('gas').classList.toggle('hold',(pressed||keyHeld)&&s?.phase==='drive')}
function music(){window.KuzgunMusic?.setActive(!document.hidden&&!paused&&(view==='menu'||view==='play'))}
function persist(){if(!s)return;const payload={state:D.encode(s),best,days};if(target)write(SESSION,{hash:initialHash,state:payload.state},sessionStorage);else write(KEY,payload)}
function prefs(){let p=read(PREF,{});return {...p,favorites:Array.isArray(p?.favorites)?p.favorites:[],recent:Array.isArray(p?.recent)?p.recent:[]}}
function fav(){let yes=prefs().favorites.includes('dolmus');$('favorite').textContent=yes?'Favorilerde ✓':'Favorilere ekle';$('favorite').setAttribute('aria-pressed',String(yes))}
function recent(){let p=prefs();p.recent=['dolmus',...p.recent.filter(x=>x!=='dolmus')].slice(0,8);write(PREF,p)}
$('favorite').onclick=()=>{const p=prefs();p.favorites=p.favorites.includes('dolmus')?p.favorites.filter(x=>x!=='dolmus'):[...p.favorites,'dolmus'];write(PREF,p);fav()};
function menuData(){
 const route=D.layouts[selection],daily=D.daily();$('dailyName').textContent=D.layouts[daily.level].name;
 $('startRoute').textContent=route.name+' · '+route.time;
 $('startLabel').textContent=target?(s?.state==='playing'&&s.t>0?'Meydan okumaya dön':'Hedefi geç'):(s?.state==='playing'&&s.level===selection&&!s.day&&s.t>0?'Sefere devam et':'Sefere çık');
 if(target){$('daily').hidden=true;$('routes').hidden=true;$('startRoute').textContent=route.name+' · hedef '+target.stars+' yıldız, '+target.points+' p.'}else{$('daily').hidden=false;$('routes').hidden=false}
}
function routeCards(){
 $('routeList').replaceChildren();D.layouts.forEach((r,i)=>{let b=document.createElement('button');b.className='route-card';let a=document.createElement('div'),sp=document.createElement('strong'),sm=document.createElement('small'),rec=document.createElement('b');sp.textContent=r.name;sm.textContent=r.line+' · '+r.time+(legacy[i]?' · Eski: '+legacy[i].stars+'★':'');rec.textContent=best[i]?'★'.repeat(best[i].stars)+' '+best[i].points:'→';a.append(sp,sm);b.append(a,rec);b.onclick=()=>{selection=i;$('routeDialog').close();menuData()};$('routeList').append(b)})}
function setView(next){
 clearHold();view=next;paused=false;stage.dataset.view=view;for(const k of ['menu','play','result'])$(k).hidden=k!==view;
 $('back').setAttribute('aria-label',view==='menu'?'Oyun salonuna dön':'Mola ver');$('back').href=view==='menu'?'/':'#';
 if(view==='menu')menuData();music();last=performance.now()
}
function begin(level,seed=0,day='',force=false){window.HrafelGameSession?.restart();
 let preserve=!force&&s?.state==='playing'&&s.level===level&&s.seed===seed&&s.day===day;
 if(!preserve)s=D.init(level,seed,day);
 selection=level;lastSeq=s.seq;resultSaved=false;routeLen=0;feedback='';feedbackUntil=0;
 setView('play');recent();persist();updateHUD();
}
$('start').onclick=()=>target?begin(target.level,target.seed):begin(selection,0,'');
$('daily').onclick=()=>{const d=D.daily();begin(d.level,d.seed,d.day)};
$('routes').onclick=()=>{routeCards();$('routeDialog').showModal()};$('howTo').onclick=()=>$('howDialog').showModal();document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>$(b.dataset.close).close());
$('back').onclick=e=>{if(view==='menu')return;e.preventDefault();if(view==='result'){setView('menu');return}pause()};
function pause(){if(view!=='play'||paused)return;paused=true;clearHold();persist();$('pauseDialog').showModal();music()}
$('resume').onclick=()=>{$('pauseDialog').close()};$('pauseDialog').onclose=()=>{paused=false;last=performance.now();music()};$('exitTrip').onclick=()=>{persist();$('pauseDialog').close();setView('menu')};
function handle(e){
 if(e.type==='perfect'){showMessage(phrase('perfect'),'good');window.Ses?.cal('perfect')}
 else if(e.type==='door')window.Ses?.cal('door');
 else if(e.type==='service'){if(!e.perfect)showMessage(phrase('service'),'good');sound(e.alight&&e.board?'transfer':e.alight?'alight':e.board?'board':'');window.Ses?.cal('doorClose');persist();}
 else if(e.type==='hardBrake'){showMessage(phrase(e.type),'bad');window.Ses?.cal('brake')}
 else if(e.type==='missedStop'||e.type==='walkAway'){showMessage(phrase(e.type),'bad');sound('wrong');persist()}
 else if(e.type==='scout'){showMessage(phrase('scout'));window.Ses?.cal('kanat');persist()}
 else if(e.type==='manualDoor'||e.type==='traffic'||e.type==='green'){showMessage(phrase(e.type));if(e.type==='green')window.Ses?.cal('green')}
 else if(e.type==='fork')persist();
 else if(e.type==='finish'||e.type==='lose'||e.type==='timeout'){endTrip();}
}
function updateHUD(){
 if(!s||view!=='play')return;const st=D.target(s),d=D.distance(s),bd=D.brakeDistance(s),h=pressed||keyHeld,rr=D.stops(s);$('lineName').textContent=s.route.line+' · '+s.route.time;$('clock').textContent=Math.max(0,Math.ceil(s.route.limit-s.t));$('nextName').textContent=st?.name||'Son durak';$('distance').textContent=Math.max(0,Math.round(d))+' m';
 if(routeLen!==rr.length||$('progress').childElementCount!==rr.length){routeLen=rr.length;$('progress').replaceChildren(...rr.map(()=>document.createElement('i')))}
 [...$('progress').children].forEach((el,i)=>el.className=i<s.stopIndex?'done':i===s.stopIndex?'current':'');
 $('speed').innerHTML=Math.round(s.v*3.6)+'<span> km/sa</span>';$('seatCount').textContent=s.onboard.length+'/8';$('delivered').textContent=s.delivered.length;
 if(!$('seats').children.length)$('seats').replaceChildren(...Array.from({length:8},()=>document.createElement('i')));[...$('seats').children].forEach((el,i)=>el.classList.toggle('full',i<s.onboard.length));
 const ready=h&&s.phase==='drive'&&s.v>1&&d<=bd+1.25;
 const manual=s.phase==='manual',service=['opening','exchange','closing','closingEnd'].includes(s.phase),traffic=s.phase==='traffic';
 $('gas').classList.toggle('brake',ready);$('gas').classList.toggle('manual',manual);$('gasLabel').textContent=manual?'KAPIYI AÇ':service?'YOLCULAR İNİP BİNİYOR':traffic?'KIRMIZI IŞIK':ready?'ŞİMDİ BIRAK!':h?'SÜRÜYORUZ':'BASILI TUT • SÜR';
 $('gasHint').textContent=manual?'Kuzgo önden yola çıktı':service?'Kapı kapanınca devam et':traffic?Math.ceil(s.trafficT)+' sn • yeşili bekle':ready?'Fren mesafesi tam yerinde':s.v>0&&!h?'Yavaşlıyoruz':'Bırakınca yavaşlar';
 $('brakeFill').style.width=Math.max(0,Math.min(100,bd/Math.max(1,d)*100))+'%';$('brakeFill').style.background=ready?'#f7c360':'#80b2a8';
 let near=D.atFork(s);$('fork').hidden=!near;$('scout').textContent="Kuzgo'ya sor · "+s.scouts;$('scout').disabled=!near||s.scouts<1||s.scoutT>0;
 $('shortInfo').textContent=s.scoutShown?s.route.short.traffic+' sn ışık • kısa':'Kısa • ışık var';$('longInfo').textContent=s.scoutShown?s.route.long.length+' m • 3 yolcu':'Uzun • 3 yolcu';
 let text=feedbackUntil>worldT?feedback:manual?'Kuzgo uçtu, kapıyı aç!':traffic?'Kırmızı ışıkta bekle.':ready?'Tam zamanında bırak!':!h&&s.v>0?'Durağa süzülüyorsun.':s.stopIndex===0?'Basılı tut, durağa yaklaş.':s.scoutT>0?'Kuzgo havadan yolu izliyor.':'Sıradaki durağa ilerle.';
 if($('message').textContent!==text)$('message').textContent=text;$('message').className='message '+(feedbackUntil>worldT?feedbackType:ready?'good':'');
}
function endTrip(){
 if(resultSaved)return;resultSaved=true;clearHold();let r=D.result(s);
 if(!target&&r.stars){let b=s.day?days[s.day]:best[s.level];if(!b||r.stars>b.stars||r.stars===b.stars&&r.points>b.points){const rec={stars:r.stars,points:r.points};if(s.day)days[s.day]=rec;else best[s.level]=rec}}
 persist();$('resultRoute').textContent=s.route.name+' · '+s.route.time;$('resultTitle').textContent=s.state==='won'?'Son durak!':'Sefer yarım kaldı';$('resultSub').textContent=s.state==='won'?r.delivered+' yolcu yerine ulaştı.':'Yolcular yeni bir sefer bekliyor.';
 if(target&&s.state==='won'){let cmp=Math.sign(r.stars-target.stars||r.points-target.points);$('resultSub').textContent=cmp>0?'Arkadaşının hedefini geçtin!':cmp===0?'Berabere!':'Hedefi geçmek için yeniden dene.'}
 $('points').textContent=r.points;$('ticketStars').textContent='★'.repeat(r.stars)+'☆'.repeat(3-r.stars);$('receiptPax').textContent=r.happy+' mutlu yolcu';$('receiptPerfect').textContent=r.perfects+' nokta durak';
 $('kuzgoComment').textContent=phrase(s.state==='won'?'finish':'lose');const comments=[r.happy>0?'“Tam vaktinde geldik.”':'“Biraz daha erken!”',r.perfects>1?'“Kapının önünde indik.”':'“Durağı kaçırma.”',r.missed?'“Bir yolcu geride kaldı.”':r.stars>=2?'“Eline sağlık, şoför.”':'“Bir dahaki sefere!”'];$('paxComments').textContent=comments.join(' ');
 $('share').hidden=!r.stars;$('retry').textContent=s.state==='won'?'Bir sefer daha':'Tekrar oyna';setView('result');if(s.state==='won')sound('win');else sound('wrong')
}
$('retry').onclick=()=>begin(s.level,s.seed,s.day,true);$('menuBack').onclick=()=>setView('menu');
function toast(t){clearTimeout(toastTimer);$('toast').textContent=t;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,3500)}
$('share').onclick=async()=>{const r=D.result(s);if(!r.stars)return;const link='https://kuzgungames.com.tr/dolmus-oyunu/#sefer=2-'+(s.level+1)+'-'+s.seed+'-'+r.stars+'-'+r.points;const text='Mahalle Dolmuşu · '+s.route.name+' · '+r.stars+' yıldız, '+r.points+' puan. Aynı hattı benle yarış! '+link;try{if(navigator.share){await navigator.share({text});return}await navigator.clipboard.writeText(text);toast('Meydan okuma bağlantısı kopyalandı.')}catch(e){if(e.name!=='AbortError')toast(link)}};
const gas=$('gas');gas.onpointerdown=e=>{if(view!=='play'||paused)return;e.preventDefault();if(s.phase==='manual'){D.openDoor(s);return}if(pointer!==null)return;pointer=e.pointerId;gas.setPointerCapture(e.pointerId);pressed=true;buttonState()};const release=e=>{if(pointer===e.pointerId){pointer=null;pressed=false;buttonState()}};gas.onpointerup=gas.onpointercancel=gas.onlostpointercapture=release;gas.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;const r=gas.getBoundingClientRect();if(e.clientX<r.left-8||e.clientX>r.right+8||e.clientY<r.top-8||e.clientY>r.bottom+8){pressed=false;buttonState()}});gas.onclick=e=>{if(e.detail===0&&s?.phase==='manual')D.openDoor(s)};
$('short').onclick=()=>D.forkChoice(s,'short');$('long').onclick=()=>D.forkChoice(s,'long');$('scout').onclick=()=>D.scout(s);
window.addEventListener('keydown',e=>{if(view!=='play'||paused||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){e.preventDefault();pause();return}if(e.key===' '||e.key==='ArrowUp'){e.preventDefault();if(s.phase==='manual'){if(!e.repeat)D.openDoor(s)}else{keyHeld=true;buttonState()}return}if(e.repeat)return;if(e.key==='Enter'&&s.phase==='manual'){e.preventDefault();D.openDoor(s)}else if(e.key==='1')D.forkChoice(s,'short');else if(e.key==='2')D.forkChoice(s,'long');else if(e.key.toLowerCase()==='k')D.scout(s)});
window.addEventListener('keyup',e=>{if(e.key===' '||e.key==='ArrowUp'){keyHeld=false;buttonState()}});
window.addEventListener('blur',()=>{clearHold();if(view==='play'&&!paused)pause()});document.addEventListener('visibilitychange',()=>{clearHold();if(document.hidden){if(view==='play'&&!paused)pause();persist()}last=performance.now();music()});window.addEventListener('pagehide',persist);
window.addEventListener('hashchange',()=>{if(location.hash!==initialHash)location.reload()});
function draw(now){
 let dt=Math.min(.1,(now-last)/1000);last=now;worldT+=dt;
 if(view==='play'&&!paused&&!document.hidden&&s){D.tick(s,dt,pressed||keyHeld);for(const e of s.events.filter(e=>e.seq>lastSeq)){lastSeq=e.seq;handle(e)}if(s.state!=='playing'&&view==='play')endTrip();if(worldT-lastPersist>1.5){persist();lastPersist=worldT}updateHUD()}
 window.Ses?.dongu(view==='play'&&!paused&&!document.hidden&&s?.state==='playing'?'idle':null,1+(s?.v||0)/D.MAX*.45);
 const rect=canvas.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),w=Math.max(1,Math.round(rect.width*dpr)),h=Math.max(1,Math.round(rect.height*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const active=view==='play'&&s,end=view==='result'&&s,st=active?D.target(s):null,d=active?D.distance(s):0,sl=active?D.slope(s):end?.14:.13;visualSlope+= (sl-visualSlope)*Math.min(1,dt*7);
 const passengers=active?s.onboard.map(p=>({...p,icon:D.stops(s).find(x=>x.id===p.dest)?.icon,lean:visualSlope+(s.bag>12?.6:0),wave:p.dest===st?.id&&d<30})):[],
 waiting=active?(d<36?D.waiting(s):[]):view==='menu'?D.makeRoute(selection,D.daily().seed).passengers.filter(p=>p.origin===0).slice(0,3):[];
 const bob=reduced.matches?0:active?s.bounce+Math.sin(worldT*11)*(s.v>1?.6:0):Math.sin(worldT*9)*.65;
 const curb=active&&['closing','closingEnd'].includes(s.phase)&&Number.isFinite(s.lastStopPos)?s.lastStopPos-s.pos:d;
 const exit=active&&s.lastExit?{...s.lastExit,x:294+Math.min(30,s.phaseT*50),y:615}:null;
 C.sahne(ctx,{W:w,H:h,t:reduced.matches?0:worldT,distance:active?s.pos*5:end?s.pos*5:0,slope:visualSlope,passengers,waiting,birdImg:bird,scouting:active&&s.scoutT>0,stopX:active?Math.max(-150,Math.min(670,302+curb*5)):350,exiting:exit,bus:{door:active?s.door:view==='menu'?0.75:0,bounce:bob,bag:active?s.bag:0,wheel:active?s.pos*.25:0},braking:active&&s.v>0,stopDistance:curb,brakeDistance:active?D.brakeDistance(s):0,shiftY:w/h>.8?0:end?-112:view==='menu'?-75:-25,buildShift:end?95:view==='menu'?80:20,skyShift:end?160:view==='menu'?120:23,shine:!!end&&s.state==='won'});
 requestAnimationFrame(draw)
}
fav();menuData();music();requestAnimationFrame(draw);

// Optional analytics uses the actual game state; no game rules or stored records changed.
window.HrafelGameSession?.watch(()=>({phase:(view==='result'?'result':view==='play'?(paused?'pause':'play'):'menu'),mode:s?.day?'daily':target?'challenge':'level',active:s?.state==='playing',stage:(s?.level??0)+1,turnBased:false}));
})();
