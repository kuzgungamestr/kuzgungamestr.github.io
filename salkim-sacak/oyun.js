(function(){
'use strict';
const $=id=>document.getElementById(id),M=SalkimMotor,S=SalkimScene,K=SalkimKayit,c=$('world'),ctx=c.getContext('2d',{alpha:false}),bird=new Image();bird.src='/img/kuzgo.webp';
const tr=n=>Number(n||0).toLocaleString('tr-TR'),today=M.dayKey(),daily=K.daily(today,M.hash),target=K.parse(location.hash);
let record=K.load(localStorage),state=null,screen='menu',mode='daily',config=daily,drag=null,angle=-Math.PI/2,pull=null,preview=null,drawHint=true,last=performance.now(),acc=0,scale=2,modalFrom=null,prevSec=-1,prevEvent='',finished=false,keys=new Set(),releaseFocus=null,noticeText='',guideCache=null,guideKey='';
const activeMusic=(on)=>window.KuzgunMusic?.setActive(on);
function clearDrag(){const d=drag;drag=null;pull=null;preview=null;if(d&&c.hasPointerCapture(d.id))try{c.releasePointerCapture(d.id)}catch{}}
function screenTo(next){screen=next;guideCache=null;guideKey='';for(const k of ['menu','play','result'])$(k).hidden=k!==next;for(const k of ['landLeft','landRight'])$(k).hidden=next!=='play';clearDrag();keys.clear();noticeText=''}
function closeModal(id,focus=true){$(id).hidden=true;modalFrom=null;if(focus&&releaseFocus&&!releaseFocus.hidden)try{releaseFocus.focus({preventScroll:true})}catch{}releaseFocus=null}
function openModal(id){modalFrom=id;releaseFocus=document.activeElement;$(id).hidden=false;$(id).querySelector('button')?.focus({preventScroll:true})}
function refresh(){record=K.load(localStorage);$('jarCount').textContent=(record.jars.length%7|| (record.jars.length?7:0))+'/7';$('bestMenu').textContent='Rekor '+tr(record.best);$('daily').firstChild.textContent=target?'Meydan okumaya başla':'Sapanı al';$('dailySub').textContent=target?'Hedef '+tr(target.score)+' puan':record.days[today]?'Bugünün ilk puanı: '+tr(record.days[today].score):'Bugünün çardağı • 2,5 dk'}
function storageSafe(){record=K.load(localStorage);return record}
function menu(){for(const id of ['pause','shelf','help','archive'])$(id).hidden=true;modalFrom=null;state=null;screenTo('menu');refresh();window.Ses?.dongu(null);activeMusic(true)}
function start(next='daily',options=null,retry=false){
 for(const id of ['pause','archive','shelf','help'])$(id).hidden=true;modalFrom=null;
 if(!retry){mode=next;if(next==='challenge'&&target)config={seed:target.seed,level:target.level,day:target.day};else if(next==='archive'&&options)config=K.daily(options,M.hash);else if(next==='practice'){const seed=crypto.getRandomValues(new Uint32Array(1))[0]>>>0;config={seed,day:today,level:1+seed%6}}else config=daily;}
 state=M.create(config);drawHint=true;finished=false;angle=-Math.PI/2;last=performance.now();acc=0;prevSec=-1;prevEvent='';screenTo('play');c.focus({preventScroll:true});hud();window.Ses?.cal('dokun');window.Ses?.dongu('aksam',1,.35);activeMusic(true)
}
const desktop=matchMedia('(orientation: landscape) and (min-width:900px) and (min-height:511px)');
let view={wide:false,k:1,x:0,y:0,extent:null};
function size(){
 const b=$('game').getBoundingClientRect(); const wide=desktop.matches;
 if(wide){
  const k=Math.min(b.width/390,b.height/760),x=(b.width-390*k)/2,y=(b.height-760*k)/2,dpr=Math.min(2,devicePixelRatio||1);
  view={wide,k,x,y,extent:{left:-x/k,right:(b.width-x)/k}};
  c.width=Math.round(b.width*dpr);c.height=Math.round(b.height*dpr);
  $('game').style.setProperty('--field-width',(390*k)+'px');
 }else{
  view={wide:false,k:1,x:0,y:0,extent:null};
  scale=Math.max(1,Math.min(2,devicePixelRatio||1)*Math.min(b.width/390,b.height/760));
  c.width=Math.round(390*scale);c.height=Math.round(760*scale);
  $('game').style.removeProperty('--field-width');
 }
}
function currentGuide(){if(!state||state.phase!=='ready'||state.done)return null;if(preview)return preview;if(!drawHint)return null;const k=state.shots+':'+state.offset+':'+angle;if(k!==guideKey||!guideCache){guideCache=M.trace(state.board,state.offset,angle);guideKey=k}return guideCache}
function paint(t){
 if(view.wide){const b=c.getBoundingClientRect(),sx=c.width/b.width,sy=c.height/b.height;ctx.setTransform(sx*view.k,0,0,sy*view.k,sx*view.x,sy*view.y)}
 else ctx.setTransform(c.width/390,0,0,c.height/760,0,0);
 if(screen==='play'&&state)S.drawGame(ctx,state,{mascot:bird,preview:currentGuide(),pull,extent:view.extent});
 else if(screen==='result'&&state)S.resultWorld(ctx,t,bird,state,view.extent);
 else S.menuWorld(ctx,t,bird,record.jars.length,view.extent)
}
function flush(){for(const e of state.events.splice(0)){const type=e.type;const n=(type==='pat'||type==='kop'||type==='sepet'||type==='masa')?Math.min(6,Math.max(1,e.n)):0;window.Ses?.cal(type,n);
 if(type==='pat'&&e.n>=3){noticeText=e.n+' tane!  +'+e.n*10;state.notice=noticeText;state.noticeAt=state.time+1}
 if(type==='kop'){noticeText=e.n+' tanelik salkım!';state.notice=noticeText;state.noticeAt=state.time+1.3}
 if(type==='sal')drawHint=false;
 }}
function hud(){if(!state)return;const sec=Math.max(0,Math.ceil(M.TIME-state.time));if(sec!==prevSec){$('timer').textContent=sec;$('timer').classList.toggle('urgent',sec<=15);prevSec=sec;if(sec===10)window.Ses?.cal('sure')}
 $('landTime').textContent=sec;$('landPoints').textContent=tr(state.score);$('score').textContent=tr(state.score);$('shots').textContent=state.shots;$('remaining').textContent=state.board.length;for(let i=0;i<3;i++)$('misses').children[i].classList.toggle('on',i<state.misses);
 $('swap').disabled=state.phase!=='ready'||state.swapped||state.paused;$('landSwap').disabled=$('swap').disabled;$('landFire').disabled=state.phase!=='ready'||state.paused;$('aimL').disabled=$('aimR').disabled=state.phase!=='ready'||state.paused;
 const hint=state.phase==='fall'?'Sepeti ışığın altına sürükle!':state.phase==='flight'?'Sepeti şimdiden konumlandır.':state.shots===0?'Sapanı geri çek, bırak.':'Üç aynı tane • sepet 2×';
 $('hint').textContent=hint;if($('notice').textContent!==state.notice)$('notice').textContent=state.notice;
 $('basketHelp').setAttribute('aria-hidden',String(!(state.phase==='fall'||state.shots===0)));
}
function finish(){if(finished)return;finished=true;clearDrag();keys.clear();const r=storageSafe(),first=mode==='daily'&&!Object.hasOwn(r.days,state.day),jarBefore=r.jars.length;record=K.finish(r,state,mode);K.save(localStorage,record);
 $('resultTitle').textContent=state.win?'Çardak boşaldı!':'Hasat bitti!';$('resultTitle').classList.toggle('win',state.win);
 $('resultLead').textContent=state.win?'Kuzgo: Pekmezini bana ayırdın mı?':state.caught?'Kuzgo: Bu sepet boş değilmiş!':'Kuzgo: Üzümleri masada bırakma!';
 $('again').textContent=state.win?'Bir hasat daha':'Tekrar dene';
 const goal=(Math.floor(state.score/250)+1)*250;
 $('nearMiss').textContent=goal?tr(goal)+' puana '+tr(goal-state.score)+' kaldı.':'Çardağın ustası!';
 $('finalScore').textContent=tr(state.score);$('finalDrop').textContent=state.bestDrop;$('finalCatch').textContent=state.caught;$('finalShots').textContent=state.shots;
 $('stamp').textContent=mode==='challenge'&&target?(state.score>target.score?'Hedefi geçtin!':'Hedef '+tr(target.score)+' puandı.'):record.jars.length>jarBefore?'Yeni kavanoz eklendi!':first?'Bugünün ilk sonucu':state.win?'Tüm çardak temizlendi':'Bir tur daha?';$('shareStatus').textContent='';
 screenTo('result');window.Ses?.dongu(null);activeMusic(true);
}
function frame(now){const dt=Math.min(.075,Math.max(0,(now-last)/1000));last=now;
 if(screen==='play'&&state&&!state.paused){if(keys.has('a')||keys.has('d'))M.moveBasket(state,state.basketTarget+(keys.has('a')?-1:1)*300*dt);acc+=dt;while(acc>=1/60){M.step(state);acc-=1/60}flush();window.Ses?.dongu('aksam',1,.35);hud();if(state.done)finish()}else acc=0;
 paint(now/1000);requestAnimationFrame(frame)
}
function pause(){if(screen!=='play'||!state||state.done||state.paused)return;clearDrag();keys.clear();state.paused=true;for(const k of ['landLeft','landRight'])$(k).hidden=true;openModal('pause');window.Ses?.dongu(null);activeMusic(false)}
function resume(){if(!state||screen!=='play')return;closeModal('pause',false);state.paused=false;for(const k of ['landLeft','landRight'])$(k).hidden=false;c.focus({preventScroll:true});last=performance.now();acc=0;activeMusic(true);window.Ses?.dongu('aksam',1,.35)}
function openShelf(){const r=storageSafe(),g=$('shelfGrid');g.replaceChildren();const total=r.jars.length,shelves=Math.max(1,Math.floor(total/7)+1);$('shelfSummary').textContent=tr(total)+' kavanoz • '+Math.floor(total/7)+' dolu raf';
 // Most recent shelves first, at most 12 visible; data is never deleted.
 for(let i=shelves-1;i>=Math.max(0,shelves-12);i--){const section=document.createElement('section'),h=document.createElement('h3'),row=document.createElement('div');section.className='shelf-row';row.className='jar-row';h.textContent=K.names[i%K.names.length]+' · '+(i+1);for(let j=0;j<7;j++){const jar=document.createElement('div'),d=r.jars[i*7+j];jar.className='jar'+(d?' filled':'');jar.title=d||'Boş kavanoz yeri';jar.textContent=d?d.slice(8):'·';row.append(jar)}section.append(h,row);g.append(section)}
 openModal('shelf');window.Ses?.cal('dokun')
}
function openArchive(){const r=storageSafe(),g=$('archiveGrid');g.replaceChildren();for(const d of K.past(today)){const b=document.createElement('button'),v=document.createElement('b');b.type='button';b.textContent=d.slice(8)+'.'+d.slice(5,7);v.textContent=r.days[d]?tr(r.days[d].score):'Oyna';b.append(v);b.onclick=()=>start('archive',d);g.append(b)}openModal('archive')}
async function share(){if(!state)return;const url=location.origin+location.pathname+K.challenge(state.seed,state.level,state.score,state.day),msg='Salkım Saçak: '+tr(state.score)+' puan, '+state.bestDrop+' tanelik tek salkım! Aynı çardakta beni geç.';
 if(navigator.share){try{await navigator.share({title:'Salkım Saçak',text:msg,url});$('shareStatus').textContent='Meydan okuma hazır';return}catch(e){if(e.name==='AbortError')return}}
 try{await navigator.clipboard.writeText(msg+' '+url);$('shareStatus').textContent='Bağlantı kopyalandı!'}catch{$('shareStatus').textContent=url}
}
const point=e=>{const b=c.getBoundingClientRect();
 return view.wide?{x:(e.clientX-b.left-view.x)/view.k,y:(e.clientY-b.top-view.y)/view.k}:{x:(e.clientX-b.left)*390/b.width,y:(e.clientY-b.top)*760/b.height}};
const inField=p=>p.x>=0&&p.x<=390&&p.y>=0&&p.y<=760;
function aim(p,d){let vx,vy;if(d.mode==='direct'){vx=p.x-M.ORIGIN.x;vy=p.y-M.ORIGIN.y}else {vx=d.start.x-p.x;vy=d.start.y-p.y}
 if(Math.hypot(vx,vy)<4)return;angle=M.aimAngle(vx,vy);preview=M.trace(state.board,state.offset,angle);const len=Math.min(22,Math.hypot(vx,vy)*.33);pull={x:-Math.cos(angle)*len,y:-Math.sin(angle)*len};d.moved=true;
}
function fire(){if(!state||!M.fire(state,angle))return false;drawHint=false;return true}
c.addEventListener('pointerdown',e=>{if(screen!=='play'||!state||state.paused||drag||e.button>0)return;const p=point(e);if(state.done||(view.wide&&!inField(p)))return;
 if(state.phase==='ready'&&Math.hypot(p.x-249,p.y-710)<27){M.swap(state);return}
 const mode=state.phase!=='ready'||(p.y>=540&&p.y<651)?'basket':p.y>=651?'pull':'direct';
 drag={id:e.pointerId,start:p,mode,moved:false};c.setPointerCapture(e.pointerId);e.preventDefault();
 if(mode==='basket')M.moveBasket(state,p.x);else {if(mode==='pull')window.Ses?.cal('ger');if(mode==='direct')aim(p,drag);else {angle=-Math.PI/2;preview=M.trace(state.board,state.offset,angle)}}
});
c.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id||!state||state.paused)return;const p=point(e);if(drag.mode==='basket')M.moveBasket(state,p.x);else aim(p,drag)});
c.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId||!state||state.paused)return;const d=drag;if(d.mode!=='basket'){aim(point(e),d);if(d.mode==='direct'||d.moved)fire()}clearDrag()});
for(const ev of ['pointercancel','lostpointercapture'])c.addEventListener(ev,e=>{if(drag?.id===e.pointerId)clearDrag()});
addEventListener('keydown',e=>{if(modalFrom){if(e.key==='Escape'){if(modalFrom==='pause')resume();else closeModal(modalFrom)}return}if(screen!=='play'||!state||state.paused||e.target?.closest?.('button,a'))return;const k=e.key.toLowerCase();if(['arrowleft','arrowright','arrowup',' ','a','d','x','escape'].includes(k))e.preventDefault();
 if(k==='escape')pause();else if(k==='a'||k==='d')keys.add(k);else if(k==='x'&&!e.repeat)M.swap(state);else if(k===' '&&!e.repeat)fire();else if(k==='arrowleft'||k==='arrowright'||k==='arrowup'){angle=k==='arrowup'?-Math.PI/2:Math.max(-Math.PI+.18,Math.min(-.18,angle+(k==='arrowleft'?-.055:.055)));if(state.phase==='ready'){preview=M.trace(state.board,state.offset,angle);drawHint=true}}
});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>{clearDrag();keys.clear()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();activeMusic(false)}else if(screen!=='play')activeMusic(true)});
function adjustAim(dir){if(!state||state.paused||state.phase!=='ready')return;angle=Math.max(-Math.PI+.18,Math.min(-.18,angle+dir*.08));drawHint=true;preview=M.trace(state.board,state.offset,angle)}
function holdBasket(id,dir){const b=$(id),key=dir<0?'a':'d';b.addEventListener('pointerdown',e=>{if(!state||state.paused)return;c.focus({preventScroll:true});keys.add(key);M.moveBasket(state,state.basketTarget+dir*44);b.setPointerCapture(e.pointerId);e.preventDefault()});for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>keys.delete(key))}
$('aimL').onclick=()=>{adjustAim(-1);c.focus({preventScroll:true})};$('aimR').onclick=()=>{adjustAim(1);c.focus({preventScroll:true})};$('landFire').onclick=()=>{fire();c.focus({preventScroll:true})};$('landSwap').onclick=()=>{M.swap(state);drawHint=true;c.focus({preventScroll:true})};$('landPause').onclick=pause;holdBasket('basketL',-1);holdBasket('basketR',1);
$('helpTopClose').onclick=()=>closeModal('help');$('archiveTopClose').onclick=()=>closeModal('archive');
$('daily').onclick=()=>start(target?'challenge':'daily');$('practice').onclick=()=>start('practice');$('shelfBtn').onclick=openShelf;$('endShelf').onclick=openShelf;$('shelfClose').onclick=()=>closeModal('shelf');$('archiveBtn').onclick=openArchive;$('archiveClose').onclick=()=>closeModal('archive');$('helpBtn').onclick=()=>openModal('help');$('helpClose').onclick=()=>closeModal('help');
$('pauseBtn').onclick=pause;$('resume').onclick=()=>{resume();c.focus({preventScroll:true})};$('restart').onclick=()=>start(mode,null,true);$('exit').onclick=menu;$('goMenu').onclick=menu;$('again').onclick=()=>start(mode,null,true);$('share').onclick=share;$('swap').onclick=()=>{if(M.swap(state)){drawHint=true;guideCache=null;c.focus({preventScroll:true})}};
addEventListener('resize',size);size();refresh();requestAnimationFrame(frame)
})();
