(()=>{'use strict';
const M=SekerMotor,L=SekerBolumler,S=SekerSahne,K=SekerKayit,$=id=>document.getElementById(id),canvas=$('scene'),ctx=canvas.getContext('2d'),off=document.createElement('canvas'),offCtx=off.getContext('2d'),boardEl=$('board'),goalEl=$('goals'),mascot=new Image();
mascot.src='/img/kuzgo.webp';off.width=390;off.height=760;
const clone=x=>JSON.parse(JSON.stringify(x)),levelBy=id=>L[id-1],prefKey='kuzgun-portal-preferences-v1',activeKey=K.KEY+'-active',reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let records=K.load(localStorage),view='menu',mode='level',day='',target=null,level=levelBy(K.next(records)),game=null,visual=null,selected=-1,anim=null,queue=[],lastInput=performance.now(),hint=[],pointer=null,ended=false,preview=null,dirty=true,lastFrame=0,dialogReturn='menu';
const sound=n=>window.Ses?.cal(n);
const messages={normal:'Yan yana üç aynı şekeri eşle.',bad:'Üçlü olmadı. Hamlen duruyor.',bird:'Halkalı şekeri eşle!',gift:'Bir de bendeki gelsin!',miss:'Bu şeker başka kutuya gitti.',order:'Sipariş tamam!',hint:'Parlayan iki şekeri yer değiştir.',next:'Bir kutu daha doldu!'};
function setMessage(text){$('message').textContent=text}
function setBird(text){$('birdMsg').textContent=text}
function read(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch{return d}}
function write(k,x){try{localStorage.setItem(k,JSON.stringify(x))}catch{}}
function clearActive(){try{localStorage.removeItem(activeKey)}catch{}}
function safeActive(x){
 if(!x||!['level','daily'].includes(x.mode)||!Number.isInteger(x.id)||!levelBy(x.id))return null;
 let l=levelBy(x.id),s=x.state;if(!s||s.level!==l.id||s.status!=='play'||!Number.isInteger(s.moves)||s.moves<1||s.moves>l.moves||!Number.isSafeInteger(s.score)||s.score<0||s.score>999999||!Array.isArray(s.board)||s.board.length!==49||s.board.some(t=>!t||!Number.isInteger(t.type)||t.type<0||t.type>=6||!['','row','col','parcel'].includes(t.special))||!Array.isArray(s.counts)||s.counts.length!==6||s.counts.some(n=>!Number.isSafeInteger(n)||n<0||n>999999)||JSON.stringify(s.goals)!==JSON.stringify(l.goals)||!Number.isInteger(s.rng)||!Number.isInteger(s.birdRng)||M.runs(s.board).length||!M.swaps(s.board).length)return null;
 if(s.bird&&(!Number.isInteger(s.bird.at)||s.bird.at<0||s.bird.at>=49||s.bird.type!==s.board[s.bird.at].type||!Number.isInteger(s.bird.left)||s.bird.left<1||s.bird.left>3))return null;
 if(x.mode==='daily'&&x.day!==K.day())return null;return {...x,level:l};
}
function persist(){if(game?.status==='play'&&mode!=='challenge')write(activeKey,{id:level.id,mode,day,state:game});else clearActive()}
function noteRecent(){let p=read(prefKey,{}),a=Array.isArray(p.recent)?p.recent:[];p.recent=['sekerci',...a.filter(x=>x!=='sekerci')].slice(0,8);write(prefKey,p)}
function fav(){let p=read(prefKey,{}),a=Array.isArray(p.favorites)?p.favorites:[];const on=a.includes('sekerci');$('favorite').setAttribute('aria-pressed',String(on));$('favorite').textContent=on?'Favoride':'Favorilere ekle'}
function updateMenu(){const a=safeActive(read(activeKey,null)),c=K.parse(location.hash,L);if(c){$('start').firstChild.nodeValue='Meydan okumayı oyna';$('startDetail').textContent=c.level.name+' · '+c.score+' puan hedef';level=c.level}
 else if(a){$('start').firstChild.nodeValue='Siparişe devam et';$('startDetail').textContent=a.level.name+' · '+a.state.moves+' hamle';level=a.level}
 else{level=levelBy(K.next(records));$('start').firstChild.nodeValue='Siparişi hazırla';$('startDetail').textContent=level.name+' · Bölüm '+level.id}
 $('levelsDetail').textContent=Object.keys(records.levels).length+' / 30';const d=records.days[K.day()];$('dailyDetail').textContent=d?'Bugün: '+d.score+' puan':'Her gün yeni sipariş';fav();preview=null;dirty=true}
function show(v){view=v;$('stage').dataset.view=v;for(const name of ['menu','play','result'])$(name).hidden=v!==name;for(const name of ['levelPicker','pause','help'])$(name).hidden=true;
 $('back').setAttribute('aria-label',v==='play'?'Mola ver':v==='result'?'Menüye dön':'Oyun salonuna dön');$('hudMode').textContent=v==='menu'?'MAHALLE ŞEKERCİSİ':level?.name||'ŞEKERCİ';$('hudScore').hidden=v!=='play';if(v==='result')$('hudMode').textContent='SİPARİŞ SONU';if(v==='menu')updateMenu();if(v==='play')drawUI();window.KuzgunMusic?.setActive(v!=='result'&&!document.hidden);dirty=true}
function overlay(name){dialogReturn=view;$(name).hidden=false;dirty=true;if(name==='pause'){window.KuzgunMusic?.setActive(false);window.Ses?.dongu(null)}}
function closeOverlay(name){$(name).hidden=true;window.KuzgunMusic?.setActive(view!=='result'&&!document.hidden);dirty=true}
function start(l,m='level',d='',resume=null,c=null){window.HrafelGameSession?.restart();
 level=l;mode=m;day=d;target=c;game=resume?clone(resume):M.state(l);visual=clone(game);ended=false;queue=[];anim=null;selected=-1;lastInput=performance.now();hint=[];noteRecent();persist();show('play');setMessage(messages.normal);setBird(game.bird?messages.bird:'Kutuyu dolduralım!');sound('basla');
}
function doStart(){const c=K.parse(location.hash,L);if(c){start(c.level,'challenge',c.day,null,c.score);return}
 const a=safeActive(read(activeKey,null));if(a){start(a.level,a.mode,a.day,a.state);return}start(levelBy(K.next(records)))}
const buttons=Array.from({length:49},(_,n)=>{let b=document.createElement('button');b.type='button';b.dataset.cell=n;b.setAttribute('aria-pressed','false');b.tabIndex=n? -1:0;b.onclick=e=>{if(e.detail===0)select(n)};b.onkeydown=e=>{const off={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];if(off===undefined)return;const q=n+off;if(M.adj(n,q)){e.preventDefault();b.tabIndex=-1;buttons[q].tabIndex=0;buttons[q].focus()}};boardEl.append(b);return b});
function drawUI(){
 if(!game)return;
 $('hudMode').textContent=(mode==='daily'?'GÜNLÜK':mode==='challenge'?'HEDEF '+target:'BÖLÜM '+level.id)+' · '+game.moves+' hamle';
 $('hudScore').textContent=String(visual?.score??game.score)+' p';const s=visual||game;
 buttons.forEach((b,i)=>{const t=game.board[i],name=t?S.types[t.type].name:'Boş';const mark=game.bird?.at===i?' · Kuzgo, '+game.bird.left+' hamle':'';b.setAttribute('aria-label',name+(t?.special?' · özel '+t.special:'')+mark+' · '+(Math.floor(i/7)+1)+'. sıra '+(i%7+1)+'. sütun');b.setAttribute('aria-pressed',String(selected===i))});
 goalEl.replaceChildren();for(const g of s.goals){const n=Math.max(0,g.amount-s.counts[g.type]),el=document.createElement('span'),v=document.createElement('b');v.textContent=n?n+' kaldı':'✓ Tamam';el.textContent=S.types[g.type].name;el.append(v);el.classList.toggle('done',!n);goalEl.append(el)}
 dirty=true;
}
const eventDur={swap:140,reject:140,match:180,drop:165,birdGift:180,birdMiss:150,birdPerch:175,order:180,shuffle:140};
const eventSound={swap:'takas',reject:'geri',match:'esle',drop:'dus',birdGift:'kusgetir',birdMiss:'gakKisa',birdPerch:'kanat',order:'kutu',shuffle:'karistir',make:'ozel',special:'ozel',combo:'zincir',win:'kazan',lose:'kaybet'};
function applyVisualEvent(e){
 if(!visual)return;
 if(e.type==='swap'&&e.board){visual.board=clone(e.board);if(visual.bird){if(visual.bird.at===e.a)visual.bird.at=e.b;else if(visual.bird.at===e.b)visual.bird.at=e.a}}
 if(e.type==='match'||e.type==='drop'||e.type==='shuffle'){if(e.board)visual.board=clone(e.board);if(e.counts)visual.counts=e.counts.slice();if(e.score!==undefined)visual.score=e.score;if(e.type==='drop'&&visual.bird){let mv=e.moves.find(x=>x.from===visual.bird.at);if(mv)visual.bird.at=mv.to}}
 if(e.type==='birdGift'){visual.bird=null;visual.counts=e.counts.slice();visual.score=e.score;setBird(messages.gift);setMessage('+1 ekstra şeker!')}
 if(e.type==='birdMiss'){visual.bird=null;setBird(messages.miss)}
 if(e.type==='birdPerch'){visual.bird={at:e.at,type:e.kind,left:e.left};setBird(messages.bird)}
 if(e.type==='order'){setMessage(messages.order)}
 if(e.type==='reject'){setMessage(messages.bad)}
}
function endAnimation(){
 for(const e of queue)applyVisualEvent(e);
 queue=[];anim=null;visual=clone(game);drawUI();dirty=true;
 if(game.status!=='play')result();
}
function beginNext(t){
 if(anim){if(anim.event.type==='drop')sound('dus');applyVisualEvent(anim.event);anim=null}
 while(queue.length){let e=queue.shift();if(eventSound[e.type]&&e.type!=='win'&&e.type!=='lose'&&e.type!=='drop')sound(eventSound[e.type]);
  if(e.type==='match'&&e.chain>1){sound('zincir');setMessage(e.chain+' zincir!')}
  if(!e.duration){applyVisualEvent(e);continue}
  anim={event:e,start:t,duration:e.duration};drawUI();return;
 }
 endAnimation();
}
function move(a,b){
 if(view!=='play'||!$('pause').hidden)return;lastInput=performance.now();hint=[];
 if(anim||queue.length){endAnimation();if(view!=='play')return}
 if(!game||game.status!=='play'||!M.adj(a,b))return;
 selected=-1;const before=game,r=M.apply(before,a,b);visual=clone(before);game=r.state;
 if(!r.ok&&!r.events.length){drawUI();return}
 setMessage(r.ok?messages.normal:messages.bad);
 // Every event holds its real motor snapshot. Animation is short, and the next tap skips it.
 let events=r.events.map(e=>({...e,duration:reduced?0:(eventDur[e.type]||0)}));
 let total=events.reduce((n,e)=>n+e.duration,0);if(total>1450)for(let e of events)e.duration=Math.floor(e.duration*1450/total);
 queue=events;anim=null;persist();beginNext(performance.now());
}
function select(i){
 if(view!=='play'||!$('pause').hidden)return;
 lastInput=performance.now();hint=[];
 if(anim||queue.length){endAnimation();if(view!=='play')return}
 if(selected<0){selected=i;sound('dokun')}else if(selected===i){selected=-1;sound('dokun')}else if(M.adj(selected,i)){move(selected,i);return}else{selected=i;sound('dokun')}
 drawUI()
}
function cellAt(x,y){const b=boardEl.getBoundingClientRect(),a=Math.floor((x-b.left)/b.width*7),r=Math.floor((y-b.top)/b.height*7);return a>=0&&a<7&&r>=0&&r<7?r*7+a:-1}
boardEl.addEventListener('pointerdown',e=>{if(view!=='play'||e.button!==0)return;if(anim||queue.length){endAnimation();if(view!=='play')return}let i=cellAt(e.clientX,e.clientY);if(i<0)return;pointer={id:e.pointerId,i,x:e.clientX,y:e.clientY};boardEl.setPointerCapture(e.pointerId);lastInput=performance.now();hint=[]});
boardEl.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;const p=pointer;pointer=null;const i=cellAt(e.clientX,e.clientY);if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>14&&i!==p.i){if(M.adj(p.i,i))move(p.i,i);else if(i>=0){selected=p.i;drawUI()}}else select(p.i)});
boardEl.addEventListener('pointercancel',()=>{pointer=null});
function askHint(){if(view!=='play'||!game)return;if(anim||queue.length)endAnimation();if(view!=='play')return;hint=M.swaps(game.board)[0]||[];selected=-1;lastInput=performance.now();setMessage(messages.hint);sound('dokun');drawUI()}
function filledFor(s){return s.goals.flatMap(g=>Array(Math.min(s.counts[g.type],4)).fill(g.type))}
function menuPreview(t){if(!preview||preview.id!==level.id){const s=M.state(level),pair=M.swaps(s.board)[0],r=pair&&M.apply(s,...pair);preview={id:level.id,s,r,match:r?.events.find(e=>e.type==='match'),start:t}}const ms=(t-preview.start)%3500,stage=ms>1700&&ms<1930?preview.match:null;return {s:preview.s,anim:stage,p:(ms-1700)/230}}
function frame(t){
 if(anim&&view==='play'&&t>=anim.start+anim.duration)beginNext(t);
 if(view==='play'&&!anim&&!queue.length&&game?.status==='play'&&!hint.length&&selected<0&&t-lastInput>6500){hint=M.swaps(game.board)[0]||[];dirty=true}
 if(t-lastFrame>35||dirty||anim){lastFrame=t;dirty=false;
  const land=matchMedia('(orientation:landscape) and (min-width:600px)').matches;
  const w=land?Math.max(1,canvas.clientWidth):390,h=land?Math.max(1,canvas.clientHeight):760;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const dc=land?offCtx:ctx;dc.setTransform(1,0,0,1,0,0);
  if(view==='menu'){let pr=menuPreview(t);S.drawMenu(dc,pr.anim?.board||pr.s.board,{mascot,t:t/1000,anim:pr.anim,p:Math.max(0,Math.min(1,pr.p)),bird:pr.s.bird,goalTypes:pr.s.goals.map(x=>x.type),filled:[],sample:false})}
  else if(game){const s=visual||game,e=anim?.event,p=e?(t-anim.start)/Math.max(1,anim.duration):0,b=e?.type==='match'||e?.type==='drop'?e.board:s.board;if(view==='result')S.drawResult(dc,{mascot,t:t/1000,win:game.status==='win',stars:K.stars(game),bird:game.bird,filled:filledFor(game)});else S.draw(dc,b,{mascot,t:t/1000,anim:e,p,bird:s.bird,selected,hint,goals:s.goals,counts:s.counts,goalTypes:s.goals.map(g=>g.type),filled:filledFor(s)})}
  if(land){
   ctx.fillStyle='#1b1846';ctx.fillRect(0,0,w,h);
   const fit=(sx,sy,sw,sh,x,y,ww,hh)=>{const k=Math.min(ww/sw,hh/sh),dw=sw*k,dh=sh*k;ctx.drawImage(off,sx,sy,sw,sh,x+(ww-dw)/2,y+(hh-dh)/2,dw,dh)};
   if(view==='play'){
    ctx.fillStyle='#493049';ctx.fillRect(0,0,w*.42,h*.65);
    const shopH=Math.min(h*.65,w*.42*272/390);fit(0,0,390,272,0,Math.max(0,(h*.65-shopH)/2),w*.42,shopH);
    ctx.drawImage(off,0,625,390,135,0,h*.65,w*.42,h*.35);
    const k=Math.min(w*.52/374,h*.86/360),bw=374*k,bh=360*k,bx=w*.70-bw/2,by=h*.5-bh/2;
    ctx.drawImage(off,8,257,374,360,bx,by,bw,bh);
    const b=boardEl.style;b.left=(bx+22*k)+'px';b.top=(by+15*k)+'px';b.width=(329*k)+'px';b.height=(329*k)+'px';
   }else if(view==='menu')fit(0,141,390,474,0,44,w*.48,h-44);
   else fit(0,130,390,358,0,44,w*.48,h-44);
  }else if(boardEl.style.left){boardEl.style.left='';boardEl.style.top='';boardEl.style.width='';boardEl.style.height=''}
 }
 requestAnimationFrame(frame);
}
function result(){
 if(ended)return;ended=true;clearActive();const win=game.status==='win',st=K.stars(game);
 if(mode!=='challenge'){records=K.finish(records,game,mode,day);K.save(localStorage,records)}
 sound(win?'kazan':'kaybet');show('result');$('resultTitle').textContent=win?'Kutu hazır!':'Biraz eksik kaldı';$('resultOrder').textContent=level.name;$('score').textContent=String(game.score);$('stars').textContent='★'.repeat(st)+'☆'.repeat(3-st);$('stars').setAttribute('aria-label',st+' yıldız');
 let near=win?(st===3?'Üç yıldızlı sipariş!':st===2?'Altın için '+Math.max(0,7-game.moves)+' hamle daha':'Gümüş için '+Math.max(0,3-game.moves)+' hamle daha'):game.goals.map(g=>({n:Math.max(0,g.amount-game.counts[g.type]),t:S.types[g.type].name})).filter(x=>x.n>0).sort((a,b)=>a.n-b.n).map(x=>x.n+' '+x.t).join(' · ')+' kaldı.';
 if(target!==null)near+=' · Hedef '+target+' puan.';$('near').textContent=near;$('quip').textContent=win?'Kuzgo: Bu kutu benden bile güzel.':'Kuzgo: Bir şeker daha, hadi!';$('again').textContent=win&&mode==='level'&&level.id<30?'Sıradaki sipariş':win?'Bir sipariş daha':'Tekrar dene';dirty=true
}
function replay(){if(view!=='result')return;const next=game.status==='win'&&mode==='level'&&level.id<30?levelBy(level.id+1):level;start(next,mode,day,null,target)}
function showLevels(){const box=$('levelList');box.replaceChildren();const next=K.next(records);for(const l of L){const b=document.createElement('button');const st=records.levels[l.id]?.stars||0;b.textContent=l.id;let sm=document.createElement('small');sm.textContent=st?'★'.repeat(st):l.id===next?'Sırada':l.id>next?'Kilitli':l.name;b.append(sm);b.disabled=l.id>next&&!st;b.classList.toggle('current',l.id===next);b.onclick=()=>{closeOverlay('levelPicker');start(l)};box.append(b)}overlay('levelPicker')}
async function share(){const url=location.origin+location.pathname+K.challenge(level,game.score,day),text=level.name+' · '+game.score+' puan! Şekerci Dükkânı';try{await navigator.clipboard.writeText(text+' '+url);$('share').textContent='Kopyalandı!';setTimeout(()=>$('share').textContent='Paylaş',1300)}catch{if(navigator.share){try{await navigator.share({title:'Şekerci Dükkânı',text,url});return}catch{}}$('near').textContent=url}}
$('start').onclick=doStart;$('daily').onclick=()=>start(K.daily(K.day(),L),'daily',K.day());$('levels').onclick=showLevels;$('levelBack').onclick=()=>closeOverlay('levelPicker');$('rules').onclick=()=>overlay('help');$('helpBack').onclick=()=>closeOverlay('help');$('hint').onclick=askHint;$('again').onclick=replay;$('share').onclick=share;$('resultMenu').onclick=()=>{history.replaceState(null,'',location.pathname);show('menu')};
$('back').onclick=()=>{if(view==='play'){if(anim||queue.length)endAnimation();if(view==='play')overlay('pause')}else if(view==='menu')location.href='/';else{history.replaceState(null,'',location.pathname);show('menu')}};
$('continue').onclick=()=>closeOverlay('pause');$('restart').onclick=()=>{closeOverlay('pause');start(level,mode,day,null,target)};$('pauseMenu').onclick=()=>{persist();closeOverlay('pause');history.replaceState(null,'',location.pathname);show('menu')};
$('favorite').onclick=()=>{let p=read(prefKey,{}),a=Array.isArray(p.favorites)?p.favorites:[];p.favorites=a.includes('sekerci')?a.filter(x=>x!=='sekerci'):[...a,'sekerci'];write(prefKey,p);fav();sound('dokun')};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(anim||queue.length)endAnimation();persist();window.KuzgunMusic?.setActive(false)}else window.KuzgunMusic?.setActive(view!=='result'&&$('pause').hidden)});window.addEventListener('pagehide',persist);
show('menu');requestAnimationFrame(frame);

// Optional analytics uses the actual game state; no game rules or stored records changed.
window.HrafelGameSession?.watch(()=>({phase:(view==='result'?'result':view==='play'?(!$('pause').hidden||!$('help').hidden||!$('levelPicker').hidden?'pause':'play'):'menu'),mode:(mode==='daily'||mode==='gun'?'daily':mode==='duo'?'duo':mode==='duel'?'duel':mode==='solo'?'solo':mode==='challenge'?'challenge':mode==='practice'?'practice':mode==='level'?'level':'standard'),active:!!game&&!ended,stage:level?.id??1,turnBased:true}));
})();
