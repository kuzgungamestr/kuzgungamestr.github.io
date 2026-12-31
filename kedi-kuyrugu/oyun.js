(function(){
'use strict';
const $=id=>document.getElementById(id),M=KediMotor,D=KediDunya,K=KediKayit,c=$('world'),ctx=c.getContext('2d'),bird=new Image();bird.src='/img/kuzgo.webp';
const n=v=>Number(v||0).toLocaleString('tr-TR'),day=M.dateKey(),dailySeed=M.hash('kedi-'+day),challenge=K.parse(location.hash);
let record=K.load(localStorage),mode='daily',seed=dailySeed,gameDay=day,s=null,screen='menu',viewScene=M.create({seed:dailySeed,day}),drag=null,last=performance.now(),acc=0,w=390,h=760,cam={x:0,y:0,scale:1},pixel=1,ready=false,prevStep=-1,modalFrom=null;
function setScreen(next){screen=next;for(const id of ['menu','play','result'])$(id).hidden=id!==next;cam.x=NaN;cam.y=NaN;clearDrag()}
function clearDrag(){const d=drag;drag=null;if(d&&c.hasPointerCapture(d.id))try{c.releasePointerCapture(d.id)}catch{}}
function refresh(){ $('best').textContent=n(record.best);$('albumCount').textContent=record.album.length+'/24';$('dailySub').textContent=Object.hasOwn(record.days,day)?'Bugünün ilk sonucu: '+n(record.days[day]):'Bugünün sokağı: '+M.names[M.dailyCat(day)];$('daily').firstChild.textContent=challenge?'Meydan okumaya başla':'Balıklar hazır';if(challenge)$('dailySub').textContent='Hedef '+n(challenge.score)+' puan'}
function activeMusic(on){window.KuzgunMusic?.setActive(on)}
function openMenu(){s=null;modalFrom=null;for(const id of ['pause','album','help'])$(id).hidden=true;setScreen('menu');record=K.load(localStorage);refresh();activeMusic(true)}
function start(next='daily',retry=false){window.HrafelGameSession?.restart();
 clearDrag();mode=next;if(!retry){gameDay=mode==='challenge'&&challenge?challenge.day:day;seed=mode==='challenge'&&challenge?challenge.seed:mode==='daily'?dailySeed:(crypto.getRandomValues(new Uint32Array(1))[0]>>>0)}if(mode==='daily')seed=dailySeed;
 s=M.create({seed,day:gameDay}); $('timer').textContent='90';$('tailNum').textContent='0';$('score').textContent='0';$('hint').textContent='Sürükle: kedileri topla';$('pause').hidden=true; $('album').hidden=true;setScreen('play');acc=0;last=performance.now();prevStep=-1;activeMusic(true);window.Ses?.cal('dokun');window.Ses?.cal('marti')
}
function size(){const r=$('game').getBoundingClientRect();w=r.width;h=r.height;pixel=Math.min(2,devicePixelRatio||1);c.width=Math.round(w*pixel);c.height=Math.round(h*pixel);ctx.setTransform(pixel,0,0,pixel,0,0);cam.x=NaN;cam.y=NaN}
function clamp(x,a,b){return Math.min(b,Math.max(a,x))}
function paint(dt){
 if(!w||!h)return;
 let sc,center,ss;if(screen==='play'&&s){sc=clamp(Math.min(w/320,h/425),.83,1.35);center=s.player;ss={...s,preview:false,reduced:window.matchMedia('(prefers-reduced-motion: reduce)').matches}}else{
  sc=clamp(Math.min(w/292,h/540),.9,1.42);center={x:D.COURT.x,y:D.COURT.y-38};ss={...viewScene,t:performance.now()/1000,savedCats:screen==='result'&&s?s.savedCats:record.album.length,album:screen==='menu'?record.album:null,menuHero:screen==='menu',player:screen==='menu'?{x:D.COURT.x-55+Math.sin(performance.now()/1000)*13,y:D.COURT.y-55,a:-.55}:null,cats:viewScene.cats.filter(k=>k.y>790).slice(0,12),tail:screen==='menu'?Array.from({length:3},(_,i)=>({x:315-i*27,y:897+i*25,a:-.55,kind:i,id:i})):[],bird:'returned',mascotAt:screen==='menu'?{x:D.COURT.x+69,y:D.COURT.y-51}:screen==='result'?{x:D.COURT.x+65,y:D.COURT.y+15}:null,notice:''};
 }
 const edgeX=screen==='play'?w*.30/sc:0,edgeY=screen==='play'?h*.34/sc:0;const nx=clamp(center.x-w/sc*.5,-edgeX,Math.max(0,D.W-w/sc)+edgeX),ny=screen==='play'?clamp(center.y-h/sc*.53,-edgeY,Math.max(0,D.H-h/sc)+edgeY):clamp(center.y-h/sc*(screen==='result'?.38:.55),0,D.H-100);
 cam.scale=sc;cam.x=Number.isFinite(cam.x)?cam.x+(nx-cam.x)*Math.min(1,dt*10):nx;cam.y=Number.isFinite(cam.y)?cam.y+(ny-cam.y)*Math.min(1,dt*10):ny;
 KediCizim.draw(ctx,ss,w,h,cam,bird);
}
function flush(){if(!s)return;for(const e of s.events.splice(0)){if(e.type==='adim'){window.Ses?.cal('adim');continue}if(e.type==='gakKiz'||e.type==='balik'||e.type==='tepsi'){if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)navigator.vibrate?.(35)}window.Ses?.cal(e.type,e.type==='miyav'?Math.min(e.value,3):0)}
 if(screen==='play'&&!s.paused&&s.tail.length>=4)window.Ses?.dongu('mirilti',1,Math.min(1,.3+s.tail.length*.04));else window.Ses?.dongu(null)
}
function hud(){if(!s)return;const countdown=Math.ceil(90-s.t);if(countdown!==prevStep){prevStep=countdown;if(countdown===65||countdown===35)window.Ses?.cal('marti');$('timer').textContent=String(countdown)}$('tailNum').textContent=n(s.tail.length);$('score').textContent=n(s.score);const p=s.bird==='stolen'?D.ROOF:D.COURT;$('goalName').textContent=s.bird==='stolen'?'Kuzgo':'Avlu';$('hint').parentElement.classList.toggle('stolen',s.bird==='stolen');const dx=p.x-s.player.x,dy=p.y-s.player.y;$('distance').textContent=Math.round(Math.hypot(dx,dy)/10)+' m';$('arrow').style.setProperty('--arrow',(Math.atan2(dy,dx)+Math.PI/2)+'rad');$('hint').textContent=s.bird==='stolen'?'Çatıyı kuyrukla sar!':s.tail.length>=4?'Avluya taşı: +'+n(s.tail.length*s.tail.length):'Sürükle: kedileri topla'}
function finish(){clearDrag();record=K.load(localStorage);const first=mode==='daily'&&!Object.hasOwn(record.days,s.day),albumBefore=record.album.length;record=K.finish(record,s,mode);K.save(localStorage,record);$('resultTitle').classList.toggle('lost',!s.savedCats);$('resultTitle').textContent=s.savedCats?'Balıklar paylaşıldı!':'Kediler seni bekliyor!';$('again').textContent=s.score?'Bir tur daha':'Tekrar oyna';$('finalScore').textContent=n(s.score);$('resultQuip').textContent=s.bird==='returned'?'Balığı geri aldın! Gak!':s.bird==='stolen'?'Balığın tadı harikaydı.':s.score?'Bu mahalle senin.':'Kedileri ikna et, yine gel.';const medal=[25,100,225,400,625,900].find(v=>v>s.score);$('nearMiss').textContent=medal?`${n(medal)} puana ${n(medal-s.score)} kaldı.`:'Yeni mahalle rekoruna koş!';$('finalCats').textContent=n(s.savedCats);$('finalTrips').textContent=n(s.trips);$('finalLongest').textContent=n(s.longest);$('stamp').textContent=record.album.length>albumBefore?'Yeni kedi: '+M.names[s.specials[0]]:mode==='challenge'&&challenge?(s.score>challenge.score?'Arkadaşının hedefini geçtin!':'Hedef '+n(challenge.score)+' puandı.'):first?'Bugünün ilk sonucun':'';$('shareStatus').textContent='';setScreen('result');window.Ses?.dongu(null);activeMusic(true);refresh()}
function frame(now){let dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
 if(screen==='play'&&s&&!s.paused){acc+=dt;while(acc>=1/60){M.step(s);acc-=1/60}flush();hud();if(s.done)finish()}else acc=0;
 paint(dt);requestAnimationFrame(frame)
}
function pause(){if(screen!=='play'||!s||s.done)return;clearDrag();s.paused=true;$('pause').hidden=false;window.Ses?.dongu(null);activeMusic(false)}
function resume(){if(!s||screen!=='play')return;clearDrag();s.paused=false;last=performance.now();acc=0;$('pause').hidden=true;activeMusic(true)}
function openAlbum(){modalFrom=screen;const g=$('albumGrid');g.replaceChildren(...M.names.map((name,i)=>{const e=document.createElement('span'),got=record.album.includes(i);if(got)e.className='open';const b=document.createElement('b');b.textContent=got?name:'?';const q=document.createElement('small');q.textContent=String(i+1).padStart(2,'0');e.append(b,q);return e}));$('album').hidden=false}
function closeAlbum(){$('album').hidden=true;modalFrom=null}
async function share(){if(!s)return;const url=location.origin+location.pathname+K.challenge(s.seed,s.score,s.day),msg='Kedi Kuyruğu: '+n(s.score)+' puan, '+s.savedCats+' kedi! Aynı sokakta beni geç.';if(navigator.share){try{await navigator.share({title:'Kedi Kuyruğu',text:msg,url});$('shareStatus').textContent='Meydan okuma hazır';return}catch(e){if(e.name==='AbortError')return}}try{await navigator.clipboard.writeText(msg+' '+url);$('shareStatus').textContent='Bağlantı kopyalandı!'}catch{$('shareStatus').textContent=url}}
$('daily').onclick=()=>start(challenge?'challenge':'daily');$('practice').onclick=()=>start('practice');$('albumBtn').onclick=openAlbum;$('endAlbum').onclick=openAlbum;$('albumClose').onclick=closeAlbum;$('helpBtn').onclick=()=>$('help').hidden=false;$('helpClose').onclick=()=>$('help').hidden=true;$('pauseBtn').onclick=pause;$('resume').onclick=resume;$('restart').onclick=()=>start(mode,true);$('exit').onclick=openMenu;$('goMenu').onclick=openMenu;$('again').onclick=()=>start(mode,true);$('share').onclick=share;
c.addEventListener('pointerdown',e=>{if(screen!=='play'||!s||s.paused)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};c.setPointerCapture(e.pointerId);e.preventDefault()});
c.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||!s||s.paused)return;const x=e.clientX-drag.x,y=e.clientY-drag.y;if(Math.hypot(x,y)>=9){M.steer(s,x,y);drag.x=e.clientX;drag.y=e.clientY}});
for(const event of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(event,e=>{if(drag&&e.pointerId===drag.id)clearDrag()});
addEventListener('keydown',e=>{const d={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]}[e.key];if(d&&screen==='play'&&s&&!s.paused){e.preventDefault();M.steer(s,...d)}if(e.key==='Escape'&&screen==='play')s.paused?resume():pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();activeMusic(false)}else if(screen!=='play')activeMusic(true)});
addEventListener('blur',clearDrag);addEventListener('resize',size);size();refresh();requestAnimationFrame(frame);ready=true;

// Optional analytics uses the actual game state; no game rules or stored records changed.
window.HrafelGameSession?.watch(()=>({phase:(screen==='result'?'result':screen==='play'?(!!s?.paused||!!modalFrom?'pause':'play'):'menu'),mode:(mode==='daily'||mode==='gun'?'daily':mode==='duo'?'duo':mode==='duel'?'duel':mode==='solo'?'solo':mode==='challenge'?'challenge':mode==='practice'?'practice':mode==='level'?'level':'standard'),active:!!s&&!s.done,stage:1,turnBased:false}));
})();
